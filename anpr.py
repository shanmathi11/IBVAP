import os
import sys
import traceback
import cv2
import numpy as np
from ultralytics import YOLO
import easyocr

# Only process these object classes: car, motorcycle, bus, truck — skip all others silently.
ALLOWED_CLASSES = {"car", "motorcycle", "bus", "truck"}
MODEL_PATH = "plate_detector.pt"

_plate_model = None
_ocr_reader = None


def get_plate_model():
    """Lazy load the YOLO license plate detector model."""
    global _plate_model
    if _plate_model is None:
        _plate_model = YOLO(MODEL_PATH)
    return _plate_model


def get_ocr_reader():
    """Lazy load the EasyOCR reader."""
    global _ocr_reader
    if _ocr_reader is None:
        _ocr_reader = easyocr.Reader(['en'], gpu=False)
    return _ocr_reader


def run_anpr(detection_event: dict, frame: np.ndarray) -> dict:
    """
    Runs License Plate Detection and OCR on a cropped vehicle region of a frame.

    Args:
        detection_event (dict): Detection Event dictionary containing object_class, bbox, event_id, track_id, etc.
        frame (np.ndarray): Video frame (BGR numpy array).

    Returns:
        dict: Exact dictionary schema:
            {
                "event_id": <from input Detection Event>,
                "track_id": <from input Detection Event>,
                "plate_text": <string or None>,
                "plate_confidence": <float or None>,
                "ocr_raw": <raw EasyOCR result list or None>,
                "anpr_status": <"SUCCESS" | "NO_PLATE" | "OCR_FAILED" | "SKIPPED" | "ERROR">
            }
    """
    event_id = detection_event.get("event_id") if isinstance(detection_event, dict) else None
    track_id = detection_event.get("track_id") if isinstance(detection_event, dict) else None

    result = {
        "event_id": event_id,
        "track_id": track_id,
        "plate_text": None,
        "plate_confidence": None,
        "ocr_raw": None,
        "anpr_status": "ERROR",
    }

    try:
        if not isinstance(detection_event, dict):
            result["anpr_status"] = "ERROR"
            return result

        # Silent skip for non-vehicle object classes
        object_class = str(detection_event.get("object_class", "")).lower()
        if object_class not in ALLOWED_CLASSES:
            result["anpr_status"] = "SKIPPED"
            return result

        # Frame validation
        if frame is None or not isinstance(frame, np.ndarray) or frame.size == 0:
            result["anpr_status"] = "ERROR"
            return result

        bbox = detection_event.get("bbox")
        if not bbox or len(bbox) != 4:
            result["anpr_status"] = "ERROR"
            return result

        h, w = frame.shape[:2]
        x1, y1, x2, y2 = bbox
        x1 = max(0, int(x1))
        y1 = max(0, int(y1))
        x2 = min(w, int(x2))
        y2 = min(h, int(y2))

        if x2 <= x1 or y2 <= y1:
            result["anpr_status"] = "NO_PLATE"
            return result

        vehicle_crop = frame[y1:y2, x1:x2]
        if vehicle_crop.size == 0:
            result["anpr_status"] = "NO_PLATE"
            return result

        # Run plate detector YOLO model on vehicle crop
        model = get_plate_model()
        yolo_results = model(vehicle_crop, verbose=False)

        if not yolo_results or len(yolo_results) == 0:
            result["anpr_status"] = "NO_PLATE"
            return result

        boxes = yolo_results[0].boxes
        if boxes is None or len(boxes) == 0:
            result["anpr_status"] = "NO_PLATE"
            return result

        # Pick best license plate bounding box
        best_box = max(boxes, key=lambda b: float(b.conf[0]))
        px1, py1, px2, py2 = map(int, best_box.xyxy[0].tolist())

        crop_h, crop_w = vehicle_crop.shape[:2]
        px1 = max(0, px1)
        py1 = max(0, py1)
        px2 = min(crop_w, px2)
        py2 = min(crop_h, py2)

        if px2 <= px1 or py2 <= py1:
            result["anpr_status"] = "NO_PLATE"
            return result

        plate_crop = vehicle_crop[py1:py2, px1:px2]
        if plate_crop.size == 0:
            result["anpr_status"] = "NO_PLATE"
            return result

        # Run EasyOCR on plate crop
        reader = get_ocr_reader()
        ocr_results = reader.readtext(plate_crop)

        result["ocr_raw"] = ocr_results

        if not ocr_results:
            result["anpr_status"] = "OCR_FAILED"
            return result

        valid_texts = []
        valid_confs = []
        for item in ocr_results:
            if len(item) >= 2:
                text_part = str(item[1]).strip()
                if text_part:
                    valid_texts.append(text_part)
                    if len(item) >= 3:
                        try:
                            valid_confs.append(float(item[2]))
                        except (ValueError, TypeError):
                            pass

        if not valid_texts:
            result["anpr_status"] = "OCR_FAILED"
            return result

        full_text = " ".join(valid_texts)
        avg_conf = round(float(np.mean(valid_confs)), 4) if valid_confs else None

        result["plate_text"] = full_text
        result["plate_confidence"] = avg_conf
        result["anpr_status"] = "SUCCESS"
        return result

    except Exception as e:
        print(f"[ANPR Error] Exception in run_anpr: {e}")
        traceback.print_exc()
        result["anpr_status"] = "ERROR"
        return result


def test_anpr():
    video_path = "anpr_3.mp4"
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"Error: Could not open video file '{video_path}'")
        return

    total_frames_target = 50
    tested_frames = 0
    success_count = 0
    no_plate_count = 0
    ocr_failed_count = 0
    error_count = 0

    print(f"Running test_anpr() on first {total_frames_target} frames of {video_path}...\n")

    for i in range(total_frames_target):
        ret, frame = cap.read()
        if not ret:
            break

        tested_frames += 1
        h, w = frame.shape[:2]
        mock_event = {
            "event_id": f"mock_evt_{i+1}",
            "track_id": 1,
            "object_class": "car",
            "bbox": [w // 4, h // 4, (3 * w) // 4, (3 * h) // 4],
        }

        res = run_anpr(mock_event, frame)
        status = res.get("anpr_status")

        if status != "SKIPPED":
            print(f"Frame {i+1:02d}: status={status}, plate_text={res.get('plate_text')}, confidence={res.get('plate_confidence')}")

        if status == "SUCCESS":
            success_count += 1
        elif status == "NO_PLATE":
            no_plate_count += 1
        elif status == "OCR_FAILED":
            ocr_failed_count += 1
        elif status == "ERROR":
            error_count += 1

    cap.release()

    print("\n========== ANPR TEST RESULTS ==========")
    print(f"Total frames tested: {tested_frames}")
    print(f"SUCCESS count: {success_count}")
    print(f"NO_PLATE count: {no_plate_count}")
    print(f"OCR_FAILED count: {ocr_failed_count}")
    print(f"ERROR count: {error_count}")


if __name__ == "__main__":
    test_anpr()
