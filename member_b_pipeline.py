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

VIDEO_SOURCE = "test_video2.mp4"
WIDTH = 640
HEIGHT = 360
FFMPEG = r"D:\ffmpeg-9.0.1-essentials_build\ffmpeg-9.0.1-essentials_build\bin\ffmpeg.exe"
if not os.path.exists(FFMPEG):
    FFMPEG = "ffmpeg"


def run_pipeline(video_source: str = VIDEO_SOURCE):
    """
    Runs Member A's ingestion pipeline (FFmpeg -> YOLO -> ByteTrack -> Detection Events)
    and Member B's sequential alert detection pipeline (ANPR -> Face Watchlist -> Suspicious Activity).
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

    print(f"Starting Member B Pipeline on '{video_source}'...\n")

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
            continue

        if not results or len(results) == 0:
            continue

        result = results[0]

        if result.boxes is not None and result.boxes.id is not None:
            boxes = result.boxes.xyxy.cpu().numpy()
            ids = result.boxes.id.cpu().numpy()
            classes = result.boxes.cls.cpu().numpy()
            confs = result.boxes.conf.cpu().numpy()

            for box, track_id, class_id, conf in zip(boxes, ids, classes, confs):
                event = build_detection_event(track_id, class_id, conf, box, frame_number)
                if event is None:
                    continue

                detection_events_processed += 1

                # 1. ANPR Module
                try:
                    anpr_res = run_anpr(event, frame)
                    if isinstance(anpr_res, dict) and anpr_res.get("anpr_status") == "SUCCESS":
                        alert = build_anpr_alert(event, anpr_res, CAMERA_ID)
                        if alert:
                            all_alerts.append(alert)
                            anpr_alerts_count += 1
                            print(f"[ALERT] rule={alert['rule']} severity={alert['severity']} track={alert['involved_tracks']} reason={alert['reason']}")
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
                except Exception as e:
                    print(f"[PIPELINE Warning] Suspicious Activity failed on event {event.get('event_id')}: {e}")

    # Cleanup
    process.terminate()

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
