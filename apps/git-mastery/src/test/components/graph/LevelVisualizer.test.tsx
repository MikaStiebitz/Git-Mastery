import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { LevelManager } from "~/models/LevelManager";
import { translations } from "~/translations";
import { takeSnapshot } from "~/lib/graph/snapshot";
import type { GraphStep } from "~/lib/graph/types";

/**
 * The graph as a level shows it, on a real repository: what a beginner can tap before the first
 * commit, what stays when a teacher switches the graph's actions off, what explain mode shows of
 * the state before a command, and where the keyboard goes after an action.
 */

const en = translations.en as Record<string, string>;

const game = {
    fileSystem: new FileSystem(),
    gitRepository: null as unknown as GitRepository,
    commandProcessor: null as unknown as CommandProcessor,
    levelManager: new LevelManager(),
    terminalOutput: [] as string[],
    currentStage: "Intro",
    currentLevel: 1,
    graphStep: null as GraphStep | null,
    handleCommand: vi.fn(),
    isCommitDialogOpen: false,
    isFileEditorOpen: false,
    patchSession: null,
};

vi.mock("~/contexts/GameContext", () => ({ useGameContext: () => game }));
vi.mock("~/contexts/LanguageContext", () => ({
    useLanguage: () => ({ t: (key: string) => en[key] ?? key, language: "en" }),
}));

const { LevelVisualizer } = await import("~/components/LevelVisualizer");

beforeAll(() => {
    // jsdom has no layout: the graph only needs these to exist.
    window.matchMedia ??= ((query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        onchange: null,
        dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    Element.prototype.scrollTo ??= () => {};
    Element.prototype.scrollIntoView ??= () => {};
});

beforeEach(() => {
    game.fileSystem = new FileSystem();
    game.gitRepository = new GitRepository(game.fileSystem);
    game.commandProcessor = new CommandProcessor(game.fileSystem, game.gitRepository, new ProgressManager());
    game.handleCommand = vi.fn();
    game.graphStep = null;
    game.terminalOutput = [];
    game.isCommitDialogOpen = false;
});

const sh = (command: string) => game.commandProcessor.processCommand(command);

/** Runs a command the way the game does: the terminal grows and the graph gets a step to explain. */
const step = (command: string) => {
    const before = takeSnapshot(game.gitRepository);
    const output = sh(command);
    game.graphStep = {
        id: (game.graphStep?.id ?? 0) + 1,
        command,
        before,
        after: takeSnapshot(game.gitRepository),
        failed: false,
    };
    game.terminalOutput = [...game.terminalOutput, `$ ${command}`, ...output];
};

let files = 0;
const commit = (message: string) => {
    files++;
    sh(`touch f${files}.txt`);
    sh(`git add f${files}.txt`);
    sh(`git commit -m "${message}"`);
};
beforeEach(() => {
    files = 0;
});

const nextFrame = () => act(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));

describe("LevelVisualizer before the first commit", () => {
    it("offers git init in the empty graph, and runs it like a typed command", () => {
        render(<LevelVisualizer />);
        const list = screen.getByRole("list", { name: en["graph.start.title"] });
        const init = within(list).getByRole("button", { name: /Create a repository here/ });
        expect(init.textContent).toContain("$ git init");
        fireEvent.click(init);
        expect(game.handleCommand).toHaveBeenCalledWith("git init");
    });

    it("asks for a file name in an empty repository and creates the file", () => {
        sh("git init");
        render(<LevelVisualizer />);
        fireEvent.click(screen.getByRole("button", { name: /Create a new file/ }));
        fireEvent.change(screen.getByRole("textbox", { name: "file name" }), { target: { value: "hello.txt" } });
        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        expect(game.handleCommand).toHaveBeenCalledWith("touch hello.txt");
    });

    it("shows new files as a working-directory node whose menu stages them", () => {
        sh("git init");
        sh("touch a.txt b.txt");
        render(<LevelVisualizer />);
        const node = screen.getByRole("button", { name: /^Working directory: 2 new files, not staged yet/ });
        fireEvent.click(node);
        const sheet = screen.getByTestId("graph-actions");
        expect(within(sheet).getByText("a.txt")).toBeTruthy();
        fireEvent.click(within(sheet).getByRole("button", { name: /Stage all changes/ }));
        expect(game.handleCommand).toHaveBeenCalledWith("git add -A");
    });

    it("turns the node into the next commit once something is staged", () => {
        sh("git init");
        sh("touch a.txt");
        sh("git add a.txt");
        render(<LevelVisualizer />);
        fireEvent.click(screen.getByRole("button", { name: /^Next commit: 1 file staged/ }));
        fireEvent.click(
            within(screen.getByTestId("graph-actions")).getByRole("button", { name: /Commit the staged changes/ }),
        );
        expect(game.handleCommand).toHaveBeenCalledWith("git commit");
    });
});

describe("LevelVisualizer with graph actions switched off", () => {
    it("keeps the empty graph's explanation but offers nothing to run", () => {
        render(<LevelVisualizer interactive={false} />);
        expect(screen.queryByRole("list", { name: en["graph.start.title"] })).toBeNull();
        expect(screen.queryByRole("button", { name: /Create a repository here/ })).toBeNull();
        expect(screen.getByText(en["visualizer.emptyInitHint"]!)).toBeTruthy();
    });

    it("still says what a commit is when tapped, without actions, and explains why", () => {
        sh("git init");
        sh("touch a.txt");
        sh("git add a.txt");
        sh('git commit -m "first"');
        render(<LevelVisualizer interactive={false} />);
        expect(screen.getByText(en["graph.hintLocked"]!)).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: /^Commit C1/ }));
        const sheet = screen.getByTestId("graph-actions");
        expect(within(sheet).getByText("first")).toBeTruthy();
        expect(within(sheet).getByText(en["graph.menu.locked"]!)).toBeTruthy();
        expect(within(sheet).getAllByRole("button")).toHaveLength(1); // only "Close"
        expect(game.handleCommand).not.toHaveBeenCalled();
    });

    it("does not let HEAD or a branch be picked up", () => {
        sh("git init");
        sh("touch a.txt");
        sh("git add a.txt");
        sh('git commit -m "first"');
        const { container, unmount } = render(<LevelVisualizer interactive={false} />);
        expect(container.querySelector(".cursor-grab")).toBeNull();
        unmount();
        const open = render(<LevelVisualizer />);
        expect(open.container.querySelector(".cursor-grab")).not.toBeNull();
    });
});

