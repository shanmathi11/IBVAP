import cv2
from ultralytics import YOLO

model = YOLO("yolo11n.pt")

cap = cv2.VideoCapture("test_video.mp4")

video_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
video_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

print("Video size:", video_width, "x", video_height)

WINDOW_WIDTH = 900
WINDOW_HEIGHT = 600

# Two points of the virtual fence
fence_points = []

# Previous position of every tracked person
previous_positions = {}

# People who already triggered an alert
alerted_ids = set()
def calculate_risk(
    fence_crossed,
    restricted_zone=False,
    night=False,
    multiple_people=False,
    vehicle_nearby=False
):

    score = 0

    if fence_crossed:
        score += 40

    if restricted_zone:
        score += 20

    if night:
        score += 20

    if multiple_people:
        score += 10

    if vehicle_nearby:
        score += 10

    if score >= 81:
        priority = "CRITICAL"

    elif score >= 61:
        priority = "HIGH"

    elif score >= 31:
        priority = "MEDIUM"

    else:
        priority = "LOW"

    return score, priority

def draw_fence(event, x, y, flags, param):

    if event == cv2.EVENT_LBUTTONDOWN:

        original_x = int(x * video_width / WINDOW_WIDTH)
        original_y = int(y * video_height / WINDOW_HEIGHT)

        if len(fence_points) < 2:

            fence_points.append((original_x, original_y))

            print("Fence point:", original_x, original_y)


def get_side(point, line_start, line_end):

    x, y = point

    x1, y1 = line_start
    x2, y2 = line_end

    return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)


cv2.namedWindow("IBVAP", cv2.WINDOW_NORMAL)

cv2.resizeWindow(
    "IBVAP",
    WINDOW_WIDTH,
    WINDOW_HEIGHT
)

cv2.setMouseCallback(
    "IBVAP",
    draw_fence
)


while True:

    ret, frame = cap.read()

    if not ret:
        break

    # YOLO tracking
    results = model.track(
        frame,
        persist=True,
        tracker="bytetrack.yaml",
        imgsz=320,
        classes=[0, 1, 2, 3, 5, 7],
        verbose=False
    )

    # Draw fence
    if len(fence_points) == 2:

        cv2.line(
            frame,
            fence_points[0],
            fence_points[1],
            (0, 0, 255),
            4
        )

        cv2.putText(
            frame,
            "VIRTUAL FENCE",
            (
                fence_points[0][0],
                fence_points[0][1] - 10
            ),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 0, 255),
            2
        )

    elif len(fence_points) == 1:

        cv2.circle(
            frame,
            fence_points[0],
            6,
            (0, 0, 255),
            -1
        )

        cv2.putText(
            frame,
            "Click second point",
            (30, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 0, 255),
            2
        )

    else:

        cv2.putText(
            frame,
            "Click two points to create fence",
            (30, 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 0, 255),
            2
        )

    # Get tracked objects
    if results[0].boxes.id is not None:

        boxes = results[0].boxes.xyxy.cpu().numpy()

        ids = results[0].boxes.id.cpu().numpy()

        classes = results[0].boxes.cls.cpu().numpy()

        for box, track_id, class_id in zip(
            boxes,
            ids,
            classes
        ):

            x1, y1, x2, y2 = map(int, box)

            track_id = int(track_id)

            class_id = int(class_id)

            # We are mainly interested in people
            if class_id != 0:
                continue

            # Bottom-center of person's bounding box
            center_x = (x1 + x2) // 2
            bottom_y = y2

            current_position = (
                center_x,
                bottom_y
            )

            # Draw tracking point
            cv2.circle(
                frame,
                current_position,
                6,
                (0, 255, 0),
                -1
            )

            # Draw ID
            cv2.putText(
                frame,
                f"PERSON ID: {track_id}",
                (x1, y1 - 10),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2
            )

            # --------------------------------
            # FENCE CROSSING DETECTION
            # --------------------------------

            if len(fence_points) == 2:

                current_side = get_side(
                    current_position,
                    fence_points[0],
                    fence_points[1]
                )

                if track_id in previous_positions:

                    previous_side = previous_positions[track_id]

                    # Person moved from one side
                    # of the fence to the other
                    if (
                        previous_side < 0
                        and current_side >= 0
                    ) or (
                        previous_side > 0
                        and current_side <= 0
                    ):

                        if track_id not in alerted_ids:

                            # Calculate risk
score, priority = calculate_risk(
    fence_crossed=True,
    restricted_zone=True,
    night=False,
    multiple_people=False,
    vehicle_nearby=False
)

print()
print("🚨🚨🚨 INTRUSION ALERT 🚨🚨🚨")

print(
    f"Person ID {track_id} crossed the virtual fence!"
)

print(f"Risk Score: {score}")
print(f"Priority: {priority}")

                            alerted_ids.add(track_id)

                            # Display alert
                            cv2.putText(
                                frame,
                                "!!! INTRUSION ALERT !!!",
                                (30, 60),
                                cv2.FONT_HERSHEY_SIMPLEX,
                                1.1,
                                (0, 0, 255),
                                3
                            )

                previous_positions[track_id] = current_side

    # Display video
    display_frame = cv2.resize(
        frame,
        (WINDOW_WIDTH, WINDOW_HEIGHT)
    )

    cv2.imshow(
        "IBVAP",
        display_frame
    )

    key = cv2.waitKey(1) & 0xFF

    if key == ord("q"):
        break

cap.release()

cv2.destroyAllWindows()