import { api } from "@/shared/api/client";
import { LinkInput, LinkResponse, MonitorChannelLink } from "@/shared/api/types";

const path = (monitorId: number, channelId: number) =>
    `/monitors/${monitorId}/channels/${channelId}`;

export const monitorChannelsApi = {
    list: (monitorId: number, signal?: AbortSignal) =>
        api.get<MonitorChannelLink[]>(`/monitors/${monitorId}/channels`, undefined, signal),
    attach: (monitorId: number, channelId: number, body: LinkInput) =>
        api.put<LinkResponse>(path(monitorId, channelId), body),
    update: (monitorId: number, channelId: number, body: LinkInput) =>
        api.patch<LinkResponse>(path(monitorId, channelId), body),
    detach: (monitorId: number, channelId: number) =>
        api.delete<LinkResponse>(path(monitorId, channelId))
};
