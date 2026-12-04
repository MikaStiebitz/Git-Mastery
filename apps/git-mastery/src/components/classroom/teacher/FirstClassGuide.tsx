"use client";

import { Plus } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { cn } from "~/lib/utils";

const STEPS = ["create", "levels", "share"] as const;

/**
 * What a teacher sees before their first class: the three steps as a short rail, the same lane
 * and stations as the stage map, with HEAD on the step they are at. A sequence, read top to
 * bottom, because that is what it is; then the one button that starts it.
 */
export function FirstClassGuide({ onCreate, disabled = false }: { onCreate: () => void; disabled?: boolean }) {
    const { t } = useLanguage();

    return (
        <section
            aria-labelledby="first-class-title"
            className="gm-panel p-5 shadow-[8px_8px_0_0_var(--color-gm-grape)] sm:p-8">
            <h2
                id="first-class-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {t("classroom.teacher.first.title")}
            </h2>
            <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {t("classroom.teacher.first.lead")}
            </p>

            <ol className="mt-8">
                {STEPS.map((step, index) => {
                    const here = index === 0;
                    return (
                        <li
                            key={step}
                            className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 pb-7 last:pb-0 sm:gap-x-5">
                            {/* The lane runs from this station's centre to the next one's, so it
                                never sticks out past the last station however long the text is. */}
                            {index < STEPS.length - 1 && (
                                <span
                                    className="bg-gm-grape-edge absolute start-[22px] top-[22px] -bottom-[22px] w-1.5 -translate-x-1/2 rtl:translate-x-1/2"
                                    aria-hidden="true"
                                />
                            )}
                            <span
                                className={cn(
                                    "relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-sm font-semibold tabular-nums",
                                    here
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void outline-gm-lime outline-2 outline-offset-[3px]"
                                        : "border-gm-ink-dim bg-gm-night text-gm-ink",
                                )}
                                aria-hidden="true">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <div className="min-w-0 pt-1.5">
                                <h3 className="text-gm-ink flex flex-wrap items-center gap-2 text-base font-semibold">
                                    <span className="sr-only">{index + 1}. </span>
                                    {t(`classroom.teacher.first.step.${step}`)}
                                    {here && (
                                        <span
                                            className="bg-gm-lime text-gm-void rounded-md px-1.5 py-0.5 [font-family:var(--font-code)] text-[11px] leading-none font-bold"
                                            aria-hidden="true">
                                            HEAD
                                        </span>
                                    )}
                                </h3>
                                <p className="text-gm-ink-soft mt-1 max-w-[52ch] text-sm leading-relaxed text-pretty">
                                    {t(`classroom.teacher.first.step.${step}Hint`)}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>

            <Button size="lg" className="mt-8 w-full sm:w-auto" onClick={onCreate} disabled={disabled}>
                <Plus className="h-5 w-5" aria-hidden="true" />
                {t("classroom.teacher.first.cta")}
            </Button>
        </section>
    );
}
