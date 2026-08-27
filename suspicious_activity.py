import math
import traceback

# Configurable constants (top of file)
LOITERING_DURATION_FRAMES = 150  # ~5s at 30fps
FENCE_ZONE = [0, 0, 640, 100]  # [x1,y1,x2,y2] — top strip of frame, configurable
FENCE_APPROACH_MIN_FRAMES = 30
GROUPING_RADIUS_PX = 150
GROUPING_MIN_TRACKS = 3
GROUPING_MIN_FRAMES = 20
HISTORY_MAX_FRAMES = 500  # evict oldest entries beyond this per track

# Internal track history and firing state
_track_history: dict[int, list] = {}
_loitering_fired: set[int] = set()
_fence_fired: set[int] = set()

# Grouping internal state
_group_consecutive_frames: dict[frozenset[int], int] = {}
_group_last_fired: dict[frozenset[int], int] = {}
_active_triggered_groups: set[frozenset[int]] = set()

# Active track positions: track_id -> {"frame": int, "center": (float, float)}
_active_positions: dict[int, dict] = {}


def reset_state() -> None:
    """Reset internal state (useful for testing)."""
    global _track_history, _loitering_fired, _fence_fired
    global _group_consecutive_frames, _group_last_fired, _active_triggered_groups, _active_positions
    _track_history.clear()
    _loitering_fired.clear()
    _fence_fired.clear()
    _group_consecutive_frames.clear()
    _group_last_fired.clear()
    _active_triggered_groups.clear()
    _active_positions.clear()


