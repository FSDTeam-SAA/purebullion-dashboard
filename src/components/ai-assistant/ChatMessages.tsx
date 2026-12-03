import Image from "next/image";

export type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "ai"; kind: "text"; text: string; error?: boolean }
  | { id: string; role: "ai"; kind: "loading"; statusText?: string };

export function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex max-w-[409px] items-end justify-end gap-3 self-end">
      <div className="flex flex-col items-end gap-3 leading-[1.2]">
        <div className="flex flex-col items-end gap-1 rounded-l-2xl rounded-tr-2xl border border-[#f5f7ff] bg-pb-text p-3">
          <p className="text-[14px] font-medium leading-normal text-[#080b0c]">{text}</p>
        </div>
      </div>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white font-['Space_Grotesk',sans-serif] text-[20px] font-medium text-[#5b7ff0] shadow-[0_0_4px_rgba(0,0,0,0.25)]">
        You
      </div>
    </div>
  );
}

function AiAvatar() {
  return (
    <div className="relative size-9 shrink-0 overflow-hidden rounded-full border border-[#8b93b8]">
      <Image src="/images/ai-assistant/ai-avatar.png" alt="Pure Bullion AI" fill sizes="36px" className="object-cover" />
    </div>
  );
}

function AiBubble({ children, time }: { children: React.ReactNode; time?: string }) {
  return (
    <div className="flex max-w-[668px] items-start gap-3">
      <AiAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-[11px] rounded-r-2xl rounded-bl-2xl bg-pb-surface p-4">{children}</div>
        {time && <p className="text-[10px] leading-[1.2] text-pb-muted">{time}</p>}
      </div>
    </div>
  );
}

export function TextMessage({ text, error }: { text: string; error?: boolean }) {
  return (
    <AiBubble>
      <p className="text-[12px] font-semibold leading-[1.2] text-[#697370]">PURE BULLION AI</p>
      <p className={`whitespace-pre-wrap text-[14px] leading-[1.5] ${error ? "text-[#d94f59]" : "text-pb-muted"}`}>{text}</p>
    </AiBubble>
  );
}

export function LoadingMessage({ statusText }: { statusText?: string }) {
  return (
    <AiBubble>
      <p className="text-[11px] font-bold tracking-[0.6px] text-[#657282]">PURE BULLION AI</p>
      <p className="gold-gradient-text text-[14px] leading-[1.2]">{statusText || "Reading market data…"}</p>
    </AiBubble>
  );
}

export function MessageView({ m }: { m: Message }) {
  if (m.role === "user") return <UserBubble text={m.text} />;
  if (m.kind === "text") return <TextMessage text={m.text} error={m.error} />;
  return <LoadingMessage statusText={m.statusText} />;
}
