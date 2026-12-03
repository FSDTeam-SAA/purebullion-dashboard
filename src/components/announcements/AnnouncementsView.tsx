"use client";

import { confirmDialog } from "@/components/shared/ConfirmDialog";
import { useState } from "react";
import { Button } from "@/components/pb/button";
import { ModalShell } from "@/components/community/modals/ModalShell";
import { PanelEmpty, PanelError, PanelLoading } from "@/components/pb/QueryState";
import { useDebouncedValue } from "@/components/shared/useDebouncedValue";
import { fmtDate } from "@/lib/format";
import type { AdminAnnouncement, AnnouncementPriority, AnnouncementType } from "./api/announcements.service";
import { useAnnouncement, useAnnouncementList, useDeleteAnnouncement, useSaveAnnouncement } from "./hooks/useAnnouncements";
import { Badge, Chip, Pager, actionCls, cardCls, fieldCls, metaCls, panelCls } from "./shared";

const TYPES: AnnouncementType[] = ["general", "feature_release", "scanner_update", "market_alert", "maintenance"];
const PRIORITIES: AnnouncementPriority[] = ["low", "medium", "high"];
const label = (v: string) => v.replace(/_/g, " ");

function AnnouncementDialog({ item, onClose }: { item: AdminAnnouncement | null; onClose: () => void }) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [message, setMessage] = useState(item?.message ?? "");
  const [type, setType] = useState<AnnouncementType>(item?.type ?? "general");
  const [priority, setPriority] = useState<AnnouncementPriority>(item?.priority ?? "medium");
  const [isPublished, setPublished] = useState(item?.isPublished ?? true);
  const [expires, setExpires] = useState(item?.expiresAt?.slice(0, 10) ?? "");
  const save = useSaveAnnouncement();

  return (
    <ModalShell
      open
      onOpenChange={(o) => !o && onClose()}
      title={item ? "Edit announcement" : "New announcement"}
      // The backend alerts members only when an announcement is created as published.
      description={item ? undefined : "Publishing now also sends an alert to members."}
      confirmLabel={item ? "Save changes" : isPublished ? "Publish" : "Save draft"}
      confirmDisabled={!title.trim() || !message.trim() || save.isPending}
      onConfirm={() =>
        save.mutate(
          {
            id: item?._id,
            payload: {
              title: title.trim(),
              message: message.trim(),
              type,
              priority,
              isPublished,
              expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : undefined,
            },
          },
          { onSuccess: onClose }
        )
      }
    >
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className={fieldCls} />
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message" className={`${fieldCls} h-28 shrink-0 resize-none`} />
      <p className="text-[14px] text-white">Type</p>
      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <Chip key={t} active={type === t} onClick={() => setType(t)}>
            {label(t)}
          </Chip>
        ))}
      </div>
      <p className="text-[14px] text-white">Priority</p>
      <div className="flex flex-wrap gap-2">
        {PRIORITIES.map((p) => (
          <Chip key={p} active={priority === p} onClick={() => setPriority(p)}>
            {p}
          </Chip>
        ))}
      </div>
      <p className="text-[14px] text-white">Visibility</p>
      <div className="flex gap-2">
        <Chip active={isPublished} onClick={() => setPublished(true)}>
          Published
        </Chip>
        <Chip active={!isPublished} onClick={() => setPublished(false)}>
          Draft
        </Chip>
      </div>
      <label className="flex flex-col gap-2 text-[14px] text-white">
        Expires on (optional)
        <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className={`${fieldCls} [color-scheme:dark]`} />
      </label>
    </ModalShell>
  );
}

