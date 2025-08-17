package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.sql.Date;
import java.util.List;
import java.util.Map;

public interface StatisticRepository extends JpaRepository<Movie, Integer> {

    // Tổng vé bán và tổng doanh thu đã xác nhận
    @Query(value = "SELECT COUNT(TicketID) AS TotalTicketsSold, ISNULL(SUM(TotalPrice), 0) AS TotalRevenue FROM Ticket WHERE Status = N'Confirmed'", nativeQuery = true)
    Map<String, Object> getTicketSalesSummary();

    // Tổng số thành viên active
    @Query(value = "SELECT COUNT(*) AS TotalMembers FROM Membership WHERE Status = N'ACTIVE'", nativeQuery = true)
    Map<String, Object> getTotalMembers();

    @Query(value = """
        SELECT
            COUNT(TicketID) AS TotalTicketsSold,
            ISNULL(SUM(TotalPrice), 0) AS TotalRevenue
        FROM Ticket
        JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        JOIN Branch b ON sp.BranchID = b.BranchID
        WHERE CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
            AND (:branchId IS NULL OR sp.BranchID = :branchId)
        """, nativeQuery = true)
    Map<String, Object> getTodayRevenue(@Param("branchId") Integer branchId);


    // Top N thành viên theo điểm loyalty
    @Query(value = """
        SELECT TOP(:topN)
            m.MembershipID,
            m.FullName,
            m.LoyaltyPoints AS Points,
            a.AccountID
        FROM Membership m
        INNER JOIN Account a ON m.AccountID = a.AccountID
        WHERE m.Status = 'ACTIVE'
        ORDER BY m.LoyaltyPoints DESC
        """, nativeQuery = true)
    List<Map<String, Object>> getTopMembers(@Param("topN") int topN);

    // Doanh thu theo chi nhánh và khoảng thời gian
    @Query(value = """
        SELECT
            b.Name AS BranchName,
            COUNT(t.TicketID) AS TotalTickets,
            SUM(t.TotalPrice) AS TotalRevenue
        FROM Ticket t
        INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        INNER JOIN Branch b ON sp.BranchID = b.BranchID
        WHERE b.BranchID = :branchId
          AND t.CreatedAt BETWEEN :startDate AND :endDate
          AND t.Status = N'Confirmed'
        GROUP BY b.Name
        """, nativeQuery = true)
    Map<String, Object> getRevenueByBranch(@Param("branchId") int branchId,
                                           @Param("startDate") Date startDate,
                                           @Param("endDate") Date endDate);

    // Tổng doanh thu theo khoảng thời gian (khớp sp_GetTotalRevenueChain)
    @Query(value = """
        SELECT
            COUNT(TicketID) AS TotalTicketsSold,
            ISNULL(SUM(TotalPrice), 0) AS TotalRevenue
        FROM Ticket
        WHERE CAST(CreatedAt AS DATE) BETWEEN :startDate AND :endDate
        """, nativeQuery = true)
    Map<String, Object> getTotalRevenueChain(@Param("startDate") Date startDate,
                                             @Param("endDate") Date endDate);

    // Doanh thu theo tháng trong năm với khóa ngoại chi nhánh và phim là optional
    @Query(value = """
        WITH Months AS (
            SELECT 1 AS Month UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
            UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
            UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
        )
        SELECT
            m.Month,
            ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
        FROM Months m
        LEFT JOIN Ticket t ON MONTH(t.CreatedAt) = m.Month AND YEAR(t.CreatedAt) = :year
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY m.Month
        ORDER BY m.Month
        """, nativeQuery = true)
    List<Map<String, Object>> getTotalRevenueChainMonthly(@Param("year") Integer year,
                                                          @Param("branchId") Integer branchId,
                                                          @Param("movieId") Integer movieId);

    // Tổng doanh thu theo năm, giới hạn 4 năm gần nhất (cần truyền startYear và currentYear từ Java)
    @Query(value = """
        WITH Years AS (
            SELECT :startYear AS Year UNION ALL
            SELECT :startYear + 1 UNION ALL
            SELECT :startYear + 2 UNION ALL
            SELECT :currentYear
        )
        SELECT
            y.Year,
            ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
        FROM Years y
        LEFT JOIN Ticket t ON YEAR(t.CreatedAt) = y.Year
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY y.Year
        ORDER BY y.Year
        """, nativeQuery = true)
    List<Map<String, Object>> getTotalRevenueChainYearly(@Param("startYear") Integer startYear,
                                                         @Param("currentYear") Integer currentYear,
                                                         @Param("branchId") Integer branchId,
                                                         @Param("movieId") Integer movieId);

