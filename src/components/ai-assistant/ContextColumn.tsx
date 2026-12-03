"use client";

import { useIndices } from "@/components/ai-assistant/hooks/useIndices";
import { fmtPct, fmtPrice } from "@/lib/format";
import type { ChatCard } from "@/components/ai-assistant/api/chat.service";

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-lg bg-pb-head ${className}`}>
      <h3 className="border-b border-[#293033] px-4 py-4 text-[24px] font-medium leading-[1.2] text-pb-text">{title}</h3>
      {children}
    </section>
  );
}

function Quote({ symbol, name, price, pct }: { symbol: string; name?: string | null; price: number | null; pct: number | null }) {
  return (
    <div className="flex h-16 items-start justify-between rounded-lg border border-pb-head bg-[#0c0f10] p-[13px]">
      <div className="flex flex-col gap-2">
        <p className="text-[16px] font-semibold leading-[1.2] text-pb-text">{symbol}</p>
        <p className="text-[12px] leading-[1.2] text-pb-muted">{name ?? ""}</p>
      </div>
      <div className="flex flex-col items-end gap-2">
        <p className="text-[16px] font-bold leading-[1.2] text-pb-text">{price != null ? fmtPrice(price) : "—"}</p>
        <p className={`text-[11px] ${(pct ?? 0) >= 0 ? "text-[#27c58a]" : "text-[#d94f59]"}`}>{pct != null ? fmtPct(pct) : "—"}</p>
      </div>
    </div>
  );
}

export function ContextColumn({ sources, cards }: { sources: string[]; cards: ChatCard[] }) {
  const { data, isLoading, isError } = useIndices();
  return (
    <aside className="pb-scroll flex w-full shrink-0 flex-col gap-6 lg:min-h-0 lg:w-[407px] lg:overflow-y-auto">
      {cards.length > 0 && (
        <Card title="In This Conversation">
          <div className="flex flex-col gap-1 p-4">
            {cards.map((q) => (
              <Quote key={q.symbol} symbol={q.symbol} name={q.name} price={q.price} pct={q.percentChange} />
            ))}
          </div>
        </Card>
      )}
      <Card title="Market Context">
        <div className="flex flex-col gap-1 p-4">
          {isLoading && <p className="text-[14px] text-pb-muted">Loading…</p>}
          {isError && <p className="text-[14px] text-pb-muted">Market data unavailable.</p>}
          {data?.map((q) => (
            <Quote key={q.symbol} symbol={q.symbol} name={q.label} price={q.price} pct={q.percentChange} />
          ))}
        </div>
      </Card>
      <Card title="Sources used" className="flex-1">
        <div className="flex flex-col gap-4 p-4">
          {sources.length === 0 && <p className="text-[14px] text-pb-muted">Sources appear here after the assistant answers.</p>}
          {sources.map((s) => (
            <p key={s} className="text-[18px] font-medium leading-normal text-pb-text">
              {s}
            </p>
          ))}
        </div>
      </Card>
    </aside>
  );
}
