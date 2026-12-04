import { allStages } from "~/levels";
import { difficulties } from "~/config/difficulties";
import { toStageId, toStageKey } from "~/lib/stageIds";
import type { LevelRef, MemberProgress } from "~/lib/classroomApi";

/**
 * Classroom logic that does not need React or the network.
 *
 * A class is an ordered list of level refs ("intro/3"), mixed from any stage. Everything here
 * works on those refs and on the game's own progress shape, so the student page, the teacher
 * dashboard and the level page all agree on what "done", "unlocked" and "next" mean.
 */

// ── Level refs ───────────────────────────────────────────────────────────────

export interface ParsedLevelRef {
    ref: LevelRef;
    /** Lowercase, as in URLs and the ledger: "teamwork". */
    stageId: string;
    /** Capitalised, as `allStages` and saved progress use it: "TeamWork". */
    stageKey: string;
    level: number;
}

const REF_PATTERN = /^([a-z]+)\/([1-9]\d{0,2})$/;

type StageMap = typeof allStages;

/** Own keys only, so "constructor" or "__proto__" in a ref cannot reach Object.prototype. */
function stageByKey(stageKey: string) {
    if (!Object.hasOwn(allStages, stageKey)) return undefined;
    return (allStages as Record<string, StageMap[keyof StageMap] | undefined>)[stageKey];
}

/** Parse a ref, or `null` when it is malformed or names a level this build does not have. */
export function parseLevelRef(ref: string): ParsedLevelRef | null {
    const match = REF_PATTERN.exec(ref);
    if (!match) return null;
    const stageId = match[1]!;
    const level = Number(match[2]);
    const stageKey = toStageKey(stageId);
    const stage = stageByKey(stageKey);
    if (!stage || stage.id.toLowerCase() !== stageId || !Object.hasOwn(stage.levels, level)) return null;
    return { ref, stageId, stageKey, level };
}

/** "Intro", 3 → "intro/3". Accepts either spelling of the stage. */
export function levelRef(stage: string, level: number): LevelRef {
    return `${toStageId(stage)}/${level}`;
}

/** Where the game plays this level, or `null` for an unknown ref. */
export function levelHref(ref: LevelRef): string | null {
    const parsed = parseLevelRef(ref);
    if (!parsed) return null;
    return `/${parsed.stageId}?stage=${parsed.stageKey}&level=${parsed.level}`;
}

// ── The level catalog, grouped the way the game teaches it ───────────────────

export type CourseId = "beginner" | "advanced" | "pro";

export interface CatalogLevel {
    ref: LevelRef;
    stageId: string;
    stageKey: string;
    level: number;
    /** Translation keys; pass them through `t()`. */
    nameKey: string;
    descriptionKey: string;
    /** The stage's emoji icon, for compact rows. */
    icon: string;
    stageNameKey: string;
    courseId: CourseId;
}

export interface CatalogStage {
    stageId: string;
    stageKey: string;
    icon: string;
    nameKey: string;
    descriptionKey: string;
    courseId: CourseId;
    levels: CatalogLevel[];
}

export interface CatalogCourse {
    id: CourseId;
    /** `difficulty.beginner` etc., already translated in every language. */
    nameKey: string;
    stages: CatalogStage[];
}

let catalogCache: CatalogCourse[] | null = null;
let levelIndex: Map<LevelRef, CatalogLevel> | null = null;

/** Every level in the game: course → stage → level, in the order the courses teach them. */
export function levelCatalog(): CatalogCourse[] {
    if (catalogCache) return catalogCache;

    catalogCache = difficulties.map(difficulty => {
        const courseId = difficulty.id as CourseId;
        return {
            id: courseId,
            nameKey: `difficulty.${courseId}`,
            stages: difficulty.stages.flatMap(stageKey => {
                const stage = stageByKey(stageKey);
                if (!stage) return [];
                const stageId = stage.id.toLowerCase();
                const levels = Object.keys(stage.levels)
                    .map(Number)
                    .filter(level => Number.isInteger(level) && level > 0)
                    .sort((a, b) => a - b)
                    .map(level => ({
                        ref: `${stageId}/${level}`,
                        stageId,
                        stageKey,
                        level,
                        nameKey: stage.levels[level]!.name,
                        descriptionKey: stage.levels[level]!.description,
                        icon: stage.icon,
                        stageNameKey: stage.name,
                        courseId,
                    }));
                return [
                    {
                        stageId,
                        stageKey,
                        icon: stage.icon,
                        nameKey: stage.name,
                        descriptionKey: stage.description,
                        courseId,
                        levels,
                    },
                ];
            }),
        };
    });
    return catalogCache;
}

