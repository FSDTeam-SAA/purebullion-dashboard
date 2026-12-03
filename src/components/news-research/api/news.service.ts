import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "@/types/auth.types";

export interface NewsArticle {
  _id: string;
  title: string;
  summary: string;
  content?: string;
  source: string;
  url: string | null;
  relatedSymbols: string[];
  publishedAt: string;
  timeAgo: string;
}

export interface NewsListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NewsListData {
  articles: NewsArticle[];
  paginationInfo: { from: number; to: number; total: number; label: string };
}

export interface NewsQuery {
  search?: string;
  symbol?: string;
  page?: number;
  limit?: number;
}

export const newsService = {
  async list(params: NewsQuery) {
    const { data } = await apiClient.get<ApiResponse<NewsListData> & { meta: NewsListMeta }>("/news", { params });
    return { ...data.data, meta: data.meta };
  },
};
