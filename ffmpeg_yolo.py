import subprocess
import numpy as np
import cv2
from ultralytics import YOLO

from low_light import is_low_light, enhance_low_light
from detection_event import build_detection_event, CAMERA_ID


VIDEO_SOURCE = "test_video2.mp4"

WIDTH = 640
HEIGHT = 360

enhanced_frame_count = 0

FFMPEG = r"C:\Users\shanm\Downloads\ffmpeg-9.0.1-essentials_build\ffmpeg-9.0.1-essentials_build\bin\ffmpeg.exe"

model = YOLO("yolo26n.pt")


# --------------------------------------------------
# FFmpeg command
# --------------------------------------------------

command = [
    FFMPEG,
    "-i", VIDEO_SOURCE,
    "-vf", f"scale={WIDTH}:{HEIGHT}",
    "-f", "rawvideo",
    "-pix_fmt", "bgr24",
    "-"
]


process = subprocess.Popen(
    command,
    stdout=subprocess.PIPE,
    stderr=subprocess.DEVNULL
)


# --------------------------------------------------
# Processing
# --------------------------------------------------

frame_number = 0
all_events = []

while True:

    raw_frame = process.stdout.read(WIDTH * HEIGHT * 3)

    # End of video / corrupted frame
    if len(raw_frame) != WIDTH * HEIGHT * 3:
        break

    frame = np.frombuffer(
        raw_frame,
        dtype=np.uint8
    ).reshape((HEIGHT, WIDTH, 3))

    frame_number += 1


    # --------------------------------------------------
    # Low-light detection + enhancement
    # --------------------------------------------------

    was_enhanced = False

    if is_low_light(frame):
        frame, was_enhanced = enhance_low_light(frame)

        if was_enhanced:
            enhanced_frame_count += 1


    # --------------------------------------------------
    # YOLO detection + tracking
    # --------------------------------------------------

    try:

        results = model.track(
            frame,
            persist=True,
            tracker="bytetrack.yaml",
            classes=[0, 1, 2, 3, 5, 7],
            verbose=False
        )

    except Exception as e:

        print(
            f"[frame {frame_number}] "
            f"detection failed, skipping: {e}"
        )

        continue


    result = results[0]


    # --------------------------------------------------
    # Detection Event generation
    # --------------------------------------------------

    if result.boxes.id is not None:

        boxes = result.boxes.xyxy.cpu().numpy()
        ids = result.boxes.id.cpu().numpy()
        classes = result.boxes.cls.cpu().numpy()
        confs = result.boxes.conf.cpu().numpy()

        for box, track_id, class_id, conf in zip(
            boxes,
            ids,
            classes,
            confs
        ):

            event = build_detection_event(
                track_id,
                class_id,
                conf,
                box,
                frame_number
            )

            if event is not None:
                all_events.append(event)
                print(event)


    # --------------------------------------------------
    # Visualization
    # --------------------------------------------------

    annotated_frame = result.plot()

    cv2.imshow(
        "IBVAP - Detection + Tracking",
        annotated_frame
    )


    # Press Q to stop
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break


# --------------------------------------------------
# Cleanup
# --------------------------------------------------

process.terminate()
cv2.destroyAllWindows()


# --------------------------------------------------
# Tracking diagnostics
# --------------------------------------------------

unique_track_ids = set(
    e["track_id"]
    for e in all_events
)

confidences = [
    e["confidence"]
    for e in all_events
]

low_conf_count = sum(
    1 for c in confidences
    if c < 0.5
)


# --------------------------------------------------
# Results
# --------------------------------------------------

print("\n========== IBVAP RESULTS ==========")

print(
    f"Total frames processed: "
    f"{frame_number}"
)

print(
    f"Total Detection Events: "
    f"{len(all_events)}"
)

print(
    f"Unique track IDs seen: "
    f"{len(unique_track_ids)}"
)


# Avoid division by zero
if frame_number > 0:

    print(
        f"Avg events per frame: "
        f"{len(all_events) / frame_number:.2f}"
    )

    print(
        f"Frames enhanced: "
        f"{enhanced_frame_count} "
        f"({100 * enhanced_frame_count / frame_number:.1f}%)"
    )

else:

    print("Avg events per frame: 0.00")
    print("Frames enhanced: 0 (0.0%)")


if len(all_events) > 0:

    print(
        f"Events with confidence < 0.5: "
        f"{low_conf_count} "
        f"({100 * low_conf_count / len(all_events):.1f}%)"
    )

    print(
        f"Min/Max confidence: "
        f"{min(confidences):.3f} / "
        f"{max(confidences):.3f}"
    )

else:

    print(
        "Events with confidence < 0.5: 0 (0.0%)"
    )

    print(
        "Min/Max confidence: No detections"
    )


print(
    f"\nTotal Detection Events generated: "
    f"{len(all_events)}"
)

print(
    f"Frames enhanced: "
    f"{enhanced_frame_count}"
)