"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
    ArrowRight,
    Check,
    CheckCircle,
    ChevronRight,
    Coins,
    Eye,
    Footprints,
    HistoryIcon,
    Play,
    ScrollText,
    Search,
    Target,
    Terminal,
    Timer,
    Trophy,
    X,
    XCircle,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { textDirection } from "~/lib/languages";
import { CoinMultiplierMark } from "~/components/seasonal/CoinMultiplierMark";
import type { MinigameReward } from "./registry";
import { getSoundManager } from "~/lib/SoundManager";
import {
    KEY_PREFIX,
    ROUNDS,
    SCENARIOS,
    bonusSecondsLeft,
    buildDeck,
    chooseRescue,
    diffSummary,
    freshProgress,
    fullHash,
    inspectEntry,
    maxScore,
    movesUsed,
    optionKey,
    pickEntry,
    relativeDate,
    scenarioKey,
    scoreBreakdown,
    selector,
    statBar,
    verdictFor,
    whyNot,
    type CommitInfo,
    type Difficulty,
    type Round,
    type RoundProgress,
    type ScoreBreakdown,
} from "~/lib/reflogRescue";
import { ReflogRescueGraph, type GraphState } from "./ReflogRescueGraph";

interface ReflogRescueProps {
    onComplete: (score: number) => void;
    onClose: () => void;
    difficulty?: Difficulty;
    /** What claiming pays, from the arcade's registry; without it the button just says "Claim". */
    reward?: MinigameReward;
}

type Phase = "intro" | "hunt" | "rescue" | "results";

interface RoundResult {
    scenarioId: string;
    moves: number;
    rescuedCorrectly: boolean;
    points: number;
}

interface Answer {
    optionId: string;
    correct: boolean;
    score: ScoreBreakdown;
    /** When the command was chosen, which is when the speed-bonus clock stops. */
    at: number;
}

type FocusTarget = "start" | "heading" | "row" | "question" | "next" | "results";

/**
 * What to bring into view before focus moves. `ifAbove` only scrolls when the game starts above
 * the screen (opened from far down the arcade grid); `ifHidden` only when the graph or the next
 * step is out of sight. `outputIfHidden` and `statusIfHidden` keep what a move produced (the
 * `git show` output, the reason a guess was wrong) on screen, under the buttons the player just
 * pressed, instead of jumping up to the reflog row that takes the focus back.
 */
type ScrollTarget = "rootIfAbove" | "root" | "status" | "graphIfHidden" | "outputIfHidden" | "statusIfHidden";

const k = (key: string) => `${KEY_PREFIX}.${key}`;

