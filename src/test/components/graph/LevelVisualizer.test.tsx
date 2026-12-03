import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { LevelManager } from "~/models/LevelManager";
import { translations } from "~/translations";

/**
 * The graph as a level shows it, on a real repository: what a beginner can tap before the first
 * commit, and what stays when a teacher switches the graph's actions off.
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
    graphStep: null,
    handleCommand: vi.fn(),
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
});

beforeEach(() => {
    game.fileSystem = new FileSystem();
    game.gitRepository = new GitRepository(game.fileSystem);
    game.commandProcessor = new CommandProcessor(game.fileSystem, game.gitRepository, new ProgressManager());
    game.handleCommand = vi.fn();
});

const sh = (command: string) => game.commandProcessor.processCommand(command);

describe("LevelVisualizer before the first commit", () => {
    it("offers git init and git status in the empty graph, and runs them like typed commands", () => {
        render(<LevelVisualizer />);
        const list = screen.getByRole("list", { name: en["graph.start.title"] });
        const init = within(list).getByRole("button", { name: /Create a repository here/ });
        expect(init.textContent).toContain("$ git init");
        fireEvent.click(init);
        expect(game.handleCommand).toHaveBeenCalledWith("git init");
        fireEvent.click(within(list).getByRole("button", { name: /Check the status/ }));
        expect(game.handleCommand).toHaveBeenLastCalledWith("git status");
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
        expect(game.handleCommand).toHaveBeenCalledWith("git add .");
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
