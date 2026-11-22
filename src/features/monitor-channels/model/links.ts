import { MonitorChannelLink, NotificationChannel } from "@/shared/api/types";

export interface ChannelRow {
    channel: NotificationChannel;
    link: MonitorChannelLink | null;
}

export function mergeChannels(
    channels: NotificationChannel[],
    links: MonitorChannelLink[]
): ChannelRow[] {
    const byChannel = new Map(links.map((link) => [link.channel.id, link]));

    return channels
        .map((channel) => ({ channel, link: byChannel.get(channel.id) ?? null }))
        .sort((a, b) => Number(b.link !== null) - Number(a.link !== null));
}
