/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

/** Round avatar: the image if there is one, otherwise the initials. */
export function Avatar({ src, name, initials, className }: { src?: string; name: string; initials: string; className?: string }) {
  return (
    <span className={cn("relative flex size-10 shrink-0 overflow-hidden rounded-full", className)}>
      {src ? (
        <img src={src} alt={name} className="aspect-square size-full object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center bg-pb-head text-[14px] text-pb-gold">{initials}</span>
      )}
    </span>
  );
}
