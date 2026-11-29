import {
    ChannelInput,
    ChannelPatch,
    NotificationChannel,
    TelegramConfigMasked
} from "@/shared/api/types";
import { ChannelFormValues } from "./schemas";

export const DEFAULT_CHANNEL_VALUES: ChannelFormValues = {
    name: "",
    type: "telegram",
    botToken: "",
    chatId: "",
    webhookUrl: ""
};

export function toChannelInput(values: ChannelFormValues): ChannelInput {
    const name = values.name.trim();
    if (values.type === "telegram") {
        return {
            name,
            type: "telegram",
            config: { botToken: values.botToken.trim(), chatId: values.chatId.trim() }
        };
    }
    return {
        name,
        type: "discord",
        config: { webhookUrl: values.webhookUrl.trim() }
    };
}

export function channelToFormVlaues(channel: NotificationChannel): ChannelFormValues {
    const values = { ...DEFAULT_CHANNEL_VALUES, name: channel.name, type: channel.type };
    if (channel.type === "telegram") {
        values.chatId = (channel.config as TelegramConfigMasked).chatId;
    }
    return values;
}

export function getChannelPatch(
    channel: NotificationChannel,
    values: ChannelFormValues
): ChannelPatch {
    const patch: ChannelPatch = {};
    const config: NonNullable<ChannelPatch["config"]> = {};

    const name = values.name.trim();
    if (name !== channel.name) patch.name = name;

    if (channel.type === "telegram") {
        const chatId = values.chatId.trim();
        if (values.botToken.trim()) config.botToken = values.botToken.trim();
        if (chatId !== (channel.config as TelegramConfigMasked).chatId) config.chatId = chatId;
    } else if (values.webhookUrl.trim()) {
        config.webhookUrl = values.webhookUrl.trim();
    }

    if (Object.keys(config).length > 0) patch.config = config;
    return patch;
}
