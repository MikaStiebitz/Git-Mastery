import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { translations } from "~/translations";
import type { GameContextProps } from "~/types";
import { CommandService } from "~/components/Terminal/services/Command";

/**
 * What the game records for the commit graph: one step per typed line, per dialog and per editor
 * save, named after what really ran, and a look that never hides a change the graph has not shown.
 */

const en = translations.en as Record<string, string>;

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock("~/contexts/LanguageContext", () => ({
    useLanguage: () => ({ t: (key: string) => en[key] ?? key, language: "en" }),
}));
vi.mock("~/lib/SoundManager", () => ({ useSoundManager: () => ({ playSound: vi.fn() }) }));
vi.mock("~/components/GitMascot", () => ({ cueMascot: vi.fn() }));

const { GameProvider, useGameContext } = await import("~/contexts/GameContext");

let game: GameContextProps;
function Probe() {
    game = useGameContext();
    return null;
}

const type = (line: string) => act(() => game.handleCommandLine(line));
const write = (path: string, content: string) => act(() => game.fileSystem.writeFile(path, content));
const step = () => game.graphStep!;
const branches = (snapshot = step().after) => Object.keys(snapshot.branches).sort();
const commits = (snapshot = step().after) => Object.keys(snapshot.commits).length;

beforeEach(() => {
    localStorage.clear();
    render(
        <GameProvider>
            <Probe />
        </GameProvider>,
    );
    // A known folder: README.md and src/index.js, no repository yet.
    act(() => game.resetTerminalForPlayground());
});

/** A repository with one commit, and the graph caught up with it. */
const committed = () => {
    type("git init");
    type("git add .");
    type('git commit -m "first"');
    act(() => game.markGraphStepSeen(step().id));
};

describe("a typed line", () => {
    it("is one step, from before its first command to after its last", () => {
        type("git init");
        type('git add . && git commit -m "first" && git log --oneline');

        expect(step().command).toBe('git add . && git commit -m "first" && git log --oneline');
        expect(commits(step().before)).toBe(0);
        expect(step().before.work.untracked).toContain("README.md");
        expect(commits()).toBe(1);
        expect(step().failed).toBe(false);
        // The terminal still shows every command on its own.
        expect(game.terminalOutput).toEqual(
            expect.arrayContaining(["$ git add .", '$ git commit -m "first"', "$ git log --oneline"]),
        );
    });

    it("keeps the separators it was typed with, and fails when any command failed", () => {
        committed();
        type("git branch feat; git push");

        expect(step().command).toBe("git branch feat; git push");
        expect(branches(step().before)).toEqual(["main"]);
        expect(branches()).toEqual(["feat", "main"]);
        expect(step().failed).toBe(true);
    });

    it("names an alias by the command it stands for", () => {
        committed();
        type("git config alias.co checkout");
        type("git co -b topic && git status");

        expect(step().command).toBe("git checkout -b topic && git status");
        expect(step().after.head).toMatchObject({ kind: "branch", name: "topic" });
    });

    it("keeps an alias as typed when what it stands for would read as two commands", () => {
        committed();
        type('git config alias.both "add . && commit"');
        act(() => game.markGraphStepSeen(step().id));
        type("git both");

        expect(step().command).toBe("git both");
    });

    it("leaves out a command that opened an editor instead of running", () => {
        committed();
        type("nano notes.md && git status");

        expect(step().command).toBe("git status");
        expect(game.currentFile.name).toBe("/notes.md");
    });

    it("ends with the old level when `next` starts another one", () => {
        act(() => game.debugCompleteCurrentLevel());
        const level = game.currentLevel;
        type("git init && next");

        expect(game.currentLevel).not.toBe(level);
        expect(game.graphStep).toBeNull();
    });
});

describe("a look after a change", () => {
    it("keeps the change the graph has not shown yet", () => {
        committed();
        type("git branch feat");
        const change = step();
        type("git status");
        type("git log --oneline");
        type("git push");

        expect(step()).toBe(change);
    });

    it("gets its own step once the graph has shown the change", () => {
        committed();
        type("git status");

        expect(step().command).toBe("git status");
    });

    it("does not keep a change that a newer change replaced", () => {
        committed();
        type("git branch feat");
        type("git branch topic");

        expect(step().command).toBe("git branch topic");
    });
});

