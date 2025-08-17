INSERT INTO Role (RoleID, RoleName) VALUES (1, 'ADMIN');
INSERT INTO Role (RoleID, RoleName) VALUES (2, 'USER');
INSERT INTO Role (RoleID, RoleName) VALUES (3, 'MANAGER');
INSERT INTO Role (RoleID, RoleName) VALUES (4, 'STAFF');

INSERT INTO Branch (Name, Address, City) VALUES (N'Hà Nội', N'KĐT Vinhomes Smart City, Nam Từ Liêm, Hà Nội, Việt Nam', N'Hà Nội');
INSERT INTO Branch (Name, Address, City) VALUES (N'Đà Nẵng',N'910A Ngô Quyền, An Hải, Sơn Trà, Đà Nẵng 550000, Việt Nam', N'Đà Nẵng');
INSERT INTO Branch (Name, Address, City) VALUES (N'TP. Hồ Chí Minh',N'72 Lê Thánh Tôn, Bến Nghé, Quận 1, Hồ Chí Minh, Việt Nam', N'TP. Hồ Chí Minh');

INSERT INTO Account (Email, Password,FullName,PhoneNumber,RoleID,BranchID,IsActive,CreatedAt,googleAuth)
VALUES ('cimscinema@gmail.com','$2a$10$5YJJZyZfLqWyHZv9LDtyaeFHy8xox3zuOSAIXF04brK2iEy0EueaS', -- Mật khẩu: admin123
        'Admin','0123456789',1,1,1,
        GETDATE(), 1);

UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3724.677216907171!2d105.75184537471381!3d21.005572188575627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ad3f5eb40863%3A0xdcd0af3100a5065b!2sVincom%20Mega%20Mall%20Smart%20City!5e0!3m2!1svi!2s!4v1752319358788!5m2!1svi!2s' WHERE BranchID = 1;
UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3833.8896787721396!2d108.22757767460001!3d16.071213639385782!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3142182e92da4189%3A0x6c81c812834b1bdb!2zVmluY29tIFBsYXphIMSQw6AgTuG6tW5n!5e0!3m2!1svi!2s!4v1752319377777!5m2!1svi!2s' WHERE BranchID = 2;
UPDATE Branch SET mapUrl = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d88677.12860143828!2d106.65225668677587!3d10.810359067459054!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4876c29a9b%3A0xd2c79768678d2142!2zVmluY29tIENlbnRlciDEkOG7k25nIEto4bufaQ!5e0!3m2!1svi!2s!4v1752319244173!5m2!1svi!2s' WHERE BranchID = 3;

INSERT INTO Auditorium (BranchID, Name, Capacity, Equipment, Status, CreatedAt, UpdatedAt)
VALUES
    (1, N'Phòng 1', 90, N'Máy chiếu 4K', N'Hoạt động', GETDATE(), GETDATE()),
    (1, N'Phòng 2', 90, N'Máy chiếu 3D', N'Hoạt động', GETDATE(), GETDATE()),
    (1, N'Phòng 3', 90, N'Máy chiếu HD', N'Hoạt động', GETDATE(), GETDATE()),
    (1, N'Phòng 4', 90, N'Máy chiếu Laser', N'Hoạt động', GETDATE(), GETDATE());

-- Chi nhánh 2
INSERT INTO Auditorium (BranchID, Name, Capacity, Equipment, Status, CreatedAt, UpdatedAt)
VALUES
    (2, N'Phòng 1', 90, N'Máy chiếu 4K', N'Hoạt động', GETDATE(), GETDATE()),
    (2, N'Phòng 2', 90, N'Máy chiếu 3D', N'Hoạt động', GETDATE(), GETDATE()),
    (2, N'Phòng 3', 90, N'Máy chiếu HD', N'Hoạt động', GETDATE(), GETDATE()),
    (2, N'Phòng 4', 90, N'Máy chiếu Laser', N'Hoạt động', GETDATE(), GETDATE());

