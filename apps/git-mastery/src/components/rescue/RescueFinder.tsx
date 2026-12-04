"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ArrowRight,
    CornerDownLeft,
    GitBranch,
    GitCommitHorizontal,
    GitMerge,
    Github,
    Search,
    SearchCode,
    Undo2,
    UploadCloud,
    Wrench,
    X,
    type LucideIcon,
} from "lucide-react";
import { PageLayout } from "~/components/layout/PageLayout";
import { DetachedHead } from "~/components/mascot/DetachedHead";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { translations } from "~/translations";
import { rescueKeys } from "~/lib/rescue/keys";
import { rescueHref, textDirection } from "~/lib/rescue/links";
import { buildIndex, search } from "~/lib/rescue/search";
import { buildSearchDocs, HERO_EXAMPLES, RESCUE_SITUATIONS, situationsByCategory } from "~/lib/rescue/situations";
import { RESCUE_CATEGORIES, type RescueCategory, type RescueSituation } from "~/lib/rescue/types";
import { cn } from "~/lib/utils";
import { RichText } from "~/components/rescue/RichText";

const CATEGORY_ICON: Record<RescueCategory, LucideIcon> = {
    setup: Wrench,
    commits: GitCommitHorizontal,
    undo: Undo2,
    conflicts: GitMerge,
    branches: GitBranch,
    remote: UploadCloud,
    history: SearchCode,
};

const SUGGEST_URL = "https://github.com/MikaStiebitz/Dev-Mastery/issues/new";

/**
 * Types the example phrases into the empty field one after another, the way the hero terminal
 * types its commands. It is decoration on top of a complete placeholder: with reduced motion,
 * focus, or text in the field it simply holds the first example.
 */
function useTypedExample(examples: string[], paused: boolean): string {
    const [text, setText] = useState(examples[0] ?? "");

    useEffect(() => {
        if (paused || examples.length < 2) {
            setText(examples[0] ?? "");
            return;
        }
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            // Still follow a language switch, which arrives after the first render.
            setText(examples[0] ?? "");
            return;
        }

        let example = 0;
        let length = examples[0]!.length;
        let deleting = true;
        let timer: number;

        const tick = () => {
            const full = examples[example]!;
            if (deleting) {
                length -= 1;
                if (length <= 0) {
                    deleting = false;
                    example = (example + 1) % examples.length;
                    length = 0;
                }
            } else {
                length += 1;
                if (length >= examples[example]!.length) {
                    deleting = true;
                    setText(examples[example]!);
                    timer = window.setTimeout(tick, 2200);
                    return;
                }
            }
            setText((deleting ? full : examples[example]!).slice(0, Math.max(0, length)));
            timer = window.setTimeout(tick, deleting ? 22 : 48);
        };

        timer = window.setTimeout(tick, 2200);
        return () => window.clearTimeout(timer);
    }, [examples, paused]);

    return text;
}

/** A query this short is still being started; one letter matches nothing useful. */
function isSearching(trimmed: string): boolean {
    return Array.from(trimmed).length >= 2;
}

/** Reads `?q=` from the address bar. */
function urlQuery(): string {
    return new URLSearchParams(window.location.search).get("q") ?? "";
}

/**
 * Tells the finder when the address bar changed under it: a link to this same page, Back or
 * Forward. It reads the search params only to notice the change; the value itself comes from
 * the live URL, so an echo of the finder's own, older write is never mistaken for navigation.
 * It sits in its own Suspense boundary so the static page around it still renders in full.
 */
function UrlWatcher({ onChange }: { onChange: () => void }) {
    const q = useSearchParams().get("q");
    useEffect(() => onChange(), [q, onChange]);
    return null;
}

