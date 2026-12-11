"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
import { useChannels } from "@/features/notifiers/model/queries";
import { useDelayedLoading } from "@/shared/hooks/use-delayed-loading";
import { useMonitorLinks } from "../model/queries";
import { useMonitor } from "@/features/monitors";
import { mergeChannels } from "../model/links";
import { MessageDialog } from "./message-dialog";
import { ChannelLinkRow } from "./channel-link-row";
import { Skeleton } from "@/shared/ui/skeleton";
import { ErrorState } from "@/shared/ui/error-state";
import { EmptyState } from "@/shared/ui/empty-state";
import { MonitorChannelLink } from "@/shared/api/types";
import { buttonVariants } from "@/shared/ui/button";
import { FADE_IN } from "@/shared/lib/animation";

function NotifiersSkeleton() {
    return (
        <div className={cn("flex flex-col gap-3", FADE_IN)} aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-20 rounded-xl" />
            ))}
        </div>
    );
}

export function MonitorNotifiers({ id }: { id: number }) {
    const channelsQuery = useChannels();
    const linksQuery = useMonitorLinks(id);
    const { data: monitor } = useMonitor(id);
    const [editing, setEditing] = useState<MonitorChannelLink | null>(null);

    const isPending = channelsQuery.isPending || linksQuery.isPending;
    const showSkeleton = useDelayedLoading(isPending);

    if (isPending) return showSkeleton ? <NotifiersSkeleton /> : null;

    if (!channelsQuery.data || !linksQuery.data) {
        return (
            <ErrorState
                message="Could not load notifiers"
                onRetry={() => {
                    channelsQuery.refetch();
                    linksQuery.refetch();
                }}
            />
        );
    }

    const channels = channelsQuery.data.data;
    const links = linksQuery.data;

    if (channels.length === 0) {
        return (
            <EmptyState
                imageSrc="/images/empty-state.webp"
                title="No notifiers yet"
                description="Create a notifier first, then attach it to this monitor"
                action={
                    <Link href="/notifiers" className={buttonVariants()}>
                        Go to Notifiers
                    </Link>
                }
            />
        );
    }

    const rows = mergeChannels(channels, links);
    const sample = {
        name: monitor?.name ?? "My monitor",
        url: monitor?.url ?? "https://example.com"
    };

    return (
        <div className={cn("flex max-w-4xl flex-col gap-4", FADE_IN)}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted-foreground text-sm">
                    Alerts are sent when monitor goes down or recovers
                </p>
                <Link href="/notifiers" className="text-foreground text-sm hover:underline">
                    Manage notifiers
                </Link>
            </div>

            <div className="flex flex-col gap-3">
                {rows.map(({ channel, link }) => (
                    <ChannelLinkRow
                        key={channel.id}
                        monitorId={id}
                        channel={channel}
                        link={link}
                        onEditMessage={setEditing}
                    />
                ))}
            </div>

            {editing && (
                <MessageDialog
                    key={editing.channel.id}
                    monitorId={id}
                    monitor={sample}
                    link={editing}
                    onClose={() => setEditing(null)}
                />
            )}
        </div>
    );
}
