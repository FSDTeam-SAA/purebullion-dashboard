"use client";

import { cn } from "@/lib/utils";
import { TablePagination } from "@/components/pb/TablePagination";
import { pageList } from "@/components/news-research/data";
import type { PageMeta } from "@/components/community/api/community.service";
import { PAGE_SIZE } from "./hooks/useAnnouncements";

export const panelCls = "flex flex-col gap-5 overflow-hidden rounded-lg border border-white/10 bg-[#101010] p-4";
export const cardCls = "flex flex-col gap-3 rounded-xl bg-pb-surface px-4 py-3";
export const metaCls = "text-[12px] font-medium leading-[1.5] text-pb-muted";
export const actionCls = "text-[12px] font-medium leading-[1.5] text-white/50 transition-colors hover:text-white disabled:opacity-40";
export const fieldCls =
  "w-full rounded-lg border border-white/10 bg-[#121719] px-3 py-2 text-[14px] text-pb-text outline-none placeholder:text-pb-muted focus:ring-1 focus:ring-pb-gold/60";

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-[6px] border bg-[#1a1e23] px-3 py-2 text-[14px] font-medium capitalize leading-[1.2] transition-colors",
        active ? "border-[#d4a843] text-[#d4a843]" : "border-[#2a3038] text-[#c8cdd4] hover:border-[#d4a843]/50"
      )}
    >
      {children}
    </button>
  );
}

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-[#2a3038] bg-[#1a1e23] px-2.5 py-1 text-[12px] font-semibold capitalize leading-[1.2] text-[#d4a843]">
      {children}
    </span>
  );
}

export function Pager({ meta, page, onPage }: { meta?: PageMeta; page: number; onPage: (p: number) => void }) {
  if (!meta?.total) return null;
  const totalPages = Math.max(1, meta.totalPages);
  return (
    <TablePagination
      from={(page - 1) * PAGE_SIZE + 1}
      to={Math.min(page * PAGE_SIZE, meta.total)}
      total={meta.total}
      page={page}
      pages={pageList(page, totalPages)}
      onPageChange={(p) => onPage(Math.max(1, Math.min(totalPages, p)))}
    />
  );
}
