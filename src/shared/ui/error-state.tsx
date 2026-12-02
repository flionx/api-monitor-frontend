import { cn } from "cn";
import { Button } from "./button";
import { FADE_IN } from "../lib/animation";
import { CircleAlert } from "lucide-react";

interface ErrorStateProps {
    message: string;
    onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
    return (
        <div
            role="alert"
            className={cn("flex flex-col items-center gap-3 px-4 py-16 text-center", FADE_IN)}
        >
            <CircleAlert className="text-muted-foreground/50 size-10" strokeWidth={1.5} />
            <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold">Something went wrong</h2>
                <p className="text-muted-foreground text-sm">{message}</p>
            </div>
            {onRetry && (
                <Button variant="outline" onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
}
