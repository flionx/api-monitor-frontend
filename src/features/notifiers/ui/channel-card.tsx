"use client";

import { toast } from "sonner";
import { NotificationChannel } from "@/shared/api/types";
import { useTestChannel } from "../model/queries";
import { CHANNEL_TYPE_LABELS, describeChannel } from "../model/channel";
import { MoreHorizontal, Pencil, Send, Trash2 } from "lucide-react";
import { Discord, Telegram } from "@/shared/ui/icons";
import { isApiError } from "@/shared/api/errors";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/shared/ui/dropdown-menu";
import { Button } from "@/shared/ui/button";
import { formatDate } from "@/shared/lib/format";

interface ChannelCardProps {
    channel: NotificationChannel;
    onEdit: () => void;
    onDelete: () => void;
}

export function ChannelCard({ channel, onEdit, onDelete }: ChannelCardProps) {
    const test = useTestChannel();
    const target = describeChannel(channel);
    const Icon = channel.type === "telegram" ? Telegram : Discord;

    const handleTest = () =>
        test.mutate(channel.id, {
            onSuccess: () => toast.success("Test notification sent"),
            onError: (error) =>
                toast.error(isApiError(error) ? error.message : "Network error. Please try again")
        });

    return (
        <article className="bg-card border-border/50 flex min-w-0 flex-col gap-4 rounded-xl border p-4">
            <div className="flex items-start gap-3">
                <span className="bg-muted flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold" title={channel.name}>
                        {channel.name}
                    </h2>
                    <p className="text-muted-foreground text-xs">
                        {CHANNEL_TYPE_LABELS[channel.type]}
                    </p>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                className="cursor-pointer"
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Notifier actions"
                            />
                        }
                    >
                        <MoreHorizontal />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={onEdit}>
                            <Pencil />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleTest} disabled={test.isPending}>
                            <Send />
                            {test.isPending ? "Sending..." : "Send test"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={onDelete}>
                            <Trash2 />
                            Edit
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="flex min-w-0 flex-col gap-0.5 text-xs">
                <p>{target.title}</p>
                <p className="text-muted-foreground truncate font-mono" title={target.detail}>
                    {target.detail}
                </p>
            </div>

            <div className="mt-auto flex items-center justify-between gap-2">
                <span className="text-muted-foreground text-xs">
                    Added {formatDate(channel.createdAt)}
                </span>
            </div>
        </article>
    );
}
