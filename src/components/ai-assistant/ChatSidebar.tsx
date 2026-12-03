"use client";

import Image from "next/image";

export interface SessionThread {
  id: string | null;
  title: string;
}

type Props = {
  threads: SessionThread[];
  activeId: string | null;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
};

export function ChatSidebar({ threads, activeId, onNewChat, onSelectThread }: Props) {
  return (
    <aside className="pb-scroll flex w-full shrink-0 flex-col gap-4 rounded-lg bg-pb-head p-4 lg:min-h-0 lg:w-[364px] lg:overflow-y-auto">
      <button
        type="button"
        onClick={onNewChat}
        className="gold-gradient-btn flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-8 py-4 text-[16px] font-medium text-black"
      >
        <Image src="/icons/ai-assistant/add.svg" alt="" width={20} height={20} />
        New Chat
      </button>
      <p className="bg-[#293033] px-4 py-2 text-[14px] leading-normal text-pb-muted">THIS SESSION</p>
      <div className="flex flex-col gap-2">
        {threads.length === 0 && <p className="px-4 text-[14px] text-pb-muted">Your questions will appear here.</p>}
        {threads.map((t, i) => {
          const isActive = t.id !== null && t.id === activeId;
          if (!t.id) {
            return (
              <p key={`${t.title}-${i}`} className="truncate px-4 py-2 text-[14px] font-medium text-pb-text">
                {t.title}
              </p>
            );
          }
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectThread(t.id!)}
              className={`truncate rounded px-4 py-2 text-left text-[14px] font-medium transition-colors ${
                isActive ? "bg-[#293033] text-pb-gold" : "text-pb-text hover:bg-[#293033]/60"
              }`}
            >
              {t.title}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
