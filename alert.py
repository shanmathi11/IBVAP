import json
import uuid
import sys

GENERIC_REASONS = {"alert fired", "suspicious activity detected", "alert", "unknown", "none", ""}


def _is_generic_reason(reason: str) -> bool:
    """Check if reason string is generic or empty."""
    if not reason or not isinstance(reason, str):
        return True
    clean = reason.strip().lower()
    return clean in GENERIC_REASONS or len(clean) < 5


def build_anpr_alert(detection_event: dict, anpr_result: dict, camera_id: str) -> dict | None:
    """
    Builds an Alert dict for successful ANPR license plate detection.
    Returns Alert if anpr_result["anpr_status"] == "SUCCESS", else None.

    severity: "LOW"
    rule: "ANPR"
    reason example: "Vehicle track 5 - plate text 'MH12AB1234' detected (confidence: 0.82)"
    """
    try:
        if not isinstance(anpr_result, dict) or anpr_result.get("anpr_status") != "SUCCESS":
            return None

        if not camera_id or not isinstance(camera_id, str):
            print("[ALERT Warning] Missing or invalid camera_id in build_anpr_alert")
            return None

        event_id = anpr_result.get("event_id") or (detection_event.get("event_id") if isinstance(detection_event, dict) else None)
        track_id = anpr_result.get("track_id") if anpr_result.get("track_id") is not None else (detection_event.get("track_id") if isinstance(detection_event, dict) else None)
        plate_text = anpr_result.get("plate_text")
        plate_confidence = anpr_result.get("plate_confidence")

        if not event_id or track_id is None or not plate_text:
            print("[ALERT Warning] Missing required fields in anpr_result/detection_event for build_anpr_alert")
            return None

        reason = f"Vehicle track {track_id} - plate text '{plate_text}' detected (confidence: {plate_confidence})"

        if _is_generic_reason(reason):
            print("[ALERT Warning] Reason string in build_anpr_alert is generic")
            return None

        return {
            "alert_id": str(uuid.uuid4()),
            "camera_id": str(camera_id),
            "severity": "LOW",
            "source_event_id": str(event_id),
            "rule": "ANPR",
            "reason": reason,
            "status": "NEW",
            "ack_state": "UNACKNOWLEDGED",
            "escalation_state": "NOT_ESCALATED",
            "involved_tracks": [int(track_id)],
            "quality_of_evidence_score": None,
        }
    except Exception as e:
        print(f"[ALERT Warning] Exception in build_anpr_alert: {e}")
        return None


def build_face_alert(detection_event: dict, face_result: dict, camera_id: str) -> dict | None:
    """
    Builds an Alert dict for face watchlist match.
    Returns Alert if face_result["face_status"] == "MATCH", else None.

    severity: "HIGH"
    rule: "FACE_MATCH"
    reason example: "Person track 3 - watchlist match on WL_001 (confidence: 0.91)"
    """
    try:
        if not isinstance(face_result, dict) or face_result.get("face_status") != "MATCH":
            return None

        if not camera_id or not isinstance(camera_id, str):
            print("[ALERT Warning] Missing or invalid camera_id in build_face_alert")
            return None

        event_id = face_result.get("event_id") or (detection_event.get("event_id") if isinstance(detection_event, dict) else None)
        track_id = face_result.get("track_id") if face_result.get("track_id") is not None else (detection_event.get("track_id") if isinstance(detection_event, dict) else None)
        matched_person_id = face_result.get("matched_person_id")
        match_confidence = face_result.get("match_confidence")

        if not event_id or track_id is None or not matched_person_id:
            print("[ALERT Warning] Missing required fields in face_result/detection_event for build_face_alert")
            return None

        reason = f"Person track {track_id} - watchlist match on {matched_person_id} (confidence: {match_confidence})"

        if _is_generic_reason(reason):
            print("[ALERT Warning] Reason string in build_face_alert is generic")
            return None

        return {
            "alert_id": str(uuid.uuid4()),
            "camera_id": str(camera_id),
            "severity": "HIGH",
            "source_event_id": str(event_id),
            "rule": "FACE_MATCH",
            "reason": reason,
            "status": "NEW",
            "ack_state": "UNACKNOWLEDGED",
            "escalation_state": "NOT_ESCALATED",
            "involved_tracks": [int(track_id)],
            "quality_of_evidence_score": None,
        }
    except Exception as e:
        print(f"[ALERT Warning] Exception in build_face_alert: {e}")
        return None


