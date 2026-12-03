"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MessageView, type Message } from "./ChatMessages";
import { suggestedPrompts } from "./data";
import {
  chatService,
  toolNameToSourceLabel,
  toolNameToStatusLabel,
  type ChatCard,
} from "@/components/ai-assistant/api/chat.service";
import { getErrorMessage } from "@/services/apiClient";

type Props = {
  resetKey: number;
  selectedConversationId: string | null;
  onConversationCreated: (conversationId: string, title: string) => void;
  onAsked: (q: string) => void;
  onResult: (sources: string[], cards: ChatCard[]) => void;
};

export function ChatPanel({
  resetKey,
  selectedConversationId,
  onConversationCreated,
  onAsked,
  onResult,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const activeConversationRef = useRef<string | null>(null);
  const lastSourcesRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (resetKey > 0) {
      abortRef.current?.abort();
      abortRef.current = null;
      activeConversationRef.current = null;
      lastSourcesRef.current = [];
      setMessages([]);
      setBusy(false);
    }
  }, [resetKey]);

  useEffect(() => {
    if (!selectedConversationId || selectedConversationId === activeConversationRef.current) {
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    activeConversationRef.current = selectedConversationId;
    setBusy(true);

    chatService
      .getConversation(selectedConversationId)
      .then((history) => {
        if (controller.signal.aborted) return;
        const mapped: Message[] = history.messages.map((m, idx) => ({
          id: `h-${m.id ?? idx}`,
          role: m.role === "user" ? "user" : "ai",
          ...(m.role === "user" ? {} : { kind: "text" as const }),
          text: m.content,
        })) as Message[];
        const sources = Array.from(
          new Set(history.messages.flatMap((m) => m.toolsUsed ?? []).map(toolNameToSourceLabel))
        );
        lastSourcesRef.current = sources;
        setMessages(mapped);
        onResult(showSources ? sources : [], []);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setMessages([{ id: `err-${Date.now()}`, role: "ai", kind: "text", text: getErrorMessage(e), error: true }]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
  }, [selectedConversationId, onResult, showSources]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const id = String(Date.now());
    const aiMsgId = `a${id}`;
    setMessages((m) => [
      ...m,
      { id: `u${id}`, role: "user", text: t },
      { id: aiMsgId, role: "ai", kind: "loading", statusText: "Reading market data…" },
    ]);
    setValue("");
    setBusy(true);
    onAsked(t);

    const turnSources = new Set<string>(lastSourcesRef.current);
    let streamErrored = false;
    let receivedText = false;

    try {
      await chatService.stream(
        { message: t, conversationId: activeConversationRef.current, signal: controller.signal },
        {
          onMeta: ({ conversation_id }) => {
            if (!activeConversationRef.current) {
              activeConversationRef.current = conversation_id;
              onConversationCreated(conversation_id, t);
            }
          },
          onToolCall: ({ name, status }) => {
            if (status === "started") {
              setMessages((m) =>
                m.map((x) =>
                  x.id === aiMsgId && x.role === "ai" && x.kind === "loading"
                    ? { ...x, statusText: toolNameToStatusLabel(name) }
                    : x
                )
              );
            } else if (status === "completed") {
              turnSources.add(toolNameToSourceLabel(name));
              const list = Array.from(turnSources);
              lastSourcesRef.current = list;
              onResult(showSources ? list : [], []);
            }
          },
          onToken: ({ text: chunk }) => {
            if (streamErrored) return;
            receivedText = true;
            setMessages((m) =>
              m.map((x) => {
                if (x.id !== aiMsgId || x.role !== "ai") return x;
                if (x.kind === "loading") {
                  return { id: aiMsgId, role: "ai", kind: "text", text: chunk };
                }
                return { ...x, text: x.text + chunk };
              })
            );
          },
          onReplace: ({ text: fullText }) => {
            if (streamErrored) return;
            receivedText = true;
            setMessages((m) =>
              m.map((x) =>
                x.id === aiMsgId ? { id: aiMsgId, role: "ai", kind: "text", text: fullText } : x
              )
            );
          },
          onDone: ({ conversation_id }) => {
            if (conversation_id && !activeConversationRef.current) {
              activeConversationRef.current = conversation_id;
              onConversationCreated(conversation_id, t);
            }
            const list = Array.from(turnSources);
            lastSourcesRef.current = list;
            onResult(showSources ? list : [], []);
          },
          onError: ({ message: errMessage }) => {
            streamErrored = true;
            setMessages((m) =>
              m.map((x) =>
                x.id === aiMsgId ? { id: aiMsgId, role: "ai", kind: "text", text: errMessage, error: true } : x
              )
            );
          },
        }
      );
      if (!receivedText && !streamErrored) {
        setMessages((m) =>
          m.map((x) =>
            x.id === aiMsgId && x.role === "ai" && x.kind === "loading"
              ? { id: aiMsgId, role: "ai", kind: "text", text: "No response received from AI service.", error: true }
              : x
          )
        );
      }
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return;
      setMessages((m) =>
        m.map((x) =>
          x.id === aiMsgId ? { id: aiMsgId, role: "ai", kind: "text", text: getErrorMessage(e), error: true } : x
        )
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setBusy(false);
    }
  }

  function toggleSources() {
    setShowSources((prev) => {
      const next = !prev;
      onResult(next ? lastSourcesRef.current : [], []);
      return next;
    });
  }

  return (
    <section className="flex min-h-[640px] min-w-0 flex-1 flex-col overflow-hidden lg:min-h-0 rounded-lg bg-pb-head backdrop-blur-[10px]">
      <header className="flex items-center justify-between gap-4 border-b-2 border-pb-text p-4">
        <div className="flex items-start gap-2">
          <Image src="/icons/ai-assistant/news.svg" alt="" width={24} height={24} />
          <div className="flex flex-col gap-2 leading-[1.2]">
            <h2 className="whitespace-nowrap text-[24px] font-medium text-pb-text">AI financial research assistant </h2>
            <p className="text-[12px] text-pb-muted">Research only — cannot place trades or give personalized advice</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSources}
            aria-pressed={showSources}
            className="rounded border border-pb-gold-dark bg-[rgba(8,11,12,0.32)] px-2 py-1 font-[Montserrat,sans-serif] text-[12px] font-medium text-pb-text"
          >
            {showSources ? "Sources on" : "Sources off"}
          </button>
          <button type="button" aria-label="More" className="flex items-center justify-center rounded border border-pb-gold-dark bg-[rgba(8,11,12,0.32)] px-2 py-1">
            <Image src="/icons/ai-assistant/more.svg" alt="" width={16} height={16} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div ref={scrollRef} className="pb-scroll flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto border-b border-pb-muted pb-2">
          {messages.length === 0 && (
            <p className="m-auto max-w-[420px] text-center text-[14px] text-pb-muted">
              Ask about a stock, ETF, sector, signal or today&apos;s market. Answers use live Pure Bullion data.
            </p>
          )}
          {messages.map((m) => (
            <MessageView key={m.id} m={m} />
          ))}
        </div>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            {suggestedPrompts.map((p) => (
              <button key={p} type="button" disabled={busy} onClick={() => send(p)} className="rounded-lg bg-pb-surface p-2 text-[11px] font-bold tracking-[0.6px] text-[#657282] disabled:opacity-50">
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(value);
            }}
            className="flex items-center gap-4 overflow-hidden rounded-lg border border-pb-gold-dark bg-[rgba(231,192,66,0.1)] px-6 py-3"
          >
            <Image src="/icons/ai-assistant/attach.svg" alt="Attach" width={24} height={24} />
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Ask about any covered stock, ETF, sector or session…"
              className="min-w-0 flex-1 bg-transparent font-['Space_Grotesk',sans-serif] text-[16px] text-pb-text outline-none placeholder:text-pb-muted"
            />
            <button type="button" aria-label="Voice input" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(241,244,243,0.2)]">
              <Image src="/icons/ai-assistant/mic.svg" alt="" width={24} height={24} />
            </button>
            <button type="submit" disabled={busy || !value.trim()} aria-label="Send" className="gold-gradient-btn flex size-10 shrink-0 items-center justify-center rounded-full disabled:opacity-50">
              <Image src="/icons/ai-assistant/send.svg" alt="" width={24} height={24} />
            </button>
          </form>
          <p className="text-[12px] leading-normal text-pb-muted">The assistant can be wrong. It provides research, not investment advice, and cannot place trades.</p>
        </div>
      </div>
    </section>
  );
}
