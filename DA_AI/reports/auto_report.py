import pandas as pd
from typing import Dict, Optional, Any
from datetime import datetime
from services.time_series import TimeSeriesAnalyzer

class ReportGenerator:
    def __init__(self, df: pd.DataFrame):
        self.df = df
        self.df['Date'] = pd.to_datetime(self.df['Date'], errors='coerce')  # ép kiểu cột Date
        self.analyzer = TimeSeriesAnalyzer(self.df)

    def generate_monthly_report(self) -> Dict[str, Any]:
        """Tạo báo cáo hàng tháng chi tiết"""

        # Làm sạch dữ liệu để tránh lỗi
        df = self.df.dropna(subset=['Revenue'])               # Bỏ dòng Revenue = NaN
        df = df[df['Revenue'] >= 0]                           # Bỏ Revenue < 0
        df = df.sort_values(by='Date')                        # Sắp xếp theo ngày tăng dần

        if len(df) < 2:
            return {"error": "Insufficient data for report"}

        # Cập nhật analyzer với df sạch
        self.analyzer = TimeSeriesAnalyzer(df)

        # Phân tích cơ bản
        current = df.iloc[-1]
        previous = df.iloc[-2]
        yoy_comparison = self._get_yoy_comparison(df)

        # Phân tích xu hướng
        decomposition = self.analyzer.decompose()

        # Tính toán các chỉ số
        try:
            revenue_change = (current['Revenue'] - previous['Revenue']) / previous['Revenue'] * 100
        except ZeroDivisionError:
            revenue_change = 0.0

        avg_revenue = df['Revenue'].mean()
        try:
            current_vs_avg = (current['Revenue'] - avg_revenue) / avg_revenue * 100
        except ZeroDivisionError:
            current_vs_avg = 0.0

        # Format ngày an toàn
        current_date = pd.to_datetime(current['Date'])
        date_str = current_date.strftime('%Y-%m')

        report = {
            "current_period": {
                "date": date_str,
                "revenue": current['Revenue'],
                "tickets": int(current['TicketCount']) if 'TicketCount' in current else 0
            },
            "comparison": {
                "month_over_month": {
                    "change_percent": round(revenue_change, 2),
                    "trend": "up" if revenue_change >= 0 else "down"
                },
                "year_over_year": yoy_comparison,
                "vs_average": {
                    "difference_percent": round(current_vs_avg, 2),
                    "status": "above" if current_vs_avg >= 0 else "below"
                }
            },
            "trend_analysis": {
                "trend_component": decomposition['trend'].dropna().tolist(),
                "seasonal_component": decomposition['seasonal'].dropna().tolist()
            },
            "text_summary": self._generate_text_summary(current, previous, revenue_change, current_vs_avg)
        }

        return report

    def _get_yoy_comparison(self, df: pd.DataFrame) -> Dict[str, Any]:
        """So sánh cùng kỳ năm trước"""
        current = df.iloc[-1]
        current_date = pd.to_datetime(current['Date'])

        last_year_date = pd.to_datetime(f"{current_date.year - 1}-{current_date.month}-01")
        yoy_data = df[df['Date'] == last_year_date]

        if yoy_data.empty or yoy_data.iloc[0]['Revenue'] == 0:
            return {"available": False}

        yoy_revenue = yoy_data.iloc[0]['Revenue']
        yoy_change = (current['Revenue'] - yoy_revenue) / yoy_revenue * 100

        return {
            "available": True,
            "change_percent": round(yoy_change, 2),
            "trend": "up" if yoy_change >= 0 else "down",
            "previous_year_revenue": yoy_revenue
        }

    def _generate_text_summary(self, current, previous, revenue_change, current_vs_avg) -> str:
        """Tạo báo cáo văn bản tự động"""
        # Ép kiểu ngày an toàn
        current_date = pd.to_datetime(current['Date'])
        previous_date = pd.to_datetime(previous['Date'])

        date_str = current_date.strftime('%B %Y')
        prev_date_str = previous_date.strftime('%B %Y')

        summary = f"Báo cáo doanh thu {date_str}:\n"
        summary += f"- Tổng doanh thu: {current['Revenue']:,.0f} VND từ {int(current['TicketCount']) if 'TicketCount' in current else 0} vé\n"

        summary += "\nSo sánh với tháng trước:\n"
        trend = "tăng" if revenue_change >= 0 else "giảm"
        summary += f"- Doanh thu {trend} {abs(round(revenue_change, 2))}% so với {prev_date_str}\n"

        if current_vs_avg >= 0:
            summary += f"- Cao hơn {round(current_vs_avg, 2)}% so với mức trung bình\n"
        else:
            summary += f"- Thấp hơn {abs(round(current_vs_avg, 2))}% so với mức trung bình\n"

        yoy = self._get_yoy_comparison(self.df)
        if yoy['available']:
            yoy_trend = "tăng" if yoy['change_percent'] >= 0 else "giảm"
            summary += f"- {yoy_trend} {abs(yoy['change_percent'])}% so với cùng kỳ năm ngoái\n"

        return summary
