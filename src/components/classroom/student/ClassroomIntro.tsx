"use client";

import type { ReactNode } from "react";
import { Check, KeyRound, Lock, Presentation } from "lucide-react";

import { useAccountDialog } from "~/components/account/AccountDialog";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { cn } from "~/lib/utils";

/** A plan as a teacher might build it: mixed stages, in the teacher's order. */
const SAMPLE_PLAN = ["intro/1", "branches/2", "merge/1"] as const;

/**
 * /classroom for someone signed out: what a class is, told as the three things that happen in
 * order, for both people involved. The steps are stations on a lane because they are a sequence,
 * and each carries a small piece of the real thing (refs, a code, level tiles) rather than an
 * icon, so it reads as this game's classroom and not any classroom.
 */
export function ClassroomIntro() {
    const { t } = useLanguage();
    const { openAccount } = useAccountDialog();

    const steps: { key: string; visual: ReactNode }[] = [
        { key: "build", visual: <PlanSample /> },
        { key: "join", visual: <CodeSample /> },
        { key: "play", visual: <TilesSample /> },
    ];

    return (
        <section
            aria-labelledby="classroom-intro-title"
            className="gm-panel p-5 shadow-[8px_8px_0_0_var(--color-gm-grape)] sm:p-8">
            <h2
                id="classroom-intro-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {t("classroom.intro.title")}
            </h2>

            <ol className="mt-8">
                {steps.map(({ key, visual }, index) => (
                    <li
                        key={key}
                        className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 pb-8 last:pb-0 sm:gap-x-5">
                        {/* The lane runs from this station's centre to the next one's. */}
                        {index < steps.length - 1 && (
                            <span
                                className="bg-gm-grape-edge absolute start-[22px] top-[22px] -bottom-[22px] w-1.5 -translate-x-1/2 rtl:translate-x-1/2"
                                aria-hidden="true"
                            />
                        )}
                        <span
                            className="border-gm-ink-dim bg-gm-night text-gm-ink relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-sm font-semibold tabular-nums"
                            aria-hidden="true">
                            {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 pt-1.5">
                            <h3 className="text-gm-ink text-base font-semibold">
                                <span className="sr-only">{index + 1}. </span>
                                {t(`classroom.intro.${key}`)}
                            </h3>
                            <p className="text-gm-ink-soft mt-1 max-w-[52ch] text-sm leading-relaxed text-pretty">
                                {t(`classroom.intro.${key}Hint`)}
                            </p>
                            <div className="mt-3 pb-1" aria-hidden="true">
                                {visual}
                            </div>
                        </div>
                    </li>
                ))}
            </ol>

            <div className="border-gm-line mt-10 border-t-2 pt-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Button size="lg" onClick={() => openAccount({ tab: "register", role: "teacher" })}>
                        <Presentation className="h-5 w-5" aria-hidden="true" />
                        {t("classroom.intro.teacherCta")}
                    </Button>
                    <Button
                        size="lg"
                        variant="secondary"
                        onClick={() => openAccount({ tab: "register", role: "student" })}>
                        <KeyRound className="h-5 w-5" aria-hidden="true" />
                        {t("classroom.intro.studentCta")}
                    </Button>
                </div>
                <p className="text-gm-ink-dim mt-4 text-sm leading-relaxed">
                    {t("classroom.intro.free")}{" "}
                    <button
                        type="button"
                        onClick={() => openAccount({ tab: "signIn" })}
                        className="text-gm-ink-soft hover:text-gm-lime focus-visible:outline-gm-cyan cursor-pointer rounded font-semibold underline underline-offset-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                        {t("classroom.intro.signIn")}
                    </button>
                </p>
            </div>
        </section>
    );
}

/** Three refs on a short rail: any stage, any order. */
function PlanSample() {
    return (
        <span dir="ltr" className="inline-flex flex-wrap items-center gap-1.5 [font-family:var(--font-code)] text-xs">
            {SAMPLE_PLAN.map((ref, index) => (
                <span key={ref} className="inline-flex items-center gap-1.5">
                    {index > 0 && <span className="bg-gm-grape-edge h-0.5 w-3 rounded-full" />}
                    <span className="border-gm-line bg-gm-void text-gm-ink-soft rounded-md border-2 px-2 py-1">
                        {ref}
                    </span>
                </span>
            ))}
        </span>
    );
}

/** The code as a teacher would put it on the board. */
function CodeSample() {
    return (
        <span
            dir="ltr"
            className="border-gm-line bg-gm-void text-gm-ink inline-block rounded-[0.85rem] border-2 px-3 py-1.5 [font-family:var(--font-code)] text-base tracking-[0.2em]">
            ABCD-EF23
        </span>
    );
}

/** A student's progress through those levels, in the level tiles of the stage map. */
function TilesSample() {
    const tile = "relative flex h-9 w-9 items-center justify-center rounded-[0.7rem] border-2 font-display text-sm";
    return (
        <span className="inline-flex items-center gap-2.5">
            {[1, 2].map(n => (
                <span key={n} className={cn(tile, "border-gm-lime-edge bg-gm-lime text-gm-void")}>
                    {n}
                    <span className="border-gm-lime-edge bg-gm-void text-gm-lime absolute -end-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2">
                        <Check className="h-2.5 w-2.5" strokeWidth={4} />
                    </span>
                </span>
            ))}
            <span
                className={cn(
                    tile,
                    "border-gm-grape-edge bg-gm-ink text-gm-grape-edge outline-gm-lime outline-2 outline-offset-2",
                )}>
                3
                <span className="bg-gm-lime text-gm-void absolute start-1/2 -bottom-3 -translate-x-1/2 rounded px-1 py-px [font-family:var(--font-code)] text-[9px] leading-none font-bold rtl:translate-x-1/2">
                    HEAD
                </span>
            </span>
            <span className={cn(tile, "border-gm-grape-edge bg-gm-grape-edge text-gm-ink-soft")}>
                <Lock className="h-3.5 w-3.5" />
            </span>
        </span>
    );
}
