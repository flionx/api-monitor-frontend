import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { channelsApi } from "../api/channels-api";
import { ChannelPatch } from "@/shared/api/types";

export const channelKeys = {
    all: ["channels"] as const,
    list: () => [...channelKeys.all, "list"] as const
};

function invalidateChannels(queryClient: QueryClient) {
    return Promise.all([
        queryClient.invalidateQueries({ queryKey: channelKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["monitor-channels"] })
    ]);
}

export function useChannels() {
    return useQuery({
        queryKey: channelKeys.list(),
        queryFn: ({ signal }) => channelsApi.list(signal)
    });
}

export function useCreateChannel() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: channelsApi.create,
        onSuccess: () => invalidateChannels(queryClient)
    });
}

export function useUpdateChannel() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, patch }: { id: number; patch: ChannelPatch }) =>
            channelsApi.update(id, patch),
        onSuccess: () => invalidateChannels(queryClient)
    });
}

export function useDeleteChannel() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: channelsApi.remove,
        onSuccess: () => invalidateChannels(queryClient)
    });
}

export function useTestChannel() {
    return useMutation({ mutationFn: channelsApi.test });
}