/** Look one level up by ref. `null` for refs this build does not know. */
export function catalogLevel(ref: LevelRef): CatalogLevel | null {
    if (!levelIndex) {
        levelIndex = new Map();
        for (const course of levelCatalog()) {
            for (const stage of course.stages) {
                for (const level of stage.levels) levelIndex.set(level.ref, level);
            }
        }
    }
    return levelIndex.get(ref) ?? null;
}

/** All refs of one stage, in order. Accepts either spelling of the stage. */
export function stageLevelRefs(stage: string): LevelRef[] {
    const stageId = toStageId(stage);
    for (const course of levelCatalog()) {
        const found = course.stages.find(s => s.stageId === stageId);
        if (found) return found.levels.map(level => level.ref);
    }
    return [];
}

/** All refs of one course, in teaching order. Used for the "start from a course" templates. */
export function courseLevelRefs(courseId: CourseId): LevelRef[] {
    const course = levelCatalog().find(c => c.id === courseId);
    return course ? course.stages.flatMap(stage => stage.levels.map(level => level.ref)) : [];
}

/** Drop unknown refs and duplicates, keeping the first occurrence and the order. */
export function cleanLevelRefs(refs: readonly string[]): LevelRef[] {
    const seen = new Set<string>();
    const out: LevelRef[] = [];
    for (const ref of refs) {
        if (seen.has(ref) || !catalogLevel(ref)) continue;
        seen.add(ref);
        out.push(ref);
    }
    return out;
}

// ── Progress ─────────────────────────────────────────────────────────────────

/** The game's `completedLevels` (capitalised or lowercase stage keys) as a set of refs. */
export function completedRefs(completedLevels: Record<string, readonly number[]>): Set<LevelRef> {
    const out = new Set<LevelRef>();
    for (const [stage, levels] of Object.entries(completedLevels)) {
        for (const level of levels) {
            if (Number.isInteger(level) && level > 0) out.add(levelRef(stage, level));
        }
    }
    return out;
}

export interface ClassLevelState {
    ref: LevelRef;
    /** Position among the class's known levels, from 0. */
    index: number;
    completed: boolean;
    /** May be started now. Completed levels always stay open for a replay. */
    unlocked: boolean;
    /** The level "continue" leads to. At most one level has this. */
    isNext: boolean;
}

/**
 * Each class level's state for one student.
 *
 * Refs this build does not know (a level removed from the game after the class was set up) are
 * left out, so they can neither block a sequential class nor count against anyone.
 */
export function classLevelStates(
    levels: readonly LevelRef[],
    completed: ReadonlySet<LevelRef>,
    sequential: boolean,
): ClassLevelState[] {
    const known = cleanLevelRefs(levels);
    let blocked = false;
    let nextAssigned = false;

    return known.map((ref, index) => {
        const done = completed.has(ref);
        const unlocked = done || !sequential || !blocked;
        if (!done) blocked = true;
        const isNext = !done && unlocked && !nextAssigned;
        if (isNext) nextAssigned = true;
        return { ref, index, completed: done, unlocked, isNext };
    });
}

export interface ClassProgress {
    done: number;
    total: number;
    /** 0..1; 0 for a class without levels. */
    ratio: number;
    /** The first level not yet done, in class order, or `null` when everything is done. */
    next: LevelRef | null;
}

export function classProgress(levels: readonly LevelRef[], completed: ReadonlySet<LevelRef>): ClassProgress {
    const known = cleanLevelRefs(levels);
    const done = known.filter(ref => completed.has(ref)).length;
    return {
        done,
        total: known.length,
        ratio: known.length === 0 ? 0 : done / known.length,
        next: known.find(ref => !completed.has(ref)) ?? null,
    };
}

/**
 * Where "next" goes after clearing `current` inside a class.
 *
 * - `null`: `current` is not one of the class's levels, so the normal course order applies.
 * - `"finished"`: every class level is done.
 * - otherwise the first unfinished level after `current`, wrapping around to an earlier one the
 *   student skipped.
 */