    // Giao dịch trong ngày
    @Query(value = """
    SELECT
        t.TicketID,
        a.FullName,
        t.TotalPrice,
        t.CreatedAt,
        m.Title AS MovieTitle,
        b.Name AS BranchName
    FROM Ticket t
    JOIN Account a ON t.AccountID = a.AccountID
    JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
    JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
    JOIN Movie m ON sp.MovieID = m.MovieID
    JOIN Branch b ON sp.BranchID = b.BranchID
    WHERE CAST(t.CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
    AND (:branchId IS NULL OR sp.BranchID = :branchId)
    ORDER BY t.CreatedAt DESC
    """, nativeQuery = true)
    List<Map<String, Object>> getTodayTransactions(@Param("branchId") Integer branchId);


    // Doanh thu theo ngày trong tháng (với tùy chọn chi nhánh và phim)
    @Query(value = """
        WITH Dates AS (
            SELECT CAST(DATEFROMPARTS(:year, :month, 1) AS DATE) AS DateValue
            UNION ALL
            SELECT DATEADD(DAY, 1, DateValue)
            FROM Dates
            WHERE MONTH(DATEADD(DAY, 1, DateValue)) = :month
        )
        SELECT
            d.DateValue AS [Date],
            ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
        FROM Dates d
        LEFT JOIN Ticket t ON CAST(t.CreatedAt AS DATE) = d.DateValue
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY d.DateValue
        ORDER BY d.DateValue
        OPTION (MAXRECURSION 0)
        """, nativeQuery = true)
    List<Map<String, Object>> getTotalRevenueChainDailyInMonth(@Param("year") int year,
                                                               @Param("month") int month,
                                                               @Param("branchId") Integer branchId,
                                                               @Param("movieId") Integer movieId);

    // Báo cáo doanh thu theo bộ lọc thời gian + chi nhánh + phim
    @Query(value = """
        SELECT
            ISNULL(b.Name, N'Toàn hệ thống') AS BranchName,
            ISNULL(m.Title, N'Tất cả phim') AS MovieTitle,
            COUNT(t.TicketID) AS TotalTickets,
            ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
        FROM Ticket t
        INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        LEFT JOIN Branch b ON sp.BranchID = b.BranchID
        LEFT JOIN Movie m ON sp.MovieID = m.MovieID
        WHERE t.CreatedAt BETWEEN :startDate AND :endDate
          AND (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY b.Name, m.Title
        ORDER BY b.Name, m.Title
        """, nativeQuery = true)
    List<Map<String, Object>> getRevenue(@Param("startDate") Date startDate,
                                         @Param("endDate") Date endDate,
                                         @Param("branchId") Integer branchId,
                                         @Param("movieId") Integer movieId);

    // Lấy tất cả phim (thừa kế từ JpaRepository nhưng cần dùng DTO nếu muốn giới hạn field)
    @Query("SELECT m FROM Movie m")
    List<Movie> findAllMovies();

    // Doanh thu hôm nay (vé đã bán hôm nay)
    @Query(value = """
    SELECT
        COUNT(t.TicketID) AS TotalTicketsSold,
        ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
    FROM Ticket t
    INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
    INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
    WHERE CAST(t.CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
      AND (:branchId IS NULL OR sp.BranchID = :branchId)
    """, nativeQuery = true)
    Map<String, Object> getTodayTicketSummary(@Param("branchId") Integer branchId);

