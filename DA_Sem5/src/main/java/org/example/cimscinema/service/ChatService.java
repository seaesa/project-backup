package org.example.cimscinema.service;

import org.example.cimscinema.dto.ChatMessageDTO;
import org.example.cimscinema.entity.ChatMessage;
import org.example.cimscinema.entity.Conversation;
import org.example.cimscinema.repository.ChatMessageRepository;
import org.example.cimscinema.repository.ConversationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ChatService {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private ConversationService conversationService;

    @Transactional
    public ChatMessageDTO saveMessage(ChatMessageDTO messageDTO) {
        ChatMessage message = new ChatMessage();
        message.setSenderId(messageDTO.getSenderId());
        message.setSenderName(messageDTO.getSenderName());
        message.setSenderRole(messageDTO.getSenderRole());
        message.setReceiverId(messageDTO.getReceiverId());
        message.setContent(messageDTO.getContent());
        message.setMessageType(messageDTO.getMessageType());
        message.setTimestamp(messageDTO.getTimestamp());
        message.setIsRead(messageDTO.getIsRead());
        message.setReadAt(messageDTO.getReadAt());

        // Lấy conversation
        if (messageDTO.getConversationId() != null) {
            Optional<Conversation> conversationOpt = conversationRepository.findById(messageDTO.getConversationId());
            if (conversationOpt.isPresent()) {
                message.setConversation(conversationOpt.get());
                // Cập nhật thời gian tin nhắn cuối
                conversationService.updateLastMessageTime(messageDTO.getConversationId());
            }
        }

        ChatMessage savedMessage = chatMessageRepository.save(message);
        return convertToDTO(savedMessage);
    }

    public List<ChatMessageDTO> getConversationHistory(Long conversationId) {
        List<ChatMessage> messages = chatMessageRepository.findByConversationId(conversationId);
        return messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ChatMessageDTO> getConversationHistory(String userId1, String userId2) {
        List<ChatMessage> messages = chatMessageRepository.findConversationBetweenUsers(userId1, userId2);
        return messages.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markMessagesAsRead(Long conversationId, String receiverId) {
        chatMessageRepository.markMessagesAsRead(conversationId, receiverId);
    }

    public Long countUnreadMessages(Long conversationId, String receiverId) {
        return chatMessageRepository.countUnreadMessagesByConversationAndReceiver(conversationId, receiverId);
    }

    private ChatMessageDTO convertToDTO(ChatMessage message) {
        ChatMessageDTO dto = new ChatMessageDTO(
            message.getId(),
            message.getSenderId(),
            message.getSenderName(),
            message.getSenderRole(),
            message.getReceiverId(),
            message.getContent(),
            message.getMessageType(),
            message.getTimestamp(),
            message.getConversation() != null ? message.getConversation().getId() : null,
            message.getIsRead(),
            message.getReadAt()
        );
        
        return dto;
    }
} 