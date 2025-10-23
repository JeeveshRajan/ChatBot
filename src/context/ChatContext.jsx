import React, { createContext, useContext, useEffect, useReducer } from "react";

const ChatContext = createContext();

const STORAGE_KEY = "gemini_chat_history_v1";

const initialState = {
  messages: [], // { id, role: 'user'|'assistant', text, timestamp }
  loading: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "INIT":
      return { ...state, messages: action.payload || [] };
    case "ADD_USER":
      return { ...state, messages: [...state.messages, action.payload] };
    case "ADD_ASSISTANT":
      return {
        ...state,
        messages: [...state.messages, action.payload],
        loading: false,
      };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "INIT", payload: JSON.parse(raw) });
    } catch (e) {
      console.warn("Failed to load chat history", e);
    }
  }, []);

  // persist on messages change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.messages));
    } catch (e) {
      console.warn("Failed to save chat history", e);
    }
  }, [state.messages]);

  const addUserMessage = (text) => {
    const msg = {
      id: Date.now() + Math.random(),
      role: "user",
      text,
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: "ADD_USER", payload: msg });
    return msg;
  };

  const addAssistantMessage = (text) => {
    const msg = {
      id: Date.now() + Math.random(),
      role: "assistant",
      text,
      timestamp: new Date().toISOString(),
    };
    dispatch({ type: "ADD_ASSISTANT", payload: msg });
    return msg;
  };

  const setLoading = (val) => dispatch({ type: "SET_LOADING", payload: val });
  const setError = (err) => dispatch({ type: "SET_ERROR", payload: err });

  return (
    <ChatContext.Provider
      value={{
        state,
        addUserMessage,
        addAssistantMessage,
        setLoading,
        setError,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  return useContext(ChatContext);
}
