"use client";

import { useState } from "react";
import type { NewsArticle } from "@/components/news-research/api/news.service";

export function ArticleRow({ a }: { a: NewsArticle }) {
  const [open, setOpen] = useState(false);
  const full = a.content && a.content.length > a.summary.length + 20 ? a.content : null;
  // Articles without an external link can be read in full right here.
  const expandable = !a.url && !!full;

  return (
    <article className="flex flex-col gap-3 rounded-lg bg-pb-surface px-5 py-4">
      <h3 className="text-[18px] font-semibold leading-[1.3] text-pb-text">
        {a.url ? (
          <a href={a.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {a.title}
          </a>
        ) : expandable ? (
          <button type="button" onClick={() => setOpen((o) => !o)} className="text-left hover:underline">
            {a.title}
          </button>
        ) : (
          a.title
        )}
      </h3>
      <p className={`whitespace-pre-line text-[14px] font-medium leading-[1.6] text-pb-muted ${open ? "" : "line-clamp-3"}`}>
        {open && full ? full : a.summary}
      </p>
      {expandable && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="w-fit text-[13px] font-semibold text-pb-gold hover:underline">
          {open ? "Show less" : "Read more"}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex items-center gap-2 text-[14px] font-medium leading-[1.5] text-pb-text">
          {a.source || "Unknown source"}
          <span aria-hidden className="size-[3px] rounded-full bg-pb-text" />
          <span title={new Date(a.publishedAt).toLocaleString("en-US")}>{a.timeAgo}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {a.relatedSymbols.map((s) => (
            <span
              key={s}
              className="rounded-md border border-[#2a3038] bg-[#1a1e23] px-2.5 py-1 text-[12px] font-semibold leading-[1.2] text-[#d4a843]"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
