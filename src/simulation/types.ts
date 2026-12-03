import type { DifficultyLevel } from "~/types";
import type { FileSystem } from "~/models/FileSystem";
import type { GitRepository } from "~/models/GitRepository";
import type { ScenarioBuilder } from "./builder";

/**
 * The colleague simulation: someone from the team sits down next to you with a Git problem, in
 * their own repository, and you fix it at their laptop.
 *
 * Everything a case says is a translation key, so the cases live in code once and read naturally
 * in every language. Everything a case *checks* is the state of the repository, never the words
 * typed: a colleague does not care which commands you used, only whether their problem is gone, so
 * any route that works in real Git works here too.
 */

/** Who says a chat line. Teammates are other people on the team who chime in (by id). */
export type ChatSpeaker = "colleague" | "player" | "teammate" | "system";

/** One line in the chat: a translation key, plus values for its `{placeholders}`. */
export interface ChatLine {
    from: ChatSpeaker;
    /** The teammate's id in `Scenario.teammates`, for lines `from: "teammate"`. */
    who?: string;
    key: string;
    vars?: Record<string, string>;
}

/** A command the player ran, with what it printed and whether Git reported a failure. */
export interface CommandRecord {
    command: string;
    output: string[];
    failed: boolean;
}

/** What every check sees: the repository, the files, and what has happened so far. */
export interface SimState {
    repo: GitRepository;
    fs: FileSystem;
    /**
     * The URL of the colleague's repository on GitHub. Checks read GitHub through it, not through the
     * remote name `origin`: the laptop may rename that remote or point it elsewhere, GitHub stays.
     */
    gitHub: string;
    /**
     * Ids and names written down for the checks ("the commit Lena made", …): by the setup, and by an
     * event's `apply` for what it creates (a teammate's commit). Checks only read them.
     */
    facts: Record<string, string>;
    /** Every command run so far, oldest first. */
    history: readonly CommandRecord[];
    /** The command that triggered this evaluation; undefined after a file save or a question. */
    last?: CommandRecord;
    /** Ids of the reactions and events that have already fired. */
    fired: ReadonlySet<string>;
    /** Ids of the case's marks that have been set (see `Mark`). */
    marks: ReadonlySet<string>;
}

/**
 * A one-way fact about how the case went, set the first time its condition holds and never cleared
 * ("Lena's work was only in the reflog at some point"). Marks are judged first, after every step,
 * so bonuses and reactions can rely on them whatever else happened in the same step.
 */
export interface Mark {
    id: string;
    when: (state: SimState) => boolean;
}

/** Something the colleague needs, stated as an outcome. Shown as a checklist in their words. */
export interface Goal {
    id: string;
    labelKey: string;
    check: (state: SimState) => boolean;
}

/**
 * Something that happens once when its condition first becomes true: the colleague commenting on
 * what you just did, a teammate pushing to origin, a nervous question. `apply` lets an event change
 * the world (a teammate's push), and runs before its lines are said.
 *
 * A colleague says one thing per step, like a person would: of the comments (reactions without
 * `apply`) that become true together, only the first in the case's list is said and the others are
 * dropped for good — so list the more important ones first. Events always happen.
 */
export interface Reaction {
    id: string;
    when: (state: SimState) => boolean;
    lines: ChatLine[];
    apply?: (state: SimState) => void;
}

/**
 * Something that happens just before a command runs, once: a teammate pushing first, at exactly the
 * moment the player was about to. `when` sees the command about to run, and `apply` changes the
 * world that command then meets.
 */
export interface Interrupt {
    id: string;
    when: (state: SimState, command: string) => boolean;
    apply: (state: SimState) => void;
    lines: ChatLine[];
}

/** A real-world disaster. It ends the case: the colleague says what went wrong and why it matters. */
export interface Failure {
    id: string;
    when: (state: SimState) => boolean;
    lines: ChatLine[];
    /** The debrief explanation: why this is a disaster at a real job, and what to do instead. */
    explanationKey: string;
    /** How you would rescue the situation at a real job now that it has happened. */
    rescueKey: string;
}

/** A question the player can ask to find out more. Free: asking is what good helpers do. */
export interface Question {
    id: string;
    askKey: string;
    answer: ChatLine[];
}

/** A nudge from the colleague. The first unused hint whose condition holds is the one given. */
export interface Hint {
    key: string;
    /** Only offer this hint while it is relevant (e.g. "the branch does not exist yet"). */
    when?: (state: SimState) => boolean;
}

export interface Person {
    name: string;
    /** Translation key of their job title. */
    roleKey: string;
    initials: string;
}

export interface Scenario {
    /** URL slug: /simulation/<id>. */
    id: string;
    /** Order on the overview, and the case number shown to the player. */
    number: number;
    difficulty: DifficultyLevel;
    colleague: Person;
    /** Other people who may speak or push during the case, by id. */
    teammates?: Record<string, Person>;
    /** The colleague's checkout, shown as the terminal's path (`~/<repoName>`). */
    repoName: string;
    titleKey: string;
    /** The problem in the colleague's own words, as it appears on the overview card. */
    teaserKey: string;
    /** Git commands the case is about, shown as chips after it is solved (they would spoil it before). */
    topics: string[];
    /**
     * Build the colleague's repository. Runs in a fresh engine every time the case starts. Commands
     * typed with `b.type()` become the terminal's scrollback — what the colleague did before they
     * turned to you — so the opening screen is always exactly what that history would print.
     */
    setup: (b: ScenarioBuilder) => void;
    intro: ChatLine[];
    questions: Question[];
    hints: Hint[];
    goals: Goal[];
    /** The optional "pro" goal, judged once the case is solved. */
    bonus: { labelKey: string; check: (state: SimState) => boolean };
    reactions: Reaction[];
    /** Events that happen just before a command runs (see `Interrupt`). */
    interrupts?: Interrupt[];
    /** One-way facts about how the case went (see `Mark`). */
    marks?: Mark[];
    failures: Failure[];
    /** What the colleague says once everything is fixed. */
    outro: ChatLine[];
    debrief: {
        /** What had actually happened in the repository. */
        summaryKey: string;
        /** A clean way a professional would fix it, as literal commands (not translated). */
        solution: SolutionStep[];
        /** The real-world lesson. */
        tipKey: string;
    };
}

/**
 * One line of a debrief's solution: a command, typed literally. A step that cannot be typed as it
 * stands (an edit in the editor, a commit id that differs every run) carries a translated note,
 * shown after the command the way a shell comment would be.
 */
export type SolutionStep = string | { command: string; noteKey: string };

/** The command of a solution step, without its note. */
export function solutionCommand(step: SolutionStep): string {
    return typeof step === "string" ? step : step.command;
}

/** How a case ended badly: which failure, its explanations, and the command that caused it. */
export interface FailureInfo {
    id: string;
    explanationKey: string;
    rescueKey: string;
    /** The command that did it, if a command did (not a file save). */
    command?: string;
}

export interface GoalStatus {
    id: string;
    labelKey: string;
    done: boolean;
}

export interface StarBreakdown {
    solved: boolean;
    noHints: boolean;
    bonus: boolean;
    total: number;
}

export type SimEvent =
    | { type: "chat"; line: ChatLine }
    | { type: "goals"; goals: GoalStatus[] }
    | { type: "solved"; stars: StarBreakdown }
    | { type: "failed"; failureId: string; explanationKey: string; rescueKey: string };

export type SimStatus = "playing" | "solved" | "failed";
