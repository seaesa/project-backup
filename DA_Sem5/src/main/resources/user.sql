-- Tạo cơ sở dữ liệu
CREATE DATABASE CIMS_Cinema3;
GO
USE CIMS_Cinema3;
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
                         googleAuth BIT NOT NULL DEFAULT 0,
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
--                     FOREIGN KEY (Email) REFERENCES Account(Email)    //dung co chay cai nay nha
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
                        Status NVARCHAR(20) NOT NULL DEFAULT 'Chờ xác nhận', -- Pending, Confirmed, Cancelled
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
--

GO
-- Bảng Membership: Quản lý điểm thành viên
CREATE TABLE Membership (
                            MembershipID INT PRIMARY KEY IDENTITY,
                            AccountID BIGINT NOT NULL,
                            FullName NVARCHAR(255) NOT NULL,
                            Email VARCHAR(255) NOT NULL UNIQUE,
                            Phone VARCHAR(20) NOT NULL,
                            JoinDate DATE NOT NULL,
                            Status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
                            LoyaltyPoints INT NOT NULL DEFAULT 0,
                            MembershipLevel VARCHAR(20) DEFAULT 'BRONZE',
                            CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
                            UpdatedAt DATETIME,
                            FOREIGN KEY (AccountID) REFERENCES Account(AccountID)
);

-- Bảng News: Lưu tin tức
CREATE TABLE News (
                      NewsID INT PRIMARY KEY IDENTITY,
                      Title NVARCHAR(255) NOT NULL,
                      Content NVARCHAR(MAX) NOT NULL,
                      Category NVARCHAR(100) NOT NULL,
                      ImageUrl VARCHAR(255),
                      PublishDate DATE NOT NULL,
                      Views INT NOT NULL DEFAULT 0,
                      CreatedBy BIGINT,
                      CreatedAt DATETIME DEFAULT GETDATE(),
                      UpdatedAt DATETIME,
                      Featured BIT NOT NULL DEFAULT 0,
                      Active BIT NOT NULL DEFAULT 1,
                      FOREIGN KEY (CreatedBy) REFERENCES Account(AccountID)
);
Go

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

ALTER TABLE Movie
    ADD Status NVARCHAR(50) NOT NULL DEFAULT N'Sắp chiếu';
GO

INSERT INTO Role (RoleID, RoleName) VALUES (1, 'ADMIN');
INSERT INTO Role (RoleID, RoleName) VALUES (2, 'USER');
INSERT INTO Role (RoleID, RoleName) VALUES (3, 'MANAGER');
INSERT INTO Role (RoleID, RoleName) VALUES (4, 'STAFF');

INSERT INTO Branch (Name, Address, City) VALUES ('Hanoi Branch', '123 Hanoi Street', 'Hanoi');
INSERT INTO Branch (Name, Address, City) VALUES ('Danang Branch', '456 Danang Street', 'Danang');
INSERT INTO Branch (Name, Address, City) VALUES ('HCM Branch', '789 HCM Street', 'Ho Chi Minh City');

ALTER TABLE ScreeningPeriod
DROP COLUMN BasePrice;

INSERT INTO Auditorium (BranchID, Name, Capacity, Equipment)
VALUES
    (1, N'Phòng 1 - Hà Nội', 100, N'Máy chiếu 4K, âm thanh Dolby'),
    (1, N'Phòng 2 - Hà Nội', 80, N'Máy chiếu 4K'),
    (2, N'Phòng 1 - Đà Nẵng', 90, N'Máy chiếu 4K');

INSERT INTO Account (Email, Password,FullName,PhoneNumber,RoleID,BranchID,IsActive,CreatedAt,googleAuth)
VALUES ('cimscinema@gmail.com','$2a$10$5YJJZyZfLqWyHZv9LDtyaeFHy8xox3zuOSAIXF04brK2iEy0EueaS', -- Mật khẩu: admin123
        'Admin','0123456789',1,1,1,
        GETDATE(), 1);

UPDATE Branch
SET Name = N'Hà Nội'
WHERE BranchID = 1;

UPDATE Branch
SET Name = N'Đà Nẵng'
WHERE BranchID = 2;

