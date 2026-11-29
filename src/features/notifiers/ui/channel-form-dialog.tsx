"use client";

import { NotificationChannel } from "@/shared/api/types";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/shared/ui/dialog";
import { ChannelForm } from "./channel-form";

interface ChannelFormDialogProps {
    channel?: NotificationChannel;
    onClose: () => void;
}

export function ChannelFormDialog({ channel, onClose }: ChannelFormDialogProps) {
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{channel ? "Edit notifier" : "Add notifier"}</DialogTitle>
                    <DialogDescription>
                        {channel
                            ? "Secrets are hidden. Fill a secret field only if you want to replace it"
                            : "Alerts are sent here when a monitor goes down or recovers"}
                    </DialogDescription>
                </DialogHeader>
                <ChannelForm channel={channel} onClose={onClose} />
            </DialogContent>
        </Dialog>
    );
}
