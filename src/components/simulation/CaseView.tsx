"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import {
    ArrowUp,
    FolderOpen,
    GitGraph as GitGraphIcon,
    Lightbulb,
    MessagesSquare,
    RotateCcw,
    Star,
    TriangleAlert,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { TerminalSkeleton } from "~/components/ui/TerminalSkeleton";
import { FileEditor } from "~/components/FileEditor";
import { CommitDialog } from "~/components/CommitDialog";
import { PatchDialog } from "~/components/PatchDialog";
import { LevelVisualizer } from "~/components/LevelVisualizer";
import { GameContextOverride } from "~/contexts/GameContext";
import { cn } from "~/lib/utils";
import { getNextScenario } from "~/simulation/scenarios";
import type { Scenario } from "~/simulation/types";
import { ChatText } from "./ChatText";
import { ChatThread } from "./ChatThread";
import { ColleagueAvatar } from "./ColleagueAvatar";
import { FileList } from "./FileList";
import { GoalList } from "./GoalList";
import { QUICK_REPLY_CLASS, QuickReplies } from "./QuickReplies";
import { VerdictDialog } from "./VerdictDialog";
import { useSimulation } from "./useSimulation";
import { useSimT } from "./useSimT";
import { CASE_CARD_HEIGHT, CASE_GRID, CASE_TERMINAL_HEIGHT, CaseHeader } from "./CaseFrame";

const Terminal = dynamic(() => import("~/components/Terminal").then(mod => ({ default: mod.Terminal })), {
    ssr: false,
    loading: () => <TerminalSkeleton className="h-full" />,
});

type Panel = "chat" | "graph" | "files";
const PANELS: Panel[] = ["chat", "graph", "files"];

const TAB_CLASS =
    "focus-visible:outline-gm-cyan relative flex min-h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:px-3";

/** Matches a media query once, when the case opens. Layout choices made from it never flip mid-case. */
function matchesOnce(query: string): boolean {
    return typeof window !== "undefined" && !!window.matchMedia?.(query).matches;
}

/**
 * One case: the colleague's terminal on one side, and on the other their laptop's companion: the
 * conversation, their commit graph and their files, with what they need always in view. Built on
 * the level page's layout, so it feels like the same game; only the challenge card is a person now.
 *
 * Client-only (the page loads it without server rendering): the repository is built in the browser.
 */
