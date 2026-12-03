"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookCopy, Gamepad2, TriangleAlert } from "lucide-react";
import { PageLayout } from "~/components/layout/PageLayout";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { plainCommand } from "~/lib/rescue/commands";
import { rescueKeys } from "~/lib/rescue/keys";
import { practiceHref, rescueHref, resolvePractice, textDirection } from "~/lib/rescue/links";
import { getSituation } from "~/lib/rescue/situations";
import type { RescueSituation, RescueVariant } from "~/lib/rescue/types";
import { cn } from "~/lib/utils";
import { GitSays } from "./GitSays";
import { RescueGraph } from "./RescueGraph";
import { RescueSteps } from "./RescueSteps";
import { RichText } from "./RichText";

/**
 * The command that does the work in a variant, shown on the graph's caption. Only when there is
 * exactly one: the graph shows the end of the whole fix, and naming one of several commands would
 * credit it with what the others did.
 */
function keyCommand(variant: RescueVariant): string | undefined {
    const commands = variant.steps.flatMap(step => (step.kind === "command" ? [plainCommand(step.run)] : []));
    const doing = commands.filter(c => !/^(cd|git (status|log|reflog|fetch|show|blame))\b/.test(c));
    return doing.length === 1 ? doing[0] : undefined;
}

/**
 * Two or more ways to fix it, as an accessible tab list: arrow keys move between them, and every
 * panel stays in the markup (hidden when inactive) so the static page carries all of the fixes.
 */
function VariantTabs({
    situation,
    active,
    onChange,
    idBase,
}: {
    situation: RescueSituation;
    active: number;
    onChange: (index: number) => void;
    idBase: string;
}) {
    const { t } = useLanguage();
    const refs = useRef<(HTMLButtonElement | null)[]>([]);
    const count = situation.variants.length;

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const rtl = document.dir === "rtl" || document.documentElement.dir === "rtl";
        const forward = rtl ? "ArrowLeft" : "ArrowRight";
        const back = rtl ? "ArrowRight" : "ArrowLeft";
        let next: number | null = null;
        if (event.key === forward) next = (active + 1) % count;
        if (event.key === back) next = (active - 1 + count) % count;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = count - 1;
        if (next === null) return;
        event.preventDefault();
        onChange(next);
        refs.current[next]?.focus();
    };

    return (
        <div
            role="tablist"
            aria-label={t("rescue.fixTitle")}
            className="gm-inset flex w-full flex-wrap gap-1 p-1.5 sm:inline-flex sm:w-auto">
            {situation.variants.map((variant, i) => {
                const selected = i === active;
                return (
                    <button
                        key={variant.id}
                        ref={el => {
                            refs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`${idBase}-tab-${variant.id}`}
                        aria-selected={selected}
                        aria-controls={`${idBase}-panel-${variant.id}`}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(i)}
                        onKeyDown={onKeyDown}
                        className={cn(
                            "focus-visible:outline-gm-cyan min-h-10 flex-1 cursor-pointer rounded-[0.7rem] px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 sm:flex-none",
                            selected
                                ? "bg-gm-grape text-gm-ink"
                                : "text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink",
                        )}>
                        {t(rescueKeys.variantLabel(situation.slug, variant.id))}
                    </button>
                );
            })}
        </div>
    );
}

function PracticeCard({ situation }: { situation: RescueSituation }) {
    const { t } = useLanguage();
    const practice = situation.practice;
    if (!practice) return null;
    const resolved = practice === "playground" ? null : resolvePractice(practice);

    if (practice !== "playground") {
        // A link to a level that no longer exists would be worse than no card; the data test
        // keeps this from happening, this guard keeps a bad merge from shipping a dead button.
        if (!resolved) return null;
        return (
            <section aria-labelledby="rescue-practice" className="gm-panel p-5 sm:p-6">
                <div className="flex items-start gap-4">
                    <span
                        aria-hidden="true"
                        className="border-gm-lime-edge bg-gm-lime text-gm-void flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem] border-2 shadow-[0_4px_0_var(--color-gm-lime-edge)]">
                        <Gamepad2 className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                        <h2 id="rescue-practice" className="text-gm-ink text-lg leading-tight font-bold">
                            {t("rescue.practiceTitle")}
                        </h2>
                        <p className="text-gm-ink-soft mt-1.5 text-sm leading-relaxed text-pretty">
                            {t("rescue.practiceText")}
                        </p>
                    </div>
                </div>
                <p className="gm-inset mt-5 px-4 py-3">
                    <span className="text-gm-ink-dim block text-xs font-semibold">
                        {t(resolved.stage.name)} · {t("level.level")} {practice.level}
                    </span>
                    <span className="text-gm-ink mt-0.5 block font-semibold">{t(resolved.level.name)}</span>
                </p>
                <Button asChild size="lg" className="mt-5 w-full">
                    <Link href={practiceHref(practice)}>
                        {t("rescue.practiceButton")}
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                </Button>
            </section>
        );
    }

    return (
        <section aria-labelledby="rescue-practice" className="gm-panel p-5 sm:p-6">
            <div className="flex items-start gap-4">
                <span
                    aria-hidden="true"
                    className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem] border-2 shadow-[0_4px_0_var(--color-gm-grape-edge)]">
                    <BookCopy className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                    <h2 id="rescue-practice" className="text-gm-ink text-lg leading-tight font-bold">
                        {t("rescue.playgroundTitle")}
                    </h2>
                    <p className="text-gm-ink-soft mt-1.5 text-sm leading-relaxed text-pretty">
                        {t("rescue.playgroundText")}
                    </p>
                </div>
            </div>
            <Button asChild variant="secondary" size="lg" className="mt-5 w-full">
                <Link href="/playground">
                    {t("rescue.playgroundButton")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            </Button>
        </section>
    );
}

