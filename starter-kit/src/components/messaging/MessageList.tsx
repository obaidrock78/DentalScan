'use client'

import { useEffect, useRef } from "react";

type Message = {
  id: string;
  senderId: string;
  senderType: string;
  content: string;
  createdAt: string;
  isOptimistic?: boolean;
};

type Props = {
  messages: Message[];
  isLoading: boolean;
  currentUserId: string;
};

export function MessageList({ messages, isLoading, currentUserId }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (isLoading) {
    return <div className="flex h-32 items-center justify-center text-sm text-gray-400">Loading messages...</div>;
  }

  if (messages.length === 0) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-2 text-sm text-gray-400">
        <span>💬</span>
        <p>No messages yet. Say hello!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      {messages.map((msg) => {
        const isMine = msg.senderId === currentUserId;
        return (
          <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm transition-opacity duration-200 ${
                isMine ? "rounded-br-none bg-blue-600 text-white" : "rounded-bl-none bg-gray-100 text-gray-800"
              } ${msg.isOptimistic ? "opacity-60" : "opacity-100"}`}
            >
              <p className="leading-relaxed">{msg.content}</p>
              <p className={`mt-1 text-xs ${isMine ? "text-blue-200" : "text-gray-400"}`}>
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                {msg.isOptimistic && " · Sending..."}
              </p>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