    // Doanh thu vé bán theo phim + chi nhánh (có filter năm, tháng, branchId, movieId)
    @Query(value = """
        SELECT
            m.Title AS MovieTitle,
            b.Name AS BranchName,
            COUNT(t.TicketID) AS TotalTickets,
            ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
        FROM Ticket t
        INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        INNER JOIN Branch b ON sp.BranchID = b.BranchID
        INNER JOIN Movie m ON sp.MovieID = m.MovieID
        WHERE YEAR(t.CreatedAt) = :year
          AND MONTH(t.CreatedAt) = :month
          AND (:branchId IS NULL OR b.BranchID = :branchId)
          AND (:movieId IS NULL OR m.MovieID = :movieId)
          AND t.Status = N'Confirmed'
        GROUP BY m.Title, b.Name
        ORDER BY TotalRevenue DESC
        """, nativeQuery = true)
    List<Map<String, Object>> getTicketSalesByMovieBranch(
            @Param("year") Integer year,
            @Param("month") Integer month,
            @Param("branchId") Integer branchId,
            @Param("movieId") Integer movieId
    );
// 30 ngày trong tháng
    @Query(value = """
        WITH Dates AS (
            SELECT CAST(DATEFROMPARTS(:year, :month, 1) AS DATE) AS DateValue
            UNION ALL
            SELECT DATEADD(DAY, 1, DateValue)
            FROM Dates
            WHERE MONTH(DATEADD(DAY, 1, DateValue)) = :month
        )
        SELECT
            d.DateValue AS [Date],
            COUNT(t.TicketID) AS TotalTickets
        FROM Dates d
        LEFT JOIN Ticket t ON CAST(t.CreatedAt AS DATE) = d.DateValue AND t.Status = N'Confirmed'
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY d.DateValue
        ORDER BY d.DateValue
        OPTION (MAXRECURSION 0)
        """, nativeQuery = true)
    List<Map<String, Object>> getTicketSalesDailyInMonth(@Param("year") int year,
                                                         @Param("month") int month,
                                                         @Param("branchId") Integer branchId,
                                                         @Param("movieId") Integer movieId);

    // Thống kê vé theo tháng trong năm
    @Query(value = """
        WITH Months AS (
            SELECT 1 AS Month UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
            UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
            UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
        )
        SELECT
            m.Month,
            COUNT(t.TicketID) AS TotalTickets
        FROM Months m
        LEFT JOIN Ticket t ON MONTH(t.CreatedAt) = m.Month AND YEAR(t.CreatedAt) = :year AND t.Status = N'Confirmed'
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY m.Month
        ORDER BY m.Month
        """, nativeQuery = true)
    List<Map<String, Object>> getTicketSalesMonthlyInYear(@Param("year") Integer year,
                                                          @Param("branchId") Integer branchId,
                                                          @Param("movieId") Integer movieId);

    // Thống kê vé theo năm (4 năm gần nhất)
    @Query(value = """
        WITH Years AS (
            SELECT :startYear AS Year UNION ALL
            SELECT :startYear + 1 UNION ALL
            SELECT :startYear + 2 UNION ALL
            SELECT :currentYear
        )
        SELECT
            y.Year,
            COUNT(t.TicketID) AS TotalTickets
        FROM Years y
        LEFT JOIN Ticket t ON YEAR(t.CreatedAt) = y.Year AND t.Status = N'Confirmed'
        LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
        LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
        WHERE (:branchId IS NULL OR sp.BranchID = :branchId)
          AND (:movieId IS NULL OR sp.MovieID = :movieId)
        GROUP BY y.Year
        ORDER BY y.Year
        """, nativeQuery = true)
    List<Map<String, Object>> getTicketSalesYearly(@Param("startYear") Integer startYear,
                                                   @Param("currentYear") Integer currentYear,
                                                   @Param("branchId") Integer branchId,
                                                   @Param("movieId") Integer movieId);

    @Query(value = """
    SELECT
        t.TicketID,
        t.TransactionID,
        a.FullName,
        m.Title AS MovieTitle,
        s.SeatNumber,
        c.Name AS ComboName,
        sh.ShowDateTime,
        aud.Name AS AuditoriumName,
        br.Name AS BranchName,
        t.TotalPrice,
        t.CreatedAt
    FROM Ticket t
    INNER JOIN Account a ON t.AccountID = a.AccountID
    INNER JOIN Showtimes sh ON t.ShowtimeID = sh.ShowtimeID
    INNER JOIN ScreeningPeriod sp ON sh.PeriodID = sp.PeriodID
    INNER JOIN Movie m ON sp.MovieID = m.MovieID
    INNER JOIN Seat s ON t.SeatID = s.SeatID
    LEFT JOIN Combo c ON t.ComboID = c.ComboID
    INNER JOIN Auditorium aud ON sh.AuditoriumID = aud.AuditoriumID
    INNER JOIN Branch br ON aud.BranchID = br.BranchID
    WHERE CAST(t.CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
      AND (:branchId IS NULL OR br.BranchID = :branchId)
    ORDER BY t.CreatedAt DESC
    """, nativeQuery = true)
    List<Map<String, Object>> getTodayDetailedTicketTransactions(@Param("branchId") Integer branchId);
}
