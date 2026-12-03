"use client";

import Image from "next/image";
import { Input } from "@/components/pb/input";

type Props = { query: string; onQuery: (v: string) => void };

export function NewsToolbar({ query, onQuery }: Props) {
  return (
    <div className="relative w-full lg:w-[551px]">
      <Image src="/icons/news-research/search.svg" alt="" width={20} height={20} className="pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2" />
      <Input
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Search headlines, sources or a ticker (e.g. NVDA)"
        className="h-[38px] rounded-lg border border-[rgba(139,147,184,0.1)] bg-white/10 py-[9px] pl-[41px] pr-3 font-['Space_Grotesk',sans-serif] text-[12px] text-pb-text placeholder:text-[#8b93b8] focus-visible:ring-pb-gold-dark"
      />
    </div>
  );
}
