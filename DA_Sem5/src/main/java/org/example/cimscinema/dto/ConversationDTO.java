package org.example.cimscinema.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.example.cimscinema.entity.Conversation;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConversationDTO {
    private Long id;
    private String customerId;
    private String customerName;
    private String customerEmail;
    private String staffId;
    private String staffName;
    private Conversation.ConversationStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime lastMessageAt;
    private String subject;
    private String lastMessage;
    private Integer unreadCount;
    private Boolean isActive;
    
    public ConversationDTO(Long id, String customerId, String customerName, String customerEmail,
                          String staffId, String staffName, Conversation.ConversationStatus status,
                          LocalDateTime createdAt, LocalDateTime updatedAt, LocalDateTime lastMessageAt,
                          String subject) {
        this.id = id;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.staffId = staffId;
        this.staffName = staffName;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.lastMessageAt = lastMessageAt;
        this.subject = subject;
    }
} 