function DetailDialog({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: (a: AdminAnnouncement) => void }) {
  const { data, isLoading, isError, refetch } = useAnnouncement(id);
  return (
    <ModalShell
      open
      onOpenChange={(o) => !o && onClose()}
      title="Announcement"
      cancelLabel="Close"
      confirmLabel="Edit"
      confirmDisabled={!data}
      onConfirm={() => data && onEdit(data)}
    >
      {isLoading ? (
        <PanelLoading rows={3} />
      ) : isError || !data ? (
        <PanelError message="Could not load this announcement." onRetry={() => refetch()} />
      ) : (
        <div className={cardCls}>
          <h3 className="text-[18px] font-semibold text-pb-text">{data.title}</h3>
          <div className="flex flex-wrap gap-2">
            <Badge>{label(data.type)}</Badge>
            <Badge>{data.priority}</Badge>
            <Badge>{data.isPublished ? "Published" : "Draft"}</Badge>
          </div>
          <p className="whitespace-pre-line text-[14px] leading-[1.6] text-pb-text">{data.message}</p>
          <p className={metaCls}>
            {fmtDate(data.publishedAt ?? data.createdAt)}
            {data.expiresAt ? ` · expires ${fmtDate(data.expiresAt)}` : ""}
          </p>
        </div>
      )}
    </ModalShell>
  );
}

export function AnnouncementsView() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  // undefined = closed, null = creating a new one
  const [editing, setEditing] = useState<AdminAnnouncement | null | undefined>(undefined);
  const [type, setType] = useState<AnnouncementType | undefined>(undefined);
  const [viewing, setViewing] = useState<string | null>(null);
  const search = useDebouncedValue(query.trim());
  const { data, isLoading, isError, error, refetch } = useAnnouncementList(page, search || undefined, type);
  const pick = (t?: AnnouncementType) => {
    setType(t);
    setPage(1);
  };
  const remove = useDeleteAnnouncement();

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-[20px] font-bold leading-[1.2] text-pb-text">Announcements</h1>
        <p className="text-[12px] leading-[1.2] text-pb-muted">Create and manage the announcements members see</p>
      </div>
    <section className={panelCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search announcements…"
          className={`${fieldCls} max-w-[420px]`}
        />
        <Button variant="gold" className="h-[51px] rounded-lg px-8 text-[16px]" onClick={() => setEditing(null)}>
          New Announcement
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Chip active={!type} onClick={() => pick()}>
          All
        </Chip>
        {TYPES.map((t) => (
          <Chip key={t} active={type === t} onClick={() => pick(t)}>
            {label(t)}
          </Chip>
        ))}
      </div>
      {isLoading ? (
        <PanelLoading rows={4} />
      ) : isError ? (
        <PanelError message={(error as Error).message} onRetry={() => refetch()} />
      ) : !data?.items.length ? (
        <PanelEmpty>No announcements found.</PanelEmpty>
      ) : (
        data.items.map((a) => (
          <article key={a._id} className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[16px] font-semibold text-pb-text">{a.title}</h3>
              <div className="flex gap-2">
                <Badge>{label(a.type)}</Badge>
                <Badge>{a.priority}</Badge>
                <Badge>{a.isPublished ? "Published" : "Draft"}</Badge>
              </div>
            </div>
            <p className={`whitespace-pre-line ${metaCls}`}>{a.message}</p>
            <div className="flex flex-wrap items-center gap-4">
              <span className={metaCls}>
                {fmtDate(a.publishedAt ?? a.createdAt)}
                {a.expiresAt ? ` · expires ${fmtDate(a.expiresAt)}` : ""}
              </span>
              <button type="button" className={actionCls} onClick={() => setViewing(a._id)}>
                View
              </button>
              <button type="button" className={actionCls} onClick={() => setEditing(a)}>
                Edit
              </button>
              <button type="button" className={actionCls} onClick={() => confirmDialog({ title: "Delete announcement?", description: "This announcement will be permanently deleted." }).then((ok) => ok && remove.mutate(a._id))}>
                Delete
              </button>
            </div>
          </article>
        ))
      )}
      <Pager meta={data?.meta} page={page} onPage={setPage} />
      {editing !== undefined && <AnnouncementDialog key={editing?._id ?? "new"} item={editing} onClose={() => setEditing(undefined)} />}
      {viewing && (
        <DetailDialog
          id={viewing}
          onClose={() => setViewing(null)}
          onEdit={(a) => {
            setViewing(null);
            setEditing(a);
          }}
        />
      )}
    </section>
    </div>
  );
}
