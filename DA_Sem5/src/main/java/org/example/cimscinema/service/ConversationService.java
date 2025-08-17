package org.example.cimscinema.service;

import org.example.cimscinema.dto.ConversationDTO;
import org.example.cimscinema.entity.Conversation;
import org.example.cimscinema.entity.ChatMessage;
import org.example.cimscinema.repository.ConversationRepository;
import org.example.cimscinema.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ConversationService {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    // Tạo cuộc hội thoại mới cho khách hàng
    @Transactional
    public ConversationDTO createConversation(String customerId, String customerName, String customerEmail, String subject) {
        // Kiểm tra xem khách hàng đã có cuộc hội thoại đang mở chưa
        Optional<Conversation> existingConversation = conversationRepository.findByCustomerId(customerId);
        if (existingConversation.isPresent() && 
            (existingConversation.get().getStatus() == Conversation.ConversationStatus.OPEN || 
             existingConversation.get().getStatus() == Conversation.ConversationStatus.ASSIGNED)) {
            return convertToDTO(existingConversation.get());
        }

        Conversation conversation = new Conversation();
        conversation.setCustomerId(customerId);
        conversation.setCustomerName(customerName);
        conversation.setCustomerEmail(customerEmail);
        conversation.setSubject(subject != null ? subject : "Hỗ trợ khách hàng");
        conversation.setStatus(Conversation.ConversationStatus.OPEN);

        Conversation savedConversation = conversationRepository.save(conversation);
        return convertToDTO(savedConversation);
    }

    // Gán cuộc hội thoại cho staff
    @Transactional
    public ConversationDTO assignConversationToStaff(Long conversationId, String staffId, String staffName) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            conversation.setStaffId(staffId);
            conversation.setStaffName(staffName);
            conversation.setStatus(Conversation.ConversationStatus.ASSIGNED);
            conversation.setUpdatedAt(LocalDateTime.now());

            Conversation savedConversation = conversationRepository.save(conversation);
            return convertToDTO(savedConversation);
        }
        return null;
    }

    // Đóng cuộc hội thoại
    @Transactional
    public ConversationDTO closeConversation(Long conversationId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            conversation.setStatus(Conversation.ConversationStatus.CLOSED);
            conversation.setUpdatedAt(LocalDateTime.now());

            Conversation savedConversation = conversationRepository.save(conversation);
            return convertToDTO(savedConversation);
        }
        return null;
    }

    // Giải quyết cuộc hội thoại
    @Transactional
    public ConversationDTO resolveConversation(Long conversationId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            conversation.setStatus(Conversation.ConversationStatus.RESOLVED);
            conversation.setUpdatedAt(LocalDateTime.now());

            Conversation savedConversation = conversationRepository.save(conversation);
            return convertToDTO(savedConversation);
        }
        return null;
    }

    // Cập nhật thời gian tin nhắn cuối
    @Transactional
    public void updateLastMessageTime(Long conversationId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            conversation.setLastMessageAt(LocalDateTime.now());
            conversation.setUpdatedAt(LocalDateTime.now());
            conversationRepository.save(conversation);
        }
    }

    // Lấy danh sách cuộc hội thoại theo user ID
    public List<ConversationDTO> getConversationsByUserId(String userId) {
        List<Conversation> conversations = conversationRepository.findByUserId(userId);
        return conversations.stream()
                .map(this::convertToDTOWithLastMessage)
                .collect(Collectors.toList());
    }

    // Lấy danh sách cuộc hội thoại đang hoạt động
    public List<ConversationDTO> getActiveConversations() {
        List<Conversation> conversations = conversationRepository.findActiveConversations();
        return conversations.stream()
                .map(this::convertToDTOWithLastMessage)
                .collect(Collectors.toList());
    }

    // Lấy cuộc hội thoại theo ID
    public ConversationDTO getConversationById(Long conversationId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        return conversationOpt.map(this::convertToDTOWithLastMessage).orElse(null);
    }

    // Lấy cuộc hội thoại theo customer ID
    public ConversationDTO getConversationByCustomerId(String customerId) {
        Optional<Conversation> conversationOpt = conversationRepository.findByCustomerId(customerId);
        return conversationOpt.map(this::convertToDTOWithLastMessage).orElse(null);
    }

    // Đánh dấu tin nhắn đã đọc
    @Transactional
    public void markMessagesAsRead(Long conversationId, String receiverId) {
        chatMessageRepository.markMessagesAsRead(conversationId, receiverId);
    }

    // Đếm tin nhắn chưa đọc
    public Long countUnreadMessages(Long conversationId, String receiverId) {
        return chatMessageRepository.countUnreadMessagesByConversationAndReceiver(conversationId, receiverId);
    }

    private ConversationDTO convertToDTO(Conversation conversation) {
        return new ConversationDTO(
            conversation.getId(),
            conversation.getCustomerId(),
            conversation.getCustomerName(),
            conversation.getCustomerEmail(),
            conversation.getStaffId(),
            conversation.getStaffName(),
            conversation.getStatus(),
            conversation.getCreatedAt(),
            conversation.getUpdatedAt(),
            conversation.getLastMessageAt(),
            conversation.getSubject()
        );
    }

    private ConversationDTO convertToDTOWithLastMessage(Conversation conversation) {
        ConversationDTO dto = convertToDTO(conversation);
        
        // Lấy tin nhắn cuối cùng
        List<ChatMessage> lastMessages = chatMessageRepository.findLastMessageByConversation(conversation.getId());
        if (!lastMessages.isEmpty()) {
            dto.setLastMessage(lastMessages.get(0).getContent());
        }
        
        // Đếm tin nhắn chưa đọc
        if (conversation.getStaffId() != null) {
            // Nếu đã có staff, đếm tin nhắn chưa đọc của staff
            Long unreadCount = chatMessageRepository.countUnreadMessagesByConversationAndReceiver(
                conversation.getId(), conversation.getStaffId());
            dto.setUnreadCount(unreadCount.intValue());
        } else {
            // Nếu chưa có staff, đếm tin nhắn chưa đọc của customer
            Long unreadCount = chatMessageRepository.countUnreadMessagesByConversationAndReceiver(
                conversation.getId(), conversation.getCustomerId());
            dto.setUnreadCount(unreadCount.intValue());
        }
        
        dto.setIsActive(conversation.getStatus() == Conversation.ConversationStatus.OPEN || 
                       conversation.getStatus() == Conversation.ConversationStatus.ASSIGNED);
        
        return dto;
    }
} 