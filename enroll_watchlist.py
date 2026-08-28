import os
import sys
import json
import tarfile
import traceback
import requests
import cv2
import numpy as np
import torch
from PIL import Image
from face_watchlist import get_mtcnn, get_resnet, WATCHLIST_FILE

LFW_URL = "http://vis-www.cs.umass.edu/lfw/lfw.tgz"
LFW_DIR = "lfw_data"
DEFAULT_VIDEOS = ["test_video.mp4", "test_video2.mp4"]


def cluster_embeddings(embeddings: list, threshold: float = 0.65) -> list:
    """
    Cluster a list of normalized 512-d embeddings by cosine similarity.
    Greedily assigns each embedding to the closest cluster whose centroid similarity >= threshold.
    """
    clusters = []  # list of lists of np.ndarray
    for emb in embeddings:
        best_idx = -1
        best_sim = -1.0
        for idx, cluster in enumerate(clusters):
            centroid = np.mean(cluster, axis=0)
            c_norm = np.linalg.norm(centroid)
            if c_norm > 0:
                centroid = centroid / c_norm
            sim = float(np.dot(emb, centroid))
            if sim >= threshold and sim > best_sim:
                best_sim = sim
                best_idx = idx

        if best_idx != -1:
            clusters[best_idx].append(emb)
        else:
            clusters.append([emb])
    return clusters


def enroll_from_videos(video_paths: list = None) -> list:
    """
    SOURCE 1 — Video enrollment:
    Extract face embeddings from videos, cluster them, and return watchlist entries.
    """
    if video_paths is None:
        video_paths = DEFAULT_VIDEOS

    mtcnn = get_mtcnn()
    resnet = get_resnet()
    enrolled_entries = []

    for video_path in video_paths:
        if not os.path.exists(video_path):
            print(f"[VIDEO_ENROLLMENT Warning] Video file '{video_path}' not found. Skipping.")
            continue

        try:
            cap = cv2.VideoCapture(video_path)
            if not cap.isOpened():
                print(f"[VIDEO_ENROLLMENT Warning] Could not open video '{video_path}'. Skipping.")
                continue

            print(f"[VIDEO_ENROLLMENT] Processing video '{video_path}'...")
            video_embeddings = []
            frame_idx = 0
            sampled_count = 0

            while True:
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx % 5 == 0:
                    sampled_count += 1
                    if sampled_count > 500:
                        break

                    try:
                        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                        pil_img = Image.fromarray(rgb_frame)

                        # Run MTCNN on full frame
                        face_tensor, prob = mtcnn(pil_img, return_prob=True)
                        if face_tensor is not None and prob is not None and float(prob) >= 0.95:
                            with torch.no_grad():
                                if face_tensor.dim() == 3:
                                    face_tensor = face_tensor.unsqueeze(0)
                                embedding_tensor = resnet(face_tensor)
                                embedding = embedding_tensor.detach().cpu().numpy().flatten().astype(np.float32)

                            norm = np.linalg.norm(embedding)
                            if norm > 0:
                                embedding = embedding / norm
                                video_embeddings.append(embedding)
                    except Exception as frame_err:
                        pass

                frame_idx += 1

            cap.release()

            if len(video_embeddings) == 0:
                print(f"[VIDEO_ENROLLMENT] No faces with confidence >= 0.95 found in '{video_path}'. Skipping.")
                continue

            # Cluster embeddings
            clusters = cluster_embeddings(video_embeddings, threshold=0.65)

            # Keep only clusters with >= 5 embeddings
            valid_clusters = [c for c in clusters if len(c) >= 5]
            video_stem = os.path.splitext(os.path.basename(video_path))[0]

            for n, cluster in enumerate(valid_clusters, 1):
                avg_emb = np.mean(cluster, axis=0)
                norm = np.linalg.norm(avg_emb)
                if norm > 0:
                    avg_emb = avg_emb / norm

                entry = {
                    "person_id": f"VID_{video_stem}_PERSON_{n}",
                    "name": f"ENROLLED_FROM_VIDEO_{video_stem}_PERSON_{n}",
                    "embedding": [round(float(x), 6) for x in avg_emb],
                    "source": "video_enrollment",
                    "enrollment_frame_count": len(cluster)
                }
                enrolled_entries.append(entry)

            print(f"[VIDEO_ENROLLMENT] '{video_path}': Found {len(video_embeddings)} face frames -> {len(valid_clusters)} valid clusters.")

        except Exception as e:
            print(f"[VIDEO_ENROLLMENT Warning] Exception processing '{video_path}': {e}. Skipping.")

    return enrolled_entries


