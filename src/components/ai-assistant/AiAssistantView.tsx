"use client";

import { useCallback, useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { ChatSidebar, type SessionThread } from "./ChatSidebar";
import { ContextColumn } from "./ContextColumn";
import type { ChatCard } from "@/components/ai-assistant/api/chat.service";

export function AiAssistantView() {
  const [resetKey, setResetKey] = useState(0);
  const [threads, setThreads] = useState<SessionThread[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [cards, setCards] = useState<ChatCard[]>([]);

  const handleConversationCreated = useCallback((conversationId: string, title: string) => {
    setActiveConversationId(conversationId);
    setThreads((prev) => {
      if (prev.some((t) => t.id === conversationId)) return prev;
      const pendingIndex = prev.findIndex((t) => t.id === null && t.title === title);
      if (pendingIndex !== -1) {
        return prev.map((t, i) => (i === pendingIndex ? { id: conversationId, title } : t));
      }
      return [{ id: conversationId, title }, ...prev].slice(0, 15);
    });
  }, []);

  const handleAsked = useCallback((q: string) => {
    setThreads((prev) => {
      if (prev[0]?.title === q && prev[0]?.id === null) return prev;
      if (prev.some((t) => t.id !== null && t.title === q)) return prev;
      return [{ id: null, title: q }, ...prev].slice(0, 15);
    });
  }, []);

  const handleResult = useCallback((s: string[], c: ChatCard[]) => {
    setSources(s);
    setCards(c);
  }, []);

  return (
    <div className="flex flex-col gap-6 lg:h-[calc(100vh-136px)] lg:min-h-0 lg:flex-row lg:items-stretch">
      <ChatSidebar
        threads={threads}
        activeId={activeConversationId}
        onNewChat={() => {
          setResetKey((k) => k + 1);
          setActiveConversationId(null);
          setSources([]);
          setCards([]);
        }}
        onSelectThread={(id) => {
          setActiveConversationId(id);
          setSources([]);
          setCards([]);
        }}
      />
      <ChatPanel
        resetKey={resetKey}
        selectedConversationId={activeConversationId}
        onConversationCreated={handleConversationCreated}
        onAsked={handleAsked}
        onResult={handleResult}
      />
      <ContextColumn sources={sources} cards={cards} />
    </div>
  );
}
