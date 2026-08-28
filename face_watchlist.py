import os
import sys
import json
import traceback
import cv2
import numpy as np
import torch
from facenet_pytorch import MTCNN, InceptionResnetV1
from PIL import Image

# Threshold constant for watchlist match similarity
SIMILARITY_THRESHOLD = 0.75
WATCHLIST_FILE = "watchlist.json"

_watchlist_cache = None


def get_watchlist() -> list:
    global _watchlist_cache
    if _watchlist_cache is None:
        _watchlist_cache = load_watchlist()
    return _watchlist_cache

_mtcnn_detector = None
_resnet_embedder = None


def get_mtcnn():
    """Lazy load the MTCNN face detector model."""
    global _mtcnn_detector
    if _mtcnn_detector is None:
        _mtcnn_detector = MTCNN(keep_all=False, post_process=False)
    return _mtcnn_detector


def get_resnet():
    """Lazy load the InceptionResnetV1 face embedding model."""
    global _resnet_embedder
    if _resnet_embedder is None:
        _resnet_embedder = InceptionResnetV1(pretrained='vggface2').eval()
    return _resnet_embedder


def load_watchlist(filepath: str = WATCHLIST_FILE) -> list:
    """
    Load watchlist entries from JSON file.
    If file does not exist or fails to load, returns empty list — never crashes.
    """
    if not os.path.exists(filepath):
        return []
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
            if isinstance(data, list):
                return data
            return []
    except Exception as e:
        print(f"[FACE_WATCHLIST] Warning: Failed to load watchlist from {filepath}: {e}")
        return []


def _print_audit_log(result: dict) -> None:
    """Every match attempt (hit or miss) must print an audit log line."""
    print(
        f"[FACE_AUDIT] event_id={result.get('event_id')} "
        f"track_id={result.get('track_id')} "
        f"face_detected={result.get('face_detected')} "
        f"watchlist_match={result.get('watchlist_match')} "
        f"matched_person_id={result.get('matched_person_id')} "
        f"match_confidence={result.get('match_confidence')}"
    )


def run_face_watchlist(detection_event: dict, frame: np.ndarray) -> dict:
    """
    Runs face detection and watchlist matching on a cropped person region of a frame.

    Args:
        detection_event (dict): Detection Event dictionary containing object_class, bbox, event_id, track_id, etc.
        frame (np.ndarray): Video frame (BGR numpy array).

    Returns:
        dict: Exact dictionary schema:
            {
                "event_id": <from input>,
                "track_id": <from input>,
                "face_detected": <bool>,
                "watchlist_match": <bool>,
                "matched_person_id": <string or None>,
                "match_confidence": <float or None>,
                "face_status": <"MATCH" | "NO_MATCH" | "NO_FACE" | "SKIPPED" | "ERROR">
            }
    """
    event_id = detection_event.get("event_id") if isinstance(detection_event, dict) else None
    track_id = detection_event.get("track_id") if isinstance(detection_event, dict) else None

    result = {
        "event_id": event_id,
        "track_id": track_id,
        "face_detected": False,
        "watchlist_match": False,
        "matched_person_id": None,
        "match_confidence": None,
        "face_status": "ERROR",
    }

    try:
        if not isinstance(detection_event, dict):
            result["face_status"] = "ERROR"
            return result

        # Only process object_class == "person" — skip all others silently
        object_class = str(detection_event.get("object_class", "")).lower()
        if object_class != "person":
            result["face_status"] = "SKIPPED"
            return result

        # Frame and bbox validation
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            result["face_status"] = "ERROR"
            return result

        bbox = detection_event.get("bbox")
        if not bbox or len(bbox) != 4:
            result["face_status"] = "ERROR"
            return result

        h, w = frame.shape[:2]
        x1, y1, x2, y2 = bbox
        x1 = max(0, int(x1))
        y1 = max(0, int(y1))
        x2 = min(w, int(x2))
        y2 = min(h, int(y2))

        if x2 <= x1 or y2 <= y1:
            result["face_status"] = "NO_FACE"
            result["face_detected"] = False
            _print_audit_log(result)
            return result

        person_crop = frame[y1:y2, x1:x2]
        if person_crop.size == 0:
            result["face_status"] = "NO_FACE"
            result["face_detected"] = False
            _print_audit_log(result)
            return result

        # Minimum size check — MTCNN fails on very small crops
        if person_crop.shape[0] < 20 or person_crop.shape[1] < 20:
            result["face_status"] = "NO_FACE"
            result["face_detected"] = False
            return result

        # Convert crop to RGB PIL Image for MTCNN
        rgb_crop = cv2.cvtColor(person_crop, cv2.COLOR_BGR2RGB)
        pil_crop = Image.fromarray(rgb_crop)

        mtcnn = get_mtcnn()
        face_tensor = mtcnn(pil_crop)

        if face_tensor is None:
            result["face_status"] = "NO_FACE"
            result["face_detected"] = False
            _print_audit_log(result)
            return result

        result["face_detected"] = True

        # Extract 512-d face embedding using InceptionResnetV1
        resnet = get_resnet()
        with torch.no_grad():
            if face_tensor.dim() == 3:
                face_tensor = face_tensor.unsqueeze(0)
            embedding_tensor = resnet(face_tensor)
            embedding = embedding_tensor.detach().cpu().numpy().flatten()

        # Normalize embedding
        norm = np.linalg.norm(embedding)
        if norm > 0:
            embedding = embedding / norm

        watchlist = get_watchlist()

        best_match_id = None
        max_sim = -1.0

        for entry in watchlist:
            target_emb = np.array(entry.get("embedding", []), dtype=np.float32)
            target_norm = np.linalg.norm(target_emb)
            if target_norm > 0:
                target_emb = target_emb / target_norm
            if len(target_emb) == len(embedding):
                sim = float(np.dot(embedding, target_emb))
                if sim > max_sim:
                    max_sim = sim
                    best_match_id = entry.get("person_id")

        if max_sim >= SIMILARITY_THRESHOLD and best_match_id is not None:
            result["face_status"] = "MATCH"
            result["watchlist_match"] = True
            result["matched_person_id"] = best_match_id
            result["match_confidence"] = round(float(max_sim), 4)
        else:
            result["face_status"] = "NO_MATCH"
            result["watchlist_match"] = False
            result["matched_person_id"] = None
            result["match_confidence"] = round(float(max_sim), 4) if max_sim > -1.0 else None

        _print_audit_log(result)
        return result

    except Exception as e:
        print(f"[FACE_WATCHLIST Error] Exception in run_face_watchlist: {e}")
        traceback.print_exc()
        result["face_status"] = "ERROR"
        return result


