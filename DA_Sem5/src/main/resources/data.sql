INSERT INTO Role (RoleID, RoleName) VALUES (2, 'USER');
INSERT INTO Role (RoleID, RoleName) VALUES (1, 'ADMIN');

INSERT INTO Branch (Name, Address, City) VALUES ('Hanoi Branch', '123 Hanoi Street', 'Hanoi');
INSERT INTO Branch (Name, Address, City) VALUES ('Danang Branch', '456 Danang Street', 'Danang');
INSERT INTO Branch (Name, Address, City) VALUES ('HCM Branch', '789 HCM Street', 'Ho Chi Minh City');

-- Bảng Otp: Lưu trữ mã OTP
CREATE TABLE Otp (
                     OtpID INT PRIMARY KEY IDENTITY,
                     Email VARCHAR(100) NOT NULL,
                     OtpCode VARCHAR(6) NOT NULL,
                     CreatedAt DATETIME DEFAULT GETDATE(),
                     ExpiresAt DATETIME NOT NULL,
                     IsUsed BIT NOT NULL DEFAULT 0,
                     FOREIGN KEY (Email) REFERENCES Account(Email)
);
GO
