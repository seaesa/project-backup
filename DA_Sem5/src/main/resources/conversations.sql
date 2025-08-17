-- Tạo bảng conversations
CREATE TABLE IF NOT EXISTS conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    staff_id VARCHAR(255),
    staff_name VARCHAR(255),
    status ENUM('OPEN', 'ASSIGNED', 'CLOSED', 'RESOLVED') DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subject VARCHAR(500) DEFAULT 'Hỗ trợ khách hàng',
    INDEX idx_customer_id (customer_id),
    INDEX idx_staff_id (staff_id),
    INDEX idx_status (status),
    INDEX idx_last_message_at (last_message_at)
);

-- Cập nhật bảng chat_messages để thêm conversation_id
ALTER TABLE chat_messages 
ADD COLUMN conversation_id BIGINT,
ADD COLUMN is_read BOOLEAN DEFAULT FALSE,
ADD COLUMN read_at TIMESTAMP NULL,
ADD FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
ADD INDEX idx_conversation_id (conversation_id),
ADD INDEX idx_is_read (is_read);

-- Thêm dữ liệu mẫu cho conversations
INSERT INTO conversations (customer_id, customer_name, customer_email, subject, status) VALUES
('user1', 'Nguyễn Văn A', 'nguyenvana@email.com', 'Hỏi về lịch chiếu phim', 'OPEN'),
('user2', 'Trần Thị B', 'tranthib@email.com', 'Vấn đề đặt vé online', 'ASSIGNED'),
('user3', 'Lê Văn C', 'levanc@email.com', 'Thông tin về combo', 'OPEN');

-- Cập nhật chat_messages hiện có để liên kết với conversations
UPDATE chat_messages SET conversation_id = 1 WHERE sender_id = 'user1' OR receiver_id = 'user1';
UPDATE chat_messages SET conversation_id = 2 WHERE sender_id = 'user2' OR receiver_id = 'user2';
UPDATE chat_messages SET conversation_id = 3 WHERE sender_id = 'user3' OR receiver_id = 'user3'; 