export function nextClassLevel(
    levels: readonly LevelRef[],
    current: LevelRef,
    completed: ReadonlySet<LevelRef>,
): LevelRef | "finished" | null {
    const known = cleanLevelRefs(levels);
    const at = known.indexOf(current);
    if (at === -1) return null;
    const isOpen = (ref: LevelRef) => ref !== current && !completed.has(ref);
    return known.slice(at + 1).find(isOpen) ?? known.slice(0, at).find(isOpen) ?? "finished";
}

/** How many of the class's levels one member has finished. */
export function memberDoneCount(member: Pick<MemberProgress, "completed">, levels: readonly LevelRef[]): number {
    return cleanLevelRefs(levels).filter(ref => ref in member.completed).length;
}

/** For each class level, how many members have finished it. */
export function levelCompletionCounts(
    levels: readonly LevelRef[],
    members: readonly Pick<MemberProgress, "completed">[],
): Record<LevelRef, number> {
    const counts: Record<LevelRef, number> = {};
    for (const ref of cleanLevelRefs(levels)) {
        counts[ref] = members.filter(member => ref in member.completed).length;
    }
    return counts;
}

// ── Deadlines ────────────────────────────────────────────────────────────────

export type DueState = "none" | "upcoming" | "soon" | "overdue";

const SOON_MS = 3 * 24 * 60 * 60 * 1000;

export function dueState(dueAt: string | null, now: Date = new Date()): DueState {
    if (!dueAt) return "none";
    const due = Date.parse(dueAt);
    if (Number.isNaN(due)) return "none";
    const left = due - now.getTime();
    if (left < 0) return "overdue";
    return left <= SOON_MS ? "soon" : "upcoming";
}

// ── Join codes ───────────────────────────────────────────────────────────────

/** No I, L, O, 0 or 1: nothing a student can misread off a projector. Mirrors the Worker. */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

/** What a person typed, reduced to the characters a code can contain. */
export function normalizeCode(input: string): string {
    return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidCode(code: string): boolean {
    return code.length === CODE_LENGTH && [...code].every(ch => CODE_ALPHABET.includes(ch));
}

/** "ABCDEFGH" → "ABCD-EFGH". Anything else is returned unchanged. */
export function formatCode(code: string): string {
    return code.length === CODE_LENGTH ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

/**
 * The invite link for a code, on whatever host and base path this page is served from.
 *
 * The base path comes from the current page rather than configuration: every classroom page lives
 * under `/classroom/`, so whatever precedes that is the prefix the site is deployed under.
 */
export function inviteUrl(code: string, location: { origin: string; pathname: string }): string {
    const marker = location.pathname.indexOf("/classroom");
    const base = marker > 0 ? location.pathname.slice(0, marker) : "";
    return `${location.origin}${base}/classroom/join/?code=${encodeURIComponent(code)}`;
}

// ── The class a student is playing right now ─────────────────────────────────

/**
 * Remembered for the tab while a student plays class levels, so the level page can show which
 * class they are in, `next` can follow the class's order instead of the course's, and the commit
 * graph can follow the class's settings. sessionStorage on purpose: a new tab or tomorrow's visit
 * starts from the class page again.
 */
export interface ActiveClass {
    id: number;
    name: string;
    levels: LevelRef[];
    sequential: boolean;
    /** The class shows the commit graph on its levels. */
    graphVisible: boolean;
    /** Students may click and drag on that graph to run commands. */
    graphInteractive: boolean;
    /** Students may play with the cards board (visual mode) on its levels. */
    visualMode: boolean;
    /** A teacher looking at their own class through the students' eyes. */
    preview?: boolean;
}

const ACTIVE_CLASS_KEY = "gm-active-class";

/**
 * Fired on `window` whenever the active class is set or forgotten. sessionStorage has no change
 * event within its own tab, so whatever shows the class (the strip above a level, the graph's
 * policy) subscribes to this instead.
 */
export const ACTIVE_CLASS_EVENT = "gitmastery:active-class";

export function setActiveClass(active: ActiveClass | null): void {
    if (typeof window === "undefined") return;
    try {
        if (active === null) sessionStorage.removeItem(ACTIVE_CLASS_KEY);
        else sessionStorage.setItem(ACTIVE_CLASS_KEY, JSON.stringify(active));
    } catch {
        // Blocked storage only means the level page will not show the class strip.
    }
    window.dispatchEvent(new Event(ACTIVE_CLASS_EVENT));
}

/** Call `onChange` whenever the active class changes. Returns the unsubscribe, for `useSyncExternalStore`. */
export function subscribeActiveClass(onChange: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(ACTIVE_CLASS_EVENT, onChange);
    return () => window.removeEventListener(ACTIVE_CLASS_EVENT, onChange);
}

export function getActiveClass(): ActiveClass | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = sessionStorage.getItem(ACTIVE_CLASS_KEY);
        if (!raw) return null;
        const value = JSON.parse(raw) as Partial<ActiveClass> | null;
        if (
            !value ||
            typeof value.id !== "number" ||
            !Number.isInteger(value.id) ||
            value.id <= 0 ||
            typeof value.name !== "string" ||
            !Array.isArray(value.levels) ||
            !value.levels.every(ref => typeof ref === "string") ||
            typeof value.sequential !== "boolean"
        ) {
            return null;
        }
        return {
            id: value.id,
            name: value.name,
            levels: value.levels,
            sequential: value.sequential,
            // Missing in a tab that started its class before the graph settings existed, and
            // anything but an explicit `false` is read the same way: as the game plays outside a
            // class. Wrongly showing a graph costs less than wrongly hiding it.
            graphVisible: value.graphVisible !== false,
            graphInteractive: value.graphInteractive !== false,
            visualMode: value.visualMode !== false,
            preview: value.preview === true,
        };
    } catch {
        return null;
    }
}

