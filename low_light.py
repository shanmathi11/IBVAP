import cv2
import numpy as np

# ASSUMPTION — starting threshold, uncalibrated against real footage yet.
# Grayscale mean below this triggers enhancement. 0-255 scale.
BRIGHTNESS_THRESHOLD = 60


def is_low_light(frame):
    """Cheap heuristic: mean grayscale brightness. Not a trained classifier."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    return float(np.mean(gray)) < BRIGHTNESS_THRESHOLD


def enhance_low_light(frame):
    """
    PLACEHOLDER enhancement — CLAHE (classical histogram equalization).
    NOT the ExDark/NightOwls/DarkFace-trained model specified in Doc 1 §13.
    Cheap, no GPU, no model file needed — real trained model is a flagged TODO.
    """
    try:
        lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)

        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        l_enhanced = clahe.apply(l)

        enhanced_lab = cv2.merge((l_enhanced, a, b))
        enhanced_frame = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)
        return enhanced_frame, True  # True = enhancement succeeded
    except Exception as e:
        # Doc 1 §6 step 3 failure behavior: fall back to raw frame, don't crash
        print(f"Low-light enhancement failed, using raw frame: {e}")
        return frame, False