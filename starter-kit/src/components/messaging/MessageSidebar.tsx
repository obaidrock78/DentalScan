"use client";

import { useEffect, useState } from "react";
import { MessageList } from "./MessageList";
import { MessageComposer } from "./MessageComposer";
import { useMessages } from "@/hooks/useMessages";

type Props = {
  threadId: string;
  currentUserId: string;
  currentUserType: "PATIENT" | "DENTIST";
  clinicName: string;
  /** Increment (e.g. from parent state) to programmatically open the chat drawer. */
  openSignal?: number;
};

export function MessageSidebar({ threadId, currentUserId, currentUserType, clinicName, openSignal }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (openSignal != null && openSignal > 0) {
      setIsOpen(true);
    }
  }, [openSignal]);
  const { messages, isLoading, error, sendMessage } = useMessages(threadId);

  const unreadCount = messages.filter((m) => m.senderId !== currentUserId && !m.isOptimistic).length;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-white shadow-lg transition-colors hover:bg-blue-700"
        aria-label="Open clinic chat"
      >
        <span className="text-sm font-medium">Message Clinic</span>
        {unreadCount > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-gray-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
            <div>
              <h2 className="text-sm font-semibold">{clinicName}</h2>
              <p className="text-xs opacity-75">Secure Patient Messaging</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded p-1 transition-colors hover:bg-blue-700"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {error && <div className="m-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</div>}
            <MessageList messages={messages} isLoading={isLoading} currentUserId={currentUserId} />
          </div>

          <MessageComposer onSend={(content) => sendMessage(content, currentUserId, currentUserType)} />
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
      )}
    </>
  );
}
