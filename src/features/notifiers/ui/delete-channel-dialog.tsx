"use client";

import { toast } from "sonner";
import { NotificationChannel } from "@/shared/api/types";
import { useDeleteChannel } from "../model/queries";
import { isApiError } from "@/shared/api/errors";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";

interface DeleteChannelDialogProps {
    channel: NotificationChannel;
    onClose: () => void;
}

export function DeleteChannelDialog({ channel, onClose }: DeleteChannelDialogProps) {
    const deleteChannel = useDeleteChannel();

    const handleDelete = () => {
        deleteChannel.mutate(channel.id, {
            onSuccess: () => {
                toast.success("Notifier deleted");
                onClose();
            },
            onError: (error) => {
                toast.error(isApiError(error) ? error.message : "Network error. Please try again");
            }
        });
    };
    return (
        <Dialog open onOpenChange={(open) => !open && !deleteChannel.isPending && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete notifier?</DialogTitle>
                    <DialogDescription>
                        <strong>{channel.name}</strong> will be detached from all monitors, and they
                        will stop sending alerts there. This cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" disabled={deleteChannel.isPending} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        disabled={deleteChannel.isPending}
                        onClick={handleDelete}
                    >
                        {deleteChannel.isPending ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
