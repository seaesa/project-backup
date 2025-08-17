import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  MainContainer,
  ChatContainer,
  MessageList,
  Message,
  MessageInput,
  Avatar,
  ConversationHeader,
} from "@chatscope/chat-ui-kit-react";
import "@chatscope/chat-ui-kit-styles/dist/default/styles.min.css";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "axios";

const CustomerChatBox = ({ currentUser, isOpen, onClose }) => {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [messageInputValue, setMessageInputValue] = useState("");
  const messageListRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize conversation and WebSocket connection
  useEffect(() => {
    if (isOpen && currentUser && !isInitialized) {
      initializeConversation();
    }
  }, [isOpen, currentUser, isInitialized]);

  // Cleanup WebSocket on unmount or when chat closes
  useEffect(() => {
    return () => {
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
        setConversation(null);
      }
    };
  }, [stompClient, isOpen]);

  const initializeConversation = async () => {
    try {
      setIsLoading(true);

      // Get or create conversation
      const conversationResponse = await axios.get(
        `/api/chat/conversation/customer/${currentUser.accountId}`
      );
      let currentConversation;

      if (conversationResponse.status === 204) {
        // No conversation exists, create new one
        const createResponse = await axios.post(
          "/api/chat/conversation/create",
          {
            customerId: currentUser.accountId,
            customerName: currentUser.fullName || currentUser.name,
            customerEmail: currentUser.email,
            subject: "Hỗ trợ khách hàng",
          }
        );
        currentConversation = createResponse.data;
      } else {
        currentConversation = conversationResponse.data;
      }

      setConversation(currentConversation);

      // Load conversation history
      const historyResponse = await axios.get(
        `/api/chat/history/${currentConversation.id}`
      );
      const historyMessages = historyResponse.data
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

      setMessages(historyMessages);

      // Initialize WebSocket connection
      initializeWebSocket(currentConversation.id);
      setIsInitialized(true);
    } catch (error) {
      console.error("Error initializing conversation:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeWebSocket = (conversationId) => {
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
      console.log("Customer connected to WebSocket");

      // Subscribe to specific conversation topic
      client.subscribe(`/topic/conversation/${conversationId}`, (message) => {
        const receivedMessage = JSON.parse(message.body);
        console.log("Customer received conversation message:", receivedMessage);

        // Handle new messages
        handleNewMessage(receivedMessage);
      });

      // Subscribe to public topic for general messages
      client.subscribe("/topic/public", (message) => {
        const receivedMessage = JSON.parse(message.body);
        console.log("Customer received public message:", receivedMessage);

        // Only handle messages for this conversation and if it's a chat message
        if (
          receivedMessage.conversationId === conversationId &&
          receivedMessage.messageType === "CHAT" &&
          receivedMessage.content
        ) {
          handleNewMessage(receivedMessage);
        }
      });

      // Join conversation
      client.publish({
        destination: "/app/chat.addUser",
        body: JSON.stringify({
          senderId: currentUser.accountId,
          senderName: currentUser.fullName || currentUser.name,
          senderRole: "user",
          conversationId: conversationId,
        }),
      });
    };

    client.onDisconnect = () => {
      setIsConnected(false);
      console.log("Customer disconnected from WebSocket");
    };

    client.onStompError = (frame) => {
      console.error("STOMP error:", frame);
    };

    client.activate();
    setStompClient(client);
  };

  // Handle new message in real-time
  const handleNewMessage = (receivedMessage) => {
    // Filter out system messages (JOIN, LEAVE) and only add chat messages
    if (receivedMessage.messageType === "CHAT" && receivedMessage.content) {
      const newMessage = {
        id: receivedMessage.id || Date.now(),
        message: receivedMessage.content,
        sender:
          receivedMessage.senderId === currentUser.accountId ? "me" : "them",
        direction:
          receivedMessage.senderId === currentUser.accountId
            ? "outgoing"
            : "incoming",
        position:
          receivedMessage.senderId === currentUser.accountId ? "last" : "first",
        timestamp: new Date(receivedMessage.timestamp),
        senderName: receivedMessage.senderName,
        senderRole: receivedMessage.senderRole,
      };

      setMessages((prev) => {
        // If this is our own message, replace the temporary one
        if (receivedMessage.senderId === currentUser.accountId) {
          // Find and replace the temporary message with the real one
          const tempMessageIndex = prev.findIndex(
            (msg) =>
              msg.id.startsWith("temp-") &&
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
    }
  };

  const handleSendMessage = async (message) => {
    if (!message.trim() || !conversation || !stompClient) return;

    const messageId = Date.now();
    const timestamp = new Date();

    const chatMessage = {
      senderId: currentUser.accountId,
      senderName: currentUser.fullName || currentUser.name,
      senderRole: "user",
      receiverId: conversation.staffId || "staff",
      content: message,
      messageType: "CHAT",
      conversationId: conversation.id,
      timestamp: timestamp,
      isRead: false,
    };

    // Add message to local state immediately with a temporary ID
    const newMessage = {
      id: `temp-${messageId}`, // Use temporary ID to identify local message
      message: message,
      sender: "me",
      direction: "outgoing",
      position: "last",
      timestamp: timestamp,
      senderName: currentUser.fullName || currentUser.name,
      senderRole: "user",
    };

    setMessages((prev) => [...prev, newMessage]);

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
        width: "400px",
        height: "500px",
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
      <ChatContainer>
        <ConversationHeader>
          <Avatar
            name={currentUser.fullName || currentUser.name}
            src={currentUser.fullName || currentUser.name}
          />
          <ConversationHeader.Content
            info={isConnected ? t("chat.connected") : t("chat.connecting")}
            userName={t("chat.staffSupport")}
          />
        </ConversationHeader>
        <MessageList ref={messageListRef} style={{ height: "350px" }}>
          {isLoading ? (
            <div style={{ textAlign: "center", padding: "20px" }}>
              {t("chat.loading")}
            </div>
          ) : messages.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "20px",
                color: "#666",
              }}
            >
              <p>{t("chat.welcomeCustomer")}</p>
              <p style={{ fontSize: "14px" }}>
                {t("chat.welcomeCustomerDesc")}
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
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
                <Message.CustomContent>{msg.message}</Message.CustomContent>
              </Message>
            ))
          )}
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
    </div>
  );
};

export default CustomerChatBox;
