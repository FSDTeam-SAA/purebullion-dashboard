"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/services/apiClient";
import { accountApi, type NotificationPreferences, type UpdateProfilePayload } from "../api/account.api";

const keys = {
  me: ["account", "profile"] as const,
  notifications: ["account", "notification-preferences"] as const,
};
const onError = (e: unknown) => {
  toast.error(getErrorMessage(e));
};

export function useCurrentUser() {
  return useQuery({ queryKey: keys.me, queryFn: accountApi.getMe, staleTime: 60_000 });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: UpdateProfilePayload) => accountApi.updateMe(p),
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: keys.me });
    },
    onError,
  });
}

export function useUploadAvatar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, hasExisting }: { file: File; hasExisting: boolean }) =>
      accountApi.uploadAvatar(file, hasExisting),
    onSuccess: () => {
      toast.success("Photo updated");
      qc.invalidateQueries({ queryKey: keys.me });
    },
    onError,
  });
}

export function useNotificationPreferences() {
  return useQuery({ queryKey: keys.notifications, queryFn: accountApi.getNotificationPreferences });
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Partial<NotificationPreferences>) => accountApi.updateNotificationPreferences(p),
    onSuccess: (d) => qc.setQueryData(keys.notifications, d),
    onError: (e) => {
      onError(e);
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: () => {
      toast.success("Password changed successfully");
    },
    onError,
  });
}

export function useDeleteConversations() {
  return useMutation({
    mutationFn: accountApi.deleteConversations,
    onSuccess: () => {
      toast.success("Conversation history deleted");
    },
    onError,
  });
}

export function useCloseAccount() {
  return useMutation({
    mutationFn: accountApi.closeAccount,
    onSuccess: () => {
      toast.success("Account scheduled for closure in 90 days");
    },
    onError,
  });
}

export function useReopenAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: accountApi.reopenAccount,
    onSuccess: () => {
      toast.success("Account reactivated");
      qc.invalidateQueries({ queryKey: keys.me });
    },
    onError,
  });
}