-- Chi nhánh 3
INSERT INTO Auditorium (BranchID, Name, Capacity, Equipment, Status, CreatedAt, UpdatedAt)
VALUES
    (3, N'Phòng 1', 90, N'Máy chiếu 4K', N'Hoạt động', GETDATE(), GETDATE()),
    (3, N'Phòng 2', 90, N'Máy chiếu 3D', N'Hoạt động', GETDATE(), GETDATE()),
    (3, N'Phòng 3', 90, N'Máy chiếu HD', N'Hoạt động', GETDATE(), GETDATE()),
    (3, N'Phòng 4', 90, N'Máy chiếu Laser', N'Hoạt động', GETDATE(), GETDATE());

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

INSERT INTO Combo (Name, Price, Description, Status)
VALUES
    (N'Combo Solo', 80000.00, N'Bỏng ngô nhỏ và nước ngọt 16oz', 'Active'),
    (N'Combo Couple', 150000.00, N'Bỏng ngô lớn và 2 nước ngọt 22oz', 'Active'),
    (N'Combo Family', 250000.00, N'2 bỏng ngô lớn, 3 nước ngọt 22oz, 1 snack', 'Inactive');
GO

INSERT INTO Discount (DiscountCode, Description, DiscountPercentage, StartDate, EndDate, IsActive, PointCost, UsageLimit)
VALUES
(N'TET2025', N'Giảm 20% dịp Tết Nguyên Đán 2025', 20.00, '2025-01-20', '2025-02-10', 1, 0, 500),

(N'NEWUSER', N'Chào mừng người dùng mới - giảm 15%', 15.00, '2025-01-01', '2025-12-31', 1, 0, 1000),

(N'LOYAL30', N'Ưu đãi khách hàng thân thiết - giảm 30%', 30.00, '2025-03-01', '2025-08-31', 1, 100, 300),

(N'WEEKEND10', N'Giảm 10% cho vé cuối tuần', 10.00, '2025-05-01', '2025-12-31', 1, 0, 9999),

(N'SUMMER25', N'Khuyến mãi mùa hè - giảm 25%', 25.00, '2025-06-01', '2025-07-31', 1, 50, 400);


INSERT INTO ScreeningPeriod (MovieID, BranchID, StartDate, EndDate)
VALUES
    (1, 2, '2025-07-15', '2025-08-25')

    INSERT INTO Discount (
    DiscountCode,
    Description,
    DiscountPercentage,
    StartDate,
    EndDate,
    IsActive,
    CreatedAt,
    PointCost,
    UsageLimit
)
VALUES (
    'MEMBER20',
    N'Giảm giá 20% cho thành viên thân thiết',
    20.00,
    '2025-07-15',
    '2025-08-15',
    1,
    GETDATE(),
    100, -- điểm tích lũy cần để đổi
    100 -- số lần có thể sử dụng
    );

-- Thêm mã giảm giá: WELCOME10 - giảm 10% cho khách mới
INSERT INTO Discount (
    DiscountCode,
    Description,
    DiscountPercentage,
    StartDate,
    EndDate,
    IsActive,
    CreatedAt,
    PointCost,
    UsageLimit
)
VALUES (
           'WELCOME10',
           N'Giảm 10% cho khách hàng mới',
           10.00,
           '2025-07-15',
           '2025-12-31',
           1,
           GETDATE(),
           0,  -- không cần điểm đổi
           1   -- mỗi người dùng 1 lần
       );

-- Thêm mã giảm giá: COMBO30 - giảm 30% khi mua combo
INSERT INTO Discount (
    DiscountCode,
    Description,
    DiscountPercentage,
    StartDate,
    EndDate,
    IsActive,
    CreatedAt,
    PointCost,
    UsageLimit
)
VALUES (
           'COMBO30',
           N'Giảm 30% khi mua combo bắp + nước',
           30.00,
           '2025-07-15',
           '2025-09-30',
           1,
           GETDATE(),
           0,
           500  -- tổng số lượt sử dụng
       );

-- Thêm mã giảm giá: LOYAL50 - giảm 50% cho hội viên bạc trở lên
INSERT INTO Discount (
    DiscountCode,
    Description,
    DiscountPercentage,
    StartDate,
    EndDate,
    IsActive,
    CreatedAt,
    PointCost,
    UsageLimit
)
VALUES (
           'LOYAL50',
           N'Giảm 50% cho hội viên bạc trở lên',
           50.00,
           '2025-07-15',
           '2025-12-31',
           1,
           GETDATE(),
           200,
           50
       );
