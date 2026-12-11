"use client";

import { useState } from "react";
import { cn } from "cn";
import { useChannels } from "../model/queries";
import { useDelayedLoading } from "@/shared/hooks/use-delayed-loading";
import { CHANNEL_LIMIT } from "../model/channel";
import { ChannelCard } from "./channel-card";
import { ChannelFormDialog } from "./channel-form-dialog";
import { DeleteChannelDialog } from "./delete-channel-dialog";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { ErrorState } from "@/shared/ui/error-state";
import { EmptyState } from "@/shared/ui/empty-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { FADE_IN } from "@/shared/lib/animation";
import { NotificationChannel } from "@/shared/api/types";

type FormState = { channel?: NotificationChannel };

function NotifiersSkeleton() {
    return (
        <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", FADE_IN)} aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-40 rounded-xl" />
            ))}
        </div>
    );
}

export function NotifiersList() {
    const { data, isPending, isError, refetch } = useChannels();
    const showSkeleton = useDelayedLoading(isPending);
    const [form, setForm] = useState<FormState | null>(null);
    const [deleting, setDeleting] = useState<NotificationChannel | null>(null);

    const channels = data?.data ?? [];
    const total = data?.meta.total ?? 0;
    const isLimitReached = total >= CHANNEL_LIMIT;
    const openCreate = () => setForm({});

    let content;
    if (isPending) {
        content = showSkeleton ? <NotifiersSkeleton /> : null;
    } else if (isError && !data) {
        content = <ErrorState message="Could not load notifiers" onRetry={() => refetch()} />;
    } else if (channels.length === 0) {
        content = (
            <EmptyState
                imageSrc="/images/empty-state.webp"
                title="No notifiers"
                description="To set up notifications, create at least one notifier"
                action={
                    <Button onClick={openCreate}>
                        <Plus />
                        Add a notifier
                    </Button>
                }
            />
        );
    } else {
        content = (
            <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", FADE_IN)}>
                {channels.map((channel) => (
                    <ChannelCard
                        key={channel.id}
                        channel={channel}
                        onEdit={() => setForm({ channel })}
                        onDelete={() => setDeleting(channel)}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="flex h-full flex-col gap-4">
            {channels.length > 0 && (
                <div className="bg-card flex items-center gap-2 rounded-xl p-2">
                    <Button
                        disabled={isLimitReached}
                        title={isLimitReached ? `Limit reached (${CHANNEL_LIMIT})` : undefined}
                        onClick={openCreate}
                    >
                        <Plus />
                        Add notifier
                    </Button>
                    <span className="text-muted-foreground ml-auto pr-2 text-xs tabular-nums">
                        {total} / {CHANNEL_LIMIT}
                    </span>
                </div>
            )}
            {content}

            {form && (
                <ChannelFormDialog
                    key={form.channel?.id ?? "new"}
                    channel={form.channel}
                    onClose={() => setForm(null)}
                />
            )}
            {deleting && (
                <DeleteChannelDialog channel={deleting} onClose={() => setDeleting(null)} />
            )}
        </div>
    );
}
