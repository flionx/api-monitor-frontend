"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { useServerStatus } from "@/shared/stores/server-status";
import { useDelayedLoading } from "@/shared/hooks/use-delayed-loading";
import { useMe } from "../model/queries";
import { Loader } from "lucide-react";
import { isApiError } from "@/shared/api/errors";
import { Button } from "@/shared/ui/button";
import { FADE_IN } from "@/shared/lib/animation";

export function SessionGuard({ children }: { children: ReactNode }) {
    const router = useRouter();
    const isWaking = useServerStatus((s) => s.isWaking);
    const { data: user, error, refetch, isFetching } = useMe();

    const isUnauthorized = isApiError(error) && error.status === 401;
    const showSpinner = useDelayedLoading(true);

    useEffect(() => {
        if (isUnauthorized) router.replace("/login");
    }, [isUnauthorized, router]);

    if (user) return <div className={FADE_IN}>{children}</div>;

    if (error && !isUnauthorized)
        return (
            <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
                <p className="text-muted-foreground text-sm">Could not reach the server</p>
                <Button onClick={() => refetch()} disabled={isFetching}>
                    Try again
                </Button>
            </div>
        );

    return (
        <div className="text-muted-foreground flex min-h-svh flex-col items-center justify-center gap-3 text-sm">
            {showSpinner && (
                <div
                    className={cn(
                        "text-muted-foreground flex flex-col items-center gap-3 text-sm",
                        FADE_IN
                    )}
                >
                    <Loader className="animation-duration-1500 size-6 animate-spin" />
                    {isWaking
                        ? "Server is waking up, this can take up to a minute..."
                        : "Loading..."}
                </div>
            )}
        </div>
    );
}
