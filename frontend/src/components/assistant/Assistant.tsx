import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

import AssistantHeader from "./AssistantHeader";
import ChatInput from "./ChatInput";
import Conversation from "./Conversation";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type AssistantProps = {
  accessToken: string;
};

export default function Assistant({ accessToken }: AssistantProps) {

  const [messages, setMessages] = useState<Message[]>([]);
  const socketRef = useRef<Socket | null>(null);

  const addMessage = (role: Message["role"], content: string) => {
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role, content }]);
  };

  // Add text to the last message (the assistant's bubble)
  const appendToken = (text: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      return [...prev.slice(0, -1), { ...last, content: last.content + text }];
    });
  };

  useEffect(() => {
    if (!accessToken)
      return;

    const socket = io({ auth: { token: accessToken } });

    socketRef.current = socket;

    socket.on("connect_error", (error) => {
      console.error("Connection failed:", error.message);
    });

    socket.on("ai:token", (data: { text: string }) => appendToken(data.text));
    socket.on("ai:error", (data: { message: string }) => appendToken(data.message));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken]);

  function handleSend(message: string) {
    const socket = socketRef.current;

    if (!socket?.connected) {
      addMessage("assistant", "Connection unavailable. Please try again.");
      return;
    }

    addMessage("user", message);
    addMessage("assistant", ""); // empty bubble that the tokens fill
    socket.emit("ai:message", { message });
  }

  return (
    <div className="flex h-full flex-col">
      <AssistantHeader />
      <Conversation messages={messages} />
      <ChatInput onSend={handleSend} />
    </div>
  );
}