def build_suspicious_activity_alert(sa_event: dict, camera_id: str) -> dict | None:
    """
    Returns Alert from a suspicious_activity.update() output dict.
    severity: taken directly from sa_event["severity"]
    reason: taken directly from sa_event["reason"]
    source_event_id: "SA-<rule>-<track_id>-<frame_reference>"
    involved_tracks: from sa_event["involved_tracks"]
    Returns None if sa_event is malformed.
    """
    try:
        if not isinstance(sa_event, dict):
            print("[ALERT Warning] Invalid sa_event type in build_suspicious_activity_alert")
            return None

        if not camera_id or not isinstance(camera_id, str):
            print("[ALERT Warning] Missing or invalid camera_id in build_suspicious_activity_alert")
            return None

        rule = sa_event.get("rule")
        reason = sa_event.get("reason")
        severity = sa_event.get("severity")
        track_id = sa_event.get("track_id")
        frame_reference = sa_event.get("frame_reference")
        involved_tracks = sa_event.get("involved_tracks")

        if not rule or not reason or not severity or track_id is None or frame_reference is None or not involved_tracks:
            print("[ALERT Warning] Missing required fields in sa_event for build_suspicious_activity_alert")
            return None

        if _is_generic_reason(reason):
            print("[ALERT Warning] Reason string in build_suspicious_activity_alert is generic")
            return None

        source_event_id = f"SA-{rule}-{track_id}-{frame_reference}"
        clean_involved_tracks = [int(t) for t in involved_tracks]

        return {
            "alert_id": str(uuid.uuid4()),
            "camera_id": str(camera_id),
            "severity": str(severity),
            "source_event_id": source_event_id,
            "rule": str(rule),
            "reason": str(reason),
            "status": "NEW",
            "ack_state": "UNACKNOWLEDGED",
            "escalation_state": "NOT_ESCALATED",
            "involved_tracks": clean_involved_tracks,
            "quality_of_evidence_score": None,
        }
    except Exception as e:
        print(f"[ALERT Warning] Exception in build_suspicious_activity_alert: {e}")
        return None


def test_alert():
    camera_id = "CAM_TEST_01"

    # 1. Mock Detection Event
    mock_detection_evt = {
        "event_id": "evt_1001",
        "camera_id": camera_id,
        "track_id": 5,
        "object_class": "car",
        "confidence": 0.92,
        "bbox": [100, 100, 300, 300],
        "frame_reference": 42,
    }

    # 2. Mock ANPR Result
    mock_anpr = {
        "event_id": "evt_1001",
        "track_id": 5,
        "plate_text": "MH12AB1234",
        "plate_confidence": 0.82,
        "ocr_raw": [("MH12AB1234", 0.82)],
        "anpr_status": "SUCCESS",
    }

    # 3. Mock Face Result
    mock_face = {
        "event_id": "evt_1002",
        "track_id": 3,
        "face_detected": True,
        "watchlist_match": True,
        "matched_person_id": "WL_001",
        "match_confidence": 0.91,
        "face_status": "MATCH",
    }

    # 4. Mock Suspicious Activity Events
    mock_sa_loitering = {
        "track_id": 1,
        "rule": "LOITERING",
        "reason": "Track 1 has been present for 150 frames (threshold: 150) - loitering suspected",
        "frame_reference": 150,
        "involved_tracks": [1],
        "severity": "MEDIUM",
    }

    mock_sa_fence = {
        "track_id": 2,
        "rule": "FENCE_APPROACH",
        "reason": "Track 2 moving consistently toward fence zone over last 30 frames - approach detected",
        "frame_reference": 330,
        "involved_tracks": [2],
        "severity": "HIGH",
    }

    mock_sa_grouping = {
        "track_id": 10,
        "rule": "GROUPING",
        "reason": "Tracks [10, 11, 12] grouped within 150px for 20 frames - suspicious grouping",
        "frame_reference": 357,
        "involved_tracks": [10, 11, 12],
        "severity": "MEDIUM",
    }

    # Generate Alerts
    alerts = []

    anpr_alert = build_anpr_alert(mock_detection_evt, mock_anpr, camera_id)
    if anpr_alert:
        alerts.append(anpr_alert)

    face_alert = build_face_alert({"event_id": "evt_1002", "track_id": 3}, mock_face, camera_id)
    if face_alert:
        alerts.append(face_alert)

    for sa_evt in (mock_sa_loitering, mock_sa_fence, mock_sa_grouping):
        sa_alert = build_suspicious_activity_alert(sa_evt, camera_id)
        if sa_alert:
            alerts.append(sa_alert)

    print(f"Generated {len(alerts)} alerts cleanly:\n")

    for idx, alert in enumerate(alerts, 1):
        print(f"--- Alert {idx} ---")
        print(json.dumps(alert, indent=2))
        assert not _is_generic_reason(alert["reason"]), f"Generic reason found in alert: {alert}"

    print("\nConfirmation: All generated alerts passed non-generic reason check!")


if __name__ == "__main__":
    test_alert()
