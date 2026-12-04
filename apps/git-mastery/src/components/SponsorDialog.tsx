"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { gsap } from "gsap";
import { Coffee, Github, Heart, Palette, Server, Sparkles, Terminal, Unlock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { RichText } from "~/components/rescue/RichText";
import { useLanguage } from "~/contexts/LanguageContext";
import { BUY_ME_A_COFFEE_URL, GITHUB_SPONSORS_URL } from "~/lib/support/links";
import { supporterCodesConfigured } from "~/lib/supporter/code";
import { forgetSupporter, redeemSupporterCode, useSupporter, type RedeemResult } from "~/lib/supporter/store";

interface SponsorContextValue {
    openSponsor: () => void;
}

const SponsorContext = createContext<SponsorContextValue | null>(null);

/** Opens the sponsor dialog from anywhere inside the layout (navbar, footer, landing page). */
export function useSponsor(): SponsorContextValue {
    const context = useContext(SponsorContext);
    if (!context) {
        throw new Error("useSponsor must be used inside <SponsorProvider>");
    }
    return context;
}

/**
 * The ask, in one place. Money is gold in this system, so the whole dialog is gold — the one
 * surface where gold means real support rather than in-game coins. Every line explains what a
 * sponsorship actually pays for; the note makes clear that nothing here is required to play.
 */
function SponsorContent() {
    const { t } = useLanguage();
    const rootRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        // A stalled ticker (hidden tab, headless renderer) must never leave the ask blank, so the
        // entrance only moves things that are already painted — it never fades them in from zero.
        if (document.visibilityState !== "visible") return;

        const ctx = gsap.context(() => {
            const mm = gsap.matchMedia();
            mm.add("(prefers-reduced-motion: no-preference)", () => {
                const moved =
                    "[data-sponsor-heart], [data-sponsor-head] > *, [data-sponsor-reason], [data-sponsor-cta] > *";
                const tl = gsap.timeline({
                    defaults: { ease: "expo.out" },
                    onComplete: () => gsap.set(moved, { clearProps: "all" }),
                });
                tl.from("[data-sponsor-heart]", { scale: 0.4, rotate: -12, duration: 0.7 })
                    .fromTo(
                        "[data-sponsor-ring]",
                        { scale: 0.6, autoAlpha: 0.6 },
                        { scale: 1.9, autoAlpha: 0, duration: 1.1, ease: "power2.out" },
                        0.1,
                    )
                    .from("[data-sponsor-head] > *", { y: 14, duration: 0.55, stagger: 0.07 }, 0.15)
                    .from("[data-sponsor-reason]", { x: 18, duration: 0.5, stagger: 0.08 }, 0.3)
                    .from("[data-sponsor-cta] > *", { y: 16, duration: 0.5, stagger: 0.08 }, 0.45);
            });
        }, root);

        return () => ctx.revert();
    }, []);

    const supporter = useSupporter();
    const codesEnabled = supporterCodesConfigured();

    const reasons = [
        { icon: Server, label: t("sponsor.hosting") },
        { icon: Sparkles, label: t("sponsor.development") },
        { icon: Unlock, label: t("sponsor.openSource") },
    ];

    // What a supporter gets: all cosmetic, none of it touches what is taught or graded.
    const perks = [
        { icon: Palette, label: t("support.perk.theme") },
        { icon: Terminal, label: t("support.perk.command") },
        { icon: Heart, label: t("support.perk.badge") },
    ];

    return (
        <div ref={rootRef}>
            <DialogHeader data-sponsor-head>
                <span className="relative mb-1 flex h-14 w-14 items-center justify-center" aria-hidden="true">
                    <span
                        data-sponsor-ring
                        className="border-gm-gold absolute inset-0 rounded-[1rem] border-2 opacity-0"></span>
                    <span
                        data-sponsor-heart
                        className="border-gm-gold-edge bg-gm-gold text-gm-void flex h-14 w-14 items-center justify-center rounded-[1rem] border-2">
                        <Heart className="h-7 w-7 fill-current" />
                    </span>
                </span>
                <DialogTitle>
                    {supporter
                        ? supporter.name
                            ? t("support.thanks.title.named").replace("{name}", supporter.name)
                            : t("support.thanks.title")
                        : t("sponsor.title")}
                </DialogTitle>
                <DialogDescription className="text-base">
                    {supporter ? t("support.thanks.lead") : t("sponsor.lead")}
                </DialogDescription>
            </DialogHeader>

            {supporter ? (
                <>
                    <PerkList perks={perks} className="mt-6" />
                    <p className="text-gm-ink-dim mt-3 text-center text-xs">{t("support.perks.note")}</p>
                    <p className="text-gm-ink-soft mt-6 text-center text-sm">{t("support.thanks.more")}</p>
                    <div data-sponsor-cta className="mt-3 flex flex-col gap-3 sm:flex-row">
                        <SponsorLinkButtons />
                    </div>
                    <button
                        type="button"
                        onClick={forgetSupporter}
                        className="text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan mx-auto mt-4 block cursor-pointer rounded text-xs underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2">
                        {t("support.thanks.forget")}
                    </button>
                </>
            ) : (
                <>
                    <ul className="mt-6 flex flex-col gap-2.5">
                        {reasons.map(({ icon: Icon, label }) => (
                            <li
                                key={label}
                                data-sponsor-reason
                                className="gm-inset text-gm-ink-soft flex items-center gap-3 px-3.5 py-3 text-sm leading-snug">
                                <Icon className="text-gm-gold h-5 w-5 shrink-0" aria-hidden="true" />
                                {label}
                            </li>
                        ))}
                    </ul>

                    <div data-sponsor-cta className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <SponsorLinkButtons />
                    </div>

                    {codesEnabled && (
                        <section className="border-gm-line mt-6 border-t-2 pt-5" aria-labelledby="sponsor-perks-title">
                            <h3 id="sponsor-perks-title" className="text-gm-ink text-sm font-semibold">
                                {t("support.perks.title")}
                            </h3>
                            <PerkList perks={perks} className="mt-3" compact />
                            <p className="text-gm-ink-dim mt-3 text-xs">{t("support.perks.note")}</p>
                            <RedeemForm />
                        </section>
                    )}

                    <p className="text-gm-ink-dim mt-4 text-center text-xs">{t("sponsor.note")}</p>
                </>
            )}
        </div>
    );
}

