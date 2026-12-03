"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/services/apiClient";
import { announcementsService, type AnnouncementPayload, type AnnouncementType } from "../api/announcements.service";

export const PAGE_SIZE = 10;
const KEY = ["announcements"] as const;

export const useAnnouncementList = (page: number, search?: string, type?: AnnouncementType) =>
  useQuery({
    queryKey: [...KEY, "list", page, search ?? "", type ?? "all"],
    queryFn: () => announcementsService.list({ page, limit: PAGE_SIZE, search, type }),
    placeholderData: keepPreviousData,
  });

export const useAnnouncement = (id?: string) =>
  useQuery({ queryKey: [...KEY, "detail", id], queryFn: () => announcementsService.get(id!), enabled: !!id });

function useAction<V>(fn: (v: V) => Promise<unknown>, success: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      toast.success(success);
      qc.invalidateQueries({ queryKey: KEY });
      // the Community page shows announcements too
      qc.invalidateQueries({ queryKey: ["community", "announcements"] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
}

export const useSaveAnnouncement = () =>
  useAction(
    (v: { id?: string; payload: AnnouncementPayload }) =>
      v.id ? announcementsService.update(v.id, v.payload) : announcementsService.create(v.payload),
    "Announcement saved"
  );

export const useDeleteAnnouncement = () => useAction(announcementsService.remove, "Announcement deleted");
