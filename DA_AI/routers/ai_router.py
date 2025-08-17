from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from data.fetch_data import fetch_revenue_data
from models.trainer import ModelTrainer
from models.predictor import RevenuePredictor
from reports.auto_report import ReportGenerator
from reports.suggestions import SuggestionEngine
from typing import Optional
import traceback

router = APIRouter(
    prefix="/api/ai",
    tags=["AI Analytics"],
    responses={404: {"description": "Not found"}}
)

@router.get("/train-model")
async def train_model(
        branch_id: Optional[int] = None,
        movie_id: Optional[int] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
):
    try:
        # Lấy dữ liệu
        df = fetch_revenue_data(
            branch_id=branch_id,
            movie_id=movie_id,
            start_date=start_date,
            end_date=end_date
        )

        # Huấn luyện mô hình
        trainer = ModelTrainer()
        result = trainer.train_all_models(branch_id, movie_id)

        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/predict-revenue")
async def predict_revenue(
        periods: int = 12,
        branch_id: Optional[int] = None,
        movie_id: Optional[int] = None
):
    try:
        print(f"[DEBUG] Gọi predict_revenue: periods={periods}, branch_id={branch_id}, movie_id={movie_id}")

        predictor = RevenuePredictor()
        predictions = predictor.predict(periods, branch_id, movie_id)

        print(f"[DEBUG] Dự đoán thành công: {predictions}")
        return JSONResponse(content=predictions)
    except ValueError as ve:
        print(f"[ERROR] Model not found: {ve}")
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        print(f"[ERROR] Lỗi khi predict: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/generate-report")
async def generate_report(
        branch_id: Optional[int] = None,
        movie_id: Optional[int] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
):
    try:
        df = fetch_revenue_data(
            branch_id=branch_id,
            movie_id=movie_id,
            start_date=start_date,
            end_date=end_date
        )

        if df.empty:
            raise ValueError("No data available for generating report")

        report_gen = ReportGenerator(df)
        report = report_gen.generate_monthly_report()

        return JSONResponse(content=report)
    except Exception as e:
        print("[ERROR] Lỗi khi tạo report:", e)
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/get-suggestions")
async def get_suggestions(
        branch_id: Optional[int] = None,
        movie_id: Optional[int] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None
):
    try:
        # Lấy dữ liệu
        df = fetch_revenue_data(
            branch_id=branch_id,
            movie_id=movie_id,
            start_date=start_date,
            end_date=end_date
        )

        # Tạo gợi ý
        suggestion_engine = SuggestionEngine(df)
        suggestions = suggestion_engine.generate_suggestions()

        return JSONResponse(content={"suggestions": suggestions})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))