function SituationRow({ situation, hint }: { situation: RescueSituation; hint?: boolean }) {
    const { t } = useLanguage();
    return (
        <li className="border-gm-line border-t-2 first:border-t-0">
            <Link
                href={rescueHref(situation.slug)}
                className="group hover:bg-gm-deep focus-visible:outline-gm-cyan flex items-center gap-4 px-5 py-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3 sm:px-6">
                <span className="min-w-0 flex-1">
                    <span className="text-gm-ink block leading-snug font-semibold">
                        <span className="text-gm-ink-dim" aria-hidden="true">
                            …{" "}
                        </span>
                        {t(rescueKeys.phrase(situation.slug))}
                    </span>
                    <span className="text-gm-ink-dim mt-1 block text-sm leading-relaxed text-pretty">
                        <RichText text={t(rescueKeys.summary(situation.slug))} />
                    </span>
                </span>
                <code
                    dir="ltr"
                    className="border-gm-line bg-gm-void text-gm-ink-soft hidden shrink-0 rounded-[0.6rem] border-2 px-2.5 py-1 [font-family:var(--font-code)] text-xs md:inline-block">
                    {situation.signature}
                </code>
                {hint ? (
                    <kbd
                        aria-hidden="true"
                        className="border-gm-line text-gm-ink-dim hidden h-7 items-center rounded-md border-2 px-1.5 sm:inline-flex">
                        <CornerDownLeft className="h-3.5 w-3.5" />
                    </kbd>
                ) : null}
                <ArrowRight
                    className="text-gm-ink-dim group-hover:text-gm-lime h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                />
            </Link>
        </li>
    );
}

