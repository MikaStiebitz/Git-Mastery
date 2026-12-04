"use client";

import { usePathname } from "next/navigation";
import { Heart, Server, Sparkles, Unlock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { useSponsor } from "~/components/SponsorDialog";
import { useLanguage } from "~/contexts/LanguageContext";
import { textDirection } from "~/lib/languages";
import { LATE_COPY_FROM } from "~/lib/support/nudge";
import { supporterCodesConfigured } from "~/lib/supporter/code";
import { fillTemplate } from "~/lib/fillTemplate";
import { SupportLinks } from "./SupportLinks";
import { useSupportAsk } from "./useSupportAsk";

/** How long the home page gets to settle before it is asked of the player. */
const SETTLE_MS = 4000;

/**
 * The firm version of the ask: a dialog on the home page, where the player lands between sessions and
 * nothing is waiting on their typing. It says plainly what the free app costs and who pays for it,
 * and it comes back, on a schedule that lengthens (lib/support/nudge.ts), until the player supports
 * the project or is a supporter. "Later" is always one tap away and never means "never".
 */
export function SupportNudge() {
    const pathname = usePathname();
    const { t, language } = useLanguage();
    const { openSponsor } = useSponsor();
    // Only the home page: levels, the exam and the simulation are places where a player is mid-task.
    const { open, close, followed, completedLevels } = useSupportAsk({ enabled: pathname === "/", delayMs: SETTLE_MS });

    return (
        <Dialog open={open} onOpenChange={next => !next && close()}>
            <DialogContent className="max-w-md" closeLabel={t("pwa.toast.close")} dir={textDirection(language)}>
                <DialogHeader>
                    <span
                        className="border-gm-gold-edge bg-gm-gold text-gm-void mb-1 flex h-14 w-14 items-center justify-center rounded-[1rem] border-2"
                        aria-hidden="true">
                        <Heart className="h-7 w-7 fill-current" />
                    </span>
                    <DialogTitle>{t("support.nudge.title")}</DialogTitle>
                    <DialogDescription className="text-base">
                        {fillTemplate(
                            t(
                                completedLevels >= LATE_COPY_FROM
                                    ? "support.nudge.body.late"
                                    : "support.nudge.body.early",
                            ),
                            { count: completedLevels },
                            language,
                        )}
                    </DialogDescription>
                </DialogHeader>

                <ul className="text-gm-ink-soft mt-5 flex flex-col gap-2 text-sm">
                    {[
                        { icon: Server, label: t("sponsor.hosting") },
                        { icon: Sparkles, label: t("sponsor.development") },
                        { icon: Unlock, label: t("sponsor.openSource") },
                    ].map(({ icon: Icon, label }) => (
                        <li key={label} className="flex items-center gap-3">
                            <Icon className="text-gm-gold h-4 w-4 shrink-0" aria-hidden="true" />
                            {label}
                        </li>
                    ))}
                </ul>

                <SupportLinks className="mt-6" onFollow={() => followed()} />

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <Button variant="outline" className="flex-1" onClick={close}>
                        {t("support.nudge.later")}
                    </Button>
                    {supporterCodesConfigured() && (
                        <Button
                            variant="ghost"
                            className="flex-1"
                            onClick={() => {
                                close();
                                openSponsor();
                            }}>
                            {t("support.nudge.already")}
                        </Button>
                    )}
                </div>

                <p className="text-gm-ink-dim mt-4 text-center text-xs">{t("support.nudge.note")}</p>
            </DialogContent>
        </Dialog>
    );
}