/** Number placeholders: plain text, unlike the Git placeholders `RichText` renders as code. */
function fill(template: string, params: Record<string, string | number>): string {
    return Object.entries(params).reduce(
        (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
        template,
    );
}

/** "+8" or "−10", with a real minus sign. */
function signed(points: number): string {
    return points < 0 ? `−${Math.abs(points)}` : `+${points}`;
}

/**
 * Inline code, isolated left-to-right. `HEAD@{1}` inside a Persian sentence would otherwise have
 * its braces mirrored by the bidi algorithm. Git commands get the lime chip the story dialogs use
 * for commands; hashes, branches and selectors a quieter one. `block` sets a command on a line of
 * its own, where a long one may wrap instead of running out of a phone-width callout.
 */
function Code({ children, block = false }: { children: string; block?: boolean }) {
    if (children.startsWith("git ")) {
        return (
            <code
                dir="ltr"
                lang="en"
                className={`border-gm-lime-edge bg-gm-void text-gm-lime items-center gap-1 rounded-[0.5rem] border-2 [font-family:var(--font-code)] ${
                    block
                        ? "flex w-fit max-w-full px-2 py-1 text-[0.8125rem] [overflow-wrap:anywhere]"
                        : "inline-flex px-1.5 py-px align-baseline text-[0.85em] whitespace-nowrap"
                }`}>
                <Terminal className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="min-w-0">{children}</span>
            </code>
        );
    }
    return (
        <code
            dir="ltr"
            lang="en"
            className="bg-gm-deep text-gm-ink rounded-[0.4rem] px-1.5 py-px [font-family:var(--font-code)] text-[0.85em] whitespace-nowrap">
            {children}
        </code>
    );
}

/** A translated sentence with `{placeholders}` filled as code and `backticks` rendered as code. */
function RichText({ text, code = {} }: { text: string; code?: Record<string, string> }) {
    const filled = Object.entries(code).reduce(
        (out, [name, value]) => out.replaceAll(`{${name}}`, `\`${value}\``),
        text,
    );
    return (
        <>
            {filled
                .split(/(`[^`]+`)/g)
                .map((part, i) =>
                    part.length > 2 && part.startsWith("`") && part.endsWith("`") ? (
                        <Code key={i}>{part.slice(1, -1)}</Code>
                    ) : (
                        <Fragment key={i}>{part}</Fragment>
                    ),
                )}
        </>
    );
}

/**
 * The wall clock, read only by event handlers (start, rescue, next round). A named helper because
 * the React Compiler lint cannot tell that the rescue buttons' handler runs on click rather than
 * during render, and flags a bare `Date.now()` there as an impure render.
 */
function now(): number {
    return Date.now();
}

/** Sounds only play for players who bought the sound pack; the manager knows, so ask it. */
function playSound(sound: "success" | "error" | "achievement" | "levelComplete") {
    getSoundManager()?.play(sound);
}

/** Whatever scrolls `element`: the home dialog's panel, or (null) the window. */
function scrollerOf(element: HTMLElement): HTMLElement | null {
    for (let node = element.parentElement; node; node = node.parentElement) {
        const { overflowY } = getComputedStyle(node);
        if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
    }
    return null;
}

/** The visible part of whatever scrolls `element`. */
function viewportOf(element: HTMLElement): { top: number; bottom: number } {
    const scroller = scrollerOf(element);
    if (scroller) {
        const { top, bottom } = scroller.getBoundingClientRect();
        return { top, bottom };
    }
    // The page scrolls under the sticky navbar, which every scroll target clears with its
    // `scroll-mt-*`; read that margin back so "visible" means "not under the navbar" too.
    const inset = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    return { top: inset, bottom: window.innerHeight };
}

/**
 * Bring `element` to the top of the screen, below the navbar. Smooth unless the player asked for
 * less motion; then it jumps. jsdom has no `scrollIntoView`, hence the optional call.
 */
function scrollToTop(element: HTMLElement) {
    element.scrollIntoView?.({ block: "start", behavior: scrollBehavior() });
}

/**
 * Scroll down just far enough to show `element` and, below it, `through` (the buttons the player
 * acts with next), and not at all when they already show. The top of `element` wins when both do
 * not fit, so the start of what the move printed is never pushed under the navbar.
 */
function reveal(element: HTMLElement, through: HTMLElement | null = null) {
    const view = viewportOf(element);
    const top = element.getBoundingClientRect().top;
    const bottom = Math.max(element.getBoundingClientRect().bottom, through?.getBoundingClientRect().bottom ?? 0);
    const down = Math.min(bottom - view.bottom, top - view.top);
    if (down <= 0) return;
    (scrollerOf(element) ?? window).scrollBy?.({ top: down, behavior: scrollBehavior() });
}

function scrollBehavior(): ScrollBehavior {
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    return calm ? "instant" : "smooth";
}

/**
 * The speed-bonus clock. Its own component so its 4 Hz tick re-renders a few characters instead
 * of the whole reflog. It counts from `startedAt`, freezes at `stoppedAt`, and reads zero once a
 * wrong command has forfeited the bonus.
 */
function BonusClock({
    startedAt,
    stoppedAt,
    forfeited,
    label,
}: {
    startedAt: number;
    stoppedAt: number | null;
    forfeited: boolean;
    label: string;
}) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (stoppedAt !== null) return;
        const id = window.setInterval(() => setNow(Date.now()), 250);
        return () => window.clearInterval(id);
    }, [stoppedAt]);

    const seconds = forfeited ? 0 : bonusSecondsLeft((stoppedAt ?? now) - startedAt);
    return (
        <span
            className={`flex items-center gap-1.5 tabular-nums ${seconds > 0 ? "text-gm-ink-soft" : "text-gm-ink-dim"}`}
            title={fill(label, { seconds })}>
            <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span aria-hidden="true">{seconds}s</span>
            <span className="sr-only">{fill(label, { seconds })}</span>
        </span>
    );
}

/** `git show --stat --date=relative HEAD@{n}`, printed the way Git prints it. */
function ShowOutput({ index, hash, commit }: { index: number; hash: string; commit: CommitInfo }) {
    const largest = Math.max(0, ...commit.files.map(file => file.added + file.removed));
    return (
        <div lang="en" className="[font-family:var(--font-code)] text-xs leading-relaxed sm:text-[0.8125rem]">
            <p className="text-gm-ink [overflow-wrap:anywhere]">
                <span className="text-gm-lime select-none">$ </span>git show --stat --date=relative {selector(index)}
            </p>
            <p className="text-gm-ink-soft mt-1 [overflow-wrap:anywhere]">commit {fullHash(hash)}</p>
            {commit.parents.length > 1 && (
                <p className="text-gm-ink-dim">Merge: {commit.parents.map(parent => parent.slice(0, 7)).join(" ")}</p>
            )}
            <p className="text-gm-ink-dim whitespace-pre">Date: {relativeDate(commit.minutesAgo)}</p>
            <p className="text-gm-ink my-2 ps-[4ch] font-semibold [overflow-wrap:anywhere]">{commit.subject}</p>
            <div className="grid grid-cols-[minmax(0,max-content)_auto_minmax(0,1fr)] gap-x-2">
                {commit.files.map(file => {
                    const bar = statBar(file, largest);
                    return (
                        <Fragment key={file.path}>
                            <span className="text-gm-ink-soft truncate ps-[1ch]">{file.path}</span>
                            <span className="text-gm-ink-dim text-end tabular-nums">| {file.added + file.removed}</span>
                            {/* Clipped, never ellipsed: Git itself just shortens the bar to fit the terminal. */}
                            <span className="overflow-hidden whitespace-nowrap">
                                <span className="text-gm-lime">{"+".repeat(bar.plus)}</span>
                                <span className="text-gm-coral">{"-".repeat(bar.minus)}</span>
                            </span>
                        </Fragment>
                    );
                })}
            </div>
            <p className="text-gm-ink-dim ps-[1ch]">{diffSummary(commit.files)}</p>
        </div>
    );
}

/** A callout that reports what just happened. Lime when it worked, coral when it did not. */
function Callout({ tone, children }: { tone: "lime" | "coral"; children: ReactNode }) {
    return (
        <div
            className={`rounded-[0.85rem] border-2 p-3.5 sm:p-4 ${
                tone === "lime" ? "border-gm-lime-edge bg-gm-lime/12" : "border-gm-coral-edge bg-gm-coral/12"
            }`}>
            {children}
        </div>
    );
}

export function ReflogRescue({ onComplete, onClose, difficulty = "beginner", reward }: ReflogRescueProps) {
    const { t, language } = useLanguage();
    // The game sets its own direction and language: Persian prose mixed with Git commands only
    // reads in the right order inside an RTL block, and a screen reader only pronounces it as
    // Persian when told so (the page's own `lang` stays "en"). The terminal, the graph and every
    // Git command stay LTR English, as Git prints them.
    const dir = textDirection(language);

    const [phase, setPhase] = useState<Phase>("intro");
    const [deck, setDeck] = useState<Round[]>([]);
    const [roundIndex, setRoundIndex] = useState(0);
    const [progress, setProgress] = useState<RoundProgress>(freshProgress);
    const [selected, setSelected] = useState<number | null>(null);
    const [lastWrong, setLastWrong] = useState<number | null>(null);
    const [lastInspected, setLastInspected] = useState<number | null>(null);
    const [answer, setAnswer] = useState<Answer | null>(null);
    const [results, setResults] = useState<RoundResult[]>([]);
    const [startedAt, setStartedAt] = useState(0);

    const rootRef = useRef<HTMLDivElement>(null);
    const startRef = useRef<HTMLButtonElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const statusRef = useRef<HTMLDivElement>(null);
    const consoleRef = useRef<HTMLDivElement>(null);
    const actionsRef = useRef<HTMLDivElement>(null);
    const questionRef = useRef<HTMLHeadingElement>(null);
    const graphRef = useRef<HTMLDivElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);
    const resultsRef = useRef<HTMLHeadingElement>(null);
    const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);

    // Focus follows the game. Every phase change unmounts the control that triggered it, and
    // without this a keyboard player would be dropped back at the top of the page each time. The
    // view follows too: the game scrolls the next step into place itself and then focuses without
    // scrolling, because a bare focus() jumps wherever the browser likes (under the sticky navbar,
    // or past the graph whose animation is the round's reward).
    const pending = useRef<{ focus: FocusTarget; scroll?: ScrollTarget } | null>({
        focus: "start",
        scroll: "rootIfAbove",
    });
    useEffect(() => {
        const next = pending.current;
        if (next === null) return;
        pending.current = null;

        const root = rootRef.current;
        if (root && (next.scroll === "root" || next.scroll === "rootIfAbove")) {
            if (next.scroll === "root" || root.getBoundingClientRect().top < viewportOf(root).top) scrollToTop(root);
        }
        if (next.scroll === "status" && statusRef.current) scrollToTop(statusRef.current);
        if (next.scroll === "statusIfHidden" && statusRef.current) reveal(statusRef.current);
        if (next.scroll === "outputIfHidden" && consoleRef.current) reveal(consoleRef.current, actionsRef.current);
        const graph = graphRef.current;
        if (next.scroll === "graphIfHidden" && graph) {
            const view = viewportOf(graph);
            const nextBottom = nextRef.current?.getBoundingClientRect().bottom ?? 0;
            if (graph.getBoundingClientRect().top < view.top || nextBottom > view.bottom) scrollToTop(graph);
        }

        const element = {
            start: startRef.current,
            heading: headingRef.current,
            row: selected === null ? null : (rowRefs.current[selected] ?? null),
            question: questionRef.current,
            next: nextRef.current,
            results: resultsRef.current,
        }[next.focus];
        // The view was set above, so focus must not move it again. (The arrow keys focus reflog
        // rows themselves, with the browser's own scrolling, which keeps the row in view.)
        element?.focus({ preventScroll: true });
    });

    const round = deck[roundIndex];
    const score = results.reduce((sum, result) => sum + result.points, 0);
    const moves = movesUsed(progress);

    const resetRound = () => {
        setProgress(freshProgress());
        setSelected(null);
        setLastWrong(null);
        setLastInspected(null);
        setAnswer(null);
        setStartedAt(now());
        setPhase("hunt");
        pending.current = { focus: "heading", scroll: "root" };
    };

    const startGame = () => {
        setDeck(buildDeck(difficulty));
        setRoundIndex(0);
        setResults([]);
        resetRound();
    };

    const select = (index: number) => {
        if (phase !== "hunt") return;
        setSelected(index);
    };

    const inspect = () => {
        if (!round || selected === null) return;
        const next = inspectEntry(round, progress, selected);
        if (next === progress) return;
        setProgress(next);
        setLastWrong(null);
        setLastInspected(selected);
        // Back on the entry: the next step is either the pick or the next entry down. The view
        // stays on the output the move paid for; on a phone the row is a screen further up.
        pending.current = { focus: "row", scroll: "outputIfHidden" };
    };

    const pick = () => {
        if (!round || selected === null) return;
        const { progress: next, result } = pickEntry(round, progress, selected);
        if (result === "ignored") return;
        setProgress(next);
        setLastInspected(null);
        if (result === "wrong") {
            setLastWrong(selected);
            playSound("error");
            pending.current = { focus: "row", scroll: "statusIfHidden" };
            return;
        }
        setLastWrong(null);
        setPhase("rescue");
        playSound("success");
        pending.current = { focus: "question", scroll: "status" };
    };

    const choose = (optionId: string) => {
        if (!round) return;
        const chosen = chooseRescue(round, progress, optionId);
        if (!chosen) return;
        const at = now();
        const usedMoves = movesUsed(chosen.progress);
        const breakdown = scoreBreakdown({
            moves: usedMoves,
            rescuedCorrectly: chosen.correct,
            elapsedMs: at - startedAt,
        });
        setProgress(chosen.progress);
        setAnswer({ optionId, correct: chosen.correct, score: breakdown, at });
        setResults(previous => [
            ...previous,
            {
                scenarioId: round.scenario.id,
                moves: usedMoves,
                rescuedCorrectly: chosen.correct,
                points: breakdown.total,
            },
        ]);
        playSound(chosen.correct ? "achievement" : "error");
        pending.current = { focus: "next", scroll: "graphIfHidden" };
    };

    const nextRound = () => {
        if (roundIndex + 1 >= deck.length) {
            setPhase("results");
            playSound("levelComplete");
            pending.current = { focus: "results", scroll: "root" };
            return;
        }
        setRoundIndex(roundIndex + 1);
        resetRound();
    };

    // Roving focus through the reflog, as a radio group: arrows move and select, Home/End jump.
    const onReflogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!round || phase !== "hunt") return;
        const count = round.entries.length;
        const focused = rowRefs.current.findIndex(row => row === event.target);
        const from = focused === -1 ? (selected ?? 0) : focused;
        let next: number;
        switch (event.key) {
            case "ArrowDown":
            case "ArrowRight":
                next = (from + 1) % count;
                break;
            case "ArrowUp":
            case "ArrowLeft":
                next = (from - 1 + count) % count;
                break;
            case "Home":
                next = 0;
                break;
            case "End":
                next = count - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        setSelected(next);
        rowRefs.current[next]?.focus();
    };

    // ─── Intro ───────────────────────────────────────────────────────────────────────────────
    if (phase === "intro") {
        const preview = SCENARIOS[0];
        return (
            <div
                ref={rootRef}
                className="scroll-mt-header mx-auto flex w-full max-w-3xl flex-col gap-5"
                dir={dir}
                lang={language}>
                <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-gm-ink flex min-w-0 items-center gap-3 text-2xl [overflow-wrap:anywhere] sm:text-[1.75rem] sm:[overflow-wrap:normal]">
                        <span
                            className="bg-gm-coral/15 text-gm-coral flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem]"
                            aria-hidden="true">
                            <HistoryIcon className="h-6 w-6" />
                        </span>
                        <span className="[text-wrap:balance]">{t(k("name"))}</span>
                    </h2>
                    <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("minigame.close")}>
                        <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                </div>

                <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_20rem]">
                    <p className="text-gm-ink-soft max-w-[34rem] leading-relaxed [text-wrap:pretty]">
                        {t(k("intro.pitch"))}
                    </p>
                    {preview && (
                        <ReflogRescueGraph
                            graph={preview.graph}
                            lostHash={preview.lostHash}
                            state="lost"
                            description={fill(t(k("graph.lost")), { branch: preview.graph.branch })}
                            className="mx-auto w-full max-w-xs md:max-w-none"
                        />
                    )}
                </div>

                <ul className="gm-inset divide-gm-line flex flex-col divide-y-2">
                    {(
                        [
                            [ScrollText, "intro.read"],
                            [Search, "intro.inspect"],
                            [HistoryIcon, "intro.rescue"],
                        ] as const
                    ).map(([Icon, key]) => (
                        <li
                            key={key}
                            className="text-gm-ink-soft flex items-start gap-3 px-4 py-3 text-sm leading-relaxed">
                            <Icon className="text-gm-grape-hi mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="min-w-0">
                                <RichText text={t(k(key))} />
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <p className="text-gm-ink-dim text-sm tabular-nums">
                        {fill(t(k("intro.meta")), { rounds: ROUNDS, max: maxScore() })}
                    </p>
                    {/* The player's learning path, which sets how long the reflog is. An outline
                        chip, so it does not read as a second copy of the grid tile's difficulty. */}
                    <span className="gm-chip border-gm-line text-gm-ink-soft">
                        {fill(t(k("intro.path")), { path: t(`difficulty.${difficulty}`) })}
                    </span>
                </div>

                <button ref={startRef} type="button" onClick={startGame} className="btn-arcade btn-arcade-lime w-full">
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    {t(k("start"))}
                </button>
            </div>
        );
    }

    // ─── Results ─────────────────────────────────────────────────────────────────────────────
    if (phase === "results") {
        const verdict = verdictFor(results);
        return (
            <div
                ref={rootRef}
                className="scroll-mt-header mx-auto flex w-full max-w-3xl flex-col gap-5"
                dir={dir}
                lang={language}>
                <h2
                    ref={resultsRef}
                    tabIndex={-1}
                    className="font-display text-gm-ink flex items-center justify-center gap-2.5 text-center text-2xl [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                    <Trophy className="text-gm-gold h-6 w-6 shrink-0" aria-hidden="true" />
                    {t(k("results.title"))}
                </h2>

                <div className="gm-inset flex flex-col items-center gap-1 px-5 py-6 text-center">
                    <p className="font-display text-gm-gold text-5xl tabular-nums" data-testid="final-score">
                        {score}
                    </p>
                    <p className="text-gm-ink-dim text-sm">{fill(t(k("results.outOf")), { max: maxScore() })}</p>
                    <p className="text-gm-ink-soft mt-3 max-w-md text-sm leading-relaxed [text-wrap:pretty]">
                        {t(k(`verdict.${verdict}`))}
                    </p>
                </div>

                <ol className="flex flex-col gap-2">
                    {results.map((result, i) => {
                        const scenario = SCENARIOS.find(s => s.id === result.scenarioId);
                        return (
                            <li key={result.scenarioId} className="gm-inset flex items-center gap-3 px-3.5 py-2.5">
                                <span className="text-gm-ink-dim w-5 shrink-0 [font-family:var(--font-code)] text-xs tabular-nums">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="text-gm-ink min-w-0 flex-1 text-sm font-semibold [overflow-wrap:anywhere]">
                                    {scenario ? t(scenarioKey(scenario, "title")) : result.scenarioId}
                                </span>
                                <span className="text-gm-ink-dim flex shrink-0 items-center gap-1.5 text-xs tabular-nums">
                                    <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                                    {result.moves === 1
                                        ? t(k("results.moves.one"))
                                        : fill(t(k("results.moves.other")), { moves: result.moves })}
                                </span>
                                {result.rescuedCorrectly ? (
                                    <CheckCircle className="text-gm-lime h-4 w-4 shrink-0" aria-hidden="true" />
                                ) : (
                                    <XCircle className="text-gm-coral h-4 w-4 shrink-0" aria-hidden="true" />
                                )}
                                <span className="sr-only">
                                    {t(k(result.rescuedCorrectly ? "results.rescued" : "results.missed"))}
                                </span>
                                {/* Gold only for a rescue, as in the round's own callout: a miss still
                                    scores, but it should not read as a win. */}
                                <span
                                    className={`w-9 shrink-0 text-end text-sm font-semibold tabular-nums ${
                                        result.rescuedCorrectly ? "text-gm-gold" : "text-gm-ink-soft"
                                    }`}>
                                    +{result.points}
                                </span>
                            </li>
                        );
                    })}
                </ol>

                {reward?.claimed ? (
                    // A replay: the coins were paid the first time, so there is nothing to claim and
                    // nothing gold. The button only records the score and leaves.
                    <div className="flex flex-col items-center gap-2.5">
                        <button type="button" onClick={() => onComplete(score)} className="btn-arcade btn-arcade-lime">
                            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                            {t("minigame.done")}
                        </button>
                        <p className="text-gm-ink-dim text-sm">{t("minigame.rewardClaimed")}</p>
                    </div>
                ) : (
                    <div className="flex justify-center">
                        {/* Gold is currency: claiming the reward is the one gold control here, and it
                            names the coins it pays, so the 0–200 score above is never mistaken for
                            them. A doubled amount wears the 2× sticker the arcade tile showed. */}
                        <button
                            type="button"
                            onClick={() => onComplete(score)}
                            className="btn-arcade btn-arcade-gold relative">
                            <Coins className="h-4 w-4" aria-hidden="true" />
                            {reward
                                ? fill(t("minigame.claimCoins"), { coins: reward.coins })
                                : t("minigame.claimReward")}
                            {reward && reward.coins > reward.base && (
                                <CoinMultiplierMark
                                    variant="corner"
                                    multiplier={reward.coins / reward.base}
                                    label={t("season.doubledFrom").replace("{base}", String(reward.base))}
                                    className="absolute -end-2.5 -top-2.5"
                                />
                            )}
                        </button>
                    </div>
                )}
            </div>
        );
    }

    if (!round) return null;

    // ─── A round ─────────────────────────────────────────────────────────────────────────────
    const { scenario, entries } = round;
    const rescue = scenario.graph.rescue;
    const selectedEntry = selected === null ? undefined : entries[selected];
    const selectedInspected = selected !== null && progress.inspected.includes(selected);
    const selectedWrong = selected !== null && progress.wrongPicks.includes(selected);
    const rightOption = round.options.find(option => option.correct);
    const chosenOption = answer ? round.options.find(option => option.id === answer.optionId) : undefined;
    const wrongReason = lastWrong === null ? null : whyNot(round, lastWrong);

    const graphState: GraphState = answer ? (answer.correct ? "rescued" : "missed") : progress.found ? "found" : "lost";
    const graphDescription =
        graphState === "rescued"
            ? fill(t(k(`graph.rescued.${rescue.kind}`)), {
                  branch: rescue.kind === "branch" ? rescue.name : scenario.graph.branch,
                  copy: rescue.kind === "copy" ? rescue.copy : "",
              })
            : fill(t(k("graph.lost")), { branch: scenario.graph.branch });
    // One graph per round. It sits beside the story while the player hunts, and moves beside the
    // rescue commands once the commit is found, so the commit snapping back plays where the player
    // is looking instead of a screen above.
    const graph = (
        <ReflogRescueGraph
            key={`${roundIndex}-${scenario.id}-${phase}`}
            graph={scenario.graph}
            lostHash={scenario.lostHash}
            state={graphState}
            description={graphDescription}
            className="mx-auto w-full max-w-xs md:max-w-none"
        />
    );

    // What the little console under the reflog shows: the selected entry's `git show`, once paid for.
    const consoleIndex = phase === "hunt" ? selected : round.lostIndex;
    const consoleShows =
        consoleIndex !== null && progress.inspected.includes(consoleIndex) ? entries[consoleIndex] : undefined;
    const consoleCommit = consoleShows ? scenario.commits[consoleShows.hash] : undefined;

    // What a screen reader hears after `git show`: the output, summed up in one sentence.
    const inspectedEntry = lastInspected === null ? undefined : entries[lastInspected];
    const inspectedCommit = inspectedEntry ? scenario.commits[inspectedEntry.hash] : undefined;

    const breakdown = answer
        ? (
              [
                  ["score.base", answer.score.base],
                  ["score.moves", answer.score.moves],
                  ["score.wrong", answer.score.wrongCommand],
                  ["score.floor", answer.score.floor],
                  ["score.speed", answer.score.speed],
              ] as const
          )
              .filter(([key, points]) => key === "score.base" || points !== 0)
              .map(([key, points]) => fill(t(k(key)), { points: signed(points) }))
        : [];

    return (
        <div
            ref={rootRef}
            className="scroll-mt-header mx-auto flex w-full max-w-3xl flex-col gap-5"
            dir={dir}
            lang={language}>
            {/* HUD: name, round, moves, bonus clock, score — inset so it never reads as a card in a card */}
            {/* On a phone two rows: the name with the close button at the end, then the counters.
                From sm one row, close last. The way out always sits in the same corner. */}
            <div className="gm-inset grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-3 py-2 sm:flex sm:justify-between">
                <h2 className="text-gm-ink col-start-1 row-start-1 flex min-w-0 items-center gap-2 font-bold">
                    <HistoryIcon className="text-gm-coral h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(k("name"))}</span>
                </h2>
                <div className="col-span-2 row-start-2 flex items-center gap-3 text-sm sm:ms-auto sm:gap-4">
                    <span className="text-gm-ink-dim tabular-nums">
                        <span aria-hidden="true">
                            {roundIndex + 1}/{deck.length}
                        </span>
                        <span className="sr-only">
                            {fill(t(k("hud.round")), { round: roundIndex + 1, total: deck.length })}
                        </span>
                    </span>
                    <span
                        className="text-gm-ink-soft flex items-center gap-1.5 tabular-nums"
                        title={fill(t(k("hud.moves")), { moves })}
                        data-testid="moves">
                        <Footprints className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span aria-hidden="true">{moves}</span>
                        <span className="sr-only">{fill(t(k("hud.moves")), { moves })}</span>
                    </span>
                    <BonusClock
                        key={roundIndex}
                        startedAt={startedAt}
                        stoppedAt={answer?.at ?? null}
                        forfeited={answer !== null && !answer.correct}
                        label={t(k("hud.bonus"))}
                    />
                    <span
                        className="text-gm-gold flex items-center gap-1.5 font-semibold tabular-nums"
                        data-testid="score">
                        <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span aria-hidden="true">{score}</span>
                        <span className="sr-only">{fill(t(k("hud.score")), { score })}</span>
                    </span>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    aria-label={t("minigame.close")}
                    className="col-start-2 row-start-1 -my-1 -me-1.5 justify-self-end">
                    <X className="h-4 w-4" aria-hidden="true" />
                </Button>
            </div>

            {/* The accident, and (while hunting) the graph it left behind */}
            <div
                className={
                    phase === "hunt" ? "grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-6" : undefined
                }>
                <div className="min-w-0">
                    <h3
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-gm-ink text-[1.3rem] leading-[1.1] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                        {t(scenarioKey(scenario, "title"))}
                    </h3>
                    <p className="text-gm-ink-soft mt-2.5 max-w-[40rem] text-sm leading-relaxed [text-wrap:pretty] sm:text-[0.9375rem]">
                        <RichText text={t(scenarioKey(scenario, "story"))} />
                    </p>
                    <p className="text-gm-ink mt-3 flex items-start gap-2 text-sm font-semibold sm:text-[0.9375rem]">
                        <Target className="text-gm-coral mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="min-w-0">
                            <RichText text={t(scenarioKey(scenario, "goal"))} />
                        </span>
                    </p>
                </div>
                {phase === "hunt" && graph}
            </div>

            {/* The terminal: `git reflog` as a radio group, and whatever `git show` printed */}
            <section className="gm-inset overflow-hidden" dir="ltr" aria-label="git reflog">
                <div className="border-gm-line bg-gm-deep flex items-center gap-2 border-b-2 px-3.5 py-2" lang="en">
                    <span
                        className="text-gm-lime [font-family:var(--font-code)] text-xs select-none"
                        aria-hidden="true">
                        $
                    </span>
                    <span className="text-gm-ink-soft [font-family:var(--font-code)] text-xs">git reflog</span>
                    <span
                        className={`ms-auto rounded-full px-2 py-px [font-family:var(--font-code)] text-[11px] font-bold ${
                            scenario.graph.tone === "cyan" ? "bg-gm-cyan text-gm-void" : "bg-gm-grape text-gm-ink"
                        }`}>
                        {scenario.graph.branch}
                    </span>
                </div>

                <div
                    role="radiogroup"
                    aria-label={t(k("reflog"))}
                    onKeyDown={onReflogKeyDown}
                    className="flex flex-col gap-0.5 p-1.5 sm:p-2">
                    {entries.map((entry, index) => {
                        const checked = selected === index;
                        const isFound = progress.found && index === round.lostIndex;
                        const isWrong = progress.wrongPicks.includes(index);
                        const isInspected = progress.inspected.includes(index);
                        const tabbable = selected === null ? index === 0 : checked;
                        const colon = entry.message.indexOf(": ");
                        const action = entry.message.slice(0, colon + 1);
                        const rest = entry.message.slice(colon + 2);
                        const status = [
                            isFound ? t(k("entry.found")) : null,
                            isWrong ? t(k("entry.wrong")) : null,
                            isInspected ? t(k("entry.inspected")) : null,
                        ].filter(Boolean);

                        return (
                            <button
                                key={index}
                                ref={element => {
                                    rowRefs.current[index] = element;
                                }}
                                type="button"
                                role="radio"
                                aria-checked={checked}
                                tabIndex={tabbable ? 0 : -1}
                                disabled={phase !== "hunt"}
                                onClick={() => select(index)}
                                data-testid={`reflog-${index}`}
                                // 44px rows for touch; a mouse can aim at a terminal-tight 32px row,
                                // which lets a whole pro reflog and its buttons fit a laptop screen.
                                className={`group flex min-h-11 w-full cursor-pointer items-start gap-2 rounded-[0.7rem] border-2 px-2 py-2 text-start transition-colors duration-150 focus-visible:outline-offset-0 disabled:cursor-default md:pointer-fine:min-h-8 md:pointer-fine:py-1 ${
                                    isFound
                                        ? "border-gm-lime-edge bg-gm-lime/12"
                                        : checked
                                          ? "border-gm-grape-hi bg-gm-deep"
                                          : "hover:bg-gm-deep border-transparent disabled:hover:bg-transparent"
                                }`}>
                                <span className="flex h-5 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                                    {isFound ? (
                                        <Check className="text-gm-lime h-4 w-4" strokeWidth={3} />
                                    ) : isWrong ? (
                                        <X className="text-gm-coral h-4 w-4" strokeWidth={3} />
                                    ) : isInspected ? (
                                        <Eye className="text-gm-ink-dim h-3.5 w-3.5" />
                                    ) : checked ? (
                                        <ChevronRight className="text-gm-grape-hi h-4 w-4" strokeWidth={3} />
                                    ) : null}
                                </span>
                                <span
                                    lang="en"
                                    className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 [font-family:var(--font-code)] text-[0.8125rem] leading-5">
                                    <span className="text-gm-ink-dim shrink-0">{entry.hash}</span>
                                    <span className={`shrink-0 ${isWrong ? "text-gm-ink-dim" : "text-gm-ink-soft"}`}>
                                        {selector(index)}:
                                    </span>
                                    <span className="min-w-0 [overflow-wrap:anywhere]">
                                        <span className="text-gm-ink-dim">{action} </span>
                                        <span className={isWrong ? "text-gm-ink-dim" : "text-gm-ink"}>{rest}</span>
                                    </span>
                                </span>
                                {status.length > 0 && (
                                    <span className="sr-only" lang={language}>
                                        ({status.join(", ")})
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Not a live region: it changes with every arrow key. What `git show` printed is
                    announced once, through the round's status below. */}
                {(phase === "hunt" || consoleCommit) && (
                    <div
                        ref={consoleRef}
                        className="border-gm-line scroll-mt-header min-h-[3.25rem] border-t-2 border-dashed px-3.5 py-3"
                        data-testid="console">
                        {consoleShows && consoleCommit && consoleIndex !== null ? (
                            <ShowOutput index={consoleIndex} hash={consoleShows.hash} commit={consoleCommit} />
                        ) : (
                            <p dir={dir} lang={language} className="text-gm-ink-dim text-sm">
                                {selectedEntry && selected !== null ? (
                                    <RichText text={t(k("console.ready"))} code={{ selector: selector(selected) }} />
                                ) : (
                                    t(k("console.idle"))
                                )}
                            </p>
                        )}
                    </div>
                )}
            </section>

            <div className="flex flex-col gap-4">
                {phase === "hunt" && (
                    <div ref={actionsRef} className="flex flex-col gap-3 sm:flex-row">
                        <Button
                            variant="outline"
                            onClick={inspect}
                            disabled={selected === null || selectedInspected}
                            title={
                                selected === null
                                    ? undefined
                                    : fill(t(k("action.inspect")), { selector: selector(selected) })
                            }
                            className="h-auto min-h-12 flex-1 justify-between gap-3 py-2 whitespace-normal">
                            <span className="flex min-w-0 items-center gap-2">
                                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <code
                                    dir="ltr"
                                    lang="en"
                                    className="truncate [font-family:var(--font-code)] text-[0.8125rem]">
                                    git show{selected === null ? "" : ` ${selector(selected)}`}
                                </code>
                            </span>
                            {/* Coral while it is a real cost; as quiet as the disabled button otherwise. */}
                            <span
                                className={`gm-chip shrink-0 ${
                                    selected === null || selectedInspected
                                        ? "border-gm-line text-gm-ink-dim"
                                        : "border-gm-coral-edge text-gm-coral"
                                }`}>
                                {selectedInspected ? t(k("action.shown")) : t(k("action.cost"))}
                            </span>
                        </Button>
                        <Button
                            onClick={pick}
                            disabled={selected === null || selectedWrong}
                            className="h-auto min-h-12 flex-1 py-2 whitespace-normal">
                            <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {t(k("action.pick"))}
                        </Button>
                    </div>
                )}

                {/* The round's one live region, mounted for the whole round so every change in it is
                    announced: what `git show` printed, why a guess was wrong, and the find. */}
                <div ref={statusRef} role="status" aria-live="polite" className="scroll-mt-header">
                    {phase === "hunt" && wrongReason && lastWrong !== null && (
                        <Callout tone="coral">
                            <p className="text-gm-ink-soft flex items-start gap-2.5 text-sm leading-relaxed">
                                <XCircle className="text-gm-coral mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="min-w-0">
                                    <strong className="text-gm-coral font-semibold">
                                        <RichText text={t(k("wrongPick"))} code={{ selector: selector(lastWrong) }} />
                                    </strong>{" "}
                                    <RichText text={t(wrongReason.key)} code={wrongReason.params} />
                                </span>
                            </p>
                        </Callout>
                    )}
                    {phase === "hunt" && inspectedEntry && inspectedCommit && lastInspected !== null && (
                        <p className="sr-only">
                            {fill(t(k("console.announce")), {
                                selector: selector(lastInspected),
                                subject: inspectedCommit.subject,
                                date: relativeDate(inspectedCommit.minutesAgo),
                                summary: diffSummary(inspectedCommit.files),
                            })}
                        </p>
                    )}
                    {phase === "rescue" && (
                        <Callout tone="lime">
                            <p className="text-gm-ink flex items-start gap-2.5 text-sm leading-relaxed font-semibold">
                                <CheckCircle className="text-gm-lime mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="min-w-0">
                                    <RichText
                                        text={t(k("found.title"))}
                                        code={{ selector: selector(round.lostIndex) }}
                                    />{" "}
                                    <span className="text-gm-ink-soft font-normal">
                                        {moves <= 1 ? t(k("found.perfect")) : fill(t(k("found.moves")), { moves })}
                                    </span>
                                </span>
                            </p>
                        </Callout>
                    )}
                </div>

                {phase === "rescue" && (
                    <section aria-labelledby="reflog-rescue-question" className="flex flex-col gap-4">
                        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-6">
                            <div className="flex min-w-0 flex-col gap-3">
                                <h4
                                    id="reflog-rescue-question"
                                    ref={questionRef}
                                    tabIndex={-1}
                                    className="text-gm-ink text-base font-semibold">
                                    {t(k("rescue.question"))}
                                </h4>
                                {/* One column of full-width keycaps: three or four commands never
                                    leave a hole in a grid, and long ones get the whole width. */}
                                <div className="flex flex-col gap-3">
                                    {round.options.map(option => {
                                        const isRight = answer !== null && option.correct === true;
                                        const isWrongPick =
                                            answer !== null && !answer.correct && option.id === answer.optionId;
                                        return (
                                            <Button
                                                key={option.id}
                                                onClick={() => choose(option.id)}
                                                disabled={answer !== null}
                                                variant={isRight ? "default" : isWrongPick ? "destructive" : "outline"}
                                                data-testid={`option-${option.id}`}
                                                className={`h-auto min-h-[3.25rem] w-full justify-start gap-3 rounded-2xl px-4 py-3 text-start whitespace-normal ${
                                                    isRight
                                                        ? "disabled:border-gm-lime-edge disabled:bg-gm-lime disabled:text-gm-void"
                                                        : isWrongPick
                                                          ? "disabled:border-gm-coral-edge disabled:bg-gm-coral disabled:text-gm-void"
                                                          : ""
                                                }`}>
                                                {isRight && (
                                                    <CheckCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                                                )}
                                                {isWrongPick && (
                                                    <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                                                )}
                                                {/* The command is an isolated LTR run inside a block
                                                    that keeps the page's direction, so in Persian every
                                                    command lines up on the right, wrapped or not. */}
                                                <span className="min-w-0 flex-1 text-start">
                                                    <code
                                                        dir="ltr"
                                                        lang="en"
                                                        className="[font-family:var(--font-code)] text-sm [overflow-wrap:anywhere]">
                                                        {option.command}
                                                    </code>
                                                </span>
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div ref={graphRef} className="scroll-mt-header">
                                {graph}
                            </div>
                        </div>

                        {/* Mounted empty when the question appears, so the verdict is announced. */}
                        <div role="status" aria-live="polite">
                            {answer && (
                                <Callout tone={answer.correct ? "lime" : "coral"}>
                                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                                        <p
                                            className={`flex items-center gap-2 text-base font-semibold ${
                                                answer.correct ? "text-gm-lime" : "text-gm-coral"
                                            }`}>
                                            {answer.correct ? (
                                                <CheckCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                                            ) : (
                                                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                                            )}
                                            {t(k(answer.correct ? "rescue.right" : "rescue.wrong"))}
                                        </p>
                                        {/* Gold is a reward. A miss still scores, but it is no prize. */}
                                        <span
                                            className={`gm-chip tabular-nums ${
                                                answer.correct
                                                    ? "bg-gm-gold text-gm-void"
                                                    : "border-gm-line text-gm-ink-soft"
                                            }`}
                                            data-testid="round-points">
                                            {fill(t(k("points")), { points: answer.score.total })}
                                        </span>
                                    </div>
                                    <p
                                        className="text-gm-ink-dim mt-1.5 text-xs tabular-nums"
                                        data-testid="round-breakdown">
                                        {breakdown.join(" · ")}
                                    </p>
                                    {chosenOption && (
                                        <p className="text-gm-ink-soft mt-2.5 text-sm leading-relaxed [text-wrap:pretty]">
                                            <RichText text={t(optionKey(scenario, chosenOption))} />
                                        </p>
                                    )}
                                    {!answer.correct && rightOption && (
                                        <div className="mt-3.5 flex flex-col items-start gap-1.5">
                                            <p className="text-gm-ink text-sm font-semibold">{t(k("rescue.answer"))}</p>
                                            <Code block>{rightOption.command}</Code>
                                            <p className="text-gm-ink-soft text-sm leading-relaxed [text-wrap:pretty]">
                                                <RichText text={t(optionKey(scenario, rightOption))} />
                                            </p>
                                        </div>
                                    )}
                                </Callout>
                            )}
                        </div>

                        {answer && (
                            <div className="flex justify-end">
                                <Button ref={nextRef} size="lg" onClick={nextRound} className="w-full sm:w-auto">
                                    {t(k(roundIndex + 1 >= deck.length ? "toResults" : "next"))}
                                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                                </Button>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}