describe("LevelVisualizer before the first commit, continued", () => {
    it("names a branch without commits as such, and leaves nothing to tap on it", () => {
        sh("git init");
        sh("touch a.txt");
        render(<LevelVisualizer />);
        expect(screen.getByRole("img", { name: "Branch main, no commits yet" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: /^Branch main/ })).toBeNull();
    });

    it("shows a staged deletion as such in the working directory's menu", () => {
        sh("git init");
        commit("first");
        sh("git rm f1.txt");
        render(<LevelVisualizer />);
        fireEvent.click(screen.getByRole("button", { name: /^Next commit: 1 file staged/ }));
        const sheet = screen.getByTestId("graph-actions");
        expect(within(sheet).getByText(en["graph.work.state.removed"]!)).toBeTruthy();
        expect(within(sheet).queryByText(en["graph.work.state.staged"]!)).toBeNull();
    });

    it("writes per-file commands from the terminal's folder", () => {
        sh("git init");
        sh("mkdir src");
        sh("touch src/a.txt");
        sh("cd src");
        render(<LevelVisualizer />);
        fireEvent.click(screen.getByRole("button", { name: /^Working directory: 1 new file/ }));
        fireEvent.click(within(screen.getByTestId("graph-actions")).getByRole("button", { name: /Stage src\/a.txt/ }));
        expect(game.handleCommand).toHaveBeenCalledWith("git add a.txt");
    });
});

