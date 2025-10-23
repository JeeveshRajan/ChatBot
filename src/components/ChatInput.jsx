import React, { useState } from "react";
import { useChat } from "../context/ChatContext";
import { sendChatToGemini } from "../api/gemini";
import styles from "../styles/ChatInput.module.css";

export default function ChatInput() {
  const [value, setValue] = useState("");
  const { addUserMessage, addAssistantMessage, setLoading, setError } =
    useChat();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!value.trim()) return;
    setError(null);
    setLoading(true);

    const userMsg = addUserMessage(value.trim());
    setValue("");

    try {
      // Build message history for context: include last 6 messages to limit size
      // read from localStorage or state; simplest approach: pass last few messages via context
      // For brevity we just send current user message as context.
      const assistantText = await sendChatToGemini(
        [{ role: "user", text: userMsg.text }],
        2
      );
      addAssistantMessage(assistantText);
    } catch (err) {
      console.error("Gemini API error", err);
      setError(err.message || "Failed to get response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className={styles.container}
      onSubmit={handleSubmit}
      aria-label="Chat input form"
    >
      <input
        className={styles.input}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type your message..."
        aria-label="Message"
      />
      <button className={styles.send} type="submit" aria-label="Send message">
        Send
      </button>
    </form>
  );
}
