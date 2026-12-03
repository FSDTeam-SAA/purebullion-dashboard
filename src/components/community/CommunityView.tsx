"use client";

import { confirmDialog } from "@/components/shared/ConfirmDialog";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAddComment,
  useCommunityFeed,
  useCommunityStats,
  useCommunityTopics,
  useCreatePost,
  useDeletePost,
  useReportContent,
  useToggleLike,
} from "@/components/community/hooks/useCommunity";
import type { CommunityPostDto } from "@/components/community/api/community.service";
import { CommentModal } from "./modals/CommentModal";
import { NewPostModal } from "./modals/NewPostModal";
import { ReportModal } from "./modals/ReportModal";
import { Feed } from "./Feed";
import { FiltersPanel } from "./FiltersPanel";
import { SidePanels } from "./SidePanels";
import { StatTiles } from "./StatTiles";
import { DEFAULT_SORT, SORT_PARAM, TAB_SCOPE, topicParam, type FeedTab, type SortKey, type Topic } from "./data";

export function CommunityView() {
  const qc = useQueryClient();
  // Filters apply instantly: whatever is selected is what the feed shows.
  const [tab, setTab] = useState<FeedTab>("Public posts");
  const [topic, setTopic] = useState<Topic>("All discussions");
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);

  const [newOpen, setNewOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<CommunityPostDto | null>(null);
  const [commentTarget, setCommentTarget] = useState<CommunityPostDto | null>(null);

  const scope = TAB_SCOPE[tab];
  const feed = useCommunityFeed({ topic: topicParam(topic), sort: SORT_PARAM[sort], scope });
  const posts = useMemo(() => feed.data?.pages.flatMap((p) => p.posts) ?? [], [feed.data]);
  const topicCounts = useCommunityTopics(scope);
  const stats = useCommunityStats();

  const like = useToggleLike();
  const createPost = useCreatePost();
  const deletePost = useDeletePost();
  const addComment = useAddComment();
  const report = useReportContent();

  const refresh = () => qc.invalidateQueries({ queryKey: ["community"] });
  const isDefault = topic === "All discussions" && sort === DEFAULT_SORT;

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="flex flex-col gap-4 ">
        <h1 className="text-[20px] font-bold leading-[1.2] text-pb-text">Community</h1>
        <p className="text-[12px] leading-[1.2] text-pb-muted">Discuss signals, strategies and the markets with other members</p>
      </div>

      <div className="flex items-start gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-[21px]">
          <StatTiles />
          <div className="flex items-start gap-4">
            <FiltersPanel
              topic={topic}
              sort={sort}
              counts={topicCounts.data}
              onTopic={setTopic}
              onSort={setSort}
              isDefault={isDefault}
              onReset={() => {
                setTopic("All discussions");
                setSort(DEFAULT_SORT);
              }}
            />
            <Feed
              tab={tab}
              onTab={(t) => setTab(t)}
              tabCounts={{
                "Public posts": stats.data?.totalPosts,
                "My posts": stats.data?.userTotalPosts,
              }}
              filtered={!isDefault}
              posts={posts}
              loading={feed.isLoading}
              error={feed.isError}
              refreshing={feed.isRefetching && !feed.isFetchingNextPage}
              hasMore={feed.hasNextPage}
              loadingMore={feed.isFetchingNextPage}
              onLoadMore={() => feed.fetchNextPage()}
              onAdd={() => setNewOpen(true)}
              onRefresh={refresh}
              onLike={(id) => like.mutate(id)}
              onComment={setCommentTarget}
              onReport={setReportTarget}
              onDelete={async (p) => {
                const ok = await confirmDialog({ title: "Delete post?", description: "This post will be permanently deleted." });
                if (ok) deletePost.mutate(p._id);
              }}
            />
          </div>
        </div>
        <SidePanels />
      </div>

      <NewPostModal
        open={newOpen}
        onOpenChange={setNewOpen}
        publishing={createPost.isPending}
        onPublish={({ title, body, category, file }) =>
          createPost.mutate(
            { title, content: body, topic: category, files: file ? [file] : undefined },
            {
              // Show the new post right away: newest first, no topic filter.
              onSuccess: () => {
                setSort("Newest");
                setTopic("All discussions");
              },
            }
          )
        }
      />
      <ReportModal
        open={!!reportTarget}
        onOpenChange={(o) => !o && setReportTarget(null)}
        onSubmit={(reasons, details) =>
          reportTarget &&
          report.mutate({ targetType: "post", targetId: reportTarget._id, reasons, description: details.trim() || undefined })
        }
      />
      <CommentModal
        open={!!commentTarget}
        onOpenChange={(o) => !o && setCommentTarget(null)}
        onSave={(content) => commentTarget && addComment.mutate({ postId: commentTarget._id, content })}
      />
    </div>
  );
}