def update(detection_event: dict) -> list[dict]:
    """
    Feed one Detection Event into the rule engine.
    Returns a list of zero or more suspicious activity dicts (one per rule that fired).
    Returns empty list if no rule fires.
    Never raises — all exceptions caught internally.
    """
    alerts = []
    try:
        if not isinstance(detection_event, dict):
            return []

        if "track_id" not in detection_event or "bbox" not in detection_event or "frame_reference" not in detection_event:
            return []

        track_id = int(detection_event["track_id"])
        bbox = [int(v) for v in detection_event["bbox"]]
        frame_ref = int(detection_event["frame_reference"])
        object_class = str(detection_event.get("object_class", "unknown"))

        if len(bbox) != 4:
            return []

        cx = (bbox[0] + bbox[2]) / 2.0
        cy = (bbox[1] + bbox[3]) / 2.0
        center = (cx, cy)

        # 1. Update track history
        if track_id not in _track_history:
            _track_history[track_id] = []

        _track_history[track_id].append({
            "frame_reference": frame_ref,
            "bbox": bbox,
            "center": center,
            "object_class": object_class,
        })

        if len(_track_history[track_id]) > HISTORY_MAX_FRAMES:
            _track_history[track_id] = _track_history[track_id][-HISTORY_MAX_FRAMES:]

        _active_positions[track_id] = {
            "frame": frame_ref,
            "center": center,
        }

        history = _track_history[track_id]

        # -------------------------------------------------------------
        # Rule 1 — Loitering:
        # A track has been present continuously for >= LOITERING_DURATION_FRAMES frames.
        # Fire once per track.
        # -------------------------------------------------------------
        if track_id not in _loitering_fired and len(history) >= LOITERING_DURATION_FRAMES:
            _loitering_fired.add(track_id)
            alerts.append({
                "track_id": track_id,
                "rule": "LOITERING",
                "reason": f"Track {track_id} has been present for {len(history)} frames (threshold: {LOITERING_DURATION_FRAMES}) - loitering suspected",
                "frame_reference": frame_ref,
                "involved_tracks": [track_id],
                "severity": "MEDIUM",
            })

        # -------------------------------------------------------------
        # Rule 2 — Trajectory toward fence:
        # Bbox center has been moving consistently toward FENCE_ZONE over last FENCE_APPROACH_MIN_FRAMES frames.
        # "Consistently" = average y-velocity is negative (moving upward toward top of frame).
        # Fire once per approach event (reset after firing).
        # -------------------------------------------------------------
        if len(history) >= FENCE_APPROACH_MIN_FRAMES:
            recent = history[-FENCE_APPROACH_MIN_FRAMES:]
            y_first = recent[0]["center"][1]
            y_last = recent[-1]["center"][1]
            dy = y_last - y_first

            # Average y-velocity negative (upward displacement towards fence)
            if dy < -10:
                if track_id not in _fence_fired:
                    _fence_fired.add(track_id)
                    alerts.append({
                        "track_id": track_id,
                        "rule": "FENCE_APPROACH",
                        "reason": f"Track {track_id} moving consistently toward fence zone over last {len(recent)} frames - approach detected",
                        "frame_reference": frame_ref,
                        "involved_tracks": [track_id],
                        "severity": "HIGH",
                    })
            else:
                # Reset eligibility when no longer approaching fence
                _fence_fired.discard(track_id)

        # -------------------------------------------------------------
        # Rule 3 — Grouping:
        # At least GROUPING_MIN_TRACKS distinct track IDs within GROUPING_RADIUS_PX
        # of each other, sustained for GROUPING_MIN_FRAMES consecutive frames.
        # -------------------------------------------------------------
        current_active = {
            tid: pos["center"]
            for tid, pos in _active_positions.items()
            if abs(frame_ref - pos["frame"]) <= 2
        }

        active_tids = sorted(list(current_active.keys()))
        current_groups = []

        # Find all groups of size >= GROUPING_MIN_TRACKS where all pairs are within GROUPING_RADIUS_PX
        if len(active_tids) >= GROUPING_MIN_TRACKS:
            # Build connected components of tracks within GROUPING_RADIUS_PX
            visited = set()
            for tid in active_tids:
                if tid not in visited:
                    component = []
                    queue = [tid]
                    visited.add(tid)
                    while queue:
                        curr = queue.pop(0)
                        component.append(curr)
                        p1 = current_active[curr]
                        for other_tid in active_tids:
                            if other_tid not in visited:
                                p2 = current_active[other_tid]
                                if math.hypot(p1[0] - p2[0], p1[1] - p2[1]) <= GROUPING_RADIUS_PX:
                                    visited.add(other_tid)
                                    queue.append(other_tid)
                    if len(component) >= GROUPING_MIN_TRACKS:
                        current_groups.append(frozenset(component))

        # Update consecutive frame counters for groups
        active_group_keys = set(current_groups)
        for g_key in active_group_keys:
            _group_consecutive_frames[g_key] = _group_consecutive_frames.get(g_key, 0) + 1
            duration = _group_consecutive_frames[g_key]

            if duration >= GROUPING_MIN_FRAMES:
                last_fired = _group_last_fired.get(g_key, -999)
                if (frame_ref - last_fired) >= 60:
                    _group_last_fired[g_key] = frame_ref
                    _active_triggered_groups.add(g_key)
                    involved = sorted(list(g_key))
                    alerts.append({
                        "track_id": track_id if track_id in g_key else involved[0],
                        "rule": "GROUPING",
                        "reason": f"Tracks {involved} grouped within {GROUPING_RADIUS_PX}px for {duration} frames - suspicious grouping",
                        "frame_reference": frame_ref,
                        "involved_tracks": involved,
                        "severity": "MEDIUM",
                    })


        # -------------------------------------------------------------
        # Splitting Observation (log only, do not generate alert dict):
        # When a group that previously triggered Rule 3 disperses (tracks move > GROUPING_RADIUS_PX apart)
        # -------------------------------------------------------------
        triggered_list = list(_active_triggered_groups)
        for g_key in triggered_list:
            members = sorted(list(g_key))
            dispersed = False

            # Check if any member is inactive or distance between members > GROUPING_RADIUS_PX
            for m in members:
                if m not in current_active:
                    dispersed = True
                    break

            if not dispersed:
                for i in range(len(members)):
                    for j in range(i + 1, len(members)):
                        p1 = current_active[members[i]]
                        p2 = current_active[members[j]]
                        if math.hypot(p1[0] - p2[0], p1[1] - p2[1]) > GROUPING_RADIUS_PX:
                            dispersed = True
                            break
                    if dispersed:
                        break

            if dispersed:
                print(f"[SPLIT_OBSERVED] frame={frame_ref} tracks={members}")
                _active_triggered_groups.discard(g_key)
                _group_consecutive_frames.pop(g_key, None)

        return alerts

    except Exception as e:
        print(f"[SUSPICIOUS_ACTIVITY Error] Exception in update(): {e}")
        traceback.print_exc()
        return []


