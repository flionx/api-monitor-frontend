import z from "zod";
import { CHANNEL_TYPES } from "./channel";

const baseSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .max(100, "Name must be at most 100 characters"),
    type: z.enum(CHANNEL_TYPES),
    botToken: z.string().trim(),
    chatId: z.string().trim(),
    webhookUrl: z.string().trim()
});

export type ChannelFormValues = z.infer<typeof baseSchema>;

export function channelFormSchema(mode: "create" | "edit") {
    return baseSchema.superRefine((values, ctx) => {
        const require = (path: keyof ChannelFormValues, message: string) =>
            ctx.addIssue({ code: "custom", message, path: [path] });

        if (values.type === "telegram") {
            if (mode === "create" && !values.botToken) require("botToken", "Bot token is required");
            if (!values.chatId) require("chatId", "Chat ID is required");
        } else if (mode === "create" && !values.webhookUrl) {
            require("webhookUrl", "Webhook URL is required");
        }
    });
}
