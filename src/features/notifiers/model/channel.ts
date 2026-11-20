import {
    ChannelType,
    DiscordConfigMasked,
    NotificationChannel,
    TelegramConfigMasked
} from "@/shared/api/types";

export const CHANNEL_LIMIT = 20;

export const CHANNEL_TYPES = ["telegram", "discord"] as const satisfies readonly ChannelType[];

export const CHANNEL_TYPE_LABELS: Record<ChannelType, string> = {
    telegram: "Telegram",
    discord: "Discord"
};

export function describeChannel(channel: NotificationChannel): { title: string; detail: string } {
    if (channel.type === "telegram") {
        const config = channel.config as TelegramConfigMasked;
        return { title: `Chat ${config.chatId}`, detail: config.botToken };
    }
    const config = channel.config as DiscordConfigMasked;
    return { title: "Webhook", detail: config.webhookUrl };
}
