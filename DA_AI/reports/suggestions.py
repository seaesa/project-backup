import pandas as pd
from typing import List, Dict
from services.time_series import TimeSeriesAnalyzer

class SuggestionEngine:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        self.analyzer = TimeSeriesAnalyzer(df)

    def generate_suggestions(self) -> List[Dict[str, str]]:
        """Tạo các gợi ý hành động dựa trên phân tích dữ liệu"""
        suggestions = []

        # Kiểm tra dữ liệu
        if len(self.df) < 3:
            return [{"type": "warning", "message": "Không đủ dữ liệu để phân tích"}]

        current = self.df.iloc[-1]
        previous = self.df.iloc[-2]
        avg_revenue = self.df['Revenue'].mean()

        # 1. Phân tích xu hướng
        revenue_change = (current['Revenue'] - previous['Revenue']) / previous['Revenue'] * 100
        if revenue_change < -15:
            suggestions.append({
                "type": "promotion",
                "message": f"Doanh thu giảm {abs(round(revenue_change, 2))}% so với tháng trước. Cân nhắc chạy khuyến mãi."
            })
        elif revenue_change > 20:
            suggestions.append({
                "type": "expansion",
                "message": f"Doanh thu tăng mạnh {round(revenue_change, 2)}%. Cân nhắc thêm suất chiếu hoặc nâng cấp dịch vụ."
            })

        # 2. So sánh với trung bình
        if current['Revenue'] < avg_revenue * 0.7:
            suggestions.append({
                "type": "urgent",
                "message": "Doanh thu hiện thấp hơn 30% so với trung bình. Cần hành động khẩn cấp để cải thiện."
            })

        # 3. Phân tích mùa vụ
        decomposition = self.analyzer.decompose()
        seasonal_avg = decomposition['seasonal'].mean()
        current_seasonal = decomposition['seasonal'].iloc[-1]

        if current_seasonal < seasonal_avg * 0.8:
            suggestions.append({
                "type": "seasonal",
                "message": "Đây là mùa thấp điểm. Cân nhắc chương trình đặc biệt để thu hút khách."
            })

        # 4. Phát hiện bất thường
        anomalies = self.analyzer.detect_anomalies()
        if not anomalies.empty:
            suggestions.append({
                "type": "anomaly",
                "message": f"Phát hiện {len(anomalies)} điểm bất thường trong doanh thu. Cần kiểm tra nguyên nhân."
            })

        # Gợi ý mặc định nếu không có vấn đề
        if not suggestions:
            suggestions.append({
                "type": "normal",
                "message": "Doanh thu ổn định. Tiếp tục chiến lược hiện tại."
            })

        # Thêm gợi ý cụ thể nếu có thông tin chi nhánh/phim
        if 'BranchName' in self.df.columns:
            branch_name = self.df.iloc[-1]['BranchName']
            suggestions.append({
                "type": "branch_specific",
                "message": f"Chi nhánh {branch_name} có thể cần chiến lược riêng phù hợp với địa phương."
            })

        if 'MovieTitle' in self.df.columns:
            movie_title = self.df.iloc[-1]['MovieTitle']
            suggestions.append({
                "type": "movie_specific",
                "message": f"Phim {movie_title} có thể cần điều chỉnh lịch chiếu hoặc quảng cáo thêm."
            })

        return suggestions