import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { monitorChannelsApi } from "../api/monitor-channels-api";
import { LinkInput } from "@/shared/api/types";

export const monitorChannelKeys = {
    list: (monitorId: number) => ["monitor-channels", monitorId] as const
};

export function useMonitorLinks(monitorId: number) {
    return useQuery({
        queryKey: monitorChannelKeys.list(monitorId),
        queryFn: ({ signal }) => monitorChannelsApi.list(monitorId, signal)
    });
}

export function useAttachChannel(monitorId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (channelId: number) =>
            monitorChannelsApi.attach(monitorId, channelId, { message: null, isEnabled: true }),
        onSettled: () =>
            queryClient.invalidateQueries({ queryKey: monitorChannelKeys.list(monitorId) })
    });
}

export function useUpdateLink(monitorId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ channelId, patch }: { channelId: number; patch: LinkInput }) =>
            monitorChannelsApi.update(monitorId, channelId, patch),
        onSettled: () =>
            queryClient.invalidateQueries({ queryKey: monitorChannelKeys.list(monitorId) })
    });
}

export function useDetachChannel(monitorId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (channelId: number) => monitorChannelsApi.detach(monitorId, channelId),
        onSettled: () =>
            queryClient.invalidateQueries({ queryKey: monitorChannelKeys.list(monitorId) })
    });
}
