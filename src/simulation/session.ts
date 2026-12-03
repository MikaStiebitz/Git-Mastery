import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import type { ProgressManager } from "~/models/ProgressManager";
import { normalizeCommandLine, splitChainedCommands } from "~/commands/base/CommandParser";
import { didCommandFail } from "~/models/commandOutcome";
import { ScenarioBuilder } from "./builder";
import type {
    ChatLine,
    CommandRecord,
    FailureInfo,
    GoalStatus,
    Hint,
    Scenario,
    SimEvent,
    SimState,
    SimStatus,
    StarBreakdown,
} from "./types";

/**
 * One sitting at a colleague's desk: their repository, what has happened so far, and the rules of
 * the case. Pure and synchronous — no React, no timers, no translations — so a whole case can be
 * played and judged in a unit test exactly as it is in the browser. The page only decides how fast
 * the colleague types.
 *
 * After every command, file save or question the session judges the repository in a fixed order:
 * first the disasters (a failure ends the case), then the goals (meeting all of them ends it well),
 * and only if the case is still open, the reactions — so a colleague never comments on a step in the
 * same breath as thanking you for the whole fix.
 */
export class SimulationSession {
    readonly fileSystem = new FileSystem();
    readonly gitRepository = new GitRepository(this.fileSystem);
    readonly commandProcessor: CommandProcessor;
    /** The colleague's terminal history: what the case opens on. */
    readonly scrollback: readonly string[];

    private readonly facts: Record<string, string>;
    private readonly history: CommandRecord[] = [];
    /** The colleague's GitHub repository, by URL (see `SimState.gitHub`). */
    private readonly gitHub: string;
    private readonly fired = new Set<string>();
    private readonly marks = new Set<string>();
    private readonly hintsGiven = new Set<string>();
    private readonly questionsAsked = new Set<string>();
    private lastGoals: GoalStatus[];
    private currentStatus: SimStatus = "playing";
    private result: StarBreakdown | null = null;
    private failure: FailureInfo | null = null;

    constructor(
        readonly scenario: Scenario,
        progressManager: ProgressManager,
    ) {
        this.commandProcessor = new CommandProcessor(this.fileSystem, this.gitRepository, progressManager);
        const builder = new ScenarioBuilder(this.fileSystem, this.gitRepository, this.commandProcessor);
        scenario.setup(builder);
        this.facts = { ...builder.facts };
        this.gitHub = builder.gitHubUrl;
        this.scrollback = [...builder.scrollback];
        this.commandProcessor.setCurrentDirectory("/");
        this.lastGoals = this.evaluateGoals(this.state());
    }

    get status(): SimStatus {
        return this.currentStatus;
    }

    /** The colleague's opening lines and the goals as they stand. */
    start(): SimEvent[] {
        return [...this.scenario.intro.map(line => chat(line)), { type: "goals", goals: this.goals() }];
    }

    goals(): GoalStatus[] {
        return this.lastGoals.map(goal => ({ ...goal }));
    }

    /** Stars once solved; null before (and after a failure). */
    stars(): StarBreakdown | null {
        return this.result ? { ...this.result } : null;
    }

    getFailure(): FailureInfo | null {
        return this.failure ? { ...this.failure } : null;
    }

    get hintsUsed(): number {
        return this.hintsGiven.size;
    }

    get commandCount(): number {
        return this.history.length;
    }

    /** Every command the player ran, oldest first, with whether Git reported a failure. */
    get commands(): readonly CommandRecord[] {
        return this.history;
    }

    /** Hints still available right now: unused, and relevant to where the repository stands. */
    hasHint(): boolean {
        return this.currentStatus === "playing" && this.nextHint() !== null;
    }

    hasAsked(questionId: string): boolean {
        return this.questionsAsked.has(questionId);
    }

    /**
     * Run a command in the colleague's repository. Returns Git's output exactly as the command
     * printed it (editor markers included — the page decides what to do with those) and what the
     * case made of it.
     */
    run(typed: string): { output: string[]; events: SimEvent[] } {
        // `a && b` is two steps, judged one after the other, exactly as the terminal runs them.
        const parts = splitChainedCommands(typed)
            .map(part => normalizeCommandLine(part).trim())
            .filter(Boolean);
        const output: string[] = [];
        const events: SimEvent[] = [];
        for (const command of parts) {
            events.push(...this.interrupt(command));
            const printed = this.commandProcessor.processCommand(command);
            const record: CommandRecord = { command, output: printed, failed: didCommandFail(printed, command) };
            this.history.push(record);
            output.push(...printed);
            events.push(...this.evaluate(record));
        }
        return { output, events };
    }

    /**
     * Things that happen just before a command runs: a teammate who pushes first, at exactly the
     * moment you were about to. Each happens once and changes the world the command then meets.
     */
    private interrupt(command: string): SimEvent[] {
        if (this.currentStatus !== "playing") return [];
        const state = this.state();
        const events: SimEvent[] = [];
        for (const interrupt of this.scenario.interrupts ?? []) {
            if (this.fired.has(interrupt.id)) continue;
            if (!safeCheck(() => interrupt.when(state, command))) continue;
            this.fired.add(interrupt.id);
            safeApply(() => interrupt.apply(state));
            events.push(...interrupt.lines.map(line => chat(line)));
        }
        return events;
    }

