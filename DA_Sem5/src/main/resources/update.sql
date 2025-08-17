CREATE DATABASE CIMS_Cinema2;
GO
USE CIMS_Cinema2;
GO

-- BRANCH
CREATE TABLE Branch (
                        BranchID INT PRIMARY KEY IDENTITY,
                        Name NVARCHAR(50) NOT NULL,
                        Address NVARCHAR(255) NOT NULL,
                        City NVARCHAR(50) NOT NULL,
                        mapUrl NVARCHAR(1000)
);
GO

-- ROLE
CREATE TABLE Role (
                      RoleID INT PRIMARY KEY,
                      RoleName NVARCHAR(50) NOT NULL UNIQUE
);
GO

-- ACCOUNT
CREATE TABLE Account (
                         AccountID BIGINT PRIMARY KEY IDENTITY,
                         Email NVARCHAR(100) UNIQUE NOT NULL,
                         Password NVARCHAR(255) NOT NULL,
                         FullName NVARCHAR(100),
                         PhoneNumber NVARCHAR(15),
                         RoleID INT NOT NULL,
                         BranchID INT,
                         IsActive BIT NOT NULL DEFAULT 1,
                         CreatedAt DATETIME DEFAULT GETDATE(),
                         googleAuth BIT NOT NULL DEFAULT 0,
                         birthDate DATE,
                         address NVARCHAR(255),
                         loyaltyPoints BIGINT DEFAULT 0,
                         FOREIGN KEY (RoleID) REFERENCES Role(RoleID),
                         FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- OTP
CREATE TABLE Otp (
                     OtpID INT PRIMARY KEY IDENTITY,
                     Email NVARCHAR(100) NOT NULL,
                     OtpCode NVARCHAR(6) NOT NULL,
                     CreatedAt DATETIME DEFAULT GETDATE(),
                     ExpiresAt DATETIME NOT NULL,
                     IsUsed BIT NOT NULL DEFAULT 0
);
GO

-- MOVIE
CREATE TABLE Movie (
                       MovieID INT PRIMARY KEY IDENTITY,
                       Title NVARCHAR(100) NOT NULL,
                       Description NVARCHAR(255),
                       Duration INT,
                       Genre NVARCHAR(100),
                       TrailerURL NVARCHAR(255),
                       ReleaseDate DATE,
                       PosterURL NVARCHAR(255),
                       Status NVARCHAR(50) NOT NULL DEFAULT N'Sắp chiếu',
                       AgeRating NVARCHAR(10),
                       Director NVARCHAR(100),
                       Cast NVARCHAR(255),
                       Language NVARCHAR(50),
                       Country NVARCHAR(50)
);
GO

-- AUDITORIUM
CREATE TABLE Auditorium (
                            AuditoriumID INT PRIMARY KEY IDENTITY,
                            BranchID INT NOT NULL,
                            Name NVARCHAR(50) NOT NULL,
                            Capacity INT NOT NULL,
                            Equipment NVARCHAR(255),
                            Status NVARCHAR(20) NOT NULL DEFAULT N'Hoạt động',
                            CreatedAt DATETIME DEFAULT GETDATE(),
                            UpdatedAt DATETIME,
                            FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- SEATTYPE
CREATE TABLE SeatType (
                          TypeID INT PRIMARY KEY IDENTITY,
                          TypeName NVARCHAR(20) NOT NULL UNIQUE,
                          PriceMultiplier DECIMAL(4,2) NOT NULL
);
GO

-- SEAT
CREATE TABLE Seat (
                      SeatID INT PRIMARY KEY IDENTITY,
                      AuditoriumID INT NOT NULL,
                      TypeID INT NOT NULL,
                      SeatNumber NVARCHAR(10) NOT NULL,
                      SeatRow NVARCHAR(5),
                      SeatColumn INT,
                      PairGroupId INT,
                      IsAvailable BIT NOT NULL DEFAULT 1,
                      FOREIGN KEY (AuditoriumID) REFERENCES Auditorium(AuditoriumID),
                      FOREIGN KEY (TypeID) REFERENCES SeatType(TypeID)
);
GO

-- SCREENING PERIOD
CREATE TABLE ScreeningPeriod (
                                 PeriodID INT PRIMARY KEY IDENTITY,
                                 MovieID INT NOT NULL,
                                 BranchID INT NOT NULL,
                                 StartDate DATE NOT NULL,
                                 EndDate DATE NOT NULL,
                                 FOREIGN KEY (MovieID) REFERENCES Movie(MovieID),
                                 FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- SHOWTIMES
CREATE TABLE Showtimes (
                           ShowtimeID INT PRIMARY KEY IDENTITY,
                           PeriodID INT NOT NULL,
                           AuditoriumID INT NOT NULL,
                           ShowDateTime DATETIME NOT NULL,
                           FOREIGN KEY (PeriodID) REFERENCES ScreeningPeriod(PeriodID),
                           FOREIGN KEY (AuditoriumID) REFERENCES Auditorium(AuditoriumID)
);
GO

-- COMBO
CREATE TABLE Combo (
                       ComboID INT PRIMARY KEY IDENTITY,
                       Name NVARCHAR(100) NOT NULL,
                       Price DECIMAL(10,2) NOT NULL,
                       Description NVARCHAR(255),
                       Status NVARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (Status IN ('Active', 'Inactive'))
);
GO

-- DISCOUNT
CREATE TABLE Discount (
                          DiscountID BIGINT PRIMARY KEY IDENTITY,
                          DiscountCode NVARCHAR(20) UNIQUE NOT NULL,
                          Description NVARCHAR(255),
                          DiscountPercentage DECIMAL(5,2) NOT NULL,
                          StartDate DATE NOT NULL,
                          EndDate DATE NOT NULL,
                          IsActive BIT NOT NULL DEFAULT 1,
                          CreatedAt DATETIME DEFAULT GETDATE(),
                          PointCost INT NOT NULL DEFAULT 0,
                          UsageLimit INT NOT NULL DEFAULT 0
);
GO

-- TICKET
CREATE TABLE Ticket (
                        TicketID INT PRIMARY KEY IDENTITY,
                        AccountID BIGINT NOT NULL,
                        ShowtimeID INT NOT NULL,
                        SeatID INT NOT NULL,
                        ComboID INT,
                        TotalPrice DECIMAL(10,2) NOT NULL,
                        TicketCode NVARCHAR(36) NOT NULL,
                        Status NVARCHAR(20) NOT NULL DEFAULT N'Chờ xác nhận',
                        TransactionID NVARCHAR(50),
                        CreatedAt DATETIME DEFAULT GETDATE(),
                        FOREIGN KEY (AccountID) REFERENCES Account(AccountID),
                        FOREIGN KEY (ShowtimeID) REFERENCES Showtimes(ShowtimeID),
                        FOREIGN KEY (SeatID) REFERENCES Seat(SeatID),
                        FOREIGN KEY (ComboID) REFERENCES Combo(ComboID)
);
GO

-- TICKET DISCOUNT
CREATE TABLE TicketDiscount (
                                TicketID INT PRIMARY KEY,
                                DiscountID BIGINT NOT NULL,
                                DiscountAmount DECIMAL(10,2) NOT NULL,
                                FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID),
                                FOREIGN KEY (DiscountID) REFERENCES Discount(DiscountID)
);
GO

-- MEMBERSHIP
CREATE TABLE Membership (
                            MembershipID BIGINT PRIMARY KEY IDENTITY,
                            AccountID BIGINT NOT NULL,
                            FullName NVARCHAR(255) NOT NULL,
                            Email NVARCHAR(255) NOT NULL UNIQUE,
                            Phone NVARCHAR(20) NOT NULL,
                            JoinDate DATE NOT NULL,
                            Status NVARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
                            LoyaltyPoints INT NOT NULL DEFAULT 0,
                            MembershipLevel NVARCHAR(20) DEFAULT 'BRONZE',
                            CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
                            UpdatedAt DATETIME,
                            FOREIGN KEY (AccountID) REFERENCES Account(AccountID)
);
GO

-- MEMBER DISCOUNT CODE
CREATE TABLE MemberDiscountCode (
                                    RedeemedID BIGINT PRIMARY KEY IDENTITY,
                                    MembershipID BIGINT NOT NULL,
                                    DiscountID BIGINT NOT NULL,
                                    DiscountCode NVARCHAR(255) NOT NULL,
                                    RedeemedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
                                    IsUsed BIT NOT NULL DEFAULT 0,
                                    FOREIGN KEY (MembershipID) REFERENCES Membership(MembershipID),
                                    FOREIGN KEY (DiscountID) REFERENCES Discount(DiscountID)
);
GO

-- NEWS
CREATE TABLE News (
                      NewsID INT PRIMARY KEY IDENTITY,
                      Title NVARCHAR(255) NOT NULL,
                      Content NVARCHAR(MAX) NOT NULL,
                      Category NVARCHAR(100) NOT NULL,
                      ImageUrl NVARCHAR(255),
                      PublishDate DATE NOT NULL,
                      Views INT NOT NULL DEFAULT 0,
                      CreatedBy BIGINT,
                      CreatedAt DATETIME DEFAULT GETDATE(),
                      UpdatedAt DATETIME,
                      Featured BIT NOT NULL DEFAULT 0,
                      Active BIT NOT NULL DEFAULT 1,
                      FOREIGN KEY (CreatedBy) REFERENCES Account(AccountID)
);
GO

-- WORK HISTORY
CREATE TABLE work_history (
                              id BIGINT IDENTITY(1,1) PRIMARY KEY,
                              AccountID BIGINT NOT NULL,
                              action NVARCHAR(255) NOT NULL,
                              details NVARCHAR(MAX),
                              timestamp DATETIME NOT NULL,
                              affected_account_id BIGINT,
                              FOREIGN KEY (AccountID) REFERENCES Account(AccountID)
);
GO

-- TICKET HISTORY
CREATE TABLE TicketHistory (
                               HistoryID BIGINT PRIMARY KEY IDENTITY,
                               TicketID INT NOT NULL,
                               OldStatus NVARCHAR(20),
                               NewStatus NVARCHAR(20) NOT NULL,
                               ChangedBy BIGINT NOT NULL,
                               ChangedAt DATETIME DEFAULT GETDATE(),
                               Note NVARCHAR(255),
                               FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID),
                               FOREIGN KEY (ChangedBy) REFERENCES Account(AccountID)
);
GO

-- PAYMENT
CREATE TABLE Payment (
                         id BIGINT IDENTITY(1,1) PRIMARY KEY,
                         order_code NVARCHAR(50) NOT NULL UNIQUE,
                         amount INT NOT NULL,
                         description NVARCHAR(255),
                         status NVARCHAR(50) NOT NULL,
                         checkout_url NVARCHAR(MAX),
                         ticket_id INT NOT NULL,
                         created_at DATETIME DEFAULT GETDATE(),
                         updated_at DATETIME DEFAULT GETDATE(),
                         FOREIGN KEY (ticket_id) REFERENCES Ticket(TicketID)
);
GO

-- TRIGGER: CHỈ MỘT ADMIN
CREATE TRIGGER TRG_EnsureSingleAdmin
    ON Account
    AFTER INSERT, UPDATE
                      AS
BEGIN
    IF (SELECT COUNT(*) FROM Account WHERE RoleID = 1) > 1
BEGIN
        RAISERROR ('Chỉ được phép có một Admin trong hệ thống.', 16, 1);
ROLLBACK TRANSACTION;
END
END;
GO

-- TRIGGER: CẬP NHẬT UpdatedAt CỦA AUDITORIUM
CREATE TRIGGER TRG_UpdateAuditorium_UpdatedAt
    ON Auditorium
    AFTER UPDATE
              AS
BEGIN
    SET NOCOUNT ON;
UPDATE Auditorium
SET UpdatedAt = GETDATE()
    FROM Auditorium a
    INNER JOIN inserted i ON a.AuditoriumID = i.AuditoriumID;
END;
GO

-- STORED PROCEDURE: DOANH THU THEO CHI NHÁNH
CREATE PROCEDURE sp_GetRevenueByBranch
    @BranchID INT,
    @StartDate DATE,
    @EndDate DATE
AS
BEGIN
SELECT
    b.Name AS BranchName,
    COUNT(t.TicketID) AS TotalTickets,
    SUM(t.TotalPrice) AS TotalRevenue
FROM Ticket t
         INNER JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
         INNER JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
         INNER JOIN Branch b ON sp.BranchID = b.BranchID
WHERE b.BranchID = @BranchID
  AND t.CreatedAt BETWEEN @StartDate AND @EndDate
  AND t.Status = N'Confirmed'
GROUP BY b.Name;
END;
GO


ALTER TABLE Seat
    ADD LockedUntil DATETIME NULL;

ALTER TABLE Combo ADD branchId INT NOT NULL DEFAULT 1;

ALTER TABLE Combo
    ADD CONSTRAINT FK_Combo_Branch
        FOREIGN KEY (branchId)
            REFERENCES Branch(branchId);

ALTER TABLE combo ADD image VARCHAR(255);

-- khanh update procedure statistic

CREATE PROCEDURE sp_GetTicketSalesSummary
    AS
BEGIN
SELECT
    COUNT(TicketID) AS TotalTicketsSold,
    ISNULL(SUM(TotalPrice), 0) AS TotalRevenue
FROM Ticket
WHERE Status = N'Confirmed';
END;
GO


CREATE PROCEDURE sp_GetTotalMembers
    AS
BEGIN
SELECT COUNT(*) AS TotalMembers
FROM Membership
WHERE Status = N'ACTIVE';
END;
GO

CREATE PROCEDURE sp_GetTotalRevenueChain
    AS
BEGIN
SELECT
    COUNT(TicketID) AS TotalTicketsSold,
    ISNULL(SUM(TotalPrice), 0) AS TotalRevenue
FROM Ticket
WHERE CAST(CreatedAt AS DATE) = CAST(GETDATE() AS DATE);
END;
GO
CREATE OR ALTER PROCEDURE sp_GetTotalRevenueChainMonthly
    @Year INT,
    @BranchID INT = NULL,
    @MovieID INT = NULL
    AS
BEGIN
WITH Months AS (
    SELECT 1 AS Month UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8
          UNION ALL SELECT 9 UNION ALL SELECT 10 UNION ALL SELECT 11 UNION ALL SELECT 12
              )
SELECT
    m.Month,
    ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
FROM Months m
         LEFT JOIN Ticket t ON MONTH(t.CreatedAt) = m.Month AND YEAR(t.CreatedAt) = @Year
    LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
    LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
WHERE
    (@BranchID IS NULL OR sp.BranchID = @BranchID)
  AND (@MovieID IS NULL OR sp.MovieID = @MovieID)
GROUP BY m.Month
ORDER BY m.Month;
END;
GO
CREATE OR ALTER PROCEDURE sp_GetTotalRevenueChainYearly
    @BranchID INT = NULL,
    @MovieID INT = NULL
    AS
BEGIN
    DECLARE @CurrentYear INT = YEAR(GETDATE());
    DECLARE @StartYear INT = @CurrentYear - 3;

WITH Years AS (
    SELECT @StartYear AS Year UNION ALL
SELECT @StartYear + 1 UNION ALL
SELECT @StartYear + 2 UNION ALL
SELECT @CurrentYear
    )
SELECT
    y.Year,
    ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
FROM Years y
         LEFT JOIN Ticket t ON YEAR(t.CreatedAt) = y.Year
    LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
    LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
WHERE (@BranchID IS NULL OR sp.BranchID = @BranchID)
  AND (@MovieID IS NULL OR sp.MovieID = @MovieID)
GROUP BY y.Year
ORDER BY y.Year;
END;
GO
CREATE OR ALTER PROCEDURE sp_GetTodayTransactions
    AS
BEGIN
SELECT
    t.TicketID,
    a.FullName,
    t.TotalPrice,
    t.CreatedAt,
    m.Title AS MovieTitle
FROM Ticket t
         JOIN Account a ON t.AccountID = a.AccountID
         JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
         JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
         JOIN Movie m ON sp.MovieID = m.MovieID
WHERE CAST(t.CreatedAt AS DATE) = CAST(GETDATE() AS DATE)
ORDER BY t.CreatedAt DESC;
END;
GO
CREATE OR ALTER PROCEDURE sp_GetTotalRevenueChainDailyInMonth
    @Year INT,
    @Month INT,
    @BranchID INT = NULL,
    @MovieID INT = NULL
    AS
BEGIN
    ;WITH Dates AS (
    SELECT CAST(DATEFROMPARTS(@Year, @Month, 1) AS DATE) AS DateValue
    UNION ALL
    SELECT DATEADD(DAY, 1, DateValue)
    FROM Dates
    WHERE MONTH(DATEADD(DAY, 1, DateValue)) = @Month
         )
SELECT
    d.DateValue AS [Date],
        ISNULL(SUM(t.TotalPrice), 0) AS TotalRevenue
FROM Dates d
    LEFT JOIN Ticket t ON CAST(t.CreatedAt AS DATE) = d.DateValue
    LEFT JOIN Showtimes s ON t.ShowtimeID = s.ShowtimeID
    LEFT JOIN ScreeningPeriod sp ON s.PeriodID = sp.PeriodID
WHERE (@BranchID IS NULL OR sp.BranchID = @BranchID)
  AND (@MovieID IS NULL OR sp.MovieID = @MovieID)
GROUP BY d.DateValue
ORDER BY d.DateValue
OPTION (MAXRECURSION 0);
END;
GO


CREATE OR ALTER PROCEDURE sp_GetRevenue
    @StartDate DATE,
    @EndDate DATE,
    @BranchID INT = NULL,   -- NULL: toàn hệ thống
    @MovieID INT = NULL     -- NULL: tất cả phim
    AS
BEGIN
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
WHERE
    t.CreatedAt BETWEEN @StartDate AND @EndDate
  AND (@BranchID IS NULL OR sp.BranchID = @BranchID)
  AND (@MovieID IS NULL OR sp.MovieID = @MovieID)
GROUP BY b.Name, m.Title
ORDER BY b.Name, m.Title;
END;
GO

CREATE PROCEDURE sp_GetTopMembers
    @TopN INT
AS
BEGIN
SELECT TOP(@TopN)
    m.MembershipID,
    m.FullName,
       m.LoyaltyPoints AS Points,
       a.AccountID
FROM Membership m
         INNER JOIN Account a ON m.AccountID = a.AccountID
WHERE m.Status = 'ACTIVE'
ORDER BY m.LoyaltyPoints DESC;
END;
GO

-- update

-- 19/07/2025 thu
ALTER TABLE Showtimes
ADD Status NVARCHAR(20) NOT NULL DEFAULT N'Đang chiếu';

UPDATE Showtimes
SET Status = N'Đã chiếu'
WHERE ShowDateTime < GETDATE();

UPDATE Showtimes
SET Status = N'Đang chiếu'
WHERE ShowDateTime >= GETDATE();

-- Huong dan tao Job de showtimes chay tu dong
--1. Mở SQL Server Management Studio (SSMS)
--Mở SQL Server Agent (bật lên nếu đang tắt).
-- Nếu chua có SQL Server Agent thì mở New Query và chạy lệnh
-- EXEC sp_configure 'show advanced options', 1;
-- RECONFIGURE;
-- EXEC sp_configure 'Agent XPs', 1;
-- RECONFIGURE;

--Nhap chuột phải vào SQL Server Agent -> Start
--Click chuột phải vào Jobs > New Job...
-- 2. Tạo Job cập nhật trạng thái
-- General:
-- Name: Update_Showtime_Status_Daily
-- Steps:
-- Vào tab Steps > New...
-- Step name: UpdateStatus
-- Type: Transact-SQL script (T-SQL)
-- Database: chọn database bạn đang dùng
-- Command:
-- UPDATE Showtimes
-- SET Status = N'Đã chiếu'
-- WHERE ShowDateTime < GETDATE()
--   AND Status != N'Đã chiếu';
--
-- UPDATE Showtimes
-- SET Status = N'Đang chiếu'
-- WHERE ShowDateTime >= GETDATE()
-- AND Status != N'Đang chiếu';
-- 3. Thiết lập Schedule (lịch chạy)
-- Vào tab Schedules > New...
-- Name: RunDailyMidnight
-- Schedule type: Recurring
-- Frequency: Daily
-- Recurs every: 1 day
-- Daily frequency: Occurs once at 00:00:00
-- Start date: Hôm nay
-- 4. Kích hoạt Job
-- Sau khi tạo xong, click chuột phải vào Job → Start Job at Step... để chạy thử lần đầu.

--dat
--22/7/2025
ALTER TABLE Ticket
ADD RedeemedID BIGINT NULL,
    FOREIGN KEY (RedeemedID) REFERENCES MemberDiscountCode(RedeemedID);

--28/07/2025
ALTER TABLE Showtimes
    ADD EndTime DATETIME;