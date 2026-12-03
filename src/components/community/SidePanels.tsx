"use client";

import { confirmDialog } from "@/components/shared/ConfirmDialog";
import type { AnnouncementDto, TrendingDto } from "@/components/community/api/community.service";
import { useCommunityAnnouncements, useDeleteAnnouncement, useTrendingDiscussions } from "@/components/community/hooks/useCommunity";
import { fmtDate, timeAgo } from "@/lib/format";
import { PanelEmpty, PanelError, PanelLoading } from "@/components/pb/QueryState";

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-5 overflow-hidden rounded-lg border border-white/10 bg-[#101010] p-4">
    <h2 className="text-[24px] font-semibold leading-[1.2] text-white">{title}</h2>
    {children}
  </section>
);

const itemTitle = "text-[16px] font-semibold leading-[1.2] text-pb-text";
const itemMeta = "text-[12px] font-medium leading-[1.5] text-pb-muted";
const Dot = () => <span className="size-[3px] rounded-full bg-pb-muted" />;

const isRecent = (d: string) => Date.now() - new Date(d).getTime() < 7 * 86400000;

export function SidePanels() {
  const ann = useCommunityAnnouncements();
  const removeAnn = useDeleteAnnouncement();
  const trending = useTrendingDiscussions(5);
  return (
    <div className="flex w-[453px] shrink-0 flex-col gap-4">
      <Card title="Announcements">
        {ann.isLoading ? (
          <PanelLoading rows={3} />
        ) : ann.isError ? (
          <PanelError message="Could not load announcements." onRetry={() => ann.refetch()} />
        ) : !ann.data?.length ? (
          <PanelEmpty>No announcements right now.</PanelEmpty>
        ) : (
          ann.data.map((a: AnnouncementDto) => {
            const d = a.publishedAt ?? a.createdAt;
            const recent = d && isRecent(d);
            return (
              <div key={a._id} className="flex flex-col gap-2">
                <p className={itemTitle}>{a.title}</p>
                {a.message && <p className={`line-clamp-2 ${itemMeta}`}>{a.message}</p>}
                <div className="flex items-center justify-between">
                  <p className={itemMeta}>{d ? (recent ? timeAgo(d) : fmtDate(d)) : ""}</p>
                  <button
                    type="button"
                    onClick={() => confirmDialog({ title: "Delete announcement?", description: "This announcement will be permanently deleted." }).then((ok) => ok && removeAnn.mutate(a._id))}
                    className="text-[12px] font-medium text-white/50 hover:text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </Card>
      <Card title="Trending discussions">
        {trending.isLoading ? (
          <PanelLoading rows={4} />
        ) : trending.isError ? (
          <PanelError message="Could not load trending discussions." onRetry={() => trending.refetch()} />
        ) : !trending.data?.length ? (
          <PanelEmpty>Nothing is trending yet. Posts with likes and replies from the last 14 days appear here.</PanelEmpty>
        ) : (
          trending.data.map((t: TrendingDto) => (
            <div key={t._id} className="flex flex-col gap-2">
              <p className={itemTitle}>{t.title}</p>
              <div className={`flex flex-wrap items-center gap-2 ${itemMeta}`}>
                <span>{t.topic}</span>
                <Dot />
                <span>{t.repliesCount} {t.repliesCount === 1 ? "comment" : "comments"}</span>
                <Dot />
                <span>{t.likesCount} {t.likesCount === 1 ? "like" : "likes"}</span>
                <Dot />
                <span>{t.timeAgo}</span>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
