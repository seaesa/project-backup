package org.example.cimscinema.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDTO {
    private Long id;
    private String senderId;
    private String senderName;
    private String senderRole;
    private String receiverId;
    private String content;
    private String messageType;
    private LocalDateTime timestamp;
    private Long conversationId;
    private Boolean isRead;
    private LocalDateTime readAt;
} 