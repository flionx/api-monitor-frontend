"use client";

import { DiscordConfigMasked, NotificationChannel, TelegramConfigMasked } from "@/shared/api/types";
import { channelFormSchema, ChannelFormValues } from "../model/schemas";
import { useMemo } from "react";
import { useCreateChannel, useUpdateChannel } from "../model/queries";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    channelToFormVlaues,
    DEFAULT_CHANNEL_VALUES,
    getChannelPatch,
    toChannelInput
} from "../model/mappers";
import { toast } from "sonner";
import { applyFieldErrors } from "@/shared/lib/form-errors";
import { isApiError } from "@/shared/api/errors";
import { CHANNEL_TYPE_LABELS, CHANNEL_TYPES } from "../model/channel";
import { cn } from "cn";
import { FormField } from "@/shared/ui/form-field";
import { Input } from "@/shared/ui/input";
import { DialogFooter } from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";

type FieldName = keyof ChannelFormValues;

const FIELDS: FieldName[] = ["name", "botToken", "chatId", "webhookUrl"];
const SERVER_FIELD_ALIASES: Partial<Record<string, FieldName>> = {
    "config.botToken": "botToken",
    "config.chatId": "chatId",
    "config.webhookUrl": "webhookUrl"
};

interface ChannelFormProps {
    channel?: NotificationChannel;
    onClose: () => void;
}

export function ChannelForm({ channel, onClose }: ChannelFormProps) {
    const mode = channel ? "edit" : "create";
    const schema = useMemo(() => channelFormSchema(mode), [mode]);
    const createChannel = useCreateChannel();
    const updateChannel = useUpdateChannel();

    const {
        register,
        control,
        handleSubmit,
        setError,
        setValue,
        clearErrors,
        formState: { errors, isSubmitting }
    } = useForm<ChannelFormValues>({
        resolver: zodResolver(schema),
        defaultValues: channel ? channelToFormVlaues(channel) : DEFAULT_CHANNEL_VALUES
    });
    const type = useWatch({ control, name: "type" });

    const submit = handleSubmit(async (values) => {
        try {
            if (channel) {
                const patch = getChannelPatch(channel, values);
                if (Object.keys(patch).length === 0) {
                    toast.info("No changes to save");
                    onClose();
                    return;
                }
                await updateChannel.mutateAsync({ id: channel.id, patch });
                toast.success("Notifier saved");
            } else {
                await createChannel.mutateAsync(toChannelInput(values));
                toast.success("Notifier created");
            }
            onClose();
        } catch (error) {
            if (applyFieldErrors(error, setError, FIELDS, SERVER_FIELD_ALIASES)) return;
            toast.error(isApiError(error) ? error.message : "Network error. Please try again");
        }
    });

    const maskedToken =
        channel?.type === "telegram" && (channel.config as TelegramConfigMasked).botToken;
    const maskedWebhook =
        channel?.type === "discord" && (channel.config as DiscordConfigMasked).webhookUrl;

    return (
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            {!channel && (
                <div
                    role="group"
                    aria-label="Notifier type"
                    className="bg-secondary flex w-fit gap-1 rounded-lg p-1"
                >
                    {CHANNEL_TYPES.map((item) => (
                        <button
                            key={item}
                            type="button"
                            aria-pressed={item === type}
                            onClick={() => {
                                setValue("type", item);
                                clearErrors();
                            }}
                            className={cn(
                                "rounded-md px-3 py-1 text-sm transition-colors",
                                item === type
                                    ? "bg-card text-foreground font-medium"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {CHANNEL_TYPE_LABELS[item]}
                        </button>
                    ))}
                </div>
            )}

            <FormField label="Name" htmlFor="channel-name" error={errors.name?.message}>
                <Input
                    id="channel-name"
                    placeholder="Team alerts"
                    autoComplete="off"
                    aria-invalid={!!errors.name}
                    {...register("name")}
                />
            </FormField>

            {type === "telegram" ? (
                <>
                    <FormField
                        label="Bot token"
                        htmlFor="botToken"
                        error={errors.botToken?.message}
                        hint={
                            maskedToken
                                ? `Current: ${maskedToken}. Leave empty to keep it`
                                : "Create a bot with @BotFather and paste its token"
                        }
                    >
                        <Input
                            id="botToken"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder={
                                channel ? "Leave empty to keep current" : "123456789:AA..."
                            }
                            aria-invalid={!!errors.botToken}
                            {...register("botToken")}
                        />
                    </FormField>
                    <FormField
                        label="Chat ID"
                        htmlFor="chatId"
                        error={errors.chatId?.message}
                        hint="For groups the ID is negative, e.g. -1001234567890"
                    >
                        <Input
                            id="chatId"
                            autoComplete="off"
                            aria-invalid={!!errors.chatId}
                            {...register("chatId")}
                        />
                    </FormField>
                </>
            ) : (
                <FormField
                    label="Weebhook URL"
                    htmlFor="webhookUrl"
                    error={errors.webhookUrl?.message}
                    hint={
                        maskedWebhook
                            ? `Current: ${maskedWebhook}. Leave empty to keep it`
                            : "Channel settings -> Integrations -> Webhooks"
                    }
                >
                    <Input
                        id="webhookUrl"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder={
                            channel
                                ? "Leave empty to keep current"
                                : "https://discord.com/api/webhooks/..."
                        }
                        aria-invalid={!!errors.webhookUrl}
                        {...register("webhookUrl")}
                    />
                </FormField>
            )}

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Saving..." : channel ? "Save changes" : "Add notifier"}
                </Button>
            </DialogFooter>
        </form>
    );
}
