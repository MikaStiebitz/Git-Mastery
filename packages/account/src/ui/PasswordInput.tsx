"use client";

import { forwardRef, useEffect, useRef, useState, type ComponentProps } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

import { cn } from "@mastery/ui/cn";
import { Input } from "@mastery/ui/input";

export interface PasswordInputLabels {
    show: string;
    hide: string;
    copy: string;
    copied: string;
}

/**
 * A password field with a reveal toggle and a copy button, so what was typed (or what a password
 * manager filled in) can be checked and reused without retyping it blind. Git Mastery's field with
 * the labels passed in; both buttons fill the field's full height, so each is a 44px target.
 */
export const PasswordInput = forwardRef<
    HTMLInputElement,
    Omit<ComponentProps<"input">, "type"> & { labels: PasswordInputLabels }
>(({ className, value, labels, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const [copied, setCopied] = useState(false);
    const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => void (resetTimer.current && clearTimeout(resetTimer.current)), []);

    const text = typeof value === "string" ? value : "";

    const copy = async () => {
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            if (resetTimer.current) clearTimeout(resetTimer.current);
            resetTimer.current = setTimeout(() => setCopied(false), 1500);
        } catch {
            // Clipboard access can be denied (permissions, insecure context). Nothing to recover
            // from here, so the button just does nothing.
        }
    };

    const iconButton =
        "text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan flex h-11 w-10 cursor-pointer items-center justify-center rounded-[0.7rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-4 disabled:cursor-not-allowed disabled:opacity-40";

    return (
        <div className="relative w-full">
            <Input
                ref={ref}
                type={visible ? "text" : "password"}
                value={value}
                className={cn("w-full pe-20", className)}
                {...props}
            />
            <div className="absolute inset-y-0 end-0 flex items-center">
                <button
                    type="button"
                    className={iconButton}
                    onClick={() => setVisible(shown => !shown)}
                    aria-label={visible ? labels.hide : labels.show}>
                    {visible ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>
                <button
                    type="button"
                    className={iconButton}
                    disabled={!text}
                    onClick={() => void copy()}
                    aria-label={copied ? labels.copied : labels.copy}>
                    {copied ? (
                        <Check className="text-gm-lime h-4 w-4" aria-hidden="true" />
                    ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
});
PasswordInput.displayName = "PasswordInput";
