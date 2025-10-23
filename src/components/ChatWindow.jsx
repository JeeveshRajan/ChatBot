import React, { useEffect, useRef } from "react";
import { useChat } from "../context/ChatContext";
import MessageBubble from "./MessageBubble";
import styles from "../styles/ChatWindow.module.css";

export default function ChatWindow() {
  const { state } = useChat();
  const containerRef = useRef();

  useEffect(() => {
    // auto-scroll to bottom on new message
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.messages.length]);

  return (
    <div
      className={styles.container}
      role="log"
      aria-live="polite"
      ref={containerRef}
    >
      {state.messages.length === 0 && (
        <div className={styles.empty}>
          Start the conversation — ask anything
        </div>
      )}
      {state.messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      {state.loading && (
        <div className={styles.loading}>Assistant is typing...</div>
      )}
      {state.error && <div className={styles.error}>Error: {state.error}</div>}
    </div>
  );
}
