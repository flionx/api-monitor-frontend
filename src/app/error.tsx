"use client";

import { useEffect } from "react";
import { ErrorState } from "@/shared/ui/error-state";

export default function RootError({
    error,
    reset
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => console.error(error), [error]);

    return (
        <main className="flex min-h-svh flex-col items-center justify-center">
            <ErrorState message="An unexpected error occurred." onRetry={reset} />
        </main>
    );
}
