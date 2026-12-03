"use client";

import { cn } from "@/lib/utils";
import { SORTS, TOPICS, type SortKey, type Topic } from "./data";

type Props = {
  topic: Topic;
  sort: SortKey;
  counts?: { total: number; topics: { topic: string; count: number }[] };
  onTopic: (t: Topic) => void;
  onSort: (s: SortKey) => void;
  onReset: () => void;
  isDefault: boolean;
};

function Chip({ active, children, onClick, count }: { active: boolean; children: React.ReactNode; onClick: () => void; count?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-1.5 rounded-[6px] border bg-[#1a1e23] px-3 py-2 text-[14px] font-medium leading-[1.2] transition-colors",
        active ? "border-[#d4a843] text-[#d4a843]" : "border-[#2a3038] text-[#c8cdd4] hover:border-[#d4a843]/50"
      )}
    >
      {children}
      {count !== undefined && <span className="text-[12px] opacity-70">{count}</span>}
    </button>
  );
}

const Divider = () => <div className="h-px w-full bg-[#1e2329]" />;
const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="font-['Montserrat',sans-serif] text-[9px] font-semibold uppercase leading-normal tracking-[1.2px] text-[#666e7a]">
    {children}
  </p>
);

/** Filters apply instantly: the feed updates as soon as a chip is chosen. */
export function FiltersPanel({ topic, sort, counts, onTopic, onSort, onReset, isDefault }: Props) {
  const countFor = (t: Topic) =>
    !counts ? undefined : t === "All discussions" ? counts.total : counts.topics.find((x) => x.topic === t)?.count ?? 0;
  return (
    <aside className="flex w-[360px] shrink-0 flex-col gap-4 self-start rounded-xl border border-[#1e2329] bg-[#0f1114] px-4 py-5">
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/community/filter.svg" alt="" className="size-4" />
          <h2 className="font-['Montserrat',sans-serif] text-[18px] font-bold text-white">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={isDefault}
          className="font-['Montserrat',sans-serif] text-[13px] font-medium text-[#666e7a] hover:text-white disabled:opacity-40 disabled:hover:text-[#666e7a]"
        >
          Reset
        </button>
      </div>
      <Divider />
      <div className="flex flex-col gap-4">
        <Label>Topics:</Label>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <Chip key={t} active={topic === t} count={countFor(t)} onClick={() => onTopic(t)}>
              {t}
            </Chip>
          ))}
        </div>
      </div>
      <Divider />
      <div className="flex flex-col gap-2">
        <Label>Sort:</Label>
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <Chip key={s} active={sort === s} onClick={() => onSort(s)}>
              {s}
            </Chip>
          ))}
        </div>
        <p className="text-[11px] leading-[1.4] text-[#666e7a]">
          Trending = most likes and replies. Most replies = busiest conversations. Newest = latest first.
        </p>
      </div>
    </aside>
  );
}