    /**
     * Something changed the repository without a command of its own: a file saved in the editor,
     * the hunks picked for `git add -p`, a file `git mergetool` marked resolved (the page did the
     * change). Each is a step of its own, so it is judged like a command.
     *
     * `cause` is the command that asked for the change (`git restore -p`, `git mergetool`): a case
     * that fails here names it, the way a failing command does. It is not a step of the history and
     * no check sees it as the last command, so nothing reacts to it twice.
     */
    afterEdit(cause?: string): SimEvent[] {
        return this.evaluate(undefined, cause);
    }

    /** Ask the colleague one of the case's questions. */
    ask(questionId: string): SimEvent[] {
        // Once the case is over (the outro may still be typing), there is nothing left to ask.
        if (this.currentStatus !== "playing") return [];
        const question = this.scenario.questions.find(q => q.id === questionId);
        if (!question || this.questionsAsked.has(questionId)) return [];
        this.questionsAsked.add(questionId);
        return [chat({ from: "player", key: question.askKey }), ...question.answer.map(line => chat(line))];
    }

    /** Ask for a hint. Costs the "without hints" star, once, however many are taken. */
    hint(): SimEvent[] {
        if (this.currentStatus !== "playing") return [];
        const hint = this.nextHint();
        if (!hint) return [];
        this.hintsGiven.add(hint.key);
        return [chat({ from: "colleague", key: hint.key })];
    }

    private nextHint(): Hint | null {
        const state = this.state();
        return (
            this.scenario.hints.find(hint => {
                const when = hint.when;
                return !this.hintsGiven.has(hint.key) && (!when || safeCheck(() => when(state)));
            }) ?? null
        );
    }

    private state(last?: CommandRecord): SimState {
        return {
            repo: this.gitRepository,
            fs: this.fileSystem,
            gitHub: this.gitHub,
            facts: this.facts,
            history: this.history,
            last,
            fired: this.fired,
            marks: this.marks,
        };
    }

    private evaluateGoals(state: SimState): GoalStatus[] {
        return this.scenario.goals.map(goal => ({
            id: goal.id,
            labelKey: goal.labelKey,
            done: safeCheck(() => goal.check(state)),
        }));
    }

    private evaluate(last: CommandRecord | undefined, cause?: string): SimEvent[] {
        if (this.currentStatus !== "playing") return [];
        const events: SimEvent[] = [];
        const state = this.state(last);

        // 0. Marks: one-way facts about how it went, before anything reads them.
        for (const mark of this.scenario.marks ?? []) {
            if (!this.marks.has(mark.id) && safeCheck(() => mark.when(state))) this.marks.add(mark.id);
        }

        // 1. Disasters end the case, whatever else is true.
        const failure = this.scenario.failures.find(f => safeCheck(() => f.when(state)));
        if (failure) {
            this.currentStatus = "failed";
            this.failure = {
                id: failure.id,
                explanationKey: failure.explanationKey,
                rescueKey: failure.rescueKey,
                command: last?.command ?? cause,
            };
            events.push(...failure.lines.map(line => chat(line)));
            events.push({
                type: "failed",
                failureId: failure.id,
                explanationKey: failure.explanationKey,
                rescueKey: failure.rescueKey,
            });
            return events;
        }

        // 2. Goals. All of them met is the end of the case.
        const goals = this.evaluateGoals(state);
        const changed = goals.some((goal, i) => goal.done !== this.lastGoals[i]?.done);
        this.lastGoals = goals;
        if (goals.length > 0 && goals.every(goal => goal.done)) {
            const bonus = safeCheck(() => this.scenario.bonus.check(state));
            const noHints = this.hintsGiven.size === 0;
            this.result = { solved: true, noHints, bonus, total: 1 + (noHints ? 1 : 0) + (bonus ? 1 : 0) };
            this.currentStatus = "solved";
            events.push({ type: "goals", goals: this.goals() });
            events.push(...this.scenario.outro.map(line => chat(line)));
            events.push({ type: "solved", stars: { ...this.result } });
            return events;
        }

        // 3. Reactions, each once, in the order the case lists them. An event may change the world
        // (a teammate pushes), so later reactions and the goals see the new state. Of the comments
        // that come true together only the first is said; the rest would be stale by the next step.
        let worldChanged = false;
        let commented = false;
        for (const reaction of this.scenario.reactions) {
            if (this.fired.has(reaction.id)) continue;
            if (!safeCheck(() => reaction.when(state))) continue;
            this.fired.add(reaction.id);
            const apply = reaction.apply;
            if (apply) {
                safeApply(() => apply(state));
                worldChanged = true;
            } else if (commented) {
                continue;
            } else {
                commented = true;
            }
            events.push(...reaction.lines.map(line => chat(line)));
        }
        if (changed) events.push({ type: "goals", goals: this.goals() });
        // The world moved under the player's feet: judge it again from the top, disasters first.
        // Every event fires once, so this always ends.
        if (worldChanged) events.push(...this.evaluate(last));
        return events;
    }
}

function chat(line: ChatLine): SimEvent {
    return { type: "chat", line };
}

/**
 * A check that throws counts as "not met". Checks read the repository, and a player can leave it in
 * shapes a case author did not picture (a deleted branch, a detached HEAD); that must never crash
 * the page or, worse, complete a case.
 */
function safeCheck(check: () => boolean): boolean {
    try {
        return check() === true;
    } catch {
        return false;
    }
}

/**
 * An event that fails to change the world (a bug in a case) still happens in the chat: the case
 * goes on rather than taking the page down. The case's own tests are where such a bug shows.
 */
function safeApply(apply: () => void): void {
    try {
        apply();
    } catch (error) {
        console.error("A simulation event failed to apply", error);
    }
}
