'use client'

import { useCallback, useEffect, useState } from "react";

type Message = {
  id: string;
  threadId: string;
  senderId: string;
  senderType: "PATIENT" | "DENTIST";
  content: string;
  createdAt: string;
  isOptimistic?: boolean;
};

export function useMessages(threadId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`/api/messages?threadId=${threadId}`);
      if (!res.ok) throw new Error("Load failed");
      const data = await res.json();
      setMessages(data.messages ?? []);
    } catch {
      setError("Failed to load messages");
    } finally {
      setIsLoading(false);
    }
  }, [threadId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = useCallback(
    async (content: string, senderId: string, senderType: "PATIENT" | "DENTIST") => {
      setError(null);
      const optimisticMessage: Message = {
        id: `optimistic-${Date.now()}`,
        threadId,
        senderId,
        senderType,
        content,
        createdAt: new Date().toISOString(),
        isOptimistic: true,
      };

      setMessages((prev) => [...prev, optimisticMessage]);

      try {
        const res = await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ threadId, senderId, senderType, content }),
        });
        if (!res.ok) throw new Error("Send failed");

        const data = await res.json();
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticMessage.id ? { ...data.message, isOptimistic: false } : m))
        );
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id));
        setError("Message failed to send. Please try again.");
      }
    },
    [threadId]
  );

  return { messages, isLoading, error, sendMessage, refetch: fetchMessages };
}