// ── The commit graph inside a class ──────────────────────────────────────────

/** How the commit graph behaves on the level being played. */
export interface ClassGraphPolicy {
    /** Show the graph at all. */
    visible: boolean;
    /** Clicking and dragging on the graph runs commands. Never true while `visible` is false. */
    interactive: boolean;
    /**
     * The player may choose visual mode (the cards board). Never true while `visible` is false: the
     * board is built around the graph. Independent of `interactive`: a teacher can keep the cards
     * and make the graph a picture, or the other way round.
     */
    visualMode: boolean;
}

/**
 * Every policy there is, as shared frozen objects. `classGraphPolicy` only ever returns one of
 * these, so two reads of the same policy are the same object: `useSyncExternalStore` compares
 * snapshots by identity, and a component's memo or effect only reruns when the policy changed.
 */
const POLICIES = new Map<string, ClassGraphPolicy>();
function graphPolicy(visible: boolean, interactive: boolean, visualMode: boolean): ClassGraphPolicy {
    // What a hidden graph leaves nothing to do with is switched off, so there are four policies
    // with a graph and one without.
    const policy = { visible, interactive: visible && interactive, visualMode: visible && visualMode };
    const key = `${policy.visible}/${policy.interactive}/${policy.visualMode}`;
    let shared = POLICIES.get(key);
    if (!shared) {
        shared = Object.freeze(policy);
        POLICIES.set(key, shared);
    }
    return shared;
}
export const DEFAULT_GRAPH_POLICY: ClassGraphPolicy = graphPolicy(true, true, true);

/**
 * How the commit graph should behave on one level: as the active class says when the level is one
 * of its levels, and as everywhere else (shown, clickable) when it is not, or when no class is
 * active. A student who wanders off to a level outside the class plays it the normal way.
 *
 * A hidden graph is never interactive and has no visual mode, whatever the class stored for them:
 * the class keeps those choices for when the graph is shown again, but there is nothing to click
 * on (and no board to play on) until then.
 *
 * This is guidance for the student's own browser, not a lock. The levels are open to anyone, so a
 * student who leaves the class strip, or opens the level in a new tab, plays it with the graph.
 */
export function classGraphPolicy(
    stage: string,
    level: number,
    active: ActiveClass | null = getActiveClass(),
): ClassGraphPolicy {
    if (!active || !active.levels.includes(levelRef(stage, level))) return DEFAULT_GRAPH_POLICY;
    return graphPolicy(active.graphVisible, active.graphInteractive, active.visualMode);
}

/** The class page for a class id, relative to the site root (Next's router adds any base path). */
export function classHref(id: number, extra: Record<string, string> = {}): string {
    const params = new URLSearchParams({ id: String(id), ...extra });
    return `/classroom/class/?${params.toString()}`;
}
