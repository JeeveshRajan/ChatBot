import React from "react";
import { ChatProvider } from "./context/ChatContext";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";

export default function App() {
  return (
    <ChatProvider>
      <div
        style={{
          maxWidth: 720,
          margin: "32px auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <h2>Gemini Chat Demo</h2>
        <ChatWindow />
        <ChatInput />
      </div>
    </ChatProvider>
  );
}
