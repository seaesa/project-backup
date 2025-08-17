import joblib
import pandas as pd
from typing import Dict, Optional, Any
from services.time_series import TimeSeriesAnalyzer

class RevenuePredictor:
    def __init__(self):
        self.models = {}

    def load_model(self, branch_id: Optional[int] = None, movie_id: Optional[int] = None):
        """Tải mô hình từ file"""
        model_key = f"{branch_id}_{movie_id}" if branch_id or movie_id else "global"

        if model_key not in self.models:
            try:
                model_path = f"models/{branch_id}_{movie_id}_sarima.pkl" if branch_id or movie_id else "models/global_sarima.pkl"
                self.models[model_key] = joblib.load(model_path)
            except FileNotFoundError:
                raise ValueError(f"Model not found for branch {branch_id} and movie {movie_id}")

        return self.models[model_key]

    def predict(self, periods: int = 12, branch_id: Optional[int] = None,
                movie_id: Optional[int] = None) -> Dict[str, Any]:
        """Dự báo doanh thu"""
        # Tải mô hình
        model = self.load_model(branch_id, movie_id)

        # Tạo dự báo
        forecast = model.get_forecast(steps=periods)

        # Chuẩn bị kết quả, ép giá trị âm về 0
        predictions = forecast.predicted_mean.clip(lower=0)
        conf_int = forecast.conf_int()
        conf_int.iloc[:, 0] = conf_int.iloc[:, 0].clip(lower=0)
        conf_int.iloc[:, 1] = conf_int.iloc[:, 1].clip(lower=0)

        return {
            "predictions": predictions.tolist(),
            "confidence_intervals": {
                "lower": conf_int.iloc[:, 0].tolist(),
                "upper": conf_int.iloc[:, 1].tolist()
            },
            "dates": predictions.index.strftime('%Y-%m-%d').tolist()
        }