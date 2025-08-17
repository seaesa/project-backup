import pandas as pd
import numpy as np
from statsmodels.tsa.seasonal import seasonal_decompose
from statsmodels.tsa.statespace.sarimax import SARIMAX
from sklearn.preprocessing import MinMaxScaler
from typing import Tuple
import warnings
warnings.filterwarnings("ignore")

class TimeSeriesAnalyzer:
    def __init__(self, df: pd.DataFrame, target_col: str = 'Revenue'):
        self.df = df.copy()
        self.target_col = target_col
        self.scaler = MinMaxScaler()

        # Chuẩn bị dữ liệu
        self._prepare_data()

    def _prepare_data(self):
        """Chuẩn bị dữ liệu chuỗi thời gian"""
        if 'Date' not in self.df.columns:
            raise ValueError("DataFrame must contain 'Date' column")

        self.df = self.df.set_index('Date').asfreq('MS')  # MS = Month Start
        self.df[self.target_col] = self.df[self.target_col].fillna(method='ffill')

        # Chuẩn hóa dữ liệu
        self.df['Scaled'] = self.scaler.fit_transform(self.df[[self.target_col]])

    def decompose(self) -> dict:
        """Phân tích thành phần thời gian"""
        result = seasonal_decompose(self.df[self.target_col], model='additive', period=12)
        return {
            'trend': result.trend,
            'seasonal': result.seasonal,
            'residual': result.resid
        }

    def train_sarima(self, order: Tuple = (1, 1, 1), seasonal_order: Tuple = (1, 1, 1, 12)) -> dict:
        """Huấn luyện mô hình SARIMA"""
        model = SARIMAX(self.df[self.target_col],
                        order=order,
                        seasonal_order=seasonal_order,
                        enforce_stationarity=False,
                        enforce_invertibility=False)

        results = model.fit(disp=False)
        return {
            'model': results,
            'aic': results.aic,
            'bic': results.bic,
            'params': results.params
        }

    def forecast(self, steps: int = 12) -> pd.DataFrame:
        """Dự báo doanh thu trong tương lai"""
        # Sử dụng SARIMA để dự báo
        sarima_result = self.train_sarima()
        forecast = sarima_result['model'].get_forecast(steps=steps)

        # Tạo DataFrame kết quả
        forecast_df = pd.DataFrame({
            'Date': forecast.predicted_mean.index,
            'Forecast': forecast.predicted_mean.values,
            'CI_Lower': forecast.conf_int().iloc[:, 0],
            'CI_Upper': forecast.conf_int().iloc[:, 1]
        })

        # Chuyển đổi về giá trị gốc
        forecast_df[['Forecast', 'CI_Lower', 'CI_Upper']] = self.scaler.inverse_transform(
            forecast_df[['Forecast', 'CI_Lower', 'CI_Upper']])

        return forecast_df

    def detect_anomalies(self) -> pd.DataFrame:
        """Phát hiện bất thường sử dụng Z-Score"""
        self.df['Rolling_Mean'] = self.df[self.target_col].rolling(window=12).mean()
        self.df['Rolling_Std'] = self.df[self.target_col].rolling(window=12).std()
        self.df['Z_Score'] = (self.df[self.target_col] - self.df['Rolling_Mean']) / self.df['Rolling_Std']

        # Đánh dấu bất thường nếu Z-Score > 3 hoặc < -3
        self.df['Anomaly'] = np.abs(self.df['Z_Score']) > 3
        return self.df[self.df['Anomaly']]