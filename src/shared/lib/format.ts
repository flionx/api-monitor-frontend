import { format, formatDistanceToNow, isToday } from "date-fns";

export function formatRelative(iso: string | null): string {
    if (!iso) return "Never";
    const date = new Date(iso);
    if (Date.now() - date.getTime() < 10_000) return "Just now";
    return formatDistanceToNow(date, { addSuffix: true });
}

export function formatDateTime(iso: string | null): string | undefined {
    return iso ? new Date(iso).toLocaleString() : undefined;
}

export function formatDateShort(iso: string | null): string | undefined {
    if (!iso) return undefined;
    const date = new Date(iso);
    return isToday(date) ? undefined : format(date, "MMM d");
}

export function formatDate(iso: string): string {
    return format(new Date(iso), "MMM d, yyyy");
}

export function formatTime(iso: string | null): string {
    return iso ? format(new Date(iso), "HH:mm:ss") : "-";
}

export function formatResponseTime(ms: number | null): string {
    if (ms === null) return "-";
    return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms} ms`;
}

export function formatBucketSize(seconds: number): string {
    if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
    return `${Number((seconds / 3600).toFixed(1))} h`;
}
