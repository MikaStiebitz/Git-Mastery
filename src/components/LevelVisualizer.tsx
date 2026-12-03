"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
    ArrowRight,
    FilePen,
    GitBranch,
    GitCommit,
    GitCommitHorizontal,
    Hand,
    Lightbulb,
    LocateFixed,
    Lock,
    Maximize2,
    Plus,
    Sparkles,
    ZoomIn,
    ZoomOut,
} from "lucide-react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { Button } from "~/components/ui/button";
import { takeSnapshot, snapshotSignature } from "~/lib/graph/snapshot";
import { diffSnapshots } from "~/lib/graph/diff";
import { commitLabel, explainStep } from "~/lib/graph/explain";
import { layoutGraph } from "~/lib/graph/layout";
import { branchRole } from "~/lib/graph/legend";
import {
    branchActions,
    commitActions,
    fillName,
    gestureActions,
    headActions,
    isValidRefName,
    type ActionContext,
} from "~/lib/graph/gestures";
import type { CommitInfo, GraphAction, GraphLayout, GraphStep, LaneRole, RepoSnapshot } from "~/lib/graph/types";
import { gestureFor, historyOf } from "~/lib/graph/drop";
import {
    hasWork,
    inspectActions,
    isValidFileName,
    startActions,
    unstagedPaths,
    workspaceActions,
    type WorkContext,
} from "~/lib/graph/workActions";
import { resolvePath } from "~/lib/utils";
import { getCard, getLevelHand, getSlotSuggestions } from "~/lib/visualCards";
import {
    GraphCanvas,
    ROLE_STYLE,
    cardDropProps,
    type CanvasLabels,
    type DragSource,
    type DropKey,
} from "~/components/graph/GraphCanvas";
import { buildScene, type Scene } from "~/components/graph/scene";
import { useSceneMotion } from "~/components/graph/useSceneMotion";
import { useExplainPreference, useMonoCharWidth, usePrefersReducedMotion } from "~/components/graph/hooks";
import { ExplainPanel, type ExplainLookup } from "~/components/graph/ExplainPanel";
import {
    ActionList,
    ActionPanel,
    type ActionMenu,
    type ActionRunner,
    type NameKind,
    type NameProblem,
} from "~/components/graph/ActionPanel";
import { DragGhost, useGraphDrag } from "~/components/graph/useGraphDrag";
import { countKey, fmt } from "~/components/graph/format";
import { WorkFiles } from "~/components/graph/WorkFiles";

/** Something on the graph a card can be played onto. */
export type GraphPick = { type: "commit"; id: string } | { type: "branch"; name: string };

/**
 * While a card in visual mode waits for a commit or a branch, the graph turns into a target:
 * the things that can be picked get a dashed cyan ring, and tapping or dropping a card on one
 * hands it to `onPick` instead of opening the action sheet.
 */
export interface GraphPickTargets {
    commits: boolean;
    branches: boolean;
    onPick: (target: GraphPick) => void;
}

interface LevelVisualizerProps {
    /** Optional height cap for the scrollable graph area */
    className?: string;
    /** Turns commits and/or branches into card targets; null for the normal, browsable graph. */
    pickTargets?: GraphPickTargets | null;
    /** Drops the interaction footer, for hosts that explain the interaction themselves. */
    hideHint?: boolean;
    /**
     * Whether the graph can change the repository: drag and drop, the action sheets and the quick
     * actions. Off (a teacher's choice for a class session), the graph still animates and explains
     * every command, and a tap shows what a commit or a label is, without anything to run.
     * Card picking in visual mode is not affected.
     */
    interactive?: boolean;
    /**
     * Id of the text description of this graph (GraphTextDescription). A page with two graphs gives
     * each its own id.
     */
    describedBy?: string;
}

/** What the action sheet is open for. Rebuilt from the live repository on every render. */
type MenuState =
    | { kind: "commit"; id: string }
    | { kind: "branch"; name: string }
    | { kind: "head" }
    | { kind: "draft" }
    | { kind: "drop"; source: DragSource; target: DropKey; actions: GraphAction[] };

const ZOOM_MIN = 0.45;
const ZOOM_MAX = 1.6;
const ZOOM_STEP = 0.15;
const AUTO_FIT_MIN = 0.85;
const clampZoom = (zoom: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));

/**
 * Steps whose transition the player has already watched. The graph tab unmounts while the
 * challenge is shown; coming back to it replays the last command once, never twice.
 */
const playedSteps = new WeakSet<GraphStep>();

function layoutOf(snapshot: RepoSnapshot, extra: Record<string, CommitInfo> = {}): GraphLayout {
    return layoutGraph({
        commits: { ...extra, ...snapshot.commits },
        branches: snapshot.branches,
        remoteBranches: snapshot.remoteBranches,
        tags: snapshot.tags,
        head: snapshot.head,
        ghosts: new Set(Object.keys(extra)),
        // The working directory gets a node above HEAD as soon as it holds any change.
        draft: snapshot.initialized && hasWork(snapshot),
    });
}