describe("LevelVisualizer explain mode", () => {
    it("draws the working directory as it was in the before view", () => {
        sh("git init");
        sh("touch a.txt");
        step("git add a.txt");
        const view = render(<LevelVisualizer />);
        expect(screen.getByRole("button", { name: /^Next commit: 1 file staged/ })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Before" }));
        expect(screen.getByRole("button", { name: /^Working directory: 1 new file, not staged yet/ })).toBeTruthy();

        step('git commit -m "a"');
        view.rerender(<LevelVisualizer />);
        // The draft fading out after the commit still says what it was, and is no longer a control.
        expect(screen.getByRole("img", { name: /^Next commit: 1 file staged/ })).toBeTruthy();
        expect(screen.queryByRole("button", { name: /^Working directory/ })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Before" }));
        expect(screen.getByRole("button", { name: /^Next commit: 1 file staged/ })).toBeTruthy();
    });

    it("names the branch HEAD was on in the before view", () => {
        sh("git init");
        commit("first");
        step("git switch -c dev");
        render(<LevelVisualizer />);
        expect(screen.getByRole("button", { name: "HEAD, on branch dev" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Before" }));
        expect(screen.getByRole("button", { name: "HEAD, on branch main" })).toBeTruthy();
    });

    it("keeps an unreachable commit to look at, not to tap", () => {
        sh("git init");
        commit("first");
        commit("second");
        step("git reset --hard HEAD~1");
        render(<LevelVisualizer />);
        expect(screen.getByRole("img", { name: /^Unreachable commit C2/ })).toBeTruthy();
        expect(screen.queryByRole("button", { name: /^Unreachable commit C2/ })).toBeNull();
    });

    it("keeps its live region from the empty graph to the drawn one, so every story is read out", () => {
        const view = render(<LevelVisualizer />);
        const live = view.container.querySelector("[aria-live=polite]")!;
        expect(live.textContent).toBe("");
        step("git init");
        view.rerender(<LevelVisualizer />);
        expect(view.container.querySelector("[aria-live=polite]")).toBe(live);
        const initStory = live.textContent;
        expect(initStory).not.toBe("");
        step("touch a.txt");
        view.rerender(<LevelVisualizer />);
        expect(screen.getByRole("region", { name: en["graph.canvas.label"] })).toBeTruthy();
        expect(view.container.querySelector("[aria-live=polite]")).toBe(live);
        expect(live.textContent).not.toBe(initStory);
    });

    describe("under reduced motion", () => {
        let matchMedia: typeof window.matchMedia;
        beforeEach(() => {
            matchMedia = window.matchMedia;
            window.matchMedia = ((query: string) => ({
                ...matchMedia(query),
                matches: query.includes("reduce"),
            })) as typeof window.matchMedia;
        });
        afterEach(() => {
            window.matchMedia = matchMedia;
            vi.useRealTimers();
        });

        it("replays by showing the state before for a moment, then the result", () => {
            sh("git init");
            sh("touch a.txt");
            step("git add a.txt");
            vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
            render(<LevelVisualizer />);
            const beforeButton = screen.getByRole("button", { name: "Before" });
            fireEvent.click(screen.getByRole("button", { name: en["graph.panel.replay"] }));
            expect(beforeButton.getAttribute("aria-pressed")).toBe("true");
            act(() => {
                vi.advanceTimersByTime(1300);
            });
            expect(beforeButton.getAttribute("aria-pressed")).toBe("false");
            expect(screen.getByRole("button", { name: "After" }).getAttribute("aria-pressed")).toBe("true");
        });
    });
});

describe("LevelVisualizer and the keyboard", () => {
    it("hands the focus back to the commit whose menu ran a command", () => {
        sh("git init");
        commit("first");
        render(<LevelVisualizer />);
        const node = screen.getByRole("button", { name: /^Commit C1/ });
        node.focus();
        fireEvent.click(node);
        const sheet = screen.getByTestId("graph-actions");
        fireEvent.click(within(sheet).getByRole("button", { name: /Show C1/ }));
        expect(screen.queryByTestId("graph-actions")).toBeNull();
        expect(document.activeElement).toBe(node);
    });

    it("puts the focus on HEAD when the command took away what opened the menu", async () => {
        sh("git init");
        commit("first");
        sh("git branch dev");
        game.handleCommand = vi.fn((command: string) => step(command));
        const view = render(<LevelVisualizer />);
        const pill = screen.getByRole("button", { name: /^Branch dev/ });
        pill.focus();
        fireEvent.click(pill);
        fireEvent.click(within(screen.getByTestId("graph-actions")).getByRole("button", { name: /^Delete dev/ }));
        expect(game.handleCommand).toHaveBeenCalledWith("git branch -d dev");
        view.rerender(<LevelVisualizer />);
        await nextFrame();
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "HEAD, on branch main" }));
    });

    it("gives the focus back once a dialog the command opened closes", async () => {
        sh("git init");
        sh("touch a.txt");
        sh("git add a.txt");
        game.handleCommand = vi.fn(() => {
            game.isCommitDialogOpen = true;
        });
        const view = render(<LevelVisualizer />);
        const draft = screen.getByRole("button", { name: "Next commit: 1 file staged" });
        draft.focus();
        fireEvent.click(draft);
        fireEvent.click(
            within(screen.getByTestId("graph-actions")).getByRole("button", { name: /Commit the staged changes/ }),
        );
        view.rerender(<LevelVisualizer />);
        // The dialog took the focus and, cancelled, has no trigger to give it back to.
        draft.blur();
        await nextFrame();
        expect(document.activeElement).toBe(document.body);
        game.isCommitDialogOpen = false;
        view.rerender(<LevelVisualizer />);
        await nextFrame();
        expect(document.activeElement).toBe(draft);
    });
});

describe("LevelVisualizer while a card waits for a commit", () => {
    it("lets only commits answer a tap: a branch label opens no menu", () => {
        sh("git init");
        commit("first");
        sh("git branch dev");
        const onPick = vi.fn();
        render(<LevelVisualizer pickTargets={{ commits: true, branches: false, onPick }} />);
        fireEvent.click(screen.getByRole("button", { name: /^Branch dev/ }));
        expect(screen.queryByTestId("graph-actions")).toBeNull();
        expect(onPick).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: /^Commit C1/ }));
        expect(onPick).toHaveBeenCalledWith({ type: "commit", id: expect.any(String) });
    });
});

