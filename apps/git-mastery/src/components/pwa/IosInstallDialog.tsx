"use client";

import { useRef } from "react";
import { Check, Share, SquarePlus, type LucideIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { useLanguage } from "~/contexts/LanguageContext";
import { textDirection } from "~/lib/languages";
import { useIosStepsOpen } from "~/lib/pwa/hooks";
import { AppKeycap } from "./AppKeycap";

/**
 * How to install on iPhone and iPad, where Safari has no install event and no install button: the
 * player has to go through the Share menu themselves. Three steps, each with the glyph they are
 * looking for on their own screen, and nothing to press here except "got it" — the action happens in
 * the browser's interface, not ours.
 */
export function IosInstallDialog() {
    const { t, language } = useLanguage();
    const [open, setOpen] = useIosStepsOpen();
    // The "Install app" button that opened the dialog. Radix hands focus back only to a DialogTrigger,
    // and this dialog is opened from the install store by several buttons, none of them a trigger.
    const openerRef = useRef<HTMLElement | null>(null);

    const steps: { key: string; icon: LucideIcon }[] = [
        { key: "pwa.ios.step1", icon: Share },
        { key: "pwa.ios.step2", icon: SquarePlus },
        { key: "pwa.ios.step3", icon: Check },
    ];

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent
                dir={textDirection(language)}
                lang={language}
                className="max-w-md"
                closeLabel={t("pwa.ios.close")}
                // Runs before focus moves into the dialog, so the active element is still the opener.
                onOpenAutoFocus={() => {
                    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                }}
                onCloseAutoFocus={event => {
                    const opener = openerRef.current;
                    openerRef.current = null;
                    if (!opener?.isConnected) return;
                    event.preventDefault();
                    opener.focus();
                }}>
                <DialogHeader>
                    <AppKeycap className="mb-2" />
                    <DialogTitle>{t("pwa.ios.title")}</DialogTitle>
                    <DialogDescription className="text-base">{t("pwa.ios.lead")}</DialogDescription>
                </DialogHeader>

                <ol className="mt-6 flex flex-col gap-2.5">
                    {steps.map(({ key, icon: Icon }, index) => (
                        <li
                            key={key}
                            className="gm-inset text-gm-ink-soft flex items-center gap-3.5 px-3.5 py-3 text-sm leading-snug">
                            {/* A genuine sequence, so a plain mono ordinal (DESIGN.md: the stage numbers). */}
                            <span className="text-gm-ink-dim w-5 shrink-0 [font-family:var(--font-code)] text-xs tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="min-w-0 flex-1 text-pretty">{withShareGlyph(t(key))}</span>
                            <Icon className="text-gm-grape-hi h-5 w-5 shrink-0" aria-hidden="true" />
                        </li>
                    ))}
                </ol>

                <Button variant="outline" className="mt-6 w-full" onClick={() => setOpen(false)}>
                    {t("pwa.ios.done")}
                </Button>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Puts Safari's Share glyph where a translation says `{icon}`, so the player sees the exact symbol to
 * look for. The word "Share" is in the sentence too, so the glyph stays decorative for screen readers.
 */
function withShareGlyph(text: string) {
    const [before, after] = text.split("{icon}");
    if (after === undefined) return text;
    return (
        <>
            {before}
            <Share
                className="border-gm-line bg-gm-night text-gm-ink mx-0.5 inline-block h-5 w-5 rounded-[0.35rem] border p-0.5 align-[-0.3em]"
                aria-hidden="true"
            />
            {after}
        </>
    );
}