def enroll_from_lfw(url: str = LFW_URL, extract_dir: str = LFW_DIR) -> list:
    """
    SOURCE 2 — LFW enrollment:
    Download LFW dataset, select first 5 people with >= 10 images, and return watchlist entries.
    """
    mtcnn = get_mtcnn()
    resnet = get_resnet()
    enrolled_entries = []

    try:
        os.makedirs(extract_dir, exist_ok=True)
        tgz_path = os.path.join(extract_dir, "lfw.tgz")

        # Check if already extracted
        extracted_root = extract_dir
        if os.path.exists(os.path.join(extract_dir, "lfw")) and os.path.isdir(os.path.join(extract_dir, "lfw")):
            extracted_root = os.path.join(extract_dir, "lfw")

        has_extracted_data = any(os.path.isdir(os.path.join(extracted_root, d)) for d in os.listdir(extracted_root)) if os.path.exists(extracted_root) else False

        if not has_extracted_data:
            if not os.path.exists(tgz_path):
                print(f"[LFW] Downloading LFW dataset from {url}...")
                try:
                    response = requests.get(url, stream=True, timeout=(10, 60))
                    response.raise_for_status()
                    with open(tgz_path, "wb") as f:
                        for chunk in response.iter_content(chunk_size=1024 * 1024):
                            if chunk:
                                f.write(chunk)
                    print("[LFW] Download complete.")
                except Exception as dl_err:
                    print(f"[LFW Warning] LFW download failed: {dl_err}. Skipping LFW source.")
                    return []

            print(f"[LFW] Extracting {tgz_path} to {extract_dir}...")
            try:
                with tarfile.open(tgz_path, "r:gz") as tar:
                    tar.extractall(path=extract_dir)
                print("[LFW] Extraction complete.")
            except Exception as ex_err:
                print(f"[LFW Warning] LFW extraction failed: {ex_err}. Skipping LFW source.")
                return []

        # Find extracted directory root
        if os.path.exists(os.path.join(extract_dir, "lfw")) and os.path.isdir(os.path.join(extract_dir, "lfw")):
            extracted_root = os.path.join(extract_dir, "lfw")
        else:
            extracted_root = extract_dir

        candidates = []
        if os.path.exists(extracted_root):
            for item in os.listdir(extracted_root):
                person_dir = os.path.join(extracted_root, item)
                if os.path.isdir(person_dir):
                    imgs = [f for f in os.listdir(person_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
                    if len(imgs) >= 10:
                        candidates.append((item, person_dir, imgs))

        # Select first 5 people alphabetically
        candidates = sorted(candidates, key=lambda x: x[0])[:5]

        for person_name, person_dir, img_files in candidates:
            person_embeddings = []
            for img_file in img_files:
                img_path = os.path.join(person_dir, img_file)
                bgr = cv2.imread(img_path)
                if bgr is None:
                    continue

                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                pil_img = Image.fromarray(rgb)

                try:
                    face_tensor, prob = mtcnn(pil_img, return_prob=True)
                    if face_tensor is not None:
                        with torch.no_grad():
                            if face_tensor.dim() == 3:
                                face_tensor = face_tensor.unsqueeze(0)
                            embedding_tensor = resnet(face_tensor)
                            embedding = embedding_tensor.detach().cpu().numpy().flatten().astype(np.float32)

                        norm = np.linalg.norm(embedding)
                        if norm > 0:
                            embedding = embedding / norm
                            person_embeddings.append(embedding)
                except Exception:
                    pass

            if len(person_embeddings) > 0:
                avg_emb = np.mean(person_embeddings, axis=0)
                norm = np.linalg.norm(avg_emb)
                if norm > 0:
                    avg_emb = avg_emb / norm

                entry = {
                    "person_id": f"LFW_{person_name}",
                    "name": person_name,
                    "embedding": [round(float(x), 6) for x in avg_emb],
                    "source": "lfw_enrollment",
                    "enrollment_frame_count": len(person_embeddings)
                }
                enrolled_entries.append(entry)

    except Exception as e:
        print(f"[LFW Warning] Failed to process LFW enrollment: {e}. Skipping LFW source.")

    return enrolled_entries


def enroll_watchlist(
    video_paths: list = None,
    lfw_extract_dir: str = LFW_DIR,
    output_file: str = WATCHLIST_FILE
) -> list:
    """
    Main enrollment routine:
    Extracts embeddings from video footage and LFW, merges them, and saves to watchlist.json.
    """
    if video_paths is None:
        video_paths = DEFAULT_VIDEOS

    video_entries = enroll_from_videos(video_paths)
    lfw_entries = enroll_from_lfw(extract_dir=lfw_extract_dir)

    merged_watchlist = video_entries + lfw_entries

    try:
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(merged_watchlist, f, indent=2)
    except Exception as e:
        print(f"[ENROLLMENT Error] Failed to write watchlist file to '{output_file}': {e}")

    print("========== ENROLLMENT SUMMARY ==========")
    print(f"Video enrolled persons: {len(video_entries)}")
    print(f"LFW enrolled persons: {len(lfw_entries)}")
    print(f"Total watchlist entries: {len(merged_watchlist)}")
    print(f"Watchlist saved to: {os.path.abspath(output_file)}")

    return merged_watchlist


def verify_watchlist(filepath: str = WATCHLIST_FILE):
    """
    Verifies that the generated watchlist.json contains valid 512-d normalized embeddings.
    """
    enroll_watchlist(output_file=filepath)

    if not os.path.exists(filepath):
        print(f"Error: Watchlist file '{filepath}' does not exist.")
        return

    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)

    print(f"\n--- Verifying Watchlist ({len(data)} entries) ---")
    for entry in data:
        pid = entry.get("person_id")
        name = entry.get("name")
        source = entry.get("source")
        count = entry.get("enrollment_frame_count")
        emb = np.array(entry.get("embedding", []), dtype=np.float32)
        shape = emb.shape
        norm = float(np.linalg.norm(emb))
        print(f"person_id: {pid} | name: {name} | source: {source} | frames: {count} | shape: {shape} | L2 norm: {norm:.4f}")
        assert len(emb) == 512, f"Embedding length {len(emb)} != 512"
        assert abs(norm - 1.0) < 1e-3, f"L2 norm {norm} is not approximately 1.0"

    print("Verification complete: All embeddings are 512-d and normalized (L2 norm ~ 1.0).\n")


if __name__ == "__main__":
    verify_watchlist()
