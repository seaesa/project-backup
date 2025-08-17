import React, { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import "@chatscope/chat-ui-kit-styles/dist/default/styles.min.css";

import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message,
  MessageInput,
  Avatar,
  Sidebar,
  ConversationHeader,
  ConversationList,
  Conversation,
  Search,
  InfoButton,
  VideoCallButton,
  VoiceCallButton,
} from "@chatscope/chat-ui-kit-react";
import "../style/ChatBox.css";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "axios";
import { ShieldCloseIcon } from "lucide-react";

const StaffChatBox = ({ currentUser, isOpen, onClose }) => {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messageInputValue, setMessageInputValue] = useState("");
  const messageListRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [staffSubscription, setStaffSubscription] = useState(null);
  const [conversationSubscription, setConversationSubscription] =
    useState(null);

  // Initialize WebSocket connection and load conversations
  useEffect(() => {
    if (isOpen && currentUser && !isInitialized) {
      initializeWebSocket();
      loadConversations();
      setIsInitialized(true);
    }
  }, [isOpen, currentUser, isInitialized]);

  // Cleanup WebSocket on unmount or when chat closes
  useEffect(() => {
    return () => {
      cleanupSubscriptions();
      if (stompClient) {
        try {
          stompClient.deactivate();
        } catch (error) {
          console.log("Error deactivating stomp client:", error);
        }
        setStompClient(null);
      }
      if (!isOpen) {
        setIsInitialized(false);
        setMessages([]);
        setSelectedConversation(null);
      }
    };
  }, [stompClient, isOpen]);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConversation && stompClient && stompClient.connected) {
      loadMessages(selectedConversation.id);

      // Unsubscribe from previous conversation if any
      if (conversationSubscription) {
        try {
          conversationSubscription.unsubscribe();
        } catch (error) {
          console.log(
            "Error unsubscribing from previous conversation topic:",
            error
          );
        }
      }

      // Subscribe to the specific conversation topic for real-time messages
      const conversationSub = stompClient.subscribe(
        `/topic/conversation/${selectedConversation.id}`,
        (message) => {
          const receivedMessage = JSON.parse(message.body);
          console.log(
            "Staff received conversation-specific message:",
            receivedMessage
          );

          // Handle new messages
          if (
            receivedMessage.messageType === "CHAT" &&
            receivedMessage.content
          ) {
            handleNewMessage(receivedMessage);

            // Also update conversation list
            handleConversationUpdate({
              conversationId: receivedMessage.conversationId,
              lastMessage: receivedMessage.content,
              lastMessageAt: receivedMessage.timestamp,
              unreadCount:
                receivedMessage.senderId !== currentUser.accountId ? 1 : 0,
            });
          }
        }
      );

      setConversationSubscription(conversationSub);

      // Mark messages as read when conversation is selected
      if (selectedConversation.unreadCount > 0) {
        markMessageAsRead(selectedConversation.id);
      }
    }
  }, [selectedConversation, stompClient]);

  const cleanupSubscriptions = useCallback(() => {
    // Cleanup staff subscription
    if (staffSubscription) {
      try {
        staffSubscription.unsubscribe();
      } catch (error) {
        console.log("Error unsubscribing from staff topic:", error);
      }
      setStaffSubscription(null);
    }

    // Cleanup conversation subscription
    if (conversationSubscription) {
      try {
        conversationSubscription.unsubscribe();
      } catch (error) {
        console.log("Error unsubscribing from conversation topic:", error);
      }
      setConversationSubscription(null);
    }
  }, [staffSubscription, conversationSubscription]);

  const initializeWebSocket = () => {
    const socket = new SockJS("http://localhost:8080/ws");
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => {
        console.log(str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    client.onConnect = () => {
      setIsConnected(true);
      console.log("Staff connected to WebSocket");

      // Subscribe to staff topic for real-time updates
      const staffSub = client.subscribe("/topic/staff", (message) => {
        const receivedMessage = JSON.parse(message.body);
        console.log("Staff received staff topic message:", receivedMessage);

        // Handle new messages for staff
        if (receivedMessage.messageType === "CHAT" && receivedMessage.content) {
          // Check if this message belongs to the currently selected conversation
          if (
            selectedConversation &&
            receivedMessage.conversationId === selectedConversation.id
          ) {
            handleNewMessage(receivedMessage);
          }

          // Also update conversation list if this is a new message
          if (receivedMessage.conversationId) {
            handleConversationUpdate({
              conversationId: receivedMessage.conversationId,
              lastMessage: receivedMessage.content,
              lastMessageAt: receivedMessage.timestamp,
              unreadCount:
                receivedMessage.senderId !== currentUser.accountId ? 1 : 0,
            });
          }
        }
      });
      setStaffSubscription(staffSub);

      // Subscribe to conversation updates topic
      const conversationUpdatesSub = client.subscribe(
        "/topic/conversation-updates",
        (message) => {
          const update = JSON.parse(message.body);
          console.log("Staff received conversation update:", update);

          // Handle conversation list updates
          handleConversationUpdate(update);
        }
      );

      // Subscribe to public topic for general messages
      const publicSub = client.subscribe("/topic/public", (message) => {
        const receivedMessage = JSON.parse(message.body);
        console.log("Staff received public message:", receivedMessage);

        // Only handle messages for current conversation and if it's a chat message
        if (receivedMessage.messageType === "CHAT" && receivedMessage.content) {
          // Check if this message belongs to the currently selected conversation
          if (
            selectedConversation &&
            receivedMessage.conversationId === selectedConversation.id
          ) {
            handleNewMessage(receivedMessage);
          }

          // Also update conversation list if this is a new message
          if (receivedMessage.conversationId) {
            handleConversationUpdate({
              conversationId: receivedMessage.conversationId,
              lastMessage: receivedMessage.content,
              lastMessageAt: receivedMessage.timestamp,
              unreadCount:
                receivedMessage.senderId !== currentUser.accountId ? 1 : 0,
            });
          }
        }
      });

      // Join staff room
      client.publish({
        destination: "/app/chat.addUser",
        body: JSON.stringify({
          senderId: currentUser.accountId,
          senderName: currentUser.fullName || currentUser.name,
          senderRole: "staff",
        }),
      });
    };

    client.onDisconnect = () => {
      setIsConnected(false);
      console.log("Staff disconnected from WebSocket");
      cleanupSubscriptions();
    };

    client.onStompError = (frame) => {
      console.error("STOMP error:", frame);
    };

    client.activate();
    setStompClient(client);
  };
  // Handle conversation updates
  const handleConversationUpdate = (data) => {
    setConversations((prevConversations) => {
      // If we have specific conversation data, update it
      if (data.conversationId) {
        return prevConversations.map((conv) => {
          if (conv.id === data.conversationId) {
            // If this is the currently selected conversation, don't increment unread count
            const shouldIncrementUnread =
              selectedConversation?.id !== data.conversationId;
            const newUnreadCount =
              shouldIncrementUnread && data.unreadCount
                ? (conv.unreadCount || 0) + data.unreadCount
                : data.unreadCount || conv.unreadCount || 0;

            return {
              ...conv,
              ...data,
              lastMessage: data.lastMessage || conv.lastMessage,
              unreadCount: newUnreadCount,
              lastMessageAt: data.lastMessageAt || conv.lastMessageAt,
            };
          }
          return conv;
        });
      }

      // If we have full conversation list, replace it
      if (Array.isArray(data)) {
        return data.map((conv) => ({
          ...conv,
          lastMessage: conv.lastMessage || "No messages yet",
          unreadCount: conv.unreadCount || 0,
        }));
      }

      // Otherwise, refresh the entire list
      return prevConversations;
    });
  };

  // Handle message read status
  const handleMessageRead = (data) => {
    if (
      selectedConversation &&
      selectedConversation.id === data.conversationId
    ) {
      setConversations((prevConversations) => {
        return prevConversations.map((conv) => {
          if (conv.id === data.conversationId) {
            return {
              ...conv,
              unreadCount: Math.max(0, conv.unreadCount - 1),
            };
          }
          return conv;
        });
      });
    }
  };

  // Handle new message in real-time (similar to CustomerChatBox)
  const handleNewMessage = (receivedMessage) => {
    // Filter out system messages (JOIN, LEAVE) and only add chat messages
    if (receivedMessage.messageType === "CHAT" && receivedMessage.content) {
      const newMessage = {
        id: receivedMessage.id || Date.now(),
        message: receivedMessage.content,
        sender:
          Number(receivedMessage.senderId) === Number(currentUser.accountId)
            ? "me"
            : "them",
        direction:
          Number(receivedMessage.senderId) === Number(currentUser.accountId)
            ? "outgoing"
            : "incoming",
        position:
          Number(receivedMessage.senderId) === Number(currentUser.accountId)
            ? "last"
            : "first",
        timestamp: new Date(receivedMessage.timestamp),
        senderName: receivedMessage.senderName,
        senderRole: receivedMessage.senderRole,
      };

      setMessages((prev) => {
        // If this is our own message, replace the temporary one
        if (
          Number(receivedMessage.senderId) === Number(currentUser.accountId)
        ) {
          console.log(prev);
          // Find and replace the temporary message with the real one
          const tempMessageIndex = prev.findIndex(
            (msg) =>
              msg.message === receivedMessage.content &&
              msg.senderName === receivedMessage.senderName
          );

          if (tempMessageIndex !== -1) {
            const updatedMessages = [...prev];
            updatedMessages[tempMessageIndex] = newMessage;
            return updatedMessages;
          }
        }

        // For messages from others, check if already exists
        const messageExists = prev.some(
          (msg) =>
            msg.id === newMessage.id ||
            (msg.message === newMessage.message &&
              msg.senderName === newMessage.senderName &&
              Math.abs(
                msg.timestamp.getTime() - newMessage.timestamp.getTime()
              ) < 1000) // Within 1 second
        );

        if (messageExists) {
          return prev;
        }
        return [...prev, newMessage];
      });

      // Scroll to bottom when new message arrives
      setTimeout(() => {
        if (messageListRef.current) {
          messageListRef.current.scrollToBottom();
        }
      }, 100);
    }
  };

  // Handle user typing indicator
  const handleUserTyping = (data) => {
    // You can implement typing indicator here
    console.log("User typing:", data);
  };

  // Mark message as read
  const markMessageAsRead = async (conversationId) => {
    try {
      await axios.post(`/api/chat/conversation/${conversationId}/read`, {
        receiverId: currentUser.accountId,
      });

      // Update local state immediately
      setConversations((prevConversations) => {
        return prevConversations.map((conv) => {
          if (conv.id === conversationId) {
            return {
              ...conv,
              unreadCount: 0,
            };
          }
          return conv;
        });
      });
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("/api/chat/conversations/active");
      const conversationsData = response.data.map((conv) => ({
        ...conv,
        lastMessage: conv.lastMessage || "No messages yet",
        unreadCount: conv.unreadCount || 0,
      }));
      setConversations(conversationsData);
    } catch (error) {
      console.error("Error loading conversations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      setIsLoading(true);

      // Check if WebSocket is connected, if not, try to reconnect
      if (!stompClient || !stompClient.connected) {
        console.log("WebSocket not connected, attempting to reconnect...");
        if (stompClient) {
          try {
            stompClient.activate();
          } catch (error) {
            console.log("Error reactivating stomp client:", error);
            // If reactivation fails, reinitialize
            initializeWebSocket();
            return; // Exit early, will retry on next conversation change
          }
        } else {
          initializeWebSocket();
          return; // Exit early, will retry on next conversation change
        }
      }

      const response = await axios.get(`/api/chat/history/${conversationId}`);
      console.log(response.data);
      const messagesData = response.data
        .filter((msg) => msg.messageType === "CHAT" && msg.content) // Filter out system messages
        .map((msg) => ({
          id: msg.id,
          message: msg.content,
          sender:
            Number(msg.senderId) === Number(currentUser.accountId)
              ? "me"
              : "them",
          direction:
            Number(msg.senderId) === Number(currentUser.accountId)
              ? "outgoing"
              : "incoming",
          position:
            Number(msg.senderId) === Number(currentUser.accountId)
              ? "last"
              : "first",
          timestamp: new Date(msg.timestamp),
          senderName: msg.senderName,
          senderRole: msg.senderRole,
        }));
      console.log(messagesData);
      setMessages(messagesData);

      // Mark messages as read
      await axios.post(`/api/chat/conversation/${conversationId}/read`, {
        receiverId: currentUser.accountId,
      });

      // Scroll to bottom when messages are loaded
      setTimeout(() => {
        if (messageListRef.current) {
          messageListRef.current.scrollToBottom();
        }
      }, 100);

      // Real-time updates are now handled automatically via WebSocket subscriptions
      // No need to manually subscribe to individual conversation topics
      // The global staff topic and conversation-updates topic handle all real-time updates
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message) => {
    if (!message.trim() || !selectedConversation || !stompClient) return;

    const messageId = Date.now();
    const timestamp = new Date();

    const chatMessage = {
      senderId: currentUser.accountId,
      senderName: currentUser.fullName || currentUser.name,
      senderRole: "staff",
      receiverId: selectedConversation.customerId,
      content: message,
      messageType: "CHAT",
      conversationId: selectedConversation.id,
      timestamp: timestamp,
      isRead: false,
    };

    // Add message to local state immediately with a temporary ID (similar to CustomerChatBox)
    const newMessage = {
      id: messageId,
      message: message,
      sender: "me",
      direction: "outgoing",
      position: "last",
      timestamp: timestamp,
      senderName: currentUser.fullName || currentUser.name,
      senderRole: "staff",
    };

    setMessages((prev) => [...prev, newMessage]);

    // Update conversation list immediately
    setConversations((prevConversations) => {
      return prevConversations.map((conv) => {
        if (conv.id === selectedConversation.id) {
          return {
            ...conv,
            lastMessage: message,
            lastMessageAt: timestamp,
          };
        }
        return conv;
      });
    });

    // Send via WebSocket - backend will handle routing to appropriate topics
    stompClient.publish({
      destination: "/app/chat.sendMessage",
      body: JSON.stringify(chatMessage),
    });

    setMessageInputValue("");
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffInHours = (now - messageDate) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return messageDate.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else {
      return messageDate.toLocaleDateString("vi-VN");
    }
  };

  const getAvatar = (senderRole, senderName) => {
    if (senderRole === "staff") {
      return "👨‍💼"; // Staff avatar
    }
    return senderName ? senderName.charAt(0).toUpperCase() : "U";
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "70px",
        right: "70px",
        width: "800px",
        height: "600px",
        backgroundColor: "white",
        border: "1px solid #ddd",
        borderRadius: "10px",
        overflow: "hidden",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Main Content */}
      <MainContainer responsive>
        {/* Sidebar - Conversation List */}
        <Sidebar position="left" scrollable={true} style={{ width: "300px" }}>
          <Search placeholder="Search..." />
          <ConversationList>
            {isLoading ? (
              <div style={{ textAlign: "center", padding: "20px" }}>
                {t("chat.loading")}
              </div>
            ) : conversations.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px",
                  color: "#666",
                }}
              >
                <p>{t("chat.welcomeStaff")}</p>
                <p style={{ fontSize: "14px" }}>{t("chat.welcomeStaffDesc")}</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <Conversation
                  key={conv.id}
                  name={conv.customerName}
                  lastSenderName={conv.customerName}
                  info={conv.lastMessage}
                  onClick={() => {
                    // Find the conversation from the current list to ensure we have the latest data
                    const updatedConv = conversations.find(
                      (c) => c.id === conv.id
                    );
                    setSelectedConversation(updatedConv || conv);

                    // Mark messages as read when conversation is selected
                    if (conv.unreadCount > 0) {
                      markMessageAsRead(conv.id);
                    }
                  }}
                  active={selectedConversation?.id === conv.id}
                >
                  <Avatar
                    src={
                      conv.customerName
                        ? conv.customerName.charAt(0).toUpperCase()
                        : "U"
                    }
                    name={conv.customerName}
                    size="md"
                  />
                </Conversation>
              ))
            )}
          </ConversationList>
        </Sidebar>

        {/* Chat Area */}
        {selectedConversation ? (
          <>
            {/* Conversation Header */}
            <ChatContainer>
              <ConversationHeader>
                <ConversationHeader.Back />
                <Avatar
                  name={selectedConversation.customerName}
                  src={
                    selectedConversation.customerName
                      ? selectedConversation.customerName
                          .charAt(0)
                          .toUpperCase()
                      : "U"
                  }
                />
                <ConversationHeader.Content
                  info={
                    isConnected ? t("chat.connected") : t("chat.connecting")
                  }
                  userName={selectedConversation.customerName}
                />
                <ConversationHeader.Actions></ConversationHeader.Actions>
              </ConversationHeader>
              <MessageList ref={messageListRef}>
                {messages.map((msg, index) => (
                  <Message
                    key={`${msg.id}-${index}`}
                    model={{
                      message: msg.message,
                      sender: msg.sender,
                      direction: msg.direction,
                      position: msg.position,
                    }}
                  >
                    <Avatar
                      src={getAvatar(msg.senderRole, msg.senderName)}
                      name={msg.senderName}
                      size="md"
                    />
                    <Message.Header
                      sender={msg.senderName}
                      sentTime={formatTime(msg.timestamp)}
                    />
                    <Message.CustomContent
                      style={{
                        width: "100%",
                      }}
                    >
                      {msg.message}
                    </Message.CustomContent>
                  </Message>
                ))}
              </MessageList>
              <MessageInput
                placeholder={t("chat.placeholder")}
                value={messageInputValue}
                onChange={(val) => setMessageInputValue(val)}
                onSend={handleSendMessage}
                attachButton={false}
                sendButton={true}
                disabled={!isConnected || isLoading}
              />
            </ChatContainer>
          </>
        ) : (
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#666",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <p>{t("chat.selectConversation")}</p>
            </div>
          </div>
        )}
      </MainContainer>
    </div>
  );
};

export default StaffChatBox;
