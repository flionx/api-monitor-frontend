"use client";

import { cn } from "cn";
import { useQueryState } from "nuqs";
import { useMonitor } from "@/features/monitors";
import { useMonitorMetrics } from "../model/queries";
import { useDelayedLoading } from "@/shared/hooks/use-delayed-loading";
import { rangeParser } from "../model/range";
import { StatsCards } from "./stats-cards";
import { ResponseTimeChart } from "./response-time-chart";
import { RangeSwitcher } from "./range-switcher";
import { ErrorState } from "@/shared/ui/error-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { FADE_IN } from "@/shared/lib/animation";

function InfoSkeleton() {
    return (
        <div className={cn("flex flex-col gap-4", FADE_IN)} aria-busy="true">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-24 rounded-xl" />
                ))}
            </div>
            <Skeleton className="h-80 rounded-xl" />
        </div>
    );
}

export function MonitorInfo({ id }: { id: number }) {
    const [range, setRange] = useQueryState("range", rangeParser);
    const { data: monitor } = useMonitor(id);
    const { data, isPending, isError, isPlaceholderData, refetch } = useMonitorMetrics(
        id,
        range,
        monitor?.intervalSeconds ?? 60
    );
    const showSkeleton = useDelayedLoading(isPending);

    let content;
    if (isPending) {
        content = showSkeleton ? <InfoSkeleton /> : null;
    } else if (isError && !data) {
        content = <ErrorState message="Could not load the statistics" onRetry={() => refetch} />;
    } else if (data) {
        content = (
            <div
                className={cn(
                    FADE_IN,
                    isPlaceholderData
                        ? "flex flex-col gap-4 opacity-60 transition-opacity"
                        : "flex flex-col gap-4"
                )}
            >
                <StatsCards stats={data.stats} />
                <ResponseTimeChart chart={data.chart} stats={data.stats} />
            </div>
        );
    }
    return (
        <div className="flex flex-col gap-4">
            <RangeSwitcher
                value={range}
                onChange={(next) => setRange(next === "24h" ? null : next)}
            />
            {content}
        </div>
    );
}