function SponsorLinkButtons() {
    const { t } = useLanguage();
    return (
        <>
            <a
                href={GITHUB_SPONSORS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-arcade btn-arcade-gold btn-arcade-sm flex-1">
                <Github className="h-4 w-4" aria-hidden="true" />
                {t("sponsor.github")}
            </a>
            <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-arcade btn-arcade-night btn-arcade-sm flex-1">
                <Coffee className="text-gm-gold h-4 w-4" aria-hidden="true" />
                {t("sponsor.coffee")}
            </a>
        </>
    );
}

function PerkList({
    perks,
    className = "",
    compact = false,
}: {
    perks: { icon: typeof Heart; label: string }[];
    className?: string;
    compact?: boolean;
}) {
    return (
        <ul className={`flex flex-col gap-2 ${className}`}>
            {perks.map(({ icon: Icon, label }) => (
                <li
                    key={label}
                    data-sponsor-reason
                    className={
                        compact
                            ? "text-gm-ink-soft flex items-start gap-3 text-sm leading-snug"
                            : "gm-inset text-gm-ink-soft flex items-center gap-3 px-3.5 py-3 text-sm leading-snug"
                    }>
                    <Icon className={`text-gm-gold h-4 w-4 shrink-0 ${compact ? "mt-0.5" : ""}`} aria-hidden="true" />
                    <span>
                        <RichText text={label} />
                    </span>
                </li>
            ))}
        </ul>
    );
}

/** Which sentence explains each way a redeem can fail; a mangled or forged code reads the same to the player. */
const FAILURE_KEYS = {
    "not-configured": "support.redeem.error.invalid",
    malformed: "support.redeem.error.invalid",
    invalid: "support.redeem.error.invalid",
    unsupported: "support.redeem.error.unsupported",
    storage: "support.redeem.error.storage",
} as const;

/** Where a supporter's code is pasted. Collapsed by default: most visitors are here to read, not to redeem. */
function RedeemForm() {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [code, setCode] = useState("");
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<Extract<RedeemResult, { ok: false }>["reason"] | null>(null);
    const inputId = useId();
    const errorId = useId();

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (busy || code.trim() === "") return;
        setBusy(true);
        setFailure(null);
        const result = await redeemSupporterCode(code);
        setBusy(false);
        // A success needs no message here: the dialog re-renders as the thank-you.
        if (!result.ok) setFailure(result.reason);
    };

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="text-gm-gold hover:text-gm-ink focus-visible:outline-gm-cyan mt-3 cursor-pointer rounded text-sm font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2">
                {t("support.redeem.toggle")}
            </button>
        );
    }

    return (
        <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
            <label htmlFor={inputId} className="text-gm-ink text-sm font-semibold">
                {t("support.redeem.label")}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
                <input
                    id={inputId}
                    value={code}
                    onChange={event => setCode(event.target.value)}
                    placeholder="GM1.…"
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    dir="ltr"
                    aria-invalid={failure !== null || undefined}
                    aria-describedby={failure ? errorId : undefined}
                    className="border-gm-line bg-gm-void text-gm-ink placeholder:text-gm-ink-dim focus-visible:outline-gm-cyan min-h-11 min-w-0 flex-1 rounded-[0.7rem] border-2 px-3 [font-family:var(--font-code)] text-sm focus-visible:outline-3 focus-visible:outline-offset-2"
                />
                <button
                    type="submit"
                    disabled={busy || code.trim() === ""}
                    className="btn-arcade btn-arcade-gold btn-arcade-sm sm:w-auto">
                    {busy ? t("support.redeem.checking") : t("support.redeem.submit")}
                </button>
            </div>
            {failure ? (
                <p id={errorId} role="alert" className="text-gm-coral text-xs">
                    {t(FAILURE_KEYS[failure])}
                </p>
            ) : (
                <p className="text-gm-ink-dim text-xs">{t("support.redeem.hint")}</p>
            )}
        </form>
    );
}

export function SponsorProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <SponsorContext.Provider value={{ openSponsor: () => setIsOpen(true) }}>
            {children}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-md">{isOpen && <SponsorContent />}</DialogContent>
            </Dialog>
        </SponsorContext.Provider>
    );
}
