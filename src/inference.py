import sys
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
MODELS_DIR = ROOT / "models"
sys.path.insert(0, str(MODELS_DIR))

from predictor import DeliveryETA


def predict_eta(pickup: str, pu: int, du: int) -> float:
    model = DeliveryETA(MODELS_DIR)
    frame = pd.DataFrame({"pickup": [pickup], "pu": [pu], "du": [du]})
    return float(model.predict(frame)[0])


if __name__ == "__main__":
    eta = predict_eta("2026-08-15 08:30:00", pu=161, du=230)
    print(f"Predicted transit ETA: {eta:.2f} minutes")
