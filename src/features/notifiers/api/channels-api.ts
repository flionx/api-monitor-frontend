import { api } from "@/shared/api/client";
import { ChannelInput, ChannelPatch, NotificationChannel, Page } from "@/shared/api/types";

export const channelsApi = {
    list: (signal?: AbortSignal) =>
        api.get<Page<NotificationChannel>>("/notification-channels", { limit: 20 }, signal),
    create: (body: ChannelInput) => api.post<NotificationChannel>("/notification-channels", body),
    update: (id: number, body: ChannelPatch) =>
        api.patch<NotificationChannel>(`/notification-channels/${id}`, body),
    remove: (id: number) => api.delete<{ message: string }>(`/notification-channels/${id}`),
    test: (id: number) => api.post<{ message: string }>(`/notification-channels/${id}/test`)
};