UPDATE Branch
SET Name = N'TP. Hồ Chí Minh'
WHERE BranchID = 3;

-- //update table Account
ALTER TABLE Account ADD birthDate DATE;
ALTER TABLE Account ADD address VARCHAR(255);
ALTER TABLE Account ADD loyaltyPoints BIGINT DEFAULT 0;

-- Update table Discount
ALTER TABLE Discount
    ADD PointCost INT NOT NULL DEFAULT 0;
ALTER TABLE Discount
    ADD UsageLimit INT NOT NULL DEFAULT 0; -- 0 = không giới hạn, >0 = số lần
GO

-- Thêm các cột còn lại chưa có trong bảng Movie
ALTER TABLE Movie
    ADD AgeRating NVARCHAR(10);
ALTER TABLE Movie
    ADD Director NVARCHAR(100);
ALTER TABLE Movie
    ADD Cast NVARCHAR(255);
ALTER TABLE Movie
    ADD Language NVARCHAR(50);
ALTER TABLE Movie
    ADD Country NVARCHAR(50);

-- 12/07/2025
--Delete createBy của bảng Discount
ALTER TABLE Discount
DROP CONSTRAINT FK__Discount__Create__4D94879B;
ALTER TABLE Discount
DROP COLUMN CreatedBy;

-- Thêm cột trạng thái: 'Active', 'Maintenance', 'Inactive'
ALTER TABLE Auditorium
    ADD Status NVARCHAR(20) NOT NULL DEFAULT 'Active';

-- Thêm cột ngày tạo
ALTER TABLE Auditorium
    ADD CreatedAt DATETIME DEFAULT GETDATE();

-- Thêm cột ngày cập nhật
ALTER TABLE Auditorium
    ADD UpdatedAt DATETIME NULL;

GO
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

UPDATE Auditorium
SET CreatedAt = GETDATE(),
    UpdatedAt = GETDATE()
WHERE CreatedAt IS NULL OR UpdatedAt IS NULL;

UPDATE Branch
SET Address = N'KĐT Vinhomes Smart City, Nam Từ Liêm, Hà Nội, Việt Nam', City = N'Hà Nội'
WHERE BranchID = 1;

UPDATE Branch
SET Address = N'910A Ngô Quyền, An Hải, Sơn Trà, Đà Nẵng 550000, Việt Nam', City = N'Đà Nẵng'
WHERE BranchID = 2;

UPDATE Branch
SET Address = N'72 Lê Thánh Tôn, Bến Nghé, Quận 1, Hồ Chí Minh, Việt Nam', City = N'TP. Hồ Chí Minh'
WHERE BranchID = 3;

ALTER TABLE Branch ADD mapUrl VARCHAR(1000);
UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.677216907171!2d105.75184537471381!3d21.005572188575627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad3f5eb40863%3A0xdcd0af3100a5065b!2sVincom%20Mega%20Mall%20Smart%20City!5e0!3m2!1svi!2s!4v1752319358788!5m2!1svi!2s' WHERE BranchID = 1;
UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3833.8896787721396!2d108.22757767460001!3d16.071213639385782!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3142182e92da4189%3A0x6c81c812834b1bdb!2zVmluY29tIFBsYXphIMSQw6AgTuG6tW5n!5e0!3m2!1svi!2s!4v1752319377777!5m2!1svi!2s' WHERE BranchID = 2;
UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d88677.12860143828!2d106.65225668677587!3d10.810359067459054!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4876c29a9b%3A0xd2c79768678d2142!2zVmluY29tIENlbnRlciDEkOG7k25nIEto4bufaQ!5e0!3m2!1svi!2s!4v1752319244173!5m2!1svi!2s' WHERE BranchID = 3;

ALTER TABLE Seat
    ADD SeatRow VARCHAR(5),
    SeatColumn INT,
    PairGroupId INT NULL;

ALTER TABLE SeatType
DROP CONSTRAINT UQ__SeatType__D4E7DFA8C1D33251;
ALTER TABLE SeatType
ALTER COLUMN TypeName NVARCHAR(20) NOT NULL;
ALTER TABLE SeatType
    ADD CONSTRAINT UQ_SeatType_TypeName UNIQUE (TypeName);