describe("LevelVisualizer outside the repository", () => {
    it("offers only stepping in, and nothing to drag, while the terminal is outside", () => {
        sh("mkdir repo");
        sh("cd repo");
        sh("git init");
        commit("first");
        sh("cd ..");
        const { container } = render(<LevelVisualizer />);
        expect(container.querySelector(".cursor-grab")).toBeNull();
        for (const name of [/^Commit C1/, /^HEAD/, /^Branch main/]) {
            fireEvent.click(screen.getByRole("button", { name }));
            const sheet = screen.getByTestId("graph-actions");
            const commands = within(sheet)
                .queryAllByText(/^\$ /)
                .map(line => line.textContent);
            expect(commands).toEqual(["$ cd repo"]);
            fireEvent.click(screen.getByRole("button", { name: "Close" }));
        }
    });
});

describe("LevelVisualizer while an operation waits", () => {
    it("keeps the working directory, named without an empty detail, when a cherry-pick stops with nothing left", () => {
        sh("git init");
        commit("first");
        sh("git switch -c dev");
        commit("second");
        sh("git switch main");
        sh("git cherry-pick dev");
        sh("git cherry-pick dev");
        const { container } = render(<LevelVisualizer />);
        const node = container.querySelector<HTMLElement>('button[aria-label^="Working directory"]')!;
        expect(node.getAttribute("aria-label")).toBe("Working directory");
        fireEvent.click(node);
        const sheet = screen.getByTestId("graph-actions");
        expect(within(sheet).getByRole("button", { name: /git cherry-pick --skip/ })).toBeTruthy();
    });
});

describe("LevelVisualizer drawing another repository", () => {
    it("draws the repository it is given, read-only and without a step to explain", () => {
        // The game's own repository is empty; the one handed in (the exam's) has a commit.
        const otherFs = new FileSystem();
        const other = new GitRepository(otherFs);
        const run = (command: string) =>
            new CommandProcessor(otherFs, other, new ProgressManager()).processCommand(command);
        run("git init");
        run("touch a.txt");
        run("git add a.txt");
        run('git commit -m "exam work"');
        game.graphStep = {
            id: 1,
            command: "git status",
            before: takeSnapshot(game.gitRepository),
            after: takeSnapshot(game.gitRepository),
            failed: false,
        };

        render(<LevelVisualizer source={{ gitRepository: other, refreshKey: "task-1-0" }} />);

        expect(screen.getByRole("button", { name: /^Commit C1/ })).toBeTruthy();
        // The game's last command is none of this repository's business, and nothing can be run.
        expect(screen.queryByText("git status")).toBeNull();
        expect(screen.queryByRole("button", { name: en["graph.panel.toggle"]! })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: /^Commit C1/ }));
        const sheet = screen.getByTestId("graph-actions");
        expect(within(sheet).getAllByRole("button")).toHaveLength(1); // only "Close"
        expect(game.handleCommand).not.toHaveBeenCalled();
    });
});
