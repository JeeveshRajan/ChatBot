import React from "react";
import styles from "../styles/MessageBubble.module.css";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div
      className={`${styles.row} ${
        isUser ? styles.userRow : styles.assistantRow
      }`}
    >
      <div
        className={`${styles.bubble} ${
          isUser ? styles.userBubble : styles.assistantBubble
        }`}
      >
        <div className={styles.text}>{message.text}</div>
        <div className={styles.ts} aria-hidden>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