INSERT INTO SeatType (TypeName, PriceMultiplier) VALUES
                                                     (N'Ghế Thường', 1.00),
                                                     (N'Ghế VIP', 1.50),
                                                     (N'Ghế Đôi', 1.80),
                                                     (N'Ghế Khuyết tật', 0.80);

DECLARE @auditoriumId INT = 1;

WHILE @auditoriumId <= 12
BEGIN
    DECLARE @row CHAR(1), @col INT, @seatNumber VARCHAR(10), @pairGroup INT;

    -- A–C: Ghế Thường
    SET @row = 'A';
    WHILE @row <= 'C'
BEGIN
        SET @col = 1;
        WHILE @col <= 10
BEGIN
            SET @seatNumber = @row + CAST(@col AS VARCHAR);
INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, SeatRow, SeatColumn)
VALUES (@auditoriumId, 1, @seatNumber, @row, @col);
SET @col += 1;
END
        SET @row = CHAR(ASCII(@row) + 1);
END

    -- D–G: Ghế VIP
    SET @row = 'D';
    WHILE @row <= 'G'
BEGIN
        SET @col = 1;
        WHILE @col <= 10
BEGIN
            SET @seatNumber = @row + CAST(@col AS VARCHAR);
INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, SeatRow, SeatColumn)
VALUES (@auditoriumId, 2, @seatNumber, @row, @col);
SET @col += 1;
END
        SET @row = CHAR(ASCII(@row) + 1);
END

    -- H: Ghế Đôi
    SET @row = 'H';
    SET @col = 1;
    SET @pairGroup = 1;
    WHILE @col <= 10
BEGIN
        -- Ghế 1 trong cặp
        SET @seatNumber = @row + CAST(@col AS VARCHAR);
INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, SeatRow, SeatColumn, PairGroupId)
VALUES (@auditoriumId, 3, @seatNumber, @row, @col, @pairGroup);

SET @col += 1;

        -- Ghế 2 trong cặp
        SET @seatNumber = @row + CAST(@col AS VARCHAR);
INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, SeatRow, SeatColumn, PairGroupId)
VALUES (@auditoriumId, 3, @seatNumber, @row, @col, @pairGroup);

SET @col += 1;
        SET @pairGroup += 1;
END

    -- I: Ghế Khuyết Tật
    SET @row = 'I';
    SET @col = 1;
    WHILE @col <= 10
BEGIN
        SET @seatNumber = @row + CAST(@col AS VARCHAR);
INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, SeatRow, SeatColumn)
VALUES (@auditoriumId, 4, @seatNumber, @row, @col);
SET @col += 1;
END

    -- Chuyển sang phòng tiếp theo
    SET @auditoriumId += 1;
END

ALTER TABLE Movie
ALTER COLUMN Genre NVARCHAR(100);

CREATE TABLE work_history (
                              id BIGINT IDENTITY(1,1) PRIMARY KEY,
                              AccountID BIGINT NOT NULL,
                              action NVARCHAR(255) NOT NULL,
                              details NVARCHAR(MAX),
                              timestamp DATETIME NOT NULL,
                              affected_account_id BIGINT,
                              CONSTRAINT FK_work_history_account FOREIGN KEY (AccountID) REFERENCES account(AccountID)
);
--     Update Ticket
ALTER TABLE Ticket DROP CONSTRAINT DF__Ticket__Status__5070F446;

ALTER TABLE Ticket
ALTER COLUMN Status NVARCHAR(20) NOT NULL;

ALTER TABLE Ticket
    ADD CONSTRAINT DF_Ticket_Status DEFAULT N'Chờ xác nhận' FOR Status;

-- Tao bang ticket history
CREATE TABLE TicketHistory (
                               HistoryID BIGINT PRIMARY KEY IDENTITY,
                               TicketID INT NOT NULL,
                               OldStatus NVARCHAR(20),
                               NewStatus NVARCHAR(20) NOT NULL,
                               ChangedBy BIGINT NOT NULL,             -- AccountID thao tác (Customer / Staff / Manager)
                               ChangedAt DATETIME DEFAULT GETDATE(),
                               Note NVARCHAR(255),                    -- Mô tả thao tác: "Khách đặt vé", "Staff xác nhận"...

                               FOREIGN KEY (TicketID) REFERENCES Ticket(TicketID),
                               FOREIGN KEY (ChangedBy) REFERENCES Account(AccountID)
);


