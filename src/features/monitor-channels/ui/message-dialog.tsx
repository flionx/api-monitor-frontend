"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { useUpdateLink } from "../model/queries";
import {
    buildSampleValues,
    DEFAULT_DOWN_TEMPLATE,
    DEFAULT_UP_TEMPLATE,
    getTemplateWarnings,
    MESSAGE_MAX_LENGTH,
    normalizeMessage,
    PLACEHOLDERS,
    renderTemplate,
    toToken
} from "../model/template";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/shared/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/shared/ui/dropdown-menu";
import { FormField } from "@/shared/ui/form-field";
import { Textarea } from "@/shared/ui/textarea";
import { Button } from "@/shared/ui/button";
import { Plus } from "lucide-react";
import { MonitorChannelLink } from "@/shared/api/types";
import { getErrorMessage, getFieldsErrors } from "@/shared/api/errors";

interface MessageDialogProps {
    monitorId: number;
    monitor: { name: string; url: string };
    link: MonitorChannelLink;
    onClose: () => void;
}

function Preview({ label, text }: { label: string; text: string }) {
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-muted-foreground text-xs">{label}</span>
            <pre className="bg-field border-border/50 rounded-lg border p-3 font-sans text-xs wrap-break-word whitespace-pre-wrap">
                {text}
            </pre>
        </div>
    );
}

export function MessageDialog({ monitorId, link, monitor, onClose }: MessageDialogProps) {
    const update = useUpdateLink(monitorId);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [value, setValue] = useState(link.message ?? "");
    const [serverError, setServerError] = useState<string | undefined>();

    const message = normalizeMessage(value);
    const length = value.trim().length;
    const tooLong = length > MESSAGE_MAX_LENGTH;
    const unchanged = message === link.message;
    const warnings = getTemplateWarnings(value);

    const change = (next: string) => {
        setValue(next);
        setServerError(undefined);
    };

    const insert = (token: string) => {
        const element = textareaRef.current;
        const start = element?.selectionStart ?? value.length;
        const end = element?.selectionEnd ?? start;
        change(value.slice(0, start) + token + value.slice(end));
        requestAnimationFrame(() => {
            element?.focus();
            element?.setSelectionRange(start + token.length, start + token.length);
        });
    };

    const save = () => {
        update.mutate(
            { channelId: link.channel.id, patch: { message } },
            {
                onSuccess: (response) => {
                    toast.success("Message saved");
                    if (response.warnings.length > 0) toast.warning(response.warnings.join("\n"));
                    onClose();
                },
                onError: (error) => {
                    const fieldError = getFieldsErrors(error).message;
                    if (fieldError) setServerError(fieldError);
                    else toast.error(getErrorMessage(error));
                }
            }
        );
    };

    return (
        <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Message for {link.channel.name}</DialogTitle>
                    <DialogDescription>
                        One message is used for both DOWN and UP alerts, so keep {toToken("status")}{" "}
                        in it
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4">
                    <FormField
                        label="Message"
                        htmlFor="link-message"
                        error={serverError ?? (tooLong ? "Message is too long" : undefined)}
                        hint="Leave empty to use the default template"
                    >
                        <Textarea
                            id="link-message"
                            ref={textareaRef}
                            rows={5}
                            value={value}
                            onChange={(event) => change(event.target.value)}
                            placeholder={DEFAULT_DOWN_TEMPLATE}
                            aria-invalid={tooLong || !!serverError}
                            className="max-h-50 font-mono text-xs break-all"
                        />
                    </FormField>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="outline" />}>
                                <Plus />
                                Add variable
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-fit" align="start">
                                {PLACEHOLDERS.map((name) => (
                                    <DropdownMenuItem
                                        key={name}
                                        onClick={() => insert(toToken(name))}
                                        className="pr-2 font-mono"
                                    >
                                        {toToken(name)}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <span
                            className={cn(
                                "text-muted-foreground ml-auto text-xs tabular-nums",
                                tooLong && "text-destructive"
                            )}
                        >
                            {length} / {MESSAGE_MAX_LENGTH}
                        </span>
                    </div>

                    {warnings.length > 0 && (
                        <ul className="text-muted-foreground flex flex-col gap-1 text-xs">
                            {warnings.map((warning) => (
                                <li key={warning}>{warning}</li>
                            ))}
                        </ul>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                        <Preview
                            label="Preview as DOWN"
                            text={renderTemplate(
                                message ?? DEFAULT_DOWN_TEMPLATE,
                                buildSampleValues(monitor, "DOWN")
                            )}
                        />
                        <Preview
                            label="Preview as UP"
                            text={renderTemplate(
                                message ?? DEFAULT_UP_TEMPLATE,
                                buildSampleValues(monitor, "UP")
                            )}
                        />
                    </div>
                </div>

                <DialogFooter className="sm:justify-between">
                    <Button
                        variant="ghost"
                        disabled={value === "" || update.isPending}
                        onClick={() => change("")}
                    >
                        Reset to default
                    </Button>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row">
                        <Button variant="outline" disabled={update.isPending} onClick={onClose}>
                            Cancel
                        </Button>
                        <Button disabled={update.isPending || tooLong || unchanged} onClick={save}>
                            {update.isPending ? "Saving..." : "Save message"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
