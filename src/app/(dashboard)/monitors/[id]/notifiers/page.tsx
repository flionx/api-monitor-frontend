import { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseId } from "@/shared/lib/numbers";
import { MonitorNotifiers } from "@/features/monitor-channels";

export const metadata: Metadata = { title: "Monitor notifiers" };

export default async function MonitorNotifiersPage({
    params
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const monitorId = parseId(id);
    if (monitorId === null) notFound();

    return <MonitorNotifiers id={monitorId} />;
}
