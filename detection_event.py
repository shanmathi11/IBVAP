import uuid
from datetime import datetime

# COCO class ids -> object_class labels, per your existing classes=[0,1,2,3,5,7]
CLASS_MAP = {
    0: "person",
    1: "bicycle",
    2: "car",
    3: "motorcycle",
    5: "bus",
    7: "truck",
}

CAMERA_ID = "CAM_TEST_01"  # ASSUMPTION — placeholder until real config exists
MIN_EVENT_CONFIDENCE = 0.5

def build_detection_event(track_id, class_id, confidence, bbox, frame_number):
    if confidence < MIN_EVENT_CONFIDENCE:
        return None  # below threshold, no event generated
    """
    Builds one canonical Detection Event per Doc 1 §8.
    Only the 9 documented fields. Nothing extra.
    """
    return {
        "event_id": str(uuid.uuid4()),
        "camera_id": CAMERA_ID,
        "timestamp": datetime.utcnow().isoformat(),
        "track_id": int(track_id),
        "object_class": CLASS_MAP.get(int(class_id), "unknown"),
        "confidence": round(float(confidence), 4),
        "bbox": [int(v) for v in bbox],  # [x1, y1, x2, y2]
        "frame_reference": frame_number,
        # E's health layer isn't wired up yet — honestly flagged, not faked
        "camera_health_status_at_capture": "UNKNOWN_NEEDS_VERIFICATION",
    }