/** Names offered for a new file when the level suggests none. */
const FILE_NAME_IDEAS = ["README.md", "index.html", "app.js", "notes.txt"];

/**
 * The living commit graph of a level. After every command it moves from the old state to the
 * new one, and explain mode says in one sentence what happened. HEAD, branch labels and commits
 * can be dragged; every drop and every menu entry runs a real Git command through the terminal,
 * so a beginner can work with the picture and still learns the words.
 */
export function LevelVisualizer({
    className = "",
    pickTargets = null,
    hideHint = false,
    interactive = true,
    describedBy = "graph-text-description",
}: LevelVisualizerProps) {
    const {
        fileSystem,
        gitRepository,
        commandProcessor,
        terminalOutput,
        currentStage,
        currentLevel,
        graphStep,
        handleCommand,
        levelManager,
    } = useGameContext();
    const { t, language } = useLanguage();
    const reducedMotion = usePrefersReducedMotion();
    const charW = useMonoCharWidth();
    const [explainOn, setExplainOn] = useExplainPreference();

    const scrollerRef = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = useState(1);
    const [view, setView] = useState<"before" | "after">("after");
    const [menu, setMenu] = useState<MenuState | null>(null);
    const [highlightBranch, setHighlightBranch] = useState<string | null>(null);
    const [focus, setFocus] = useState<string | null>(null);
    const [replays, setReplays] = useState(0);
    // A quick action replaces the list it was in (git init → create a file): the keyboard follows.
    const [quickRan, setQuickRan] = useState(false);
    const menuTrigger = useRef<HTMLElement | null>(null);

    // ── The repository and the last step ────────────────────────────────────────────────────
    const refreshKey = `${currentStage}-${currentLevel}-${terminalOutput.length}-${graphStep?.id ?? 0}`;
    const snapshot = useMemo(
        () => takeSnapshot(gitRepository),
        // refreshKey changes whenever the repository can have changed.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [gitRepository, refreshKey],
    );
    const signature = useMemo(() => snapshotSignature(snapshot), [snapshot]);
    const stepSignature = useMemo(() => (graphStep ? snapshotSignature(graphStep.after) : null), [graphStep]);
    // A step explains the graph only while the repository is still in the state it left behind.
    const step = graphStep && stepSignature === signature ? graphStep : null;

    const story = useMemo(() => {
        if (!step) return null;
        const diff = diffSnapshots(step.before, step.after);
        const explanation = explainStep({
            before: step.before,
            after: step.after,
            diff,
            command: step.command,
            failed: step.failed,
        });
        return { diff, explanation };
    }, [step]);

    const level = useMemo(
        () => levelManager.getLevel(currentStage, currentLevel, t),
        // Only the level's commands matter here, and they do not depend on the language.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [levelManager, currentStage, currentLevel],
    );
    const levelCards = useMemo(() => new Set(level ? getLevelHand(level).map(card => card.id) : []), [level]);
    const ctx = useMemo<ActionContext>(() => ({ snapshot, levelCards }), [snapshot, levelCards]);
    const workCtx = useMemo<WorkContext>(() => {
        const cloneCard = getCard("clone");
        const cloneUrl =
            levelCards.has("clone") && cloneCard ? (getSlotSuggestions(level ?? null, cloneCard, 0)[0] ?? null) : null;
        // After `git clone` the terminal still sits in the folder above the new repository.
        const root = gitRepository.getRepositoryRoot();
        const cwd = commandProcessor.getCurrentDirectory();
        let enterPath: string | null = null;
        if (snapshot.initialized && root && !gitRepository.isInRepository(cwd)) {
            const base = cwd === "/" ? "/" : `${cwd}/`;
            enterPath = root.startsWith(base) ? root.slice(base.length) : root;
        }
        return { snapshot, levelCards, cloneUrl, enterPath };
        // refreshKey (through snapshot) follows every command, including `cd`.
    }, [snapshot, levelCards, level, gitRepository, commandProcessor]);

    // ── Scenes: the state now (with what the last step left behind), and the state before ─────
    const annotate = explainOn && story !== null && step !== null;
    const after = useMemo(() => {
        const extra: Record<string, CommitInfo> = {};
        if (annotate && step && story) {
            for (const id of story.diff.lost) {
                const commit = step.before.commits[id];
                if (commit && !snapshot.commits[id]) extra[id] = commit;
            }
        }
        const layout = layoutOf(snapshot, extra);
        const scene = buildScene({
            layout,
            snapshot,
            extraCommits: extra,
            annotations:
                annotate && step && story
                    ? { diff: story.diff, explanation: story.explanation, before: step.before }
                    : null,
            charW,
            label: commitLabel,
        });
        return { layout, scene };
    }, [snapshot, step, story, annotate, charW]);

    const before = useMemo(() => {
        if (!step || !step.before.initialized) return null;
        const layout = layoutOf(step.before);
        return { layout, scene: buildScene({ layout, snapshot: step.before, charW, label: commitLabel }) };
    }, [step, charW]);

    const showingBefore = view === "before" && before !== null && annotate;
    const displayed: Scene = showingBefore ? before.scene : after.scene;
    const motion = useSceneMotion(displayed, reducedMotion);

    // A new step shows its result, closes whatever menu was open and forgets the old focus.
    useEffect(() => {
        setView("after");
        setMenu(null);
        setFocus(null);
    }, [graphStep?.id]);

    // Coming back to the graph replays the step the player has not watched yet, once.
    const mountedRef = useRef(false);
    useEffect(() => {
        const firstRun = !mountedRef.current;
        mountedRef.current = true;
        if (!step || playedSteps.has(step)) return;
        playedSteps.add(step);
        if (firstRun && before && !reducedMotion) {
            motion.replay(before.scene);
            setReplays(n => n + 1);
        }
        // Runs per step; `before` and `motion` belong to that step.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    const replay = () => {
        if (!before) return;
        setView("after");
        motion.replay(before.scene);
        setReplays(n => n + 1);
    };

    // ── Labels ───────────────────────────────────────────────────────────────────────────────
    const labelOf = useCallback(
        (id: string) => {
            const commit = snapshot.commits[id] ?? step?.before.commits[id];
            return commit ? commitLabel(commit) : id.slice(0, 7);
        },
        [snapshot, step],
    );

    const lookup: ExplainLookup = {
        label: labelOf,
        role: (id: string): LaneRole => {
            const placed = after.layout.commits[id];
            if (placed && !placed.ghost) return placed.role;
            return before?.layout.commits[id]?.role ?? placed?.role ?? "detached";
        },
    };

    // The working directory node: the next commit once something is staged, plain edits before.
    const stagedCount = snapshot.work.staged.length;
    const unstagedList = unstagedPaths(snapshot);
    const unstagedCount = unstagedList.length;
    const onlyNewFiles = unstagedList.every(path => snapshot.work.untracked.includes(path));
    const conflictCount = snapshot.work.conflicted.length;
    const draftReady = stagedCount > 0;
    const workTitle = t(draftReady ? "graph.draft.title" : "graph.work.title");
    const workDetail = [
        draftReady
            ? fmt(t(countKey("graph.draft.detail", stagedCount)), { count: stagedCount })
            : unstagedCount > 0
              ? fmt(t(countKey(onlyNewFiles ? "graph.work.detailNew" : "graph.work.detail", unstagedCount)), {
                    count: unstagedCount,
                })
              : null,
        draftReady && unstagedCount > 0
            ? fmt(t(countKey("graph.work.alsoChanged", unstagedCount)), { count: unstagedCount })
            : null,
        conflictCount > 0 ? fmt(t(countKey("graph.work.conflicted", conflictCount)), { count: conflictCount }) : null,
    ]
        .filter(Boolean)
        .join(" · ");
    const labels: CanvasLabels = {
        commit: node => {
            if (node.kind === "draft") return `${workTitle}: ${workDetail}`;
            const text = fmt(t(node.ghost ? "graph.canvas.ghostCommit" : "graph.canvas.commit"), {
                label: node.label,
                sha: node.commit?.shortId ?? "",
                message: node.commit?.message ?? "",
            });
            return node.head ? `${text}, HEAD` : text;
        },
        pill: pill => {
            if (pill.ghost) return fmt(t("graph.canvas.wasHere"), { name: pill.kind === "head" ? "HEAD" : pill.name });
            const at = labelOf(pill.commitId);
            if (pill.kind === "head") {
                return pill.detached
                    ? fmt(t("graph.canvas.headAt"), { commit: at })
                    : fmt(t("graph.canvas.headOn"), {
                          branch: snapshot.head.kind === "branch" ? snapshot.head.name : "",
                      });
            }
            return fmt(t(`graph.canvas.${pill.kind}`), { name: pill.name, commit: at });
        },
        draftTitle: workTitle,
        draftDetail: workDetail,
        draftReady,
        unreachable: t("graph.chip.unreachable"),
        copyOf: label => fmt(t("graph.canvas.copyOf"), { label }),
        newMark: t("graph.canvas.new"),
    };

    // ── Menus ────────────────────────────────────────────────────────────────────────────────
    const openMenu = (next: MenuState) => {
        // Escape hands the focus back to what opened the menu, unless that was the menu itself.
        const active = document.activeElement;
        if (active instanceof HTMLElement && !active.closest("[data-testid=graph-actions]"))
            menuTrigger.current = active;
        setMenu(next);
    };
    const closeMenu = (restoreFocus = true) => {
        setMenu(null);
        if (restoreFocus) menuTrigger.current?.focus({ preventScroll: true });
        menuTrigger.current = null;
    };
    const run = (command: string) => {
        closeMenu(false);
        handleCommand(command);
    };

    const pickCommits = pickTargets?.commits ?? false;
    const pickBranches = pickTargets?.branches ?? false;
    const picking = pickCommits || pickBranches;

    // A picking session is no time for an open menu or a dimmed graph.
    useEffect(() => {
        if (!picking) return;
        setMenu(null);
        setHighlightBranch(null);
    }, [picking]);

    // Menus and filters about things that no longer exist close by themselves.
    useEffect(() => {
        if (menu?.kind === "commit" && !snapshot.commits[menu.id]) setMenu(null);
        if (menu?.kind === "branch" && !snapshot.branches[menu.name]) setMenu(null);
        if (menu?.kind === "draft" && !hasWork(snapshot)) setMenu(null);
        if (highlightBranch && !snapshot.branches[highlightBranch]) setHighlightBranch(null);
    }, [snapshot, menu, highlightBranch]);

    const activateCommit = (id: string) => {
        if (pickCommits) return pickTargets?.onPick({ type: "commit", id });
        if (menu?.kind === "commit" && menu.id === id) return closeMenu(false);
        openMenu({ kind: "commit", id });
    };
    const activateBranchPill = (name: string) => {
        if (pickBranches) return pickTargets?.onPick({ type: "branch", name });
        if (menu?.kind === "branch" && menu.name === name) return closeMenu(false);
        openMenu({ kind: "branch", name });
    };
    const activateBranchChip = (name: string) => {
        if (pickBranches) return pickTargets?.onPick({ type: "branch", name });
        setHighlightBranch(highlightBranch === name ? null : name);
    };

    const fileExists = (name: string) => {
        const path = resolvePath(name, commandProcessor.getCurrentDirectory());
        return fileSystem.getFileContents(path) !== null || fileSystem.getDirectoryContents(path) !== null;
    };
    const checkName = (kind: NameKind, name: string): NameProblem => {
        if (kind === "fileName") {
            if (!isValidFileName(name)) return "invalid";
            return fileExists(name) ? "taken" : null;
        }
        if (!isValidRefName(name)) return "invalid";
        if (kind === "branchName" ? snapshot.branches[name] : snapshot.tags[name]) return "taken";
        return null;
    };
    const nameSuggestions = (kind: NameKind): string[] => {
        if (kind === "fileName") {
            const card = getCard("edit");
            const fromLevel = card ? getSlotSuggestions(level ?? null, card, 0) : [];
            return [...new Set([...fromLevel, ...FILE_NAME_IDEAS])]
                .filter(name => isValidFileName(name) && !fileExists(name))
                .slice(0, 3);
        }
        const cardIds =
            kind === "branchName" ? ["branch-create", "switch-create", "checkout-create"] : ["tag", "tag-annotated"];
        const taken = kind === "branchName" ? snapshot.branches : snapshot.tags;
        const all = cardIds.flatMap(id => {
            const card = getCard(id);
            return card ? getSlotSuggestions(level ?? null, card, 0) : [];
        });
        return [...new Set(all)].filter(name => !taken[name] && isValidRefName(name)).slice(0, 4);
    };

    const highlightName = menu?.kind === "branch" ? menu.name : highlightBranch;
    const highlightSet = useMemo(
        () => (highlightName ? historyOf(snapshot.commits, snapshot.branches[highlightName]) : null),
        [highlightName, snapshot],
    );

    // ── Drag and drop ────────────────────────────────────────────────────────────────────────
    const validTargets = (source: DragSource): ReadonlySet<DropKey> => {
        const valid = new Set<DropKey>();
        const candidates: DropKey[] = [
            "head",
            ...Object.keys(snapshot.commits).map(id => `commit:${id}` as DropKey),
            ...Object.keys(snapshot.branches).map(name => `branch:${name}` as DropKey),
        ];
        for (const key of candidates) {
            const gesture = gestureFor(source, key, snapshot);
            if (gesture && gestureActions(gesture, ctx).length > 0) valid.add(key);
        }
        return valid;
    };
    const dropActions = (source: DragSource, target: DropKey): GraphAction[] => {
        const gesture = gestureFor(source, target, snapshot);
        return gesture ? gestureActions(gesture, ctx) : [];
    };
    const onDrop = (source: DragSource, target: DropKey) => {
        const actions = dropActions(source, target);
        const only = actions[0];
        if (actions.length === 1 && only && !only.danger && !only.needs) {
            run(only.command);
            return;
        }
        if (actions.length > 0) openMenu({ kind: "drop", source, target, actions });
    };
    const {
        drag,
        start: startDrag,
        ghostRef,
    } = useGraphDrag({
        enabled: interactive && !picking && snapshot.initialized,
        scroller: scrollerRef,
        validTargets,
        onDrop,
    });

    // ── Zoom and scrolling ───────────────────────────────────────────────────────────────────
    const sceneWidth = after.scene.width;
    const autoFitted = useRef(false);
    useEffect(() => {
        const el = scrollerRef.current;
        if (autoFitted.current || !el || sceneWidth === 0) return;
        if (sceneWidth > el.clientWidth) {
            autoFitted.current = true;
            // Shrink a little to show more, never so far that labels become hard to read: long
            // commit messages can scroll sideways instead.
            setZoom(Math.max(AUTO_FIT_MIN, clampZoom((el.clientWidth - 16) / sceneWidth)));
        }
    }, [sceneWidth]);
    const fitToView = () => {
        const el = scrollerRef.current;
        if (!el || sceneWidth === 0) return;
        setZoom(clampZoom(Math.min(1, (el.clientWidth - 16) / sceneWidth)));
    };

    // Keep where the action is in view: the next-commit slot, or HEAD.
    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        const nodes = [...after.scene.nodes.values()];
        const target = nodes.find(node => node.kind === "draft") ?? nodes.find(node => node.head);
        if (!target) return;
        const y = target.y * zoom;
        const margin = 48;
        if (y < el.scrollTop + margin || y > el.scrollTop + el.clientHeight - margin) {
            el.scrollTo({ top: Math.max(0, y - el.clientHeight / 2), behavior: reducedMotion ? "auto" : "smooth" });
        }
        // Only when a step lands; scrolling by hand afterwards is the player's business.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [graphStep?.id, after.scene.height > 0]);

    // An open sheet covers the lower part of the canvas. Leave room below the graph and bring
    // what the sheet is about into the part that stays visible.
    const [sheetRoom, setSheetRoom] = useState(0);
    useEffect(() => {
        const el = scrollerRef.current;
        if (!el || !menu) {
            setSheetRoom(0);
            return;
        }
        const room = Math.round(Math.min(el.clientHeight * 0.7, 416));
        setSheetRoom(room);
        const nodes = [...after.scene.nodes.values()];
        const focusId =
            menu.kind === "commit"
                ? menu.id
                : menu.kind === "branch"
                  ? snapshot.branches[menu.name]
                  : menu.kind === "draft"
                    ? "draft"
                    : menu.kind === "head"
                      ? nodes.find(node => node.head)?.id
                      : menu.target.startsWith("commit:")
                        ? menu.target.slice("commit:".length)
                        : undefined;
        const node = focusId ? after.scene.nodes.get(`n:${focusId}`) : undefined;
        if (!node) return;
        const y = node.y * zoom;
        if (y < el.scrollTop + 24 || y > el.scrollTop + el.clientHeight - room - 24) {
            const top = Math.max(0, y - 48);
            requestAnimationFrame(() => el.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" }));
        }
        // Only when a menu opens or closes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [menu]);

    // ── Rendering helpers ────────────────────────────────────────────────────────────────────
    const currentBranch = snapshot.head.kind === "branch" ? snapshot.head.name : null;
    const commitCount = Object.keys(snapshot.commits).length;
    const hasDraft = after.layout.draft !== null;
    const isEmpty = !snapshot.initialized || (commitCount === 0 && !hasDraft);

    const refChip = (kind: "branch" | "head", name: string) => {
        if (kind === "head") {
            return (
                <span className="border-gm-lime-edge bg-gm-lime text-gm-void inline-flex h-[22px] items-center rounded-full border-2 px-2 [font-family:var(--font-code)] text-[11px] font-bold">
                    HEAD
                </span>
            );
        }
        const role = ROLE_STYLE[branchRole(name)];
        return (
            <span
                className="inline-flex h-[22px] max-w-[18ch] items-center gap-1 rounded-full border-2 px-2 [font-family:var(--font-code)] text-[11px] font-semibold"
                style={{ borderColor: role.edge, background: role.fill, color: role.ink }}>
                <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{name}</span>
            </span>
        );
    };
    const commitChip = (id: string) => (
        <span className="border-gm-line bg-gm-night text-gm-ink inline-flex h-[22px] items-center rounded-full border-2 px-2 [font-family:var(--font-code)] text-[11px] font-bold">
            {labelOf(id)}
        </span>
    );
    const sourceChip = (source: DragSource) =>
        source.type === "head"
            ? refChip("head", "HEAD")
            : source.type === "branch"
              ? refChip("branch", source.name)
              : commitChip(source.id);
    const targetChip = (target: DropKey) =>
        target === "head"
            ? refChip("head", "HEAD")
            : target.startsWith("commit:")
              ? commitChip(target.slice("commit:".length))
              : refChip("branch", target.slice("branch:".length));

    const actionMenu = ((): ActionMenu | null => {
        if (!menu) return null;
        switch (menu.kind) {
            case "commit": {
                const commit = snapshot.commits[menu.id];
                if (!commit) return null;
                const refsHere = [
                    ...Object.entries(snapshot.branches)
                        .filter(([, id]) => id === commit.id)
                        .map(([name]) => refChip("branch", name)),
                    ...Object.entries(snapshot.tags)
                        .filter(([, id]) => id === commit.id)
                        .map(([name]) => (
                            <span className="border-gm-ink-dim bg-gm-deep text-gm-ink inline-flex h-[22px] items-center rounded-[6px] border-2 px-2 [font-family:var(--font-code)] text-[11px] font-semibold">
                                {name}
                            </span>
                        )),
                ];
                return {
                    key: `commit:${commit.id}`,
                    icon: GitCommitHorizontal,
                    tone: "grape",
                    title: (
                        <>
                            <span className="[font-family:var(--font-code)]">{commitLabel(commit)}</span>
                            <span className="text-gm-ink-dim [font-family:var(--font-code)] text-[11px] font-normal">
                                {commit.shortId}
                            </span>
                            {snapshot.head.id === commit.id && refChip("head", "HEAD")}
                            {commit.isMerge && (
                                <span className="gm-chip border-gm-grape-hi text-gm-ink-soft py-0 text-[10px]">
                                    {t("graph.menu.mergeCommit")}
                                </span>
                            )}
                        </>
                    ),
                    subtitle: <span className="text-gm-ink">{commit.message}</span>,
                    details: (
                        <>
                            <p className="text-gm-ink-dim mt-0.5 text-[11px]">
                                {commit.author} · {new Date(commit.timestamp).toLocaleString(language)}
                            </p>
                            {refsHere.length > 0 && (
                                <ul className="mt-1.5 flex flex-wrap gap-1">
                                    {refsHere.map((chip, i) => (
                                        <li key={i}>{chip}</li>
                                    ))}
                                </ul>
                            )}
                        </>
                    ),
                    actions: commitActions(commit.id, ctx),
                };
            }
            case "branch": {
                const tip = snapshot.branches[menu.name];
                if (!tip) return null;
                const role = branchRole(menu.name);
                return {
                    key: `branch:${menu.name}`,
                    icon: GitBranch,
                    tone: role === "main" ? "grape" : role === "fix" ? "coral" : "cyan",
                    title: refChip("branch", menu.name),
                    subtitle: fmt(t(menu.name === currentBranch ? "graph.menu.branchCurrent" : "graph.menu.branchAt"), {
                        commit: labelOf(tip),
                    }),
                    actions: branchActions(menu.name, ctx),
                };
            }
            case "head":
                return {
                    key: "head",
                    icon: LocateFixed,
                    tone: "lime",
                    title: refChip("head", "HEAD"),
                    subtitle:
                        snapshot.head.kind === "branch"
                            ? fmt(t("graph.menu.headOn"), { branch: snapshot.head.name })
                            : fmt(t("graph.menu.headDetached"), { commit: labelOf(snapshot.head.id) }),
                    actions: [...headActions(ctx), ...inspectActions(workCtx)],
                };
            case "draft":
                return {
                    key: "draft",
                    icon: draftReady ? Plus : FilePen,
                    tone: draftReady ? "lime" : "grape",
                    title: workTitle,
                    subtitle: workDetail,
                    details: <WorkFiles snapshot={snapshot} t={t} />,
                    actions: workspaceActions(workCtx),
                };
            case "drop":
                return {
                    key: `drop:${JSON.stringify(menu.source)}>${menu.target}`,
                    icon: Hand,
                    tone: "cyan",
                    title: (
                        <>
                            {sourceChip(menu.source)}
                            <ArrowRight className="text-gm-ink-dim h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                            {targetChip(menu.target)}
                        </>
                    ),
                    subtitle: t("graph.menu.dropHint"),
                    actions: menu.actions,
                };
        }
    })();

    // Read-only graph: a tap still says what something is, with nothing to run.
    const sheet: ActionMenu | null =
        actionMenu && !interactive ? { ...actionMenu, actions: [], emptyText: t("graph.menu.locked") } : actionMenu;
    const runner: ActionRunner = {
        t,
        onRun: (_, command) => run(command),
        checkName,
        suggestions: nameSuggestions,
        fillName,
    };

    // What a drop right here would do, shown under the pointer while dragging.
    const dragPreview: ReactNode = (() => {
        if (!drag) return null;
        let line: ReactNode = <span className="text-gm-ink-soft">{t("graph.drag.hint")}</span>;
        if (drag.over && drag.valid.has(drag.over)) {
            const actions = dropActions(drag.source, drag.over);
            const first = actions[0];
            if (first && actions.length === 1 && !first.danger && !first.needs) {
                line = (
                    <>
                        <span className="text-gm-ink font-semibold">{fmt(t(first.labelKey), first.params)}</span>
                        <code className="text-gm-lime [font-family:var(--font-code)] text-[11px]">
                            $ {first.command}
                        </code>
                    </>
                );
            } else if (first) {
                line = (
                    <span className="text-gm-ink font-semibold">
                        {fmt(t(countKey("graph.drag.choices", actions.length)), { count: actions.length })}
                    </span>
                );
            }
        } else if (drag.over) {
            line = <span className="text-gm-ink-dim">{t("graph.drag.notHere")}</span>;
        }
        return (
            <DragGhost ghostRef={ghostRef}>
                <div className="scale-110 shadow-[0_4px_0_var(--color-gm-void)]">{sourceChip(drag.source)}</div>
                <div className="border-gm-line bg-gm-deep flex max-w-[16rem] flex-col items-center gap-0.5 rounded-[0.8rem] border-2 px-2.5 py-1.5 text-center text-xs shadow-[0_3px_0_var(--color-gm-void)]">
                    {line}
                </div>
            </DragGhost>
        );
    })();

    const explainPanel = explainOn ? (
        <ExplainPanel
            explanation={story?.explanation ?? null}
            command={step?.command ?? null}
            view={showingBefore ? "before" : "after"}
            lookup={lookup}
            t={t}
            onView={setView}
            onReplay={replay}
            onFocus={setFocus}
            canShowBefore={
                before !== null &&
                story !== null &&
                (story.diff.graphChanged || story.diff.workChanged) &&
                (before.scene.nodes.size > 0 || after.scene.nodes.size > 0)
            }
        />
    ) : null;

    const branchNames = Object.keys(snapshot.branches).sort((a, b) =>
        a === currentBranch ? -1 : b === currentBranch ? 1 : a.localeCompare(b),
    );

    const toolbar = (
        <div className="mb-2 flex items-center gap-2">
            {/* One row of branch chips that scrolls sideways, so the graph keeps its height. */}
            <ul className="gm-scroll -my-2 -ms-2 flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-2 py-2 pe-5 ltr:[mask-image:linear-gradient(to_right,black_calc(100%-20px),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-20px),transparent)]">
                {branchNames.map(branch => {
                    const isCurrent = branch === currentBranch;
                    const isHighlighted = branch === highlightBranch;
                    const dropKey: DropKey = `branch:${branch}`;
                    const dropValid = drag?.valid.has(dropKey) ?? false;
                    const dropOver = dropValid && drag?.over === dropKey;
                    return (
                        <li key={branch} className="shrink-0">
                            {/* The branch HEAD sits on is lime, like every other "you are here" marker
                                in the game; an active filter reads as a pressed keycap. */}
                            <button
                                type="button"
                                data-drop={drag ? dropKey : undefined}
                                aria-pressed={pickBranches ? undefined : isHighlighted}
                                onClick={() => activateBranchChip(branch)}
                                {...(pickBranches ? cardDropProps(() => activateBranchChip(branch)) : {})}
                                className={`focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 [font-family:var(--font-code)] text-[11px] transition-[transform,box-shadow,border-color,color,filter] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none ${
                                    pickBranches || dropValid
                                        ? `outline-gm-cyan outline-offset-2 ${dropOver ? "outline-3 outline-solid" : "outline-2 outline-dashed"}`
                                        : ""
                                } ${
                                    isCurrent
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void hover:brightness-105"
                                        : "border-gm-line bg-gm-void text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink"
                                } ${
                                    isHighlighted
                                        ? isCurrent
                                            ? "translate-y-[3px] shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                                            : "translate-y-[3px] shadow-[0_1px_0_var(--color-gm-line)]"
                                        : isCurrent
                                          ? "shadow-[0_4px_0_var(--color-gm-lime-edge)]"
                                          : "shadow-[0_4px_0_var(--color-gm-line)]"
                                }`}
                                title={pickBranches ? t("visual.pickThis") : t("visualizer.branchFilterHint")}>
                                <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
                                {branch}
                                {isCurrent && <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <div className="ms-auto flex shrink-0 items-center gap-1">
                <span
                    className="text-gm-ink-dim me-1 hidden items-center gap-1 [font-family:var(--font-code)] text-[11px] tabular-nums sm:flex"
                    title={fmt(t(countKey("graph.toolbar.commits", commitCount)), { count: commitCount })}>
                    <GitCommit className="h-3 w-3" aria-hidden="true" />
                    {commitCount}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setExplainOn(!explainOn)}
                    aria-pressed={explainOn}
                    aria-label={t("graph.panel.toggle")}
                    title={t("graph.panel.toggle")}
                    className={explainOn ? "bg-gm-grape text-gm-ink hover:bg-gm-grape" : undefined}>
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                </Button>
                {!isEmpty && (
                    <>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setZoom(z => clampZoom(z - ZOOM_STEP))}
                            disabled={zoom <= ZOOM_MIN}
                            aria-label={t("visualizer.zoomOut")}
                            className="hidden sm:inline-flex">
                            <ZoomOut className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setZoom(z => clampZoom(z + ZOOM_STEP))}
                            disabled={zoom >= ZOOM_MAX}
                            aria-label={t("visualizer.zoomIn")}
                            className="hidden sm:inline-flex">
                            <ZoomIn className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={fitToView} aria-label={t("visualizer.fit")}>
                            <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    </>
                )}
            </div>
        </div>
    );

    // ── Empty state ──────────────────────────────────────────────────────────────────────────
    if (isEmpty) {
        // Nothing to draw yet, but already something to do: the first commands, one tap away.
        const quick = interactive && !picking ? startActions(workCtx) : [];
        return (
            <div className={`flex h-full flex-col gap-2 ${className}`}>
                {snapshot.initialized && toolbar}
                {explainOn && story && explainPanel}
                {/* m-auto rather than justify-center: content taller than the box scrolls from its top. */}
                <div className="gm-inset gm-scroll flex min-h-[240px] flex-1 flex-col overflow-y-auto p-6 text-center">
                    <div className="m-auto flex w-full flex-col items-center">
                        <svg
                            width="120"
                            height="120"
                            viewBox="0 0 120 120"
                            className={quick.length > 0 ? "mb-3 h-20 w-20" : "mb-4"}
                            aria-hidden="true">
                            <path
                                d="M60 96 L60 62 M60 62 C60 40 40 48 40 28 M60 62 C60 40 80 48 80 28"
                                stroke="var(--color-gm-grape-edge)"
                                strokeWidth="2.5"
                                strokeDasharray="5 6"
                                fill="none"
                                strokeLinecap="round"
                            />
                            <circle
                                cx="60"
                                cy="96"
                                r="9"
                                fill="var(--color-gm-night)"
                                stroke="var(--color-gm-grape-hi)"
                                strokeWidth="2.5"
                            />
                            <circle
                                cx="40"
                                cy="28"
                                r="9"
                                fill="var(--color-gm-night)"
                                stroke="var(--color-gm-grape-edge)"
                                strokeWidth="2.5"
                                strokeDasharray="3 4"
                            />
                            <circle
                                cx="80"
                                cy="28"
                                r="9"
                                fill="var(--color-gm-night)"
                                stroke="var(--color-gm-grape-edge)"
                                strokeWidth="2.5"
                                strokeDasharray="3 4"
                            />
                        </svg>
                        <h3 className="text-gm-ink mb-1 text-base font-semibold">{t("visualizer.emptyTitle")}</h3>
                        <p className="text-gm-ink-soft max-w-xs text-sm">
                            {snapshot.initialized ? t("graph.emptyCommitHint") : t("visualizer.emptyInitHint")}
                        </p>
                        {quick.length > 0 && (
                            <ActionList
                                actions={quick}
                                resetKey={`start:${snapshot.initialized}`}
                                autoFocus={quickRan}
                                label={t("graph.start.title")}
                                className="mt-5 w-full max-w-sm text-start"
                                {...runner}
                                onRun={(_, command) => {
                                    setQuickRan(true);
                                    run(command);
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const rendered = motion.rendered;
    return (
        <div className={`flex h-full flex-col ${className}`}>
            {toolbar}
            {explainPanel && <div className="mb-2">{explainPanel}</div>}

            <div className="relative flex min-h-[240px] flex-1 flex-col">
                <div
                    ref={scrollerRef}
                    role="region"
                    aria-label={t("graph.canvas.label")}
                    aria-describedby={describedBy}
                    className="gm-inset gm-scroll relative flex-1 overflow-auto [background-image:radial-gradient(var(--color-gm-grape-edge)_1px,transparent_1.1px)] [background-size:22px_22px]"
                    onClick={() => {
                        if (menu) closeMenu(false);
                    }}>
                    <div style={{ width: rendered.width * zoom, height: rendered.height * zoom }}>
                        <div
                            style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}
                            className="transition-transform duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none">
                            <GraphCanvas
                                scene={rendered}
                                registry={motion.registry}
                                interaction={{
                                    pick: picking ? { commits: pickCommits, branches: pickBranches } : null,
                                    drag,
                                    selectedCommit: menu?.kind === "commit" ? menu.id : null,
                                    highlight: highlightSet,
                                    focus,
                                    canDrag: interactive,
                                }}
                                labels={labels}
                                labelOf={labelOf}
                                onCommit={activateCommit}
                                onPill={pill => {
                                    if (pill.kind === "head") {
                                        if (picking) return;
                                        if (menu?.kind === "head") return closeMenu(false);
                                        openMenu({ kind: "head" });
                                    } else if (pill.kind === "branch") {
                                        activateBranchPill(pill.name);
                                    }
                                }}
                                onDraft={() => {
                                    if (picking) return;
                                    if (menu?.kind === "draft") return closeMenu(false);
                                    openMenu({ kind: "draft" });
                                }}
                                onDragStart={startDrag}
                                cardDrop={target =>
                                    picking && pickTargets
                                        ? cardDropProps(() =>
                                              pickTargets.onPick(
                                                  target.type === "commit"
                                                      ? { type: "commit", id: target.id }
                                                      : { type: "branch", name: target.name },
                                              ),
                                          )
                                        : {}
                                }
                                markEpoch={`${step?.id ?? 0}:${replays}`}
                            />
                        </div>
                    </div>
                    {sheetRoom > 0 && <div aria-hidden="true" style={{ height: sheetRoom }} />}
                </div>

                {sheet && (
                    <div className="absolute inset-x-2 bottom-2 flex max-h-[min(70%,26rem)] flex-col justify-end">
                        <ActionPanel menu={sheet} onClose={() => closeMenu()} {...runner} />
                    </div>
                )}
            </div>

            {dragPreview}

            {!hideHint && (
                <p className="text-gm-ink-dim mt-2 flex items-center justify-center gap-1.5 text-center text-[11px]">
                    {!interactive && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    {t(interactive ? "graph.hint" : "graph.hintLocked")}
                </p>
            )}
        </div>
    );
}
