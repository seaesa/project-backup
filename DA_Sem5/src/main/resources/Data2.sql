-- Tạo cơ sở dữ liệu
CREATE DATABASE Cims_Cinema1;
GO
USE Cims_Cinema1;
GO

-- Bảng Branch: Quản lý chi nhánh (Hà Nội, Đà Nẵng, TP.HCM)
CREATE TABLE Branch (
                        BranchID INT PRIMARY KEY IDENTITY,
                        Name NVARCHAR(50) NOT NULL,
                        Address NVARCHAR(255) NOT NULL,
                        City NVARCHAR(50) NOT NULL
);
GO

-- Bảng Role: Quản lý vai trò người dùng
CREATE TABLE Role (
                      RoleID INT PRIMARY KEY,
                      RoleName NVARCHAR(50) NOT NULL UNIQUE
);
GO

-- Bảng Account: Lưu thông tin tài khoản
CREATE TABLE Account (
                         AccountID BIGINT PRIMARY KEY IDENTITY,
                         Email VARCHAR(100) UNIQUE NOT NULL,
                         Password VARCHAR(255) NOT NULL,
                         FullName NVARCHAR(100),
                         PhoneNumber VARCHAR(15),
                         RoleID INT NOT NULL,
                         BranchID INT,
                         IsActive BIT NOT NULL DEFAULT 1,
                         CreatedAt DATETIME DEFAULT GETDATE(),
                         FOREIGN KEY (RoleID) REFERENCES Role(RoleID),
                         FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- Bảng Otp: Lưu trữ mã OTP
CREATE TABLE Otp (
                     OtpID INT PRIMARY KEY IDENTITY,
                     Email VARCHAR(100) NOT NULL,
                     OtpCode VARCHAR(6) NOT NULL,
                     CreatedAt DATETIME DEFAULT GETDATE(),
                     ExpiresAt DATETIME NOT NULL,
                     IsUsed BIT NOT NULL DEFAULT 0
);
GO

-- Bảng Movie: Lưu thông tin phim
CREATE TABLE Movie (
                       MovieID INT PRIMARY KEY IDENTITY,
                       Title NVARCHAR(100) NOT NULL,
                       Description NVARCHAR(255),
                       Duration INT, -- Thời lượng (phút)
                       Genre VARCHAR(50),
                       TrailerURL VARCHAR(255),
                       ReleaseDate DATE,
                       PosterURL VARCHAR(255)
);
GO

-- Bảng Auditorium: Lưu thông tin phòng chiếu
CREATE TABLE Auditorium (
                            AuditoriumID INT PRIMARY KEY IDENTITY,
                            BranchID INT NOT NULL,
                            Name NVARCHAR(50) NOT NULL,
                            Capacity INT NOT NULL,
                            Equipment NVARCHAR(255),
                            FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- Bảng SeatType: Loại ghế (Normal, VIP, Pair, Disabled)
CREATE TABLE SeatType (
                          TypeID INT PRIMARY KEY IDENTITY,
                          TypeName VARCHAR(20) UNIQUE NOT NULL,
                          PriceMultiplier DECIMAL(4,2) NOT NULL -- Hệ số giá
);
GO

-- Bảng Seat: Lưu thông tin ghế trong phòng chiếu
CREATE TABLE Seat (
                      SeatID INT PRIMARY KEY IDENTITY,
                      AuditoriumID INT NOT NULL,
                      TypeID INT NOT NULL,
                      SeatNumber VARCHAR(10) NOT NULL,
                      IsAvailable BIT NOT NULL DEFAULT 1,
                      FOREIGN KEY (AuditoriumID) REFERENCES Auditorium(AuditoriumID),
                      FOREIGN KEY (TypeID) REFERENCES SeatType(TypeID)
);
GO

-- Bảng ScreeningPeriod: Lịch chiếu (khoảng thời gian chiếu phim)
CREATE TABLE ScreeningPeriod (
                                 PeriodID INT PRIMARY KEY IDENTITY,
                                 MovieID INT NOT NULL,
                                 BranchID INT NOT NULL,
                                 StartDate DATE NOT NULL,
                                 EndDate DATE NOT NULL,
                                 BasePrice DECIMAL(10,2) NOT NULL, -- Giá cơ bản
                                 FOREIGN KEY (MovieID) REFERENCES Movie(MovieID),
                                 FOREIGN KEY (BranchID) REFERENCES Branch(BranchID)
);
GO

-- Bảng Showtimes: Suất chiếu cụ thể
CREATE TABLE Showtimes (
                           ShowtimeID INT PRIMARY KEY IDENTITY,
                           PeriodID INT NOT NULL,
                           AuditoriumID INT NOT NULL,
                           ShowDateTime DATETIME NOT NULL,
                           FOREIGN KEY (PeriodID) REFERENCES ScreeningPeriod(PeriodID),
                           FOREIGN KEY (AuditoriumID) REFERENCES Auditorium(AuditoriumID)
);
GO

-- Bảng Combo: Combo bắp nước
CREATE TABLE Combo (
                       ComboID INT PRIMARY KEY IDENTITY,
                       Name NVARCHAR(100) NOT NULL,
                       Price DECIMAL(10,2) NOT NULL,
                       Description NVARCHAR(255)
);
GO

-- Bảng Discount: Thay thế Promotion (chỉ Admin CRUD)
CREATE TABLE Discount (
                          DiscountID INT PRIMARY KEY IDENTITY,
                          DiscountCode VARCHAR(20) UNIQUE NOT NULL,
                          Description NVARCHAR(255),
                          DiscountPercentage DECIMAL(5,2) NOT NULL, -- Phần trăm giảm giá
                          StartDate DATE NOT NULL,
                          EndDate DATE NOT NULL,
                          IsActive BIT NOT NULL DEFAULT 1,
                          CreatedBy BIGINT NOT NULL, -- Admin tạo discount
                          CreatedAt DATETIME DEFAULT GETDATE(),
                          FOREIGN KEY (CreatedBy) REFERENCES Account(AccountID)
);
GO

-- Bảng Ticket: Lưu thông tin vé
CREATE TABLE Ticket (
                        TicketID INT PRIMARY KEY IDENTITY,
                        AccountID BIGINT NOT NULL,
                        ShowtimeID INT NOT NULL,
                        SeatID INT NOT NULL,
                        ComboID INT,
                        TotalPrice DECIMAL(10,2) NOT NULL,
                        TicketCode VARCHAR(36) NOT NULL, -- UUID
                        Status VARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending, Confirmed, Cancelled
                        TransactionID VARCHAR(50), -- Mã giao dịch VNPay
                        CreatedAt DATETIME DEFAULT GETDATE(),
                        FOREIGN KEY (AccountID) REFERENCES Account(AccountID),
                        FOREIGN KEY (ShowtimeID) REFERENCES Showtimes(ShowtimeID),
                        FOREIGN KEY (SeatID) REFERENCES Seat(SeatID),
                        FOREIGN KEY (ComboID) REFERENCES Combo(ComboID)
);
GO

-- Bảng TicketDiscount: Liên kết vé với discount (1 vé chỉ áp dụng 1 discount)
CREATE TABLE TicketDiscount (
                                TicketID INT PRIMARY KEY,
                                DiscountID INT NOT NULL,
                                DiscountAmount DECIMAL(10,2) NOT NULL, -- Số tiền giảm
                                FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID),
                                FOREIGN KEY (DiscountID) REFERENCES Discount(DiscountID)
);
GO

-- Bảng Membership: Quản lý điểm thành viên
CREATE TABLE Membership (
                            MembershipID INT PRIMARY KEY IDENTITY,
                            AccountID BIGINT NOT NULL,
                            Points INT NOT NULL DEFAULT 0,
                            JoinDate DATE NOT NULL,
                            FOREIGN KEY (AccountID) REFERENCES Account(AccountID)
);
GO

-- Bảng News: Lưu tin tức
CREATE TABLE News (
                      NewsID INT PRIMARY KEY IDENTITY,
                      Title NVARCHAR(255) NOT NULL,
                      Content NVARCHAR(MAX) NOT NULL,
                      CreatedBy BIGINT NOT NULL,
                      CreatedAt DATETIME DEFAULT GETDATE(),
                      FOREIGN KEY (CreatedBy) REFERENCES Account(AccountID)
);
GO

-- Trigger: Đảm bảo chỉ có một Admin
GO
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

-- Trigger: Cộng điểm thành viên khi xác nhận vé
GO
CREATE TRIGGER TRG_AfterTicketConfirm
    ON Ticket
    AFTER UPDATE
              AS
BEGIN
    IF UPDATE(Status)
BEGIN
UPDATE Membership
SET Points = Points + 10
    FROM Membership m
        INNER JOIN inserted i ON m.AccountID = i.AccountID
WHERE i.Status = 'Confirmed' AND EXISTS (
    SELECT 1 FROM deleted d WHERE d.TicketID = i.TicketID AND d.Status = 'Pending'
    );
END
END;
GO

-- Stored Procedure: Báo cáo doanh thu theo chi nhánh
GO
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
  AND t.Status = 'Confirmed'
GROUP BY b.Name;
END;
GO

INSERT INTO Role (RoleID, RoleName) VALUES (1, 'ADMIN');
INSERT INTO Role (RoleID, RoleName) VALUES (2, 'USER');
INSERT INTO Role (RoleID, RoleName) VALUES (3, 'MANAGER');
INSERT INTO Role (RoleID, RoleName) VALUES (4, 'STAFF');


INSERT INTO Branch (Name, Address, City) VALUES ('Hanoi Branch', '123 Hanoi Street', 'Hanoi');
INSERT INTO Branch (Name, Address, City) VALUES ('Danang Branch', '456 Danang Street', 'Danang');
INSERT INTO Branch (Name, Address, City) VALUES ('HCM Branch', '789 HCM Street', 'Ho Chi Minh City');

