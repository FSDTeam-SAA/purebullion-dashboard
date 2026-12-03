import { apiClient } from "@/services/apiClient";
import type { PageMeta } from "@/components/community/api/community.service";

export type AnnouncementType = "feature_release" | "scanner_update" | "market_alert" | "maintenance" | "general";
export type AnnouncementPriority = "low" | "medium" | "high";

export interface AdminAnnouncement {
  _id: string;
  title: string;
  message: string;
  type: AnnouncementType;
  priority: AnnouncementPriority;
  isPublished: boolean;
  publishedAt?: string;
  expiresAt?: string | null;
  createdAt?: string;
}

export interface AnnouncementPayload {
  title: string;
  message: string;
  type: AnnouncementType;
  priority: AnnouncementPriority;
  isPublished: boolean;
  expiresAt?: string;
}

export interface AnnouncementQuery {
  page: number;
  limit: number;
  search?: string;
  type?: AnnouncementType;
}

export const announcementsService = {
  async list(params: AnnouncementQuery) {
    const res = await apiClient.get<{ data: AdminAnnouncement[]; meta: PageMeta }>("/admin/announcements", { params });
    return { items: res.data.data, meta: res.data.meta };
  },
  async get(id: string) {
    const res = await apiClient.get<{ data: AdminAnnouncement }>(`/admin/announcements/${id}`);
    return res.data.data;
  },
  async create(payload: AnnouncementPayload) {
    await apiClient.post("/admin/announcements", payload);
  },
  async update(id: string, payload: AnnouncementPayload) {
    await apiClient.put(`/admin/announcements/${id}`, payload);
  },
  async remove(id: string) {
    await apiClient.delete(`/admin/announcements/${id}`);
  },
};
