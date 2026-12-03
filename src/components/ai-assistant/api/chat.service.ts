import { apiClient } from "@/services/apiClient";
import { apiStream } from "./apiStream";
import type { ApiResponse } from "@/types/auth.types";

export interface ChatCard {
  symbol: string;
  name: string | null;
  price: number;
  percentChange: number | null;
}

export interface ChatStreamDone {
  conversation_id: string;
  message_id: number;
  replaced: boolean;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export interface ChatStreamCallbacks {
  onMeta?: (data: { conversation_id: string }) => void;
  onToolCall?: (data: { name: string; status: "started" | "completed" | "failed" | string }) => void;
  onToken?: (data: { text: string }) => void;
  onReplace?: (data: { text: string }) => void;
  onDone?: (data: ChatStreamDone) => void;
  onError?: (data: { code?: string; message: string }) => void;
}

export interface ConversationMessage {
  id: number | null;
  role: "user" | "assistant" | string;
  content: string;
  toolsUsed: string[];
  createdAt: string | null;
}

export interface ConversationHistory {
  conversationId: string;
  messages: ConversationMessage[];
}

const TOOL_STATUS_LABELS: Record<string, string> = {
  get_quote: "Fetching live quote…",
  get_market_overview: "Checking market overview…",
  get_company_profile: "Loading company profile…",
  get_price_history: "Reading price history…",
  get_earnings_calendar: "Checking earnings calendar…",
  get_news: "Reading market news…",
  get_signals: "Checking Pure Bullion signals…",
  search_knowledge: "Searching research desk…",
};

const TOOL_SOURCE_LABELS: Record<string, string> = {
  get_quote: "Live Market Quotes",
  get_market_overview: "Market Overview & Sectors",
  get_company_profile: "Company Profile & Fundamentals",
  get_price_history: "OHLCV Price History",
  get_earnings_calendar: "Earnings Calendar",
  get_news: "Market News Feed",
  get_signals: "Pure Bullion Signals",
  search_knowledge: "Pure Bullion Research Desk",
};

export function toolNameToStatusLabel(name: string): string {
  return TOOL_STATUS_LABELS[name] || "Reading market data…";
}

export function toolNameToSourceLabel(name: string): string {
  return TOOL_SOURCE_LABELS[name] || name;
}

function dispatchSseBlock(block: string, callbacks: ChatStreamCallbacks) {
  const lines = block.split(/\r?\n/);
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) return;
  const raw = dataLines.join("\n");
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return;
  }

  switch (eventName) {
    case "meta":
      callbacks.onMeta?.(parsed as { conversation_id: string });
      break;
    case "tool_call":
      callbacks.onToolCall?.(parsed as { name: string; status: string });
      break;
    case "token":
      callbacks.onToken?.(parsed as { text: string });
      break;
    case "replace":
      callbacks.onReplace?.(parsed as { text: string });
      break;
    case "done":
      callbacks.onDone?.(parsed as unknown as ChatStreamDone);
      break;
    case "error": {
      const code = typeof parsed.code === "string" ? parsed.code : undefined;
      const msg =
        code === "DATA_UNAVAILABLE" || code === "LLM_UNAVAILABLE"
          ? "AI service temporarily unavailable, please try again."
          : typeof parsed.message === "string"
            ? parsed.message
            : "Failed to generate response.";
      callbacks.onError?.({ code, message: msg });
      break;
    }
    default:
      break;
  }
}

export const chatService = {
  async stream(
    params: { message: string; conversationId?: string | null; signal?: AbortSignal },
    callbacks: ChatStreamCallbacks
  ): Promise<void> {
    const body: Record<string, string> = { message: params.message };
    if (params.conversationId) {
      body.conversationId = params.conversationId;
    }

    const res = await apiStream("/ai/chat", body, {
      signal: params.signal,
      timeout: 120000,
    });

    if (!res.body) {
      throw new Error("AI service returned an empty stream.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split(/\r?\n\r?\n/);
        buffer = parts.pop() ?? "";
        for (const block of parts) {
          if (block.trim()) dispatchSseBlock(block, callbacks);
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) {
        dispatchSseBlock(buffer, callbacks);
      }
    } finally {
      reader.releaseLock();
    }
  },

  async getConversation(conversationId: string): Promise<ConversationHistory> {
    const { data } = await apiClient.get<ApiResponse<ConversationHistory>>(
      `/ai/chat/conversations/${conversationId}`
    );
    return data.data;
  },
};