describe("saving in the editor", () => {
    it("is named after the nano that opened the file", () => {
        type("nano notes.md");
        act(() => game.handleFileEdit(game.currentFile.name, "hello\n"));

        expect(step().command).toBe("nano notes.md");
    });

    it("is not named after a cancelled nano when another file was opened from the file tree", () => {
        type("nano README.md");
        // The player cancels that editor and edits src/index.js with the file tree's pencil.
        act(() => game.openFileEditor("/src/index.js"));
        act(() => game.handleFileEdit(game.currentFile.name, "changed\n"));

        expect(step().command).toBe("nano src/index.js");
    });

    it("is not named after a nano from before the level started again", () => {
        type("nano ./README.md");
        act(() => game.resetTerminalForPlayground());
        act(() => game.openFileEditor("/README.md"));
        act(() => game.handleFileEdit(game.currentFile.name, "changed\n"));

        expect(step().command).toBe("nano README.md");
    });

    it("is not named after a cancelled `git rebase -i` when another file was opened", () => {
        committed();
        type('touch two.txt && git add . && git commit -m "two"');
        type("git rebase -i HEAD~1");
        act(() => game.openFileEditor("/README.md"));
        act(() => game.handleFileEdit(game.currentFile.name, "edited\n"));

        expect(step().command).toBe("nano README.md");
    });

    it("names the todo list's save after the `git rebase -i` that opened it", () => {
        committed();
        type('touch two.txt && git add . && git commit -m "two"');
        type("git rebase -i HEAD~1");
        act(() => game.handleFileEdit(game.currentFile.name, game.currentFile.content));

        expect(step().command).toBe("git rebase -i HEAD~1");
    });

    it("names a file below the terminal's folder the way nano would be typed there", () => {
        type("cd src");
        act(() => game.openFileEditor("/src/index.js"));
        act(() => game.handleFileEdit(game.currentFile.name, "changed\n"));

        expect(step().command).toBe("nano index.js");
    });
});

describe("one step per dialog", () => {
    it("records the commit dialog's commit, not the `git commit` that opened it", () => {
        type("git init && git add .");
        const staged = step();
        type("git commit");
        expect(game.isCommitDialogOpen).toBe(true);
        expect(step()).toBe(staged);

        act(() => game.handleCommit("first"));
        expect(step().command).toBe('git commit -m "first"');
        expect(commits(step().before)).toBe(0);
        expect(commits()).toBe(1);
    });

    it("records the hunk picker's answer as the patch command", () => {
        committed();
        write("/README.md", "changed\n");
        type("git add -p");
        expect(game.patchSession).not.toBeNull();
        const id = step().id;

        act(() => game.finishPatchSession(["y"]));
        expect(step().command).toBe("git add -p");
        expect(step().id).toBeGreaterThan(id);
        expect(step().after.work.staged).toContain("README.md");
    });

    it("records each file git mergetool resolves", () => {
        committed();
        type("git switch -c topic");
        write("/README.md", "topic\n");
        type('git commit -am "topic" && git switch main');
        write("/README.md", "main\n");
        type('git commit -am "main"');
        type("git merge topic");
        type("git mergetool");
        expect(game.currentFile.mergetool).toBe(true);

        act(() => game.resolveMergetoolFile(game.currentFile.name, "both\n"));
        expect(step().command).toBe("git mergetool");
        expect(step().before.work.conflicted).toEqual(["README.md"]);
        expect(step().after.work.conflicted).toEqual([]);
    });
});

describe("a level that starts again", () => {
    it("forgets the last step on a reset and on a switch", () => {
        type("git init");
        expect(game.graphStep).not.toBeNull();
        act(() => game.resetCurrentLevel());
        expect(game.graphStep).toBeNull();

        type("git init");
        act(() => game.handleLevelFromUrl("Files", 2));
        expect(game.graphStep).toBeNull();
    });
});

describe("the terminal", () => {
    it("hands the whole typed line to the game", () => {
        const handleCommandLine = vi.fn();
        const service = new CommandService(handleCommandLine, false);
        service.executeCommand("git add . && git commit -m 'a; b'; git log");
        service.executeCommand("   ");

        expect(handleCommandLine).toHaveBeenCalledTimes(1);
        expect(handleCommandLine).toHaveBeenCalledWith("git add . && git commit -m 'a; b'; git log", false);
    });
});
