import Link from "next/link";
import { buttonVariants } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

export default function NotFound() {
    return (
        <main className="flex min-h-svh items-center justify-center">
            <EmptyState
                imageSrc="/images/empty-state.webp"
                title="Page not found"
                description="The page you are looking for does not exist"
                action={
                    <Link href="/overview" className={buttonVariants()}>
                        Go to Overview
                    </Link>
                }
            />
        </main>
    );
}
