import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import CustomerChatBox from "./CustomerChatBox";
import StaffChatBox from "./StaffChatBox";

const ChatButton = ({ currentUser }) => {
  const { t } = useTranslation();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleToggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  if (!currentUser) return null;
  const isManager = ["staff", "admin", "manager"].includes(currentUser?.role);
  return (
    <>
      {/* Chat Button - Always visible for toggle functionality */}
      <button
        onClick={handleToggleChat}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          backgroundColor: isManager ? "#28a745" : "#007bff",
          color: "white",
          border: "none",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          zIndex: 999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          transition: "transform 0.2s ease",
        }}
        title={isChatOpen ? t("chat.close") : t("chat.title")}
        onMouseEnter={(e) => {
          e.target.style.transform = "scale(1.1)";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "scale(1)";
        }}
      >
        {isChatOpen ? "✕" : "💬"}
      </button>

      {/* Chat Boxes */}
      {isChatOpen && (
        <>
          {currentUser && isManager ? (
            <StaffChatBox
              currentUser={currentUser}
              isOpen={isChatOpen}
              onClose={handleToggleChat}
            />
          ) : (
            <CustomerChatBox
              currentUser={currentUser}
              isOpen={isChatOpen}
              onClose={handleToggleChat}
            />
          )}
        </>
      )}
    </>
  );
};

export default ChatButton;