export function CaseView({ scenario }: { scenario: Scenario }) {
    const t = useSimT();
    const sim = useSimulation(scenario);
    const [panel, setPanel] = useState<Panel>("chat");
    const [unread, setUnread] = useState(0);
    const [confirmRestart, setConfirmRestart] = useState(false);
    // Side by side, the terminal can take the keyboard at once. Stacked, focusing it would scroll
    // the page past the colleague's opening words, so there the player starts at the top.
    const [sideBySide] = useState(() => matchesOnce("(min-width: 1024px)"));
    // The goals start open where the screen is tall enough to leave the chat room to breathe
    // (measured: below about 1000px a case with long goals squeezes the chat to a few lines), and
    // side by side, where the card has the full height; stacked, the terminal still waits below.
    const [roomForGoals] = useState(() => matchesOnce("(min-width: 1024px) and (min-height: 1000px)"));
    const seen = useRef(0);
    const cardRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<Record<Panel, HTMLButtonElement | null>>({ chat: null, graph: null, files: null });
    const actionsRef = useRef<HTMLDivElement>(null);
    const focusAfterAsk = useRef<number | null>(null);
    const verdictButtonRef = useRef<HTMLButtonElement>(null);
    const name = scenario.colleague.name;
    const next = getNextScenario(scenario.id);

    // Count what arrives while the conversation is out of view, so the tab can say so.
    useEffect(() => {
        const people = sim.chat.filter(item => item.from !== "player").length;
        if (panel === "chat") {
            seen.current = people;
            setUnread(0);
        } else {
            setUnread(Math.max(0, people - seen.current));
        }
    }, [sim.chat, panel]);

    // A new attempt starts on the conversation, where the colleague explains the problem again.
    useEffect(() => {
        setPanel("chat");
        seen.current = 0;
    }, [sim.attempt]);

    // The verdict is said in the chat (the colleague's thanks, or their alarm), and closing the
    // debrief returns focus to the banner there, so the chat has to be the open tab.
    useEffect(() => {
        if (sim.shown !== "playing") setPanel("chat");
    }, [sim.shown]);

    // After a question, the keyboard moves on to the next one (or the hint), not back to the page.
    useLayoutEffect(() => {
        const index = focusAfterAsk.current;
        if (index === null) return;
        focusAfterAsk.current = null;
        const actions = actionsRef.current?.querySelectorAll<HTMLElement>("[data-sim-action]");
        if (!actions?.length) return;
        actions[Math.min(index, actions.length - 1)]?.focus({ preventScroll: true });
    }, [sim.askedQuestions]);

    const restart = () => {
        setConfirmRestart(false);
        sim.restart();
    };

    const ask = (questionId: string, index: number) => {
        focusAfterAsk.current = index;
        sim.ask(questionId);
    };

    const showChat = () => {
        setPanel("chat");
        cardRef.current?.scrollIntoView({ behavior: sim.reducedMotion ? "auto" : "smooth", block: "start" });
    };

    // Tabs as the ARIA pattern has them: one stop in the tab order, arrows move between them
    // (mirrored in right-to-left), Home and End jump to the ends.
    const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const current = PANELS.indexOf(panel);
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        let target: number | null = null;
        if (event.key === "ArrowRight") target = current + (rtl ? -1 : 1);
        else if (event.key === "ArrowLeft") target = current + (rtl ? 1 : -1);
        else if (event.key === "Home") target = 0;
        else if (event.key === "End") target = PANELS.length - 1;
        if (target === null) return;
        event.preventDefault();
        const id = PANELS[(target + PANELS.length) % PANELS.length]!;
        setPanel(id);
        tabRefs.current[id]?.focus();
    };

    const remainingQuestions = scenario.questions.filter(q => !sim.askedQuestions.includes(q.id));
    // Read on every render; `revision` changes after every action, which re-renders this view.
    const workingTree = sim.session.gitRepository.getWorkingTreeStatus();
    const lastWord = [...sim.chat].reverse().find(item => item.from !== "player");
    const typingName = sim.typing
        ? sim.typing.from === "teammate" && sim.typing.who
            ? (scenario.teammates?.[sim.typing.who]?.name ?? name)
            : name
        : null;

    const tabs: { id: Panel; icon: typeof MessagesSquare; label: string }[] = [
        { id: "chat", icon: MessagesSquare, label: t("sim.tab.chat") },
        { id: "graph", icon: GitGraphIcon, label: t("sim.tab.graph") },
        { id: "files", icon: FolderOpen, label: t("sim.tab.files") },
    ];

    return (
        <GameContextOverride value={sim.context}>
            {/* Everyone who speaks is heard once, wherever the eyes are (the graph, the terminal, an
                open editor: a modal dialog hides the page from screen readers, but not a live region). */}
            <div role="log" aria-live="polite" className="sr-only">
                {sim.announcements.map(item => (
                    <p key={item.id}>{item.text}</p>
                ))}
            </div>

            <div className="container mx-auto p-3 sm:p-4">
                <CaseHeader scenario={scenario} />

                <div className={CASE_GRID}>
                    <section
                        ref={cardRef}
                        aria-label={t("sim.laptopOf").replace("{name}", name)}
                        className={cn(
                            "gm-panel order-1 flex min-w-0 scroll-mt-20 flex-col gap-2.5 overflow-hidden p-3 sm:p-4 lg:order-2",
                            CASE_CARD_HEIGHT,
                        )}>
                        <div className="flex shrink-0 items-center gap-3">
                            <ColleagueAvatar initials={scenario.colleague.initials} />
                            <div className="min-w-0 flex-1">
                                <p className="text-gm-ink truncate leading-tight font-semibold">{name}</p>
                                <p className="text-gm-ink-dim truncate text-sm">{t(scenario.colleague.roleKey)}</p>
                            </div>
                        </div>

                        <GoalList
                            key={sim.attempt}
                            name={name}
                            goals={sim.goals}
                            bonusKey={scenario.bonus.labelKey}
                            defaultOpen={roomForGoals}
                            className="shrink-0"
                        />

                        <div
                            role="tablist"
                            aria-label={t("sim.laptopOf").replace("{name}", name)}
                            className="gm-inset flex shrink-0 gap-1 p-1">
                            {tabs.map(({ id, icon: Icon, label }) => (
                                <button
                                    key={id}
                                    ref={element => {
                                        tabRefs.current[id] = element;
                                    }}
                                    type="button"
                                    role="tab"
                                    id={`sim-tab-${id}`}
                                    aria-selected={panel === id}
                                    aria-controls={`sim-panel-${id}`}
                                    tabIndex={panel === id ? 0 : -1}
                                    onClick={() => setPanel(id)}
                                    onKeyDown={onTabKeyDown}
                                    className={cn(
                                        TAB_CLASS,
                                        panel === id
                                            ? "bg-gm-grape text-gm-ink"
                                            : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep",
                                    )}>
                                    {/* Below 360px the three labels need the icons' room. */}
                                    <Icon className="h-4 w-4 shrink-0 max-[359px]:hidden" aria-hidden="true" />
                                    <span className="truncate">{label}</span>
                                    {id === "chat" && unread > 0 && (
                                        <span className="bg-gm-ink text-gm-void ms-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-bold tabular-nums">
                                            {unread}
                                            <span className="sr-only"> {t("sim.unread")}</span>
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Always mounted: the conversation keeps its place while the graph is open. */}
                        <div
                            role="tabpanel"
                            id="sim-panel-chat"
                            aria-labelledby="sim-tab-chat"
                            hidden={panel !== "chat"}
                            className="flex min-h-0 flex-1 flex-col gap-2.5 [&[hidden]]:hidden">
                            <ChatThread
                                scenario={scenario}
                                items={sim.chat}
                                typing={sim.typing}
                                textOf={sim.textOf}
                                reducedMotion={sim.reducedMotion}
                                active={panel === "chat"}
                                className="flex-1"
                            />

                            <div ref={actionsRef} className="border-gm-line shrink-0 border-t-2 pt-2.5">
                                {sim.shown === "playing" ? (
                                    <div className="flex items-center gap-2">
                                        {remainingQuestions.length > 0 && (
                                            <QuickReplies label={t("sim.ask").replace("{name}", name)}>
                                                {remainingQuestions.map((question, index) => (
                                                    <button
                                                        key={question.id}
                                                        type="button"
                                                        data-sim-action
                                                        className={QUICK_REPLY_CLASS}
                                                        onClick={() => ask(question.id, index)}>
                                                        <ChatText text={t(question.askKey)} />
                                                    </button>
                                                ))}
                                            </QuickReplies>
                                        )}
                                        {/* Outside the scrolling row, so the hint is always in reach. */}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            data-sim-action
                                            aria-disabled={!sim.hintAvailable}
                                            onClick={() => sim.hintAvailable && sim.takeHint()}
                                            title={
                                                sim.hintAvailable && sim.hintsUsed === 0 ? t("sim.hintCost") : undefined
                                            }
                                            className="aria-disabled:border-gm-line aria-disabled:bg-gm-deep aria-disabled:text-gm-ink-dim aria-disabled:hover:border-gm-line ms-auto shrink-0 aria-disabled:cursor-not-allowed aria-disabled:shadow-none aria-disabled:hover:translate-y-0">
                                            <Lightbulb
                                                className={cn(
                                                    "h-4 w-4",
                                                    sim.hintAvailable ? "text-gm-gold" : "text-gm-ink-dim",
                                                )}
                                                aria-hidden="true"
                                            />
                                            {!sim.hintAvailable ? (
                                                t("sim.hintNone")
                                            ) : sim.hintsUsed > 0 ? (
                                                // The star is already spent; more hints cost nothing more.
                                                t("sim.hintMore")
                                            ) : (
                                                <>
                                                    {t("sim.hint")}
                                                    {/* Spelled out where there is room; on a phone, a minus star. */}
                                                    <span className="text-gm-ink-dim hidden text-xs font-normal sm:inline">
                                                        · {t("sim.hintCostShort")}
                                                    </span>
                                                    <span className="text-gm-ink-dim inline-flex items-center text-xs font-semibold tabular-nums sm:hidden">
                                                        <span aria-hidden="true">−1</span>
                                                        <Star
                                                            className="fill-gm-gold text-gm-gold-edge ms-px h-3 w-3"
                                                            strokeWidth={2.25}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="sr-only">{t("sim.hintCostShort")}</span>
                                                    </span>
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                ) : sim.shown === "solved" && sim.result ? (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                        <span className="flex items-center gap-0.5" aria-hidden="true">
                                            {[0, 1, 2].map(i => (
                                                <Star
                                                    key={i}
                                                    className={cn(
                                                        "h-5 w-5",
                                                        i < sim.result!.stars.total
                                                            ? "fill-gm-gold text-gm-gold-edge"
                                                            : "text-gm-line",
                                                    )}
                                                    strokeWidth={2.25}
                                                />
                                            ))}
                                        </span>
                                        <p className="text-gm-ink text-sm font-semibold">
                                            {t("sim.solvedBanner")}
                                            <span className="sr-only">
                                                {" "}
                                                {t("sim.starsOutOf").replace("{n}", String(sim.result.stars.total))}
                                            </span>
                                        </p>
                                        <Button
                                            ref={verdictButtonRef}
                                            size="sm"
                                            className="ms-auto"
                                            onClick={sim.openVerdict}>
                                            {t("sim.showDebrief")}
                                        </Button>
                                    </div>
                                ) : sim.shown === "failed" ? (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                        <TriangleAlert className="text-gm-coral h-5 w-5 shrink-0" aria-hidden="true" />
                                        <p className="text-gm-ink min-w-0 flex-1 text-sm font-semibold">
                                            {t("sim.failedBanner")}
                                        </p>
                                        <div className="ms-auto flex gap-2">
                                            <Button
                                                ref={verdictButtonRef}
                                                variant="ghost"
                                                size="sm"
                                                onClick={sim.openVerdict}>
                                                {t("sim.showWhy")}
                                            </Button>
                                            <Button size="sm" onClick={restart}>
                                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                                {t("sim.tryAgain")}
                                            </Button>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Every panel is in the page, so each tab's aria-controls points somewhere; the
                            graph and the file list only fill theirs while they are shown. */}
                        <div
                            role="tabpanel"
                            id="sim-panel-graph"
                            aria-labelledby="sim-tab-graph"
                            hidden={panel !== "graph"}
                            className="flex min-h-0 flex-1 flex-col [&[hidden]]:hidden">
                            {panel === "graph" && (
                                <LevelVisualizer
                                    className="min-h-0 flex-1"
                                    realAuthors
                                    showRemoteRefs
                                    followHead
                                    compactToolbar
                                />
                            )}
                        </div>

                        <div
                            role="tabpanel"
                            id="sim-panel-files"
                            aria-labelledby="sim-tab-files"
                            hidden={panel !== "files"}
                            className="gm-scroll min-h-0 flex-1 overflow-y-auto [&[hidden]]:hidden">
                            {panel === "files" && (
                                <>
                                    <p className="text-gm-ink-dim mb-2 text-sm">{t("sim.files.hint")}</p>
                                    <FileList
                                        files={sim.context.getEditableFiles()}
                                        statusOf={path => workingTree[path.replace(/^\//, "")]}
                                        conflicted={sim.session.gitRepository.getUnmergedPaths()}
                                        onEdit={sim.openFileEditor}
                                    />
                                </>
                            )}
                        </div>
                    </section>

                    {/* Stacked on a phone, the conversation is a screen away from the terminal: its
                        newest line rides along under the navigation bar while you type, one tap from
                        the full chat. */}
                    {lastWord && (
                        <div className="gm-inset sticky top-[calc(4rem+2px)] z-20 order-2 flex min-w-0 items-center gap-2.5 px-3 py-2 lg:hidden">
                            <p
                                className="text-gm-ink-soft line-clamp-2 min-w-0 flex-1 text-sm leading-snug"
                                aria-hidden="true">
                                {typingName ? (
                                    <span className="text-gm-ink-dim">
                                        {t("sim.typing").replace("{name}", typingName)}
                                    </span>
                                ) : (
                                    <>
                                        {lastWord.from !== "system" && (
                                            <span className="text-gm-ink font-semibold">
                                                {lastWord.from === "teammate" && lastWord.who
                                                    ? (scenario.teammates?.[lastWord.who]?.name ?? name)
                                                    : name}
                                                :{" "}
                                            </span>
                                        )}
                                        <ChatText text={sim.textOf(lastWord)} />
                                    </>
                                )}
                            </p>
                            <Button variant="ghost" size="sm" className="shrink-0" onClick={showChat}>
                                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                                {t("sim.toChat")}
                            </Button>
                        </div>
                    )}

                    <div className={cn("order-3 min-w-0 lg:order-1", CASE_TERMINAL_HEIGHT)}>
                        <Terminal
                            key={sim.attempt}
                            className="h-full"
                            sessionPath={`~/${scenario.repoName}`}
                            syncCounts="tracking"
                            autoFocus={sideBySide}
                            resetLabel={t("sim.restart")}
                            onResetClick={() => setConfirmRestart(true)}
                        />
                    </div>
                </div>

                <FileEditor
                    isOpen={sim.editor.open}
                    onClose={sim.closeEditor}
                    fileName={sim.editor.name}
                    initialContent={sim.editor.content}
                    mergetool={sim.editor.mergetool}
                />
                <CommitDialog />
                <PatchDialog />
            </div>

            <VerdictDialog
                scenario={scenario}
                open={sim.verdictOpen}
                onOpenChange={open => (open ? sim.openVerdict() : sim.closeVerdict())}
                result={sim.result}
                failure={sim.failure}
                next={next}
                onRestart={restart}
                returnFocusRef={verdictButtonRef}
            />

            <Dialog open={confirmRestart} onOpenChange={setConfirmRestart}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t("sim.restartTitle")}</DialogTitle>
                        <DialogDescription>{t("sim.restartBody").replace("{name}", name)}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setConfirmRestart(false)}>
                            {t("sim.cancel")}
                        </Button>
                        <Button onClick={restart}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            {t("sim.restart")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </GameContextOverride>
    );
}
