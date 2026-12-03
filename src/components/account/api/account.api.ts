import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "@/types/auth.types";

export interface UserProfile {
  _id: string;
  name: string;
  username?: string;
  email: string;
  role?: string;
  profileImage?: string;
  timezone?: string;
  isFoundingMember?: boolean;
  customUserId?: string;
  subscriptionTier?: string;
  isClosed?: boolean;
  scheduledDeletionDate?: string | null;
}

export interface UpdateProfilePayload {
  name?: string;
  username?: string;
  timezone?: string;
}

export interface NotificationPreferences {
  toggles: Record<string, boolean>;
}

const data = <T,>(r: { data: ApiResponse<T> }) => r.data.data as T;

export const accountApi = {
  getMe: () => apiClient.get<ApiResponse<UserProfile>>("/user/me").then(data),
  updateMe: (p: UpdateProfilePayload) => apiClient.put<ApiResponse<UserProfile>>("/user/me", p).then(data),
  uploadAvatar: (file: File, hasExisting: boolean) => {
    const fd = new FormData();
    fd.append("profileImage", file);
    return apiClient.request<ApiResponse<UserProfile>>({
      url: "/user/upload-avatar",
      method: hasExisting ? "put" : "post",
      data: fd,
      // The client defaults to JSON; without this axios would serialise the FormData.
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  changePassword: (p: { oldPassword: string; newPassword: string }) => apiClient.post("/auth/change-password", p),
  getNotificationPreferences: () =>
    apiClient.get<ApiResponse<NotificationPreferences>>("/user/notification-preferences").then(data),
  updateNotificationPreferences: (p: Partial<NotificationPreferences>) =>
    apiClient.put<ApiResponse<NotificationPreferences>>("/user/notification-preferences", p).then(data),
  exportData: () => apiClient.get<ApiResponse<unknown>>("/user/privacy/export-data").then(data),
  deleteConversations: () => apiClient.delete("/user/privacy/conversations"),
  closeAccount: () => apiClient.post("/user/privacy/close-account", {}),
  reopenAccount: () => apiClient.post("/user/privacy/reopen-account"),
};