def test_suspicious_activity():
    reset_state()
    loitering_count = 0
    fence_count = 0
    grouping_count = 0
    all_fired_events = []

    print("Running test_suspicious_activity()...\n")

    # 1. Mock sequence 1: 300 events for track_id=1 (same bbox, object_class="person") to trigger loitering
    print("--- Simulating Track 1 (Loitering) ---")
    for f in range(1, 301):
        evt = {
            "event_id": f"evt_t1_{f}",
            "track_id": 1,
            "object_class": "person",
            "bbox": [200, 200, 250, 300],
            "frame_reference": f,
        }
        res = update(evt)
        for alert in res:
            all_fired_events.append(alert)
            print(f"Fired: {alert}")
            if alert["rule"] == "LOITERING":
                loitering_count += 1
            elif alert["rule"] == "FENCE_APPROACH":
                fence_count += 1
            elif alert["rule"] == "GROUPING":
                grouping_count += 1

    # 2. Mock sequence 2: 40 events for track_id=2 with bbox moving toward FENCE_ZONE (y decreasing) to trigger fence approach
    print("\n--- Simulating Track 2 (Fence Approach) ---")
    start_frame = 301
    start_y = 400
    for step in range(40):
        f = start_frame + step
        curr_y = start_y - (step * 8)  # Moving upward from 400 down to 88
        evt = {
            "event_id": f"evt_t2_{f}",
            "track_id": 2,
            "object_class": "person",
            "bbox": [300, curr_y, 350, curr_y + 80],
            "frame_reference": f,
        }
        res = update(evt)
        for alert in res:
            all_fired_events.append(alert)
            print(f"Fired: {alert}")
            if alert["rule"] == "LOITERING":
                loitering_count += 1
            elif alert["rule"] == "FENCE_APPROACH":
                fence_count += 1
            elif alert["rule"] == "GROUPING":
                grouping_count += 1

    # 3. Mock sequence 3: 25 events each for track_ids 10, 11, 12 with bboxes within 150px of each other to trigger grouping
    print("\n--- Simulating Tracks 10, 11, 12 (Grouping) ---")
    start_frame_grp = 350
    for step in range(25):
        f = start_frame_grp + step
        # Bboxes close together around center (200, 200)
        e10 = {
            "event_id": f"evt_t10_{f}",
            "track_id": 10,
            "object_class": "person",
            "bbox": [180, 180, 210, 230],
            "frame_reference": f,
        }
        e11 = {
            "event_id": f"evt_t11_{f}",
            "track_id": 11,
            "object_class": "person",
            "bbox": [200, 190, 230, 240],
            "frame_reference": f,
        }
        e12 = {
            "event_id": f"evt_t12_{f}",
            "track_id": 12,
            "object_class": "person",
            "bbox": [190, 200, 220, 250],
            "frame_reference": f,
        }

        for evt in (e10, e11, e12):
            res = update(evt)
            for alert in res:
                all_fired_events.append(alert)
                print(f"Fired: {alert}")
                if alert["rule"] == "LOITERING":
                    loitering_count += 1
                elif alert["rule"] == "FENCE_APPROACH":
                    fence_count += 1
                elif alert["rule"] == "GROUPING":
                    grouping_count += 1

    # Simulate dispersion / split for grouping observation
    print("\n--- Simulating Group Dispersion (Split Observation) ---")
    f_split = start_frame_grp + 26
    # Track 12 moves far away (500, 500)
    e10 = {"event_id": f"evt_t10_{f_split}", "track_id": 10, "object_class": "person", "bbox": [180, 180, 210, 230], "frame_reference": f_split}
    e11 = {"event_id": f"evt_t11_{f_split}", "track_id": 11, "object_class": "person", "bbox": [200, 190, 230, 240], "frame_reference": f_split}
    e12 = {"event_id": f"evt_t12_{f_split}", "track_id": 12, "object_class": "person", "bbox": [500, 500, 550, 550], "frame_reference": f_split}

    for evt in (e10, e11, e12):
        res = update(evt)
        for alert in res:
            all_fired_events.append(alert)
            print(f"Fired: {alert}")

    print("\n========== SUSPICIOUS ACTIVITY TEST RESULTS ==========")
    print(f"Total events fired: {len(all_fired_events)}")
    print(f"LOITERING fired: {loitering_count}")
    print(f"FENCE_APPROACH fired: {fence_count}")
    print(f"GROUPING fired: {grouping_count}")


if __name__ == "__main__":
    test_suspicious_activity()
