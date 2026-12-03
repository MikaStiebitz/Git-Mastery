import { CommandProcessor } from "~/models/CommandProcessor";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { LevelManager } from "~/models/LevelManager";
import type { ProgressManager } from "~/models/ProgressManager";
import { atEngineTime } from "~/models/engineClock";
import { normalizeCommandLine, parseCommand, splitCommandRespectingQuotes } from "~/commands/base/CommandParser";
import { OPEN_EDITOR_MARKER } from "~/commands/git/RebaseCommand";
import { resolvePath } from "~/lib/utils";
import type { ExamEnv, ExamTask } from "./types";

/** What the UI has to do after a command: open the editor on a file, or ask for a commit message. */
export interface ExamCommandEffect {
    openEditor?: string;
    openCommitDialog?: boolean;
}

/**
 * One thing the player did in a task, and when.
 *
 * A task's journal is saved as it grows, so a reload can rebuild the repository by replaying it: the
 * engine cannot serialise itself, but it is deterministic once its clock is. Every action runs with
 * the engine's clock pinned to `at`, and a replay pins it to the same instant, so the commits come
 * out with the very ids the player saw — including any they typed back in.
 */
export type ExamAction =
    | { type: "run"; at: number; command: string }
    | { type: "save"; at: number; path: string; content: string }
    | { type: "commit"; at: number; message: string }
    /** The editor or the commit dialog was closed without saving. Changes nothing but what is owed. */
    | { type: "dismiss"; at: number };

/** The few lines a session prints itself. Passed in so the session stays free of React. */
export interface ExamSessionText {
    /** Printed at the top of a fresh terminal. */
    intro: string[];
    /** `{path}` is replaced by the file that was saved. */
    fileSaved: string;
    /** Answer to `next`, which belongs to levels. */
    noNext: string;
    /** `{file}` is replaced by the file being opened. */
    openingEditor: string;
}

const DEFAULT_TEXT: ExamSessionText = {
    intro: [],
    fileSaved: "File saved: {path}",
    noNext: "There is no 'next' in the exam. Solve the task, or pick another one above.",
    openingEditor: "Opening {file} in editor...",
};

/**
 * One exam task's own computer: a file system, a repository and a shell that belong to nobody else.
 *
 * The game's terminal is wired to GameContext, where every command is graded against the current
 * level, pays coins and nudges the mascot. None of that may happen in an exam, so a task runs in an
 * engine built here from the same parts — the same `CommandProcessor`, the same `GitRepository`,
 * the same `LevelManager` setup — with only the shell conveniences of `GameContext.handleCommand`
 * (`clear`, `nano`, the commit-message editor, `git rebase -i`'s todo file) copied over. What the
 * player types therefore behaves exactly as it does in a level; only the grading differs.
 */
export class ExamTaskSession {
    readonly fileSystem = new FileSystem();
    readonly gitRepository = new GitRepository(this.fileSystem);
    readonly commandProcessor: CommandProcessor;
    private lines: string[] = [];
    private marks: Record<string, string> = {};
    private actions: ExamAction[] = [];
    private readonly text: ExamSessionText;

    /**
     * @param epoch When the task's starting history is dated from. The exam passes the attempt's start,
     *   so a task set up again after a reload gets the same commits, with the same ids.
     */
    constructor(
        readonly task: ExamTask,
        progressManager: ProgressManager,
        text: Partial<ExamSessionText> = {},
        private readonly epoch: number = Date.now(),
    ) {
        this.text = { ...DEFAULT_TEXT, ...text };
        this.commandProcessor = new CommandProcessor(this.fileSystem, this.gitRepository, progressManager);
        this.reset();
    }

    /** Everything printed so far. A new array after every change, so React notices. */
    get output(): string[] {
        return this.lines;
    }

    /** Everything done since the last reset, oldest first. A copy. */
    get journal(): ExamAction[] {
        return [...this.actions];
    }

    /** What the goals are judged against. */
    get env(): ExamEnv {
        return { repo: this.gitRepository, fs: this.fileSystem, marks: this.marks };
    }

    /** Back to the very start of the task: fresh repository, fresh terminal, empty journal. */
    reset(): void {
        atEngineTime(this.epoch, () => this.setUp());
        this.lines = [...this.text.intro];
        this.actions = [];
    }

    private setUp(): void {
        // A fresh start forgets `git config --global` too: a replay after a reload starts from an
        // empty config, so the live repository has to as well.
        this.gitRepository.clearGlobalConfig();
        const setUp = new LevelManager().applyInitialState(this.task.initialState, this.fileSystem, this.gitRepository);
        if (!setUp) throw new Error(`Exam task "${this.task.id}" could not set up its repository`);
        this.commandProcessor.setCurrentDirectory("/");
        this.marks = {};

        if (this.task.prepare) {
            this.task.prepare({
                repo: this.gitRepository,
                fs: this.fileSystem,
                run: command => this.commandProcessor.processCommand(command),
                mark: (name, commitId) => {
                    if (commitId) this.marks[name] = commitId;
                },
            });
            this.gitRepository.clearEditorRequest();
            this.commandProcessor.setCurrentDirectory("/");
        }
    }

    /**
     * Do a journal over again on a fresh task, and return what the UI still owes: an editor that was
     * open, a commit message that was being written. A reload then lands the player exactly where
     * they were, with only what they had not answered or closed yet.
     */
    replay(actions: readonly ExamAction[]): ExamCommandEffect {
        this.reset();
        let owed: ExamCommandEffect = {};
        for (const action of actions) {
            try {
                owed = stillOwed(owed, action, this.perform(action));
            } catch {
                // An action the engine cannot repeat ends the replay there; what came before stands.
                this.actions.pop();
                return {};
            }
        }
        return owed;
    }

    /** Run one command line (already split at `;` / `&&` by the terminal). */
    run(typed: string): ExamCommandEffect {
        if (!typed.trim()) return {};
        return this.perform({ type: "run", at: Date.now(), command: typed });
    }

    /** Finish a `git commit` whose message came from the commit dialog. */
    commit(message: string): void {
        this.perform({ type: "commit", at: Date.now(), message });
    }

    /** The editor or the commit dialog was closed without saving, so a reload must not reopen it. */
    dismiss(): void {
        this.perform({ type: "dismiss", at: Date.now() });
    }

    /**
     * Save a file from the editor. If Git opened it (the `git rebase -i` todo list), saving hands
     * control back to Git, which may in turn ask for the editor again.
     */
    saveFile(path: string, content: string): ExamCommandEffect {
        return this.perform({ type: "save", at: Date.now(), path, content });
    }

    /** Record an action in the journal and carry it out at its own moment on the engine's clock. */
    private perform(action: ExamAction): ExamCommandEffect {
        this.actions.push(action);
        return atEngineTime(action.at, () => {
            if (action.type === "run") return this.runCommand(action.command);
            if (action.type === "save") return this.writeFile(action.path, action.content);
            if (action.type === "commit") this.commitWithMessage(action.message);
            return {};
        });
    }

    private runCommand(typed: string): ExamCommandEffect {
        const command = normalizeCommandLine(typed).trim();

        if (command === "clear") {
            this.lines = [];
            return {};
        }

        this.print(`$ ${typed}`);

        if (command === "next") {
            this.print(this.text.noNext);
            return {};
        }

        if (command.startsWith("nano ")) {
            const [, file] = splitCommandRespectingQuotes(command);
            if (file) {
                this.print(this.text.openingEditor.replace("{file}", file));
                return { openEditor: this.resolve(file) };
            }
        }

        const headBefore = this.gitRepository.getHeadCommitId();
        const raw = this.commandProcessor.processCommand(command);
        const editorRequest = raw.find(line => line.startsWith(OPEN_EDITOR_MARKER));
        const output = raw.filter(line => !line.startsWith(OPEN_EDITOR_MARKER));
        this.print(...output);

        if (editorRequest) {
            return { openEditor: this.resolve(editorRequest.substring(OPEN_EDITOR_MARKER.length)) };
        }

        // `git commit` without a message prints nothing and leaves HEAD alone: that is the signal to
        // ask for the message, exactly as the level terminal does (see GameContext.handleCommand).
        if (
            parseCommand(command).command === "git commit" &&
            output.length === 0 &&
            this.gitRepository.getHeadCommitId() === headBefore
        ) {
            return { openCommitDialog: true };
        }

        return {};
    }

    private commitWithMessage(message: string): void {
        const escaped = message.replace(/[\\"$`]/g, char => `\\${char}`);
        this.print(...this.commandProcessor.processCommand(`git commit -m "${escaped}"`));
    }

    /** What the editor should show for a file: its contents, or nothing for a new file. */
    readFile(path: string): string {
        return this.fileSystem.getFileContents(this.resolve(path)) ?? "";
    }

    private writeFile(path: string, content: string): ExamCommandEffect {
        const fullPath = this.resolve(path);
        this.fileSystem.writeFile(fullPath, content);
        this.print(this.text.fileSaved.replace("{path}", path));

        const followUp = this.gitRepository.takeEditorFollowUp(fullPath);
        if (!followUp) return {};

        const raw = this.commandProcessor.processCommand(followUp);
        const editorRequest = raw.find(line => line.startsWith(OPEN_EDITOR_MARKER));
        this.print(...raw.filter(line => !line.startsWith(OPEN_EDITOR_MARKER)));
        return editorRequest ? { openEditor: this.resolve(editorRequest.substring(OPEN_EDITOR_MARKER.length)) } : {};
    }

    /** Which goals hold right now, in the task's order. A check that throws counts as not met. */
    goalResults(): boolean[] {
        const env = this.env;
        return this.task.goals.map(goal => {
            try {
                return goal.check(env);
            } catch {
                return false;
            }
        });
    }

    /** Every goal holds. */
    isSolved(): boolean {
        return this.goalResults().every(Boolean);
    }

    /** A path as typed, made absolute against the shell's working directory. */
    resolve(path: string): string {
        return resolvePath(path, this.commandProcessor.getCurrentDirectory());
    }

    private print(...lines: string[]): void {
        if (lines.length > 0) this.lines = [...this.lines, ...lines];
    }
}

/**
 * What is still waiting for the player after one more action. A new request replaces the old one;
 * saving answers the editor, a commit message answers the dialog, closing answers either. A plain
 * command leaves an open dialog open: in `git commit && git status` the status runs while the
 * dialog waits.
 */
function stillOwed(owed: ExamCommandEffect, action: ExamAction, effect: ExamCommandEffect): ExamCommandEffect {
    if (effect.openEditor || effect.openCommitDialog) return effect;
    switch (action.type) {
        case "dismiss":
            return {};
        case "save":
            return owed.openEditor ? {} : owed;
        case "commit":
            return owed.openCommitDialog ? {} : owed;
        case "run":
            return owed;
    }
}
