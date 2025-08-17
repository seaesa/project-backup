-- Create chat_messages table
CREATE TABLE chat_messages (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    sender_id NVARCHAR(255) NOT NULL,
    sender_name NVARCHAR(255) NOT NULL,
    sender_role NVARCHAR(50) NOT NULL,
    receiver_id NVARCHAR(255),
    content NTEXT,
    message_type NVARCHAR(50) DEFAULT 'message',
    timestamp DATETIME2 DEFAULT GETDATE()
);

-- Create indexes for better performance
CREATE INDEX idx_chat_sender_id ON chat_messages(sender_id);
CREATE INDEX idx_chat_receiver_id ON chat_messages(receiver_id);
CREATE INDEX idx_chat_timestamp ON chat_messages(timestamp);
CREATE INDEX idx_chat_sender_role ON chat_messages(sender_role); 