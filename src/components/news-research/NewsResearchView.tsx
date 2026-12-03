"use client";

import { useEffect, useState } from "react";
import { TablePagination } from "@/components/pb/TablePagination";
import { PanelError, PanelLoading } from "@/components/pb/QueryState";
import { useNewsList } from "@/components/news-research/hooks/useNews";
import { ArticleRow } from "./ArticleRow";
import { NewsToolbar } from "./NewsToolbar";
import { PAGE_SIZE, pageList } from "./data";

export function NewsResearchView() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(query.trim());
      if (query.trim() !== debounced) setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [query, debounced]);

  const { data, isLoading, isError, error, refetch } = useNewsList({
    search: debounced || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const articles = data?.articles ?? [];
  const totalPages = data?.meta?.totalPages ?? 1;
  const info = data?.paginationInfo;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-[20px] font-bold leading-[1.2] text-pb-text">News &amp; Research</h1>
        <p className="text-[12px] leading-[1.2] text-pb-muted">Live company news and press releases from major US companies · search by headline, source or ticker</p>
      </div>
      <NewsToolbar query={query} onQuery={setQuery} />
      <div className="flex flex-col gap-5 overflow-hidden rounded-lg border border-white/10 bg-[#101010] p-4">
        {isLoading ? (
          <PanelLoading rows={5} />
        ) : isError ? (
          <PanelError message={(error as Error | null)?.message} onRetry={() => refetch()} />
        ) : articles.length === 0 ? (
          <p className="py-16 text-center text-[16px] text-pb-muted">No news matches your search.</p>
        ) : (
          articles.map((a) => <ArticleRow key={a._id} a={a} />)
        )}
        <TablePagination
          from={info?.from ?? 0}
          to={info?.to ?? 0}
          total={info?.total ?? 0}
          page={page}
          pages={pageList(page, totalPages)}
          onPageChange={(p) => setPage(Math.max(1, Math.min(totalPages, p)))}
        />
      </div>
    </div>
  );
}
