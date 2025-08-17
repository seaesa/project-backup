package org.example.cimscinema.repository;

import org.example.cimscinema.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    
    // Tìm tin nhắn theo conversation ID
    @Query("SELECT c FROM ChatMessage c WHERE c.conversation.id = :conversationId ORDER BY c.timestamp ASC")
    List<ChatMessage> findByConversationId(@Param("conversationId") Long conversationId);
    
    // Tìm tin nhắn chưa đọc theo conversation ID và receiver ID
    @Query("SELECT c FROM ChatMessage c WHERE c.conversation.id = :conversationId AND c.receiverId = :receiverId AND c.isRead = false ORDER BY c.timestamp ASC")
    List<ChatMessage> findUnreadMessagesByConversationAndReceiver(@Param("conversationId") Long conversationId, 
                                                                  @Param("receiverId") String receiverId);
    
    // Đếm tin nhắn chưa đọc theo conversation ID và receiver ID
    @Query("SELECT COUNT(c) FROM ChatMessage c WHERE c.conversation.id = :conversationId AND c.receiverId = :receiverId AND c.isRead = false")
    Long countUnreadMessagesByConversationAndReceiver(@Param("conversationId") Long conversationId, 
                                                      @Param("receiverId") String receiverId);
    
    // Đánh dấu tin nhắn đã đọc
    @Modifying
    @Query("UPDATE ChatMessage c SET c.isRead = true, c.readAt = CURRENT_TIMESTAMP WHERE c.conversation.id = :conversationId AND c.receiverId = :receiverId AND c.isRead = false")
    void markMessagesAsRead(@Param("conversationId") Long conversationId, 
                           @Param("receiverId") String receiverId);
    
    // Tìm tin nhắn cuối cùng của conversation
    @Query("SELECT c FROM ChatMessage c WHERE c.conversation.id = :conversationId ORDER BY c.timestamp DESC")
    List<ChatMessage> findLastMessageByConversation(@Param("conversationId") Long conversationId);
    
    // Legacy methods for backward compatibility
    @Query("SELECT c FROM ChatMessage c WHERE " +
           "(c.senderId = :userId1 AND c.receiverId = :userId2) OR " +
           "(c.senderId = :userId2 AND c.receiverId = :userId1) " +
           "ORDER BY c.timestamp ASC")
    List<ChatMessage> findConversationBetweenUsers(@Param("userId1") String userId1, 
                                                   @Param("userId2") String userId2);
    
    @Query("SELECT c FROM ChatMessage c WHERE " +
           "c.senderRole = 'staff' AND c.receiverId = :userId " +
           "ORDER BY c.timestamp DESC")
    List<ChatMessage> findStaffMessagesForUser(@Param("userId") String userId);
    
    @Query("SELECT c FROM ChatMessage c WHERE " +
           "c.senderRole = 'user' AND c.receiverId = :staffId " +
           "ORDER BY c.timestamp DESC")
    List<ChatMessage> findUserMessagesForStaff(@Param("staffId") String staffId);
} 