def generate_synthetic_watchlist(filepath: str = WATCHLIST_FILE) -> None:
    """
    Creates 2 synthetic watchlist entries with random normalized 512-d embeddings,
    saves to watchlist.json, and prints confirmation.
    """
    entries = []
    for i in range(1, 3):
        vec = np.random.randn(512).astype(float)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        entries.append({
            "person_id": f"WL_{i:03d}",
            "name": f"SYNTHETIC_TEST_PERSON_{i}",
            "embedding": vec.tolist()
        })

    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(entries, f, indent=2)

    global _watchlist_cache
    _watchlist_cache = entries

    print(f"Generated synthetic watchlist with {len(entries)} entries at {filepath}")


def test_face_watchlist():
    generate_synthetic_watchlist()

    video_path = "test_video.mp4"
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"Error: Could not open test video '{video_path}'")
        return

    total_frames_target = 50
    tested_frames = 0
    match_count = 0
    no_match_count = 0
    no_face_count = 0
    error_count = 0

    print(f"\nRunning test_face_watchlist() on first {total_frames_target} frames of {video_path}...\n")

    for i in range(total_frames_target):
        ret, frame = cap.read()
        if not ret:
            break

        tested_frames += 1
        h, w = frame.shape[:2]
        mock_event = {
            "event_id": f"mock_evt_{i+1}",
            "track_id": 1,
            "object_class": "person",
            "bbox": [w // 4, h // 4, (3 * w) // 4, (3 * h) // 4],
        }

        res = run_face_watchlist(mock_event, frame)
        status = res.get("face_status")

        if status != "SKIPPED":
            print(f"Frame {i+1:02d}: status={status}, matched_person_id={res.get('matched_person_id')}, match_confidence={res.get('match_confidence')}")

        if status == "MATCH":
            match_count += 1
        elif status == "NO_MATCH":
            no_match_count += 1
        elif status == "NO_FACE":
            no_face_count += 1
        elif status == "ERROR":
            error_count += 1

    cap.release()

    print("\n========== FACE WATCHLIST TEST RESULTS ==========")
    print(f"Total frames tested: {tested_frames}")
    print(f"MATCH count: {match_count}")
    print(f"NO_MATCH count: {no_match_count}")
    print(f"NO_FACE count: {no_face_count}")
    print(f"ERROR count: {error_count}")


if __name__ == "__main__":
    test_face_watchlist()