-- 14/07/2025 15h
ALTER TABLE Discount
ALTER COLUMN DiscountID BIGINT;

ALTER TABLE TicketDiscount
DROP CONSTRAINT FK__TicketDis__Disco__59063A47;

ALTER TABLE Discount
DROP CONSTRAINT PK__Discount__E43F6DF6C84E8E94;

ALTER TABLE Discount
ALTER COLUMN DiscountID BIGINT;

ALTER TABLE TicketDiscount
ALTER COLUMN DiscountID BIGINT;


ALTER TABLE TicketDiscount
    ADD CONSTRAINT FK_TicketDiscount_Discount
        FOREIGN KEY (DiscountID) REFERENCES Discount(DiscountID);

-- 20h
ALTER TABLE Membership
ALTER COLUMN MembershipID BIGINT;

ALTER TABLE Membership
DROP CONSTRAINT PK__Membersh__92A785994F75A9BB;

ALTER TABLE Membership
    ADD CONSTRAINT PK_Membership PRIMARY KEY (MembershipID);

ALTER TABLE Discount
    ADD CONSTRAINT PK_Discount PRIMARY KEY (DiscountID);


CREATE TABLE MemberDiscountCode (
                                    RedeemedID BIGINT IDENTITY(1,1) PRIMARY KEY,
                                    MembershipID INT NOT NULL,
                                    DiscountID BIGINT NOT NULL,
                                    DiscountCode NVARCHAR(255) NOT NULL,
                                    RedeemedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
                                    IsUsed BIT NOT NULL DEFAULT 0,

                                    CONSTRAINT FK_MemberDiscount_Membership FOREIGN KEY (MembershipID)
                                        REFERENCES Membership(MembershipID),

                                    CONSTRAINT FK_MemberDiscount_Discount FOREIGN KEY (DiscountID)
                                        REFERENCES Discount(DiscountID)
);

-- DAT
INSERT INTO SeatType (TypeName, PriceMultiplier)
VALUES
    ('Regular', 1.0),
    ('VIP', 1.5),
    ('Couple', 2.0),
    ('Disabled', 1.0);

