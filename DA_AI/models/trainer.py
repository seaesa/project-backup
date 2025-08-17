import joblib
import pandas as pd
from typing import Dict, Any

from data.fetch_data import fetch_revenue_data
from services.time_series import TimeSeriesAnalyzer
from config.db_config import get_connection

class ModelTrainer:
    def __init__(self):
        self.models = {}

    def train_all_models(self, branch_id: int = None, movie_id: int = None) -> Dict[str, Any]:
        """Huấn luyện tất cả mô hình cho từng chi nhánh/phim"""
        # Lấy dữ liệu
        df = fetch_revenue_data(branch_id=branch_id, movie_id=movie_id)

        if df.empty:
            return {"error": "No data available for training"}

        # Khởi tạo analyzer
        analyzer = TimeSeriesAnalyzer(df)

        # Huấn luyện SARIMA
        sarima_result = analyzer.train_sarima()

        # Phân tích thành phần
        decomposition = analyzer.decompose()

        # Phát hiện bất thường
        anomalies = analyzer.detect_anomalies()

        # Lưu mô hình
        model_path = f"models/{branch_id}_{movie_id}_sarima.pkl" if branch_id or movie_id else "models/global_sarima.pkl"
        joblib.dump(sarima_result['model'], model_path)

        return {
            "status": "success",
            "model_info": {
                "type": "SARIMA",
                "params": {k: float(v) if pd.notna(v) and not pd.isinf(v) else 0.0
                           for k, v in sarima_result['params'].to_dict().items()},
                "aic": float(sarima_result['aic']) if pd.notna(sarima_result['aic']) and not pd.isinf(sarima_result['aic']) else 0.0,
                "bic": float(sarima_result['bic']) if pd.notna(sarima_result['bic']) and not pd.isinf(sarima_result['bic']) else 0.0,

            },
            "decomposition": {
                "trend": decomposition['trend'].tolist(),
                "seasonal": decomposition['seasonal'].tolist(),
                "residual": decomposition['residual'].tolist()
            },
            "anomalies": anomalies.to_dict(orient='records')
        }