export function RescueFinder() {
    const { t, language } = useLanguage();
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState("");
    const [focused, setFocused] = useState(false);

    // The current language first, English always too: people search in the words of the docs
    // they read, which are often English even when the UI is not.
    const index = useMemo(() => {
        const local = translations[language] as Record<string, string>;
        const en = translations.en as Record<string, string>;
        const read = (dict: Record<string, string>) => (key: string) => dict[key] ?? en[key] ?? "";
        return buildIndex(buildSearchDocs(read(local), language === "en" ? null : read(en)));
    }, [language]);

    const trimmed = query.trim();
    const searching = isSearching(trimmed);
    const hits = useMemo(() => (isSearching(trimmed) ? search(index, trimmed) : []), [index, trimmed]);
    const results = useMemo(
        () => hits.map(hit => RESCUE_SITUATIONS.find(s => s.slug === hit.id)).filter((s): s is RescueSituation => !!s),
        [hits],
    );

    const examples = useMemo(() => HERO_EXAMPLES.map(slug => t(rescueKeys.phrase(slug))), [t]);
    const typed = useTypedExample(examples, focused || query.length > 0);

    // What the field holds, trimmed, as last put into the address bar or read from it.
    const shown = useRef("");

    /** Typing changes the field and keeps ?q= in step, without a history entry per keystroke. */
    const changeQuery = (next: string) => {
        setQuery(next);
        const q = next.trim();
        shown.current = q;
        const url = new URL(window.location.href);
        if (q) url.searchParams.set("q", q);
        else url.searchParams.delete("q");
        // No state of our own: Next.js copies its own in and, unlike for its internal calls, also
        // updates useSearchParams, so a later link to plain /rescue reads as a change.
        if (url.href !== window.location.href) window.history.replaceState(null, "", url);
    };

    /** The address bar changed without typing: a shared link, a link to this page, Back. */
    const followUrl = useCallback(() => {
        const q = urlQuery();
        if (q === shown.current) return;
        shown.current = q;
        setQuery(q);
    }, []);

    useEffect(() => {
        followUrl();
        window.addEventListener("popstate", followUrl);
        return () => window.removeEventListener("popstate", followUrl);
    }, [followUrl]);

    // "/" jumps to the search, as on most docs sites. Only while nothing else has focus, so it
    // never takes over a key that a focused control or assistive technology is using.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
            const active = document.activeElement;
            if (active && active !== document.body && active !== document.documentElement) return;
            event.preventDefault();
            inputRef.current?.focus();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const onSubmit = (event: FormEvent) => {
        event.preventDefault();
        const first = results[0];
        if (first) router.push(rescueHref(first.slug));
    };

    const grouped = situationsByCategory();
    const total = RESCUE_SITUATIONS.length;
    const status = !searching
        ? t("rescue.count").replace("{count}", String(total))
        : results.length === 0
          ? t("rescue.noResultsStatus")
          : (results.length === 1 ? t("rescue.resultsOne") : t("rescue.results")).replace(
                "{count}",
                String(results.length),
            );

    return (
        <PageLayout>
            <Suspense fallback={null}>
                <UrlWatcher onChange={followUrl} />
            </Suspense>
            <div
                dir={textDirection(language)}
                className="mx-auto w-full max-w-5xl px-4 pt-10 pb-16 [font-variant-ligatures:none] sm:px-6 sm:pt-16 sm:pb-24">
                <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
                    <DetachedHead size={104} className="hidden shrink-0 sm:block" />
                    <div className="min-w-0">
                        <h1
                            id="rescue-title"
                            className="font-display text-gm-ink text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.98] tracking-[0.01em] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                            <span className="text-gm-coral">{t("rescue.prefix")}</span>{" "}
                            <span className="text-gm-ink-dim" aria-hidden="true">
                                …
                            </span>
                        </h1>
                        <p className="text-gm-ink-soft mt-4 max-w-[54ch] text-lg leading-relaxed text-pretty">
                            {t("rescue.intro")}
                        </p>
                    </div>
                </header>

                <form role="search" onSubmit={onSubmit} className="mt-9 sm:mt-11">
                    <label htmlFor="rescue-search" className="sr-only">
                        {t("rescue.searchLabel")}
                    </label>
                    <div className="relative">
                        <Search
                            className="text-gm-ink-dim pointer-events-none absolute start-5 top-1/2 h-5 w-5 -translate-y-1/2"
                            aria-hidden="true"
                        />
                        <input
                            ref={inputRef}
                            id="rescue-search"
                            type="search"
                            autoComplete="off"
                            spellCheck={false}
                            enterKeyHint="go"
                            value={query}
                            onChange={event => changeQuery(event.target.value)}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            onKeyDown={event => {
                                if (event.key === "Escape" && query) {
                                    event.preventDefault();
                                    changeQuery("");
                                }
                            }}
                            aria-describedby="rescue-search-hint rescue-status"
                            className="gm-field h-16 rounded-[1.1rem] ps-14 pe-16 text-lg shadow-[6px_6px_0_0_var(--color-gm-coral)] sm:shadow-[8px_8px_0_0_var(--color-gm-coral)] [&::-webkit-search-cancel-button]:appearance-none"
                        />
                        {query.length === 0 ? (
                            <span
                                aria-hidden="true"
                                className="text-gm-ink-dim pointer-events-none absolute inset-y-0 start-14 end-4 flex items-center overflow-hidden text-lg whitespace-nowrap sm:end-16">
                                <span className="truncate">{typed}</span>
                                <span className="animate-caret bg-gm-coral ms-0.5 inline-block h-[1.15em] w-[0.5em] shrink-0 motion-reduce:hidden" />
                            </span>
                        ) : null}
                        <div className="absolute inset-y-0 end-3 flex items-center">
                            {query.length > 0 ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        changeQuery("");
                                        inputRef.current?.focus();
                                    }}
                                    className="text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan flex h-10 w-10 cursor-pointer items-center justify-center rounded-[0.7rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2"
                                    aria-label={t("rescue.clear")}>
                                    <X className="h-5 w-5" aria-hidden="true" />
                                </button>
                            ) : (
                                <kbd
                                    aria-hidden="true"
                                    className="border-gm-line text-gm-ink-dim hidden h-8 min-w-8 items-center justify-center rounded-[0.55rem] border-2 px-2 [font-family:var(--font-code)] text-sm sm:flex">
                                    /
                                </kbd>
                            )}
                        </div>
                    </div>
                    <p id="rescue-search-hint" className="text-gm-ink-dim mt-4 text-sm">
                        {t("rescue.searchHint")} <span className="hidden sm:inline">{t("rescue.searchShortcut")}</span>
                    </p>
                </form>

                <p id="rescue-status" role="status" className="sr-only">
                    {status}
                </p>

                {!searching ? (
                    <>
                        <nav aria-label={t("rescue.categoriesLabel")} className="mt-10">
                            <ul className="flex flex-wrap gap-2">
                                {RESCUE_CATEGORIES.map(category => {
                                    const Icon = CATEGORY_ICON[category];
                                    return (
                                        <li key={category}>
                                            <Button asChild variant="outline" size="sm">
                                                <a href={`#${category}`}>
                                                    <Icon className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                                                    {t(rescueKeys.category(category))}
                                                    <span className="text-gm-ink-dim [font-family:var(--font-code)] text-xs">
                                                        {grouped[category].length}
                                                    </span>
                                                </a>
                                            </Button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        <div className="mt-12 flex flex-col gap-12">
                            {RESCUE_CATEGORIES.map(category => {
                                const Icon = CATEGORY_ICON[category];
                                const items = grouped[category];
                                if (items.length === 0) return null;
                                return (
                                    <section key={category} id={category} aria-labelledby={`${category}-title`}>
                                        <h2
                                            id={`${category}-title`}
                                            className="text-gm-ink flex items-center gap-3 text-xl font-bold sm:text-2xl">
                                            <Icon className="text-gm-grape-hi h-5 w-5 shrink-0" aria-hidden="true" />
                                            {t(rescueKeys.category(category))}
                                        </h2>
                                        <ul className="gm-panel mt-4 overflow-hidden">
                                            {items.map(situation => (
                                                <SituationRow key={situation.slug} situation={situation} />
                                            ))}
                                        </ul>
                                    </section>
                                );
                            })}
                        </div>
                    </>
                ) : results.length > 0 ? (
                    <section aria-labelledby="rescue-results-title" className="mt-10">
                        <h2 id="rescue-results-title" className="text-gm-ink-soft text-sm font-semibold">
                            {status}
                        </h2>
                        <ul className="gm-panel mt-3 overflow-hidden">
                            {results.map((situation, i) => (
                                <SituationRow key={situation.slug} situation={situation} hint={i === 0} />
                            ))}
                        </ul>
                    </section>
                ) : (
                    <section
                        aria-labelledby="rescue-empty-title"
                        className="gm-panel mt-10 flex flex-col items-center px-6 py-10 text-center sm:py-12">
                        <DetachedHead size={88} mood="stuck" />
                        <h2
                            id="rescue-empty-title"
                            className="text-gm-ink mt-5 text-xl font-bold [overflow-wrap:anywhere]">
                            {t("rescue.emptyTitle").replace("{query}", () => trimmed)}
                        </h2>
                        <p className="text-gm-ink-soft mt-2 max-w-[48ch] leading-relaxed text-pretty">
                            {t("rescue.emptyText")}
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    changeQuery("");
                                    inputRef.current?.focus();
                                }}>
                                {t("rescue.showAll")}
                            </Button>
                            <Button asChild variant="ghost">
                                <a href={SUGGEST_URL} target="_blank" rel="noopener noreferrer">
                                    <Github className="h-4 w-4" aria-hidden="true" />
                                    {t("rescue.suggest")}
                                </a>
                            </Button>
                        </div>
                    </section>
                )}

                {!searching ? (
                    <p className="text-gm-ink-dim mt-14 text-center text-sm">
                        {t("rescue.missing")}{" "}
                        <a
                            href={SUGGEST_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gm-ink-soft hover:text-gm-lime focus-visible:outline-gm-cyan rounded font-semibold underline underline-offset-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                            {t("rescue.suggest")}
                        </a>
                    </p>
                ) : null}
            </div>
        </PageLayout>
    );
}
