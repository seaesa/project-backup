package org.example.cimscinema.repository;

import org.example.cimscinema.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    
    // Tìm cuộc hội thoại theo customer ID
    Optional<Conversation> findByCustomerId(String customerId);
    
    // Tìm cuộc hội thoại theo staff ID
    List<Conversation> findByStaffId(String staffId);
    
    // Tìm cuộc hội thoại theo status
    List<Conversation> findByStatus(Conversation.ConversationStatus status);
    
    // Tìm cuộc hội thoại đang mở (chưa được gán)
    List<Conversation> findByStatusOrderByCreatedAtDesc(Conversation.ConversationStatus status);
    
    // Tìm cuộc hội thoại theo customer hoặc staff
    @Query("SELECT c FROM Conversation c WHERE c.customerId = :userId OR c.staffId = :userId ORDER BY c.lastMessageAt DESC")
    List<Conversation> findByUserId(@Param("userId") String userId);
    
    // Tìm cuộc hội thoại đang hoạt động (OPEN hoặc ASSIGNED)
    @Query("SELECT c FROM Conversation c WHERE c.status IN ('OPEN', 'ASSIGNED') ORDER BY c.lastMessageAt DESC")
    List<Conversation> findActiveConversations();
    
    // Đếm số cuộc hội thoại chưa đọc của staff
    @Query("SELECT COUNT(c) FROM Conversation c WHERE c.staffId = :staffId AND c.status = 'ASSIGNED'")
    Long countUnassignedConversationsForStaff(@Param("staffId") String staffId);
    
    // Tìm cuộc hội thoại theo customer email
    Optional<Conversation> findByCustomerEmail(String customerEmail);
} 