import subprocess
import numpy as np
import cv2

WIDTH = 640
HEIGHT = 360

command = [
    r"C:\Users\shanm\Downloads\ffmpeg-9.0.1-essentials_build\ffmpeg-9.0.1-essentials_build\bin\ffmpeg.exe",
    "-i", "test_video.mp4",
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

while True:

    raw_frame = process.stdout.read(WIDTH * HEIGHT * 3)

    if len(raw_frame) != WIDTH * HEIGHT * 3:
        break

    frame = np.frombuffer(
        raw_frame,
        dtype=np.uint8
    ).reshape(
        (HEIGHT, WIDTH, 3)
    )

    cv2.imshow("FFmpeg Frame", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

process.terminate()
cv2.destroyAllWindows()