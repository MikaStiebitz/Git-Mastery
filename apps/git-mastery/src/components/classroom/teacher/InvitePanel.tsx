"use client";

import { useSyncExternalStore } from "react";
import { Check, Copy, Link2, Lock } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { formatCode, inviteUrl } from "~/lib/classroom";
import { cn } from "~/lib/utils";
import { useCopy } from "./hooks";

const noSubscribe = () => () => {};

/** The invite link needs `window.location`, which the static export's server render does not have. */
function useInviteUrl(code: string): string | null {
    return useSyncExternalStore(
        noSubscribe,
        () => inviteUrl(code, window.location),
        () => null,
    );
}

/**
 * The class code and the two ways to hand it out: as a code to read off a projector, or as a
 * link to paste into a chat. A compact strip in the dashboard header; large and centred, as the
 * whole point of the page, while nobody has joined yet.
 */
export function InvitePanel({
    code,
    joinOpen,
    size = "compact",
    className,
}: {
    code: string;
    joinOpen: boolean;
    size?: "compact" | "hero";
    className?: string;
}) {
    const { t } = useLanguage();
    const { copied, copy } = useCopy();
    const url = useInviteUrl(code);
    const hero = size === "hero";

    const status =
        copied === null
            ? ""
            : !copied.ok
              ? t("classroom.teacher.invite.copyFailed")
              : copied.key === "code"
                ? t("classroom.teacher.invite.codeCopied")
                : t("classroom.teacher.invite.linkCopied");

    const codeCopied = copied?.key === "code" && copied.ok;
    const linkCopied = copied?.key === "link" && copied.ok;

    return (
        <div className={cn("min-w-0", className)}>
            <div
                className={cn(
                    "flex flex-wrap gap-x-8 gap-y-4",
                    hero ? "flex-col items-center text-center" : "items-end justify-between",
                )}>
                <div className="min-w-0">
                    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", hero && "justify-center")}>
                        <span className="text-gm-ink-dim text-sm font-semibold">
                            {t("classroom.teacher.invite.codeLabel")}
                        </span>
                        {joinOpen ? (
                            <span className="gm-chip bg-gm-lime text-gm-void">
                                <span className="bg-gm-void h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                                {t("classroom.teacher.joinOpen")}
                            </span>
                        ) : (
                            <span className="gm-chip border-gm-line bg-gm-void text-gm-ink-soft">
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                {t("classroom.teacher.joinClosed")}
                            </span>
                        )}
                    </div>

                    {/* Mono with its dash, exactly as students type it. `dir="ltr"` keeps ABCD-EFGH
                        in reading order inside a Persian page. */}
                    <p
                        dir="ltr"
                        className={cn(
                            "mt-2 [font-family:var(--font-code)] leading-none font-semibold tracking-[0.14em] tabular-nums select-all",
                            hero ? "text-[clamp(2rem,10vw,3.5rem)]" : "text-[1.75rem] sm:text-3xl",
                            joinOpen ? "text-gm-ink" : "text-gm-ink-soft",
                        )}>
                        {formatCode(code)}
                    </p>
                </div>

                <div className={cn("flex flex-wrap gap-2", hero && "justify-center")}>
                    <Button
                        variant={hero ? "default" : "outline"}
                        size={hero ? "default" : "sm"}
                        onClick={() => void copy("code", code)}>
                        {codeCopied ? (
                            <Check className={cn("h-4 w-4", !hero && "text-gm-lime")} aria-hidden="true" />
                        ) : (
                            <Copy className={cn("h-4 w-4", !hero && "text-gm-grape-hi")} aria-hidden="true" />
                        )}
                        {t("classroom.teacher.invite.copyCode")}
                    </Button>
                    <Button
                        variant="outline"
                        size={hero ? "default" : "sm"}
                        disabled={url === null}
                        onClick={() => url && void copy("link", url)}>
                        {linkCopied ? (
                            <Check className="text-gm-lime h-4 w-4" aria-hidden="true" />
                        ) : (
                            <Link2 className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        )}
                        {t("classroom.teacher.invite.copyLink")}
                    </Button>
                </div>
            </div>

            {/* Always in the DOM so the announcement is heard, and only given room once it has
                something to say, so an idle panel has no blank line at its foot. */}
            <p
                role="status"
                className={cn(
                    status ? "pt-3 text-xs" : "sr-only",
                    copied?.ok === false ? "text-gm-coral" : "text-gm-ink-soft",
                    hero && "text-center",
                )}>
                {status}
            </p>
        </div>
    );
}