INSERT INTO Seat (AuditoriumID, TypeID, SeatNumber, IsAvailable)
VALUES
    -- Hàng A: Disabled (10 ghế)
    (3, 4, 'A1', 1), (3, 4, 'A2', 1), (3, 4, 'A3', 1), (3, 4, 'A4', 0), (3, 4, 'A5', 1),
    (3, 4, 'A6', 1), (3, 4, 'A7', 1), (3, 4, 'A8', 1), (3, 4, 'A9', 0), (3, 4, 'A10', 1),
    -- Hàng B: Regular (10 ghế)
    (3, 1, 'B1', 1), (3, 1, 'B2', 1), (3, 1, 'B3', 0), (3, 1, 'B4', 1), (3, 1, 'B5', 1),
    (3, 1, 'B6', 1), (3, 1, 'B7', 0), (3, 1, 'B8', 1), (3, 1, 'B9', 1), (3, 1, 'B10', 1),
    -- Hàng C: Regular (10 ghế)
    (3, 1, 'C1', 1), (3, 1, 'C2', 0), (3, 1, 'C3', 1), (3, 1, 'C4', 1), (3, 1, 'C5', 1),
    (3, 1, 'C6', 0), (3, 1, 'C7', 1), (3, 1, 'C8', 1), (3, 1, 'C9', 1), (3, 1, 'C10', 0),
    -- Hàng D: VIP (cột 3-8), Regular (cột 1,2,9,10)
    (3, 1, 'D1', 1), (3, 1, 'D2', 1), (3, 2, 'D3', 1), (3, 2, 'D4', 0), (3, 2, 'D5', 1),
    (3, 2, 'D6', 1), (3, 2, 'D7', 1), (3, 2, 'D8', 0), (3, 1, 'D9', 1), (3, 1, 'D10', 1),
    -- Hàng E: VIP (cột 3-8), Regular (cột 1,2,9,10)
    (3, 1, 'E1', 1), (3, 1, 'E2', 0), (3, 2, 'E3', 1), (3, 2, 'E4', 1), (3, 2, 'E5', 1),
    (3, 2, 'E6', 0), (3, 2, 'E7', 1), (3, 2, 'E8', 1), (3, 1, 'E9', 1), (3, 1, 'E10', 0),
    -- Hàng F: VIP (cột 3-8), Regular (cột 1,2,9,10)
    (3, 1, 'F1', 1), (3, 1, 'F2', 1), (3, 2, 'F3', 0), (3, 2, 'F4', 1), (3, 2, 'F5', 1),
    (3, 2, 'F6', 1), (3, 2, 'F7', 0), (3, 2, 'F8', 1), (3, 1, 'F9', 1), (3, 1, 'F10', 1),
    -- Hàng G: Regular (10 ghế)
    (3, 1, 'G1', 1), (3, 1, 'G2', 1), (3, 1, 'G3', 1), (3, 1, 'G4', 0), (3, 1, 'G5', 1),
    (3, 1, 'G6', 1), (3, 1, 'G7', 1), (3, 1, 'G8', 0), (3, 1, 'G9', 1), (3, 1, 'G10', 1),
    -- Hàng H: Regular (10 ghế)
    (3, 1, 'H1', 1), (3, 1, 'H2', 0), (3, 1, 'H3', 1), (3, 1, 'H4', 1), (3, 1, 'H5', 1),
    (3, 1, 'H6', 1), (3, 1, 'H7', 0), (3, 1, 'H8', 1), (3, 1, 'H9', 1), (3, 1, 'H10', 1),
    -- Hàng I: Couple (6 ghế)
    (3, 3, 'I1', 1), (3, 3, 'I2', 0), (3, 3, 'I3', 1), (3, 3, 'I4', 1), (3, 3, 'I5', 1), (3, 3, 'I6', 0);

ALTER TABLE Combo
    ADD Status NVARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (Status IN ('Active', 'Inactive'));
GO

INSERT INTO Combo (Name, Price, Description, Status)
VALUES
    (N'Combo Solo', 80000.00, N'Bỏng ngô nhỏ và nước ngọt 16oz', 'Active'),
    (N'Combo Couple', 150000.00, N'Bỏng ngô lớn và 2 nước ngọt 22oz', 'Active'),
    (N'Combo Family', 250000.00, N'2 bỏng ngô lớn, 3 nước ngọt 22oz, 1 snack', 'Inactive');
GO

-- Bảng Payment: Lưu thông tin thanh toán PayOS
CREATE TABLE Payment (
                         id BIGINT IDENTITY(1,1) PRIMARY KEY,
                         order_code VARCHAR(50) NOT NULL UNIQUE,
                         amount INT NOT NULL,
                         description NVARCHAR(255),
                         status NVARCHAR(50) NOT NULL, -- PENDING, SUCCESS, FAILED
                         checkout_url NVARCHAR(MAX),
                         ticket_id INT NOT NULL,
                         created_at DATETIME DEFAULT GETDATE(),
                         updated_at DATETIME DEFAULT GETDATE(),
                         FOREIGN KEY (ticket_id) REFERENCES Ticket(TicketID)
);
GO

-- chi chay neu loi (nho nha)
ALTER TABLE Ticket ALTER COLUMN SeatID INT NOT NULL;
ALTER TABLE Ticket ALTER COLUMN ShowtimeID INT NOT NULL;
ALTER TABLE Ticket ALTER COLUMN ComboID INT;
ALTER TABLE Seat ALTER COLUMN SeatID INT NOT NULL;
ALTER TABLE Showtimes ALTER COLUMN ShowtimeID INT NOT NULL;
ALTER TABLE Combo ALTER COLUMN ComboID INT;

DROP TRIGGER TRG_AfterTicketConfirm;
GO

-- duy