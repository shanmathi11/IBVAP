import os
import sys
import subprocess
import traceback
import cv2
import numpy as np
from ultralytics import YOLO

from detection_event import build_detection_event, CAMERA_ID
from low_light import is_low_light, enhance_low_light
from anpr import run_anpr
from face_watchlist import run_face_watchlist
from suspicious_activity import update as sa_update
from alert import build_anpr_alert, build_face_alert, build_suspicious_activity_alert

VIDEO_SOURCE = "test_video.mp4"
WIDTH = 640
HEIGHT = 360
FFMPEG = r"D:\ffmpeg-9.0.1-essentials_build\ffmpeg-9.0.1-essentials_build\bin\ffmpeg.exe"
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"


def get_rule_color(rule: str):
    """Returns BGR color tuple for active alert text based on rule type."""
    if rule == "FACE_MATCH":
        return (0, 0, 255)       # RED
    elif rule == "FENCE_APPROACH":
        return (0, 165, 255)     # ORANGE
    elif rule == "LOITERING":
        return (0, 255, 255)     # YELLOW
    elif rule == "GROUPING":
        return (255, 255, 0)     # CYAN
    elif rule == "ANPR":
        return (255, 255, 255)   # WHITE
    return (255, 255, 255)       # Default WHITE


def run_pipeline(video_source: str = VIDEO_SOURCE):
    """
    Runs the full Member B pipeline with a live OpenCV display window showing
    annotated bounding boxes, active alerts, ANPR plates, and HUD in real-time.
    """
    if not os.path.exists(video_source):
        print(f"[PIPELINE Error] Video source '{video_source}' not found.")
        return

    model = YOLO("yolo26n.pt")

    command = [
        FFMPEG,
        "-i", video_source,
        "-vf", f"scale={WIDTH}:{HEIGHT}",
        "-f", "rawvideo",
        "-pix_fmt", "bgr24",
        "-"
    ]

    try:
        process = subprocess.Popen(
            command,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL
        )
    except Exception as e:
        print(f"[PIPELINE Error] Failed to launch FFmpeg process: {e}")
        return

    frame_number = 0
    detection_events_processed = 0
    all_alerts = []

    anpr_alerts_count = 0
    face_alerts_count = 0
    loitering_alerts_count = 0
    fence_alerts_count = 0
    grouping_alerts_count = 0

    # Visualization state tracking
    active_alerts = []          # list of dicts: {"text": str, "rule": str, "expiry": int}
    face_matched_tracks = {}    # track_id -> expiry_frame (60 frames)
    track_plates = {}           # track_id -> {"plate_text": str, "confidence": float, "expiry": int}

    window_name = "IBVAP Member B Surveillance Pipeline"
    cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)
    cv2.resizeWindow(window_name, WIDTH, HEIGHT)

    print(f"Starting Visualized Member B Pipeline on '{video_source}'...\n")
    print("Controls: Press 'q' to quit, 's' to save current frame snapshot.\n")

    while True:
        raw_frame = process.stdout.read(WIDTH * HEIGHT * 3)
        if len(raw_frame) != WIDTH * HEIGHT * 3:
            break

        frame = np.frombuffer(raw_frame, dtype=np.uint8).reshape((HEIGHT, WIDTH, 3))
        frame_number += 1

        # Low-light detection + enhancement
        if is_low_light(frame):
            frame, _ = enhance_low_light(frame)

        # YOLO detection + ByteTrack tracking
        results = None
        try:
            results = model.track(
                frame,
                persist=True,
                tracker="bytetrack.yaml",
                classes=[0, 1, 2, 3, 5, 7],
                verbose=False
            )
        except Exception as e:
            print(f"[frame {frame_number}] YOLO tracking failed: {e}")

        # Clone frame for annotations
        vis_frame = frame.copy()

        current_frame_boxes = []

        if results and len(results) > 0 and results[0].boxes is not None and results[0].boxes.id is not None:
            boxes = results[0].boxes.xyxy.cpu().numpy()
            ids = results[0].boxes.id.cpu().numpy()
            classes = results[0].boxes.cls.cpu().numpy()
            confs = results[0].boxes.conf.cpu().numpy()

            for box, track_id, class_id, conf in zip(boxes, ids, classes, confs):
                track_id_int = int(track_id)
                event = build_detection_event(track_id_int, int(class_id), float(conf), box, frame_number)
                if event is None:
                    continue

                detection_events_processed += 1
                obj_class = str(event.get("object_class", "unknown")).lower()
                current_frame_boxes.append({
                    "box": [int(b) for b in box],
                    "track_id": track_id_int,
                    "object_class": obj_class,
                    "confidence": float(conf)
                })

                # 1. ANPR Module
                try:
                    anpr_res = run_anpr(event, frame)
                    if isinstance(anpr_res, dict) and anpr_res.get("anpr_status") == "SUCCESS":
                        alert = build_anpr_alert(event, anpr_res, CAMERA_ID)
                        if alert:
                            all_alerts.append(alert)
                            anpr_alerts_count += 1
                            print(f"[ALERT] rule={alert['rule']} severity={alert['severity']} track={alert['involved_tracks']} reason={alert['reason']}")

                            # Store active alert for overlay (90 frames)
                            reason_trunc = str(alert['reason'])[:60]
                            tracks_str = ",".join(map(str, alert['involved_tracks']))
                            active_alerts.append({
                                "text": f"[{alert['rule']}] T{tracks_str} {alert['severity']} - {reason_trunc}",
                                "rule": alert['rule'],
                                "expiry": frame_number + 90
                            })

                        plate_txt = anpr_res.get("plate_text", "")
                        plate_conf = anpr_res.get("plateconfidence", 0.0)
                        if plate_txt:
                            track_plates[track_id_int] = {
                                "plate_text": plate_txt,
                                "confidence": float(plate_conf) if plate_conf is not None else 0.0,
                                "expiry": frame_number + 90
                            }
                except Exception as e:
                    print(f"[PIPELINE Warning] ANPR failed on event {event.get('event_id')}: {e}")

                # 2. Face Watchlist Module
                try:
                    face_res = run_face_watchlist(event, frame)
                    if isinstance(face_res, dict) and face_res.get("face_status") == "MATCH":
                        alert = build_face_alert(event, face_res, CAMERA_ID)
                        if alert:
                            all_alerts.append(alert)
                            face_alerts_count += 1
                            print(f"[ALERT] rule={alert['rule']} severity={alert['severity']} track={alert['involved_tracks']} reason={alert['reason']}")

                            # Store active alert for overlay (90 frames)
                            reason_trunc = str(alert['reason'])[:60]
                            tracks_str = ",".join(map(str, alert['involved_tracks']))
                            active_alerts.append({
                                "text": f"[{alert['rule']}] T{tracks_str} {alert['severity']} - {reason_trunc}",
                                "rule": alert['rule'],
                                "expiry": frame_number + 90
                            })

                            # Red border indicator for 60 frames
                            face_matched_tracks[track_id_int] = frame_number + 60
                except Exception as e:
                    print(f"[PIPELINE Warning] Face Watchlist failed on event {event.get('event_id')}: {e}")

                # 3. Suspicious Activity Module
                try:
                    sa_events = sa_update(event)
                    if isinstance(sa_events, list):
                        for sa_evt in sa_events:
                            alert = build_suspicious_activity_alert(sa_evt, CAMERA_ID)
                            if alert:
                                all_alerts.append(alert)
                                r = alert.get("rule")
                                if r == "LOITERING":
                                    loitering_alerts_count += 1
                                elif r == "FENCE_APPROACH":
                                    fence_alerts_count += 1
                                elif r == "GROUPING":
                                    grouping_alerts_count += 1

                                print(f"[ALERT] rule={alert['rule']} severity={alert['severity']} track={alert['involved_tracks']} reason={alert['reason']}")

                                # Store active alert for overlay (90 frames)
                                reason_trunc = str(alert['reason'])[:60]
                                tracks_str = ",".join(map(str, alert['involved_tracks']))
                                active_alerts.append({
                                    "text": f"[{alert['rule']}] T{tracks_str} {alert['severity']} - {reason_trunc}",
                                    "rule": alert['rule'],
                                    "expiry": frame_number + 90
                                })
                except Exception as e:
                    print(f"[PIPELINE Warning] Suspicious Activity failed on event {event.get('event_id')}: {e}")

        # Render overlays (wrapped in try/except so rendering errors never crash pipeline)
        try:
            # 1. Draw Bounding Boxes and Labels
            for item in current_frame_boxes:
                x1, y1, x2, y2 = item["box"]
                tid = item["track_id"]
                obj_cls = item["object_class"]
                conf_val = item["confidence"]

                # Person -> Green (0, 255, 0), Vehicles -> Blue (255, 0, 0)
                if obj_cls == "person":
                    box_color = (0, 255, 0)
                else:
                    box_color = (255, 0, 0)

                # Check if Face Match indicator active (Red border, 4px thick)
                if face_matched_tracks.get(tid, 0) >= frame_number:
                    cv2.rectangle(vis_frame, (x1, y1), (x2, y2), (0, 0, 255), 4)
                else:
                    cv2.rectangle(vis_frame, (x1, y1), (x2, y2), box_color, 2)

                label = f"T{tid} {obj_cls} {conf_val:.2f}"
                cv2.putText(
                    vis_frame,
                    label,
                    (x1, max(15, y1 - 6)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.4,
                    box_color,
                    1,
                    cv2.LINE_AA
                )

                # ANPR Plate Text display above vehicle bbox
                if tid in track_plates and track_plates[tid]["expiry"] >= frame_number:
                    plate_info = track_plates[tid]
                    p_text = f"PLATE: {plate_info['plate_text']} ({plate_info['confidence']:.2f})"
                    font_scale = 0.45
                    thickness = 1
                    (tw, th), baseline = cv2.getTextSize(p_text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, thickness)
                    py = max(th + 4, y1 - 20)
                    # Black background box
                    cv2.rectangle(vis_frame, (x1, py - th - 4), (x1 + tw + 6, py + baseline + 2), (0, 0, 0), -1)
                    # White text
                    cv2.putText(
                        vis_frame,
                        p_text,
                        (x1 + 3, py),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        font_scale,
                        (255, 255, 255),
                        thickness,
                        cv2.LINE_AA
                    )

            # 2. Draw Active Alerts Overlay (Top-Left corner, 90 frames lifetime)
            # Prune expired alerts
            active_alerts = [a for a in active_alerts if a["expiry"] >= frame_number]
            # Show up to 6 most recent active alerts to fit screen
            alert_y = 22
            for a in active_alerts[-6:]:
                txt = a["text"]
                color = get_rule_color(a["rule"])
                # Subtle dark shadow behind text for readability
                cv2.putText(vis_frame, txt, (11, alert_y + 1), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 0), 2, cv2.LINE_AA)
                cv2.putText(vis_frame, txt, (10, alert_y), cv2.FONT_HERSHEY_SIMPLEX, 0.38, color, 1, cv2.LINE_AA)
                alert_y += 18

            # 3. Draw HUD (Top-Right corner)
            hud_x = WIDTH - 185
            hud_y = 18
            # Semi-transparent dark background for HUD
            hud_bg = vis_frame.copy()
            cv2.rectangle(hud_bg, (hud_x - 8, 5), (WIDTH - 5, 95), (0, 0, 0), -1)
            cv2.addWeighted(hud_bg, 0.6, vis_frame, 0.4, 0, vis_frame)

            hud_lines = [
                f"Frame: {frame_number}",
                f"Events: {detection_events_processed}",
                f"Alerts: {len(all_alerts)}",
                f"FACE: {face_alerts_count} | ANPR: {anpr_alerts_count}",
                f"SA: {loitering_alerts_count + fence_alerts_count + grouping_alerts_count}"
            ]
            for line in hud_lines:
                cv2.putText(vis_frame, line, (hud_x, hud_y), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 255, 128), 1, cv2.LINE_AA)
                hud_y += 16

        except Exception as render_err:
            # Skip rendering errors gracefully on that frame
            pass

        # Display frame
        cv2.imshow(window_name, vis_frame)

        # Handle keyboard controls
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            print(f"\nUser requested exit on frame {frame_number}.")
            break
        elif key == ord('s'):
            snapshot_name = f"demo_snapshot_{frame_number}.jpg"
            snapshot_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), snapshot_name)
            cv2.imwrite(snapshot_path, vis_frame)
            print(f"[SNAPSHOT] Saved current frame to '{snapshot_path}'")

    # Cleanup
    process.terminate()
    cv2.destroyAllWindows()

    print("\n========== MEMBER B PIPELINE SUMMARY ==========")
    print(f"Frames processed: {frame_number}")
    print(f"Detection Events processed: {detection_events_processed}")
    print(f"Total alerts generated: {len(all_alerts)}")
    print(f"  ANPR alerts: {anpr_alerts_count}")
    print(f"  FACE_MATCH alerts: {face_alerts_count}")
    print(f"  LOITERING alerts: {loitering_alerts_count}")
    print(f"  FENCE_APPROACH alerts: {fence_alerts_count}")
    print(f"  GROUPING alerts: {grouping_alerts_count}")


if __name__ == "__main__":
    run_pipeline()
