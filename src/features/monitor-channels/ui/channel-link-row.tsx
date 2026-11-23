"use client";

import { toast } from "sonner";
import { CHANNEL_TYPE_LABELS, describeChannel } from "@/features/notifiers/model/channel";
import { useAttachChannel, useDetachChannel, useUpdateLink } from "../model/queries";
import { MonitorChannelLink, NotificationChannel } from "@/shared/api/types";
import { getErrorMessage } from "@/shared/api/errors";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";
import { Discord, Telegram } from "@/shared/ui/icons";
import { MoreHorizontal, Pencil, Plus, Unlink } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/shared/ui/dropdown-menu";

interface ChannelLinkRowProps {
    monitorId: number;
    channel: NotificationChannel;
    link: MonitorChannelLink | null;
    onEditMessage: (link: MonitorChannelLink) => void;
}

export function ChannelLinkRow({ monitorId, channel, link, onEditMessage }: ChannelLinkRowProps) {
    const attach = useAttachChannel(monitorId);
    const update = useUpdateLink(monitorId);
    const detach = useDetachChannel(monitorId);

    const Icon = channel.type === "telegram" ? Telegram : Discord;
    const target = describeChannel(channel);

    const pendingEnabled = update.isPending ? update.variables?.patch.isEnabled : undefined;
    const isEnabled = pendingEnabled ?? link?.isEnabled ?? false;

    const onError = (error: unknown) => toast.error(getErrorMessage(error));

    return (
        <article className="bg-card border-border/50 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border p-4">
            <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
                <span className="bg-secondary flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-5" />
                </span>
                <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold" title={channel.name}>
                        {channel.name}
                    </h2>
                    <p className="text-muted-foreground truncate text-xs">
                        {CHANNEL_TYPE_LABELS[channel.type]} · {target.title}
                    </p>
                    {link && (
                        <p className="text-muted-foreground font-mono text-xs">
                            {link.message === null ? "Default message" : "Custom message"}
                        </p>
                    )}
                </div>
            </div>

            <div className="ml-auto flex items-center gap-2">
                {link ? (
                    <>
                        <div className="text-muted-foreground flex items-center gap-2 pr-1 text-xs">
                            <Switch
                                aria-label={`Send alerts to ${channel.name}`}
                                checked={isEnabled}
                                disabled={update.isPending || detach.isPending}
                                onCheckedChange={(checked) =>
                                    update.mutate(
                                        { channelId: channel.id, patch: { isEnabled: checked } },
                                        { onError }
                                    )
                                }
                            />
                            {isEnabled ? "On" : "Off"}
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label="Attachment actions"
                                        disabled={detach.isPending}
                                    />
                                }
                            >
                                <MoreHorizontal />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onEditMessage(link)}>
                                    <Pencil />
                                    Message
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => {
                                        detach.mutate(channel.id, {
                                            onSuccess: () => toast.success("Notifier detached"),
                                            onError
                                        });
                                    }}
                                >
                                    <Unlink />
                                    Detach
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={attach.isPending}
                        onClick={() =>
                            attach.mutate(channel.id, {
                                onSuccess: () => toast.success("Notifier attached"),
                                onError
                            })
                        }
                    >
                        <Plus />
                        {attach.isPending ? "Attaching..." : "Attach"}
                    </Button>
                )}
            </div>
        </article>
    );
}