function Related({ slugs }: { slugs: string[] }) {
    const { t } = useLanguage();
    const items = slugs.map(getSituation).filter((s): s is RescueSituation => Boolean(s));
    if (items.length === 0) return null;

    return (
        <section aria-labelledby="rescue-related">
            <h2 id="rescue-related" className="text-gm-ink text-lg font-bold">
                {t("rescue.relatedTitle")}
            </h2>
            <ul className="gm-panel mt-3 overflow-hidden">
                {items.map(item => (
                    <li key={item.slug} className="border-gm-line border-t-2 first:border-t-0">
                        <Link
                            href={rescueHref(item.slug)}
                            className="group hover:bg-gm-deep focus-visible:outline-gm-cyan flex items-center gap-3 px-5 py-3.5 transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3">
                            <span className="text-gm-ink min-w-0 flex-1 text-sm leading-snug font-semibold">
                                <span className="text-gm-ink-dim" aria-hidden="true">
                                    …{" "}
                                </span>
                                {t(rescueKeys.phrase(item.slug))}
                            </span>
                            <ArrowRight
                                className="text-gm-ink-dim group-hover:text-gm-lime h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function RescueDetail({ slug }: { slug: string }) {
    const { t, language } = useLanguage();
    const situation = getSituation(slug);
    const [active, setActive] = useState(0);
    const idBase = useId().replace(/:/g, "");

    if (!situation) return null;

    const variant = situation.variants[active] ?? situation.variants[0]!;
    const graph = variant.graph ?? situation.graph;
    const multi = situation.variants.length > 1;

    return (
        <PageLayout>
            <article
                dir={textDirection(language)}
                className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 [font-variant-ligatures:none] sm:px-6 sm:pt-10 sm:pb-24">
                <Link
                    href={rescueHref()}
                    className="text-gm-ink-soft hover:text-gm-lime focus-visible:outline-gm-cyan -ms-2 inline-flex min-h-10 items-center gap-2 rounded-[0.7rem] px-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {t("rescue.back")}
                </Link>

                <header
                    className={cn(
                        "mt-6 grid gap-10 sm:mt-8",
                        situation.gitSays ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-center" : "",
                    )}>
                    <div className="min-w-0">
                        <h1 className="[text-wrap:balance]">
                            <span className="font-display text-gm-coral block text-[1.375rem] leading-none sm:text-[1.625rem]">
                                {t("rescue.prefix")}
                            </span>{" "}
                            <span className="text-gm-ink mt-3 block text-[clamp(1.875rem,4.4vw,3rem)] leading-[1.08] font-extrabold tracking-[-0.015em] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                {t(rescueKeys.phrase(slug))}
                            </span>
                        </h1>
                        <p className="text-gm-ink-soft mt-5 max-w-[56ch] text-lg leading-relaxed text-pretty">
                            <RichText text={t(rescueKeys.summary(slug))} />
                        </p>
                    </div>
                    {situation.gitSays ? (
                        <GitSays command={situation.gitSaysCommand} output={situation.gitSays} />
                    ) : null}
                </header>

                <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start lg:gap-12">
                    <div className="flex min-w-0 flex-col gap-10">
                        <section aria-labelledby={`${idBase}-fix`} className="gm-panel p-5 sm:p-7">
                            {/* The tabs sit beside the heading when they fit and drop below it as one row
                                when they do not (German and Persian labels run long). */}
                            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                                <h2 id={`${idBase}-fix`} className="text-gm-ink text-xl font-bold sm:text-2xl">
                                    {t("rescue.fixTitle")}
                                </h2>
                                {multi ? (
                                    <VariantTabs
                                        situation={situation}
                                        active={active}
                                        onChange={setActive}
                                        idBase={idBase}
                                    />
                                ) : null}
                            </div>

                            {situation.variants.map((v, i) => (
                                <div
                                    key={v.id}
                                    id={`${idBase}-panel-${v.id}`}
                                    role={multi ? "tabpanel" : undefined}
                                    aria-labelledby={multi ? `${idBase}-tab-${v.id}` : undefined}
                                    // A panel opens on text, so Tab must be able to land on it (APG tabs).
                                    tabIndex={multi ? 0 : undefined}
                                    hidden={i !== active}
                                    className="focus-visible:outline-gm-cyan mt-7 rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4">
                                    <RescueSteps slug={slug} variant={v.id} steps={v.steps} />
                                </div>
                            ))}

                            {situation.warning ? (
                                <div className="border-gm-coral-edge bg-gm-void mt-7 flex gap-3 rounded-2xl border-2 p-4">
                                    <TriangleAlert
                                        className="text-gm-coral mt-0.5 h-5 w-5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <p className="text-gm-ink-soft text-sm leading-relaxed text-pretty">
                                        <RichText text={t(rescueKeys.warning(slug))} />
                                    </p>
                                </div>
                            ) : null}
                        </section>

                        {graph ? <RescueGraph key={variant.id} change={graph} command={keyCommand(variant)} /> : null}

                        <section aria-labelledby={`${idBase}-why`}>
                            <h2 id={`${idBase}-why`} className="text-gm-ink text-xl font-bold sm:text-2xl">
                                {t("rescue.whyTitle")}
                            </h2>
                            <p className="text-gm-ink-soft mt-3 max-w-[65ch] text-lg leading-relaxed text-pretty">
                                <RichText text={t(rescueKeys.why(slug))} />
                            </p>
                        </section>
                    </div>

                    <aside className="lg:top-header-gap flex min-w-0 flex-col gap-10 lg:sticky">
                        <PracticeCard situation={situation} />
                        <Related slugs={situation.related} />
                    </aside>
                </div>
            </article>
        </PageLayout>
    );
}
