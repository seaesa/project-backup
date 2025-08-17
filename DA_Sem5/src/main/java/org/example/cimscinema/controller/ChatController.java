package org.example.cimscinema.controller;

import org.example.cimscinema.dto.ChatMessageDTO;
import org.example.cimscinema.dto.ConversationDTO;
import org.example.cimscinema.service.ChatService;
import org.example.cimscinema.service.ConversationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat.sendMessage")
    @SendTo("/topic/public")
    public ChatMessageDTO sendMessage(@Payload ChatMessageDTO chatMessage) {
        // Save message to database
        ChatMessageDTO savedMessage = chatService.saveMessage(chatMessage);
        
        // Route message based on conversation
        if (chatMessage.getConversationId() != null) {
            // Send to conversation-specific topic
            messagingTemplate.convertAndSend("/topic/conversation/" + chatMessage.getConversationId(), savedMessage);
            
            // If user message, also send to staff room
            if ("user".equals(chatMessage.getSenderRole())) {
                messagingTemplate.convertAndSend("/topic/staff", savedMessage);
            }
            
            // If staff message, also send to staff room for conversation updates
            if ("staff".equals(chatMessage.getSenderRole())) {
                messagingTemplate.convertAndSend("/topic/staff", savedMessage);
            }
        }
        
        return savedMessage;
    }

    @MessageMapping("/chat.addUser")
    @SendTo("/topic/public")
    public ChatMessageDTO addUser(@Payload ChatMessageDTO chatMessage, 
                                 SimpMessageHeaderAccessor headerAccessor) {
        // Add user info in web socket session
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSenderName());
        headerAccessor.getSessionAttributes().put("userId", chatMessage.getSenderId());
        headerAccessor.getSessionAttributes().put("userRole", chatMessage.getSenderRole());
        headerAccessor.getSessionAttributes().put("conversationId", chatMessage.getConversationId());
        
        // Join conversation room if conversationId exists
        if (chatMessage.getConversationId() != null) {
            messagingTemplate.convertAndSend("/topic/conversation/" + chatMessage.getConversationId(), 
                new ChatMessageDTO(null, null, chatMessage.getSenderName(), 
                    chatMessage.getSenderRole(), null, "User joined the conversation", "JOIN", null, chatMessage.getConversationId(), false, null));
        }
        
        return chatMessage;
    }

    @MessageMapping("/chat.leaveUser")
    @SendTo("/topic/public")
    public ChatMessageDTO leaveUser(@Payload ChatMessageDTO chatMessage) {
        if (chatMessage.getConversationId() != null) {
            messagingTemplate.convertAndSend("/topic/conversation/" + chatMessage.getConversationId(), 
                new ChatMessageDTO(null, null, chatMessage.getSenderName(), 
                    chatMessage.getSenderRole(), null, "User left the conversation", "LEAVE", null, chatMessage.getConversationId(), false, null));
        }
        return chatMessage;
    }

    // REST endpoints for chat history and management
    @RestController
    @RequestMapping("/api/chat")
    @CrossOrigin(origins = "*")
    public static class ChatRestController {

        @Autowired
        private ChatService chatService;

        @Autowired
        private ConversationService conversationService;

        @GetMapping("/conversations/{userId}")
        public ResponseEntity<List<ConversationDTO>> getConversationsByUserId(@PathVariable String userId) {
            List<ConversationDTO> conversations = conversationService.getConversationsByUserId(userId);
            return ResponseEntity.ok(conversations);
        }

        @GetMapping("/conversations/active")
        public ResponseEntity<List<ConversationDTO>> getActiveConversations() {
            List<ConversationDTO> conversations = conversationService.getActiveConversations();
            return ResponseEntity.ok(conversations);
        }

        @GetMapping("/conversation/{conversationId}")
        public ResponseEntity<ConversationDTO> getConversationById(@PathVariable Long conversationId) {
            ConversationDTO conversation = conversationService.getConversationById(conversationId);
            if (conversation != null) {
                return ResponseEntity.ok(conversation);
            } else {
                return ResponseEntity.notFound().build();
            }
        }

        @GetMapping("/conversation/customer/{customerId}")
        public ResponseEntity<ConversationDTO> getConversationByCustomerId(@PathVariable String customerId) {
            ConversationDTO conversation = conversationService.getConversationByCustomerId(customerId);
            if (conversation != null) {
                return ResponseEntity.ok(conversation);
            } else {
                return ResponseEntity.noContent().build();
            }
        }

        @GetMapping("/history/{conversationId}")
        public ResponseEntity<List<ChatMessageDTO>> getConversationHistory(@PathVariable Long conversationId) {
            List<ChatMessageDTO> messages = chatService.getConversationHistory(conversationId);
            return ResponseEntity.ok(messages);
        }

        @GetMapping("/history/{userId1}/{userId2}")
        public ResponseEntity<List<ChatMessageDTO>> getConversationHistory(@PathVariable String userId1, @PathVariable String userId2) {
            List<ChatMessageDTO> messages = chatService.getConversationHistory(userId1, userId2);
            return ResponseEntity.ok(messages);
        }

        @PostMapping("/send")
        public ResponseEntity<ChatMessageDTO> sendMessage(@RequestBody ChatMessageDTO message) {
            ChatMessageDTO savedMessage = chatService.saveMessage(message);
            return ResponseEntity.ok(savedMessage);
        }

        @PostMapping("/conversation/create")
        public ResponseEntity<ConversationDTO> createConversation(@RequestBody ConversationCreateRequest request) {
            ConversationDTO conversation = conversationService.createConversation(
                request.getCustomerId(), 
                request.getCustomerName(), 
                request.getCustomerEmail(), 
                request.getSubject()
            );
            return ResponseEntity.ok(conversation);
        }

        @PostMapping("/conversation/{conversationId}/assign")
        public ResponseEntity<ConversationDTO> assignConversation(@PathVariable Long conversationId, @RequestBody ConversationAssignRequest request) {
            ConversationDTO conversation = conversationService.assignConversationToStaff(conversationId, request.getStaffId(), request.getStaffName());
            if (conversation != null) {
                return ResponseEntity.ok(conversation);
            } else {
                return ResponseEntity.notFound().build();
            }
        }

        @PostMapping("/conversation/{conversationId}/close")
        public ResponseEntity<ConversationDTO> closeConversation(@PathVariable Long conversationId) {
            ConversationDTO conversation = conversationService.closeConversation(conversationId);
            if (conversation != null) {
                return ResponseEntity.ok(conversation);
            } else {
                return ResponseEntity.notFound().build();
            }
        }

        @PostMapping("/conversation/{conversationId}/resolve")
        public ResponseEntity<ConversationDTO> resolveConversation(@PathVariable Long conversationId) {
            ConversationDTO conversation = conversationService.resolveConversation(conversationId);
            if (conversation != null) {
                return ResponseEntity.ok(conversation);
            } else {
                return ResponseEntity.notFound().build();
            }
        }

        @PostMapping("/conversation/{conversationId}/read")
        public void markMessagesAsRead(@PathVariable Long conversationId, @RequestBody MarkReadRequest request) {
            chatService.markMessagesAsRead(conversationId, request.getReceiverId());
        }

        // Request DTOs
        public static class ConversationCreateRequest {
            private String customerId;
            private String customerName;
            private String customerEmail;
            private String subject;

            // Getters and setters
            public String getCustomerId() { return customerId; }
            public void setCustomerId(String customerId) { this.customerId = customerId; }
            public String getCustomerName() { return customerName; }
            public void setCustomerName(String customerName) { this.customerName = customerName; }
            public String getCustomerEmail() { return customerEmail; }
            public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
            public String getSubject() { return subject; }
            public void setSubject(String subject) { this.subject = subject; }
        }

        public static class ConversationAssignRequest {
            private String staffId;
            private String staffName;

            // Getters and setters
            public String getStaffId() { return staffId; }
            public void setStaffId(String staffId) { this.staffId = staffId; }
            public String getStaffName() { return staffName; }
            public void setStaffName(String staffName) { this.staffName = staffName; }
        }

        public static class MarkReadRequest {
            private String receiverId;

            // Getters and setters
            public String getReceiverId() { return receiverId; }
            public void setReceiverId(String receiverId) { this.receiverId = receiverId; }
        }
    }
} 