import { Metadata } from "next";
import { NotifiersList } from "@/features/notifiers";

export const metadata: Metadata = { title: "Notifiers" };

export default function NotifiersPage() {
    return (
        <div className="flex h-full flex-col gap-6">
            <h1 className="text-xl font-semibold">Notifiers</h1>
            <NotifiersList />
        </div>
    );
}
