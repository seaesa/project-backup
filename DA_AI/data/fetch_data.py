import pandas as pd
from datetime import datetime
from typing import Optional
from config.db_config import get_connection

def fetch_revenue_data(branch_id: Optional[int] = None,
                       movie_id: Optional[int] = None,
                       start_date: Optional[str] = None,
                       end_date: Optional[str] = None,
                       frequency: str = 'monthly') -> pd.DataFrame:
    """
    Lấy dữ liệu doanh thu từ database với các filter tùy chọn.

    Args:
        branch_id: ID chi nhánh
        movie_id: ID phim
        start_date: Ngày bắt đầu (YYYY-MM-DD)
        end_date: Ngày kết thúc (YYYY-MM-DD)
        frequency: 'daily', 'weekly' hoặc 'monthly'

    Returns:
        DataFrame chứa dữ liệu doanh thu
    """
    conn = get_connection()

    # Chọn SELECT và GROUP BY tương ứng với tần suất
    if frequency == 'daily':
        select_date = "CAST(t.CreatedAt AS DATE) AS Date"
        group_by = "CAST(t.CreatedAt AS DATE)"
    elif frequency == 'weekly':
        select_date = "DATEPART(YEAR, t.CreatedAt) AS Year, DATEPART(WEEK, t.CreatedAt) AS Week"
        group_by = "DATEPART(YEAR, t.CreatedAt), DATEPART(WEEK, t.CreatedAt)"
    else:  # monthly
        select_date = "YEAR(t.CreatedAt) AS Year, MONTH(t.CreatedAt) AS Month"
        group_by = "YEAR(t.CreatedAt), MONTH(t.CreatedAt)"

    query = f"""
        SELECT 
            {select_date},
            SUM(t.TotalPrice) AS Revenue,
            COUNT(t.TicketID) AS TicketCount,
            sp.BranchID,
            sp.MovieID,
            b.Name AS BranchName,
            m.Title AS MovieTitle
        FROM Ticket t
        INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        INNER JOIN Branch b ON sp.BranchID = b.BranchID
        INNER JOIN Movie m ON sp.MovieID = m.MovieID
        WHERE t.Status = N'Confirmed'
    """

    # Thêm điều kiện lọc
    conditions = []
    if start_date:
        conditions.append(f"t.CreatedAt >= '{start_date}'")
    if end_date:
        conditions.append(f"t.CreatedAt <= '{end_date}'")
    if branch_id:
        conditions.append(f"sp.BranchID = {branch_id}")
    if movie_id:
        conditions.append(f"sp.MovieID = {movie_id}")

    if conditions:
        query += " AND " + " AND ".join(conditions)

    query += f"""
        GROUP BY {group_by}, sp.BranchID, sp.MovieID, b.Name, m.Title
        ORDER BY {group_by}
    """

    try:
        df = pd.read_sql(query, conn)

        if df.empty:
            raise Exception("Không có dữ liệu phù hợp với bộ lọc.")

        # === Xử lý cột ngày/thời gian ===
        if frequency == 'monthly':
            df['Date'] = pd.to_datetime(df['Year'].astype(str) + '-' + df['Month'].astype(str) + '-01')
        elif frequency == 'weekly':
            df['Date'] = df.apply(lambda x: datetime.strptime(f"{int(x['Year'])}-{int(x['Week'])}-1", "%Y-%W-%w"), axis=1)
        # daily thì đã có Date từ SQL rồi

        # === Loại bỏ trùng Date (quan trọng nhất) ===
        if df['Date'].duplicated().any():
            print("[INFO] Có giá trị Date trùng nhau. Tiến hành gộp nhóm lại theo Date.")

            df = df.groupby('Date').agg({
                'Revenue': 'sum',
                'TicketCount': 'sum',
                'BranchID': 'first',
                'MovieID': 'first',
                'BranchName': 'first',
                'MovieTitle': 'first'
            }).reset_index()

        df = df.sort_values('Date')
        return df

    except Exception as e:
        raise Exception(f"Error fetching data: {str(e)}")

    finally:
        conn.close()
