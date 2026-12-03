import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import { LevelManager } from "~/models/LevelManager";
import { translations } from "~/translations";
import { buildCommitGraph } from "~/lib/buildCommitGraph";
import { branchRole, commitLabels, describeGraph, laneRoles, type GraphDescription } from "~/lib/describeGraph";

/**
 * The text twin of the commit graph, checked over real repositories driven by the same commands a
 * player types. Every expectation is a whole sentence on purpose: these strings are what a screen
 * reader says, so a stray space, a missing full stop or a wrong commit label is a real bug.
 */

type Lang = keyof typeof translations;

/** The same lookup the app's `t` does, minus the English fallback, so a missing key shows up. */
const translator = (lang: Lang) => (key: string) => (translations[lang] as Record<string, string>)[key] ?? key;

const en = translator("en");
const de = translator("de");

let fs: FileSystem;
let git: GitRepository;
let cp: CommandProcessor;

/**
 * Run a command one simulated second after the previous one. The graph orders commits by their
 * timestamp, so a real-looking clock (and not ten commits in the same millisecond) is what makes
 * the commit labels here the labels a player actually sees.
 */
const run = (command: string): string[] => {
    vi.setSystemTime(Date.now() + 1000);
    return cp.processCommand(command);
};

const commit = (file: string, message: string) => {
    fs.writeFile(`/${file}`, `${message}\n`);
    run(`git add ${file}`);
    return run(`git commit -m "${message}"`);
};

/** The short id the graph shows for the commit a revision names. */
const short = (revision: string): string => {
    const id = git.resolveCommit(revision);
    if (!id) throw new Error(`no commit for ${revision}`);
    return id.substring(0, 7);
};

const lines = (description: GraphDescription): string[] => description.lines.map(line => line.text);

/** The branch lines as [branch, base] pairs: the first branch a line names, and the one it is told against. */
const relations = (description: GraphDescription): Array<[string, string | undefined]> =>
    description.lines
        .filter(line => line.kind === "branch")
        .map(line => {
            const [branch, base] = line.parts.filter(part => part.type === "branch").map(part => part.name);
            return [branch!, base];
        });

/**
 * No branch may be told against a branch that is in turn told against it ("A branches off B",
 * "B branches off A"): following the bases from any branch must reach a branch told plainly.
 */
const expectNoCycle = (description: GraphDescription) => {
    const baseOf = new Map(relations(description));
    for (const start of baseOf.keys()) {
        const seen = new Set<string>();
        let current: string | undefined = start;
        while (current !== undefined) {
            expect(seen.has(current), `${start} is told against itself through ${[...seen].join(" -> ")}`).toBe(false);
            seen.add(current);
            current = baseOf.get(current);
        }
    }
};

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-02T09:00:00Z"));
    fs = new FileSystem();
    git = new GitRepository(fs);
    cp = new CommandProcessor(fs, git, new ProgressManager());
});

afterEach(() => {
    vi.useRealTimers();
});

describe("describeGraph", () => {
    describe("before there is a graph", () => {
        it("says there is no repository before git init", () => {
            const description = describeGraph(git, en);

            expect(description.summary.text).toBe("No Git repository yet, so there is no graph to describe.");
            expect(description.lines).toEqual([]);
            expect(description.text).toBe(description.summary.text);
        });

        it("names the empty branch HEAD is on after git init", () => {
            run("git init");

            const description = describeGraph(git, en);

            expect(description.summary.text).toBe("The repository has no commits yet; HEAD is on main.");
            expect(description.lines).toEqual([]);
        });

        it("mentions files that are not committed yet, even before the first commit", () => {
            run("git init");
            fs.writeFile("/README.md", "# Hello");
            fs.writeFile("/notes.txt", "todo");
            run("git add README.md");

            expect(lines(describeGraph(git, en))).toEqual(["Not committed yet: 1 staged file and 1 untracked file."]);
        });
    });

    describe("a linear history", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "First");
            commit("b.txt", "Second");
            commit("c.txt", "Third");
        });

        it("summarises commits, branches and where HEAD is in one sentence", () => {
            expect(describeGraph(git, en).summary.text).toBe("3 commits and 1 branch; HEAD is on main at C2.");
        });

        it("says where the branch points and lists the commits newest first, with their short ids", () => {
            expect(lines(describeGraph(git, en))).toEqual([
                "main points to C2.",
                "Commits, newest first:",
                `C2 (HEAD): Third (${short("HEAD")}).`,
                `C1: Second (${short("HEAD~1")}).`,
                `C0: First (${short("HEAD~2")}).`,
            ]);
        });

        it("uses the singular for a single commit", () => {
            run("git reset --hard HEAD~2");
            expect(describeGraph(git, en).summary.text).toBe("1 commit and 1 branch; HEAD is on main at C0.");
        });

        it("joins the summary and every line into one plain text for aria-describedby", () => {
            const description = describeGraph(git, en);
            expect(description.text).toBe([description.summary.text, ...lines(description)].join(" "));
        });

        it("labels commits exactly like the graph does (C0 is the oldest)", () => {
            const graph = buildCommitGraph(git.getAllCommits(), git.getBranchHeads(), git.getCurrentBranch());
            const labels = commitLabels(graph);
            expect(labels.get(git.resolveCommit("HEAD~2")!)).toBe("C0");
            expect(labels.get(git.resolveCommit("HEAD")!)).toBe("C2");
        });
    });

    describe("branches", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "Initial commit");
            commit("b.txt", "Add README");
        });

        it("says a new branch points at the same commit as main", () => {
            run("git branch feature");

            expect(lines(describeGraph(git, en)).slice(0, 2)).toEqual([
                "main points to C1.",
                "feature points to C1, the same commit as main.",
            ]);
        });

        it("says where a feature branch forks and how many commits it has of its own", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            commit("style.txt", "Style login form");

            const description = describeGraph(git, en);

            expect(description.summary.text).toBe("4 commits and 2 branches; HEAD is on feature at C3.");
            expect(lines(description).slice(0, 2)).toEqual([
                "main points to C1.",
                "feature points to C3, branches off main at C1 and has 2 commits of its own.",
            ]);
        });

        it("uses the singular for a branch with one commit of its own", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");

            expect(lines(describeGraph(git, en))[1]).toBe(
                "feature points to C2, branches off main at C1 and has 1 commit of its own.",
            );
        });

        it("keeps the fork point when main has moved on as well", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            commit("style.txt", "Style login form");
            run("git switch main");
            commit("docs.txt", "Update docs");

            // The graph numbers main's newer commit C2, before the feature commits (C3, C4).
            expect(lines(describeGraph(git, en)).slice(0, 2)).toEqual([
                "main points to C2.",
                "feature points to C4, branches off main at C1 and has 2 commits of its own.",
            ]);
        });

        it("describes a branch cut from a feature branch against that feature branch", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch -c feature-ui");
            commit("ui.txt", "Polish the login button");

            expect(lines(describeGraph(git, en)).slice(0, 3)).toEqual([
                "main points to C1.",
                "feature points to C2, branches off main at C1 and has 1 commit of its own.",
                "feature-ui points to C3, branches off feature at C2 and has 1 commit of its own.",
            ]);
        });

        it("names a second branch on the same tip after the one described first", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git branch feature-copy");

            expect(lines(describeGraph(git, en))[2]).toBe("feature-copy points to C2, the same commit as feature.");
        });

        it("says a branch main simply moved past is behind, not merged", () => {
            run("git branch old-idea");
            commit("c.txt", "Move on");
            commit("d.txt", "Move on again");

            // Nothing was merged: main grew past the branch, so "merged" would teach the wrong thing.
            expect(lines(describeGraph(git, en))[1]).toBe("old-idea points to C1 and is 2 commits behind main.");
        });

        it("says behind, not merged, after a fast-forward when main moves on", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch main");
            run("git merge feature");
            commit("docs.txt", "Update docs");

            expect(lines(describeGraph(git, en))[1]).toBe("feature points to C2 and is 1 commit behind main.");
        });

        it("tells two branches that diverged from each other without contradicting itself", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch -c feature-ui");
            commit("ui.txt", "Polish the login button");
            run("git switch feature");
            commit("validate.txt", "Validate the login form");

            const description = describeGraph(git, en);

            // Both share C2 beyond main, then each went its own way. Git does not record which one
            // was cut from which, so the one told first is told against main and the other against
            // it: never each against the other. The graph numbers feature's newer commit C3.
            expect(lines(description).slice(0, 3)).toEqual([
                "main points to C1.",
                "feature points to C3, branches off main at C1 and has 2 commits of its own.",
                "feature-ui points to C4, branches off feature at C2 and has 1 commit of its own.",
            ]);
            expectNoCycle(description);
        });

        it("tells the branch closer to main first, whatever the names", () => {
            run("git switch -c zeta");
            commit("login.txt", "Add login form");
            run("git switch -c alpha");
            commit("ui.txt", "Polish the login button");

            // alpha sorts first by name, but it was cut from zeta: zeta is told first, as its base.
            expect(lines(describeGraph(git, en)).slice(0, 3)).toEqual([
                "main points to C1.",
                "zeta points to C2, branches off main at C1 and has 1 commit of its own.",
                "alpha points to C3, branches off zeta at C2 and has 1 commit of its own.",
            ]);
        });

        it("says a branch merged into another branch is merged into that one", () => {
            run("git switch -c develop");
            commit("api.txt", "Add the API");
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch develop");
            commit("docs.txt", "Document the API");
            run("git merge feature");

            const description = describeGraph(git, en);
            expect(lines(description)).toEqual(
                expect.arrayContaining([
                    "feature points to C4 and is merged into develop.",
                    "develop points to C5, branches off main at C1 and has 4 commits of its own.",
                ]),
            );
            expectNoCycle(description);
        });

        it("says a fast-forwarded branch now points at the same commit as main", () => {
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch main");
            run("git merge feature");

            expect(lines(describeGraph(git, en)).slice(0, 2)).toEqual([
                "main points to C2.",
                "feature points to C2, the same commit as main.",
            ]);
        });

        it("says an orphan branch shares no history with main", () => {
            run("git switch --orphan docs");
            commit("guide.txt", "Start the docs");

            // Two roots: the graph happens to number the docs root C0 and main's commits C1, C2.
            const labels = commitLabels(
                buildCommitGraph(git.getAllCommits(), git.getBranchHeads(), git.getCurrentBranch()),
            );
            const docsLabel = labels.get(git.resolveCommit("docs")!);
            expect(lines(describeGraph(git, en))).toContain(
                `docs points to ${docsLabel} and shares no history with main.`,
            );
        });

        it("says HEAD sits on a branch that has no commits yet", () => {
            run("git switch --orphan docs");

            expect(describeGraph(git, en).summary.text).toBe(
                "2 commits and 1 branch; HEAD is on docs, which has no commits yet.",
            );
        });

        it("tags every branch with its Git legend role for the visible pills", () => {
            run("git branch feature/login");
            run("git branch hotfix-crash");

            const branchParts = describeGraph(git, en)
                .lines.flatMap(line => line.parts)
                .filter(part => part.type === "branch");
            expect(branchParts).toContainEqual({ type: "branch", name: "main", role: "main" });
            expect(branchParts).toContainEqual({ type: "branch", name: "feature/login", role: "feature" });
            expect(branchParts).toContainEqual({ type: "branch", name: "hotfix-crash", role: "fix" });
        });
    });

    describe("merges", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch main");
            commit("docs.txt", "Update docs");
            run("git merge feature");
        });

        it("says the merged branch is merged and names both parents of the merge commit", () => {
            const description = describeGraph(git, en);

            expect(description.summary.text).toBe("4 commits and 2 branches; HEAD is on main at C3.");
            expect(lines(description).slice(0, 3)).toEqual([
                "main points to C3.",
                "feature points to C2 and is merged into main.",
                "C3 is a merge commit joining C1 and C2.",
            ]);
        });

        it("lists the merge commit with its message in the commit list", () => {
            expect(lines(describeGraph(git, en))).toContain(`C3 (HEAD): Merge branch 'feature' (${short("HEAD")}).`);
        });

        it("caps a long run of merges and says how many more there are", () => {
            for (let i = 1; i <= 4; i++) {
                run(`git switch -c topic-${i}`);
                commit(`topic-${i}.txt`, `Topic ${i}`);
                run("git switch main");
                commit(`main-${i}.txt`, `Main ${i}`);
                run(`git merge topic-${i}`);
            }

            const merges = lines(describeGraph(git, en)).filter(line => /merge commit/.test(line));
            expect(merges).toHaveLength(4);
            expect(merges[3]).toBe("And 2 more merge commits.");
        });
    });

    describe("detached HEAD", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "First");
            commit("b.txt", "Second");
            commit("c.txt", "Third");
            run("git switch --detach HEAD~1");
        });

        it("says HEAD is detached and at which commit", () => {
            expect(describeGraph(git, en).summary.text).toBe("3 commits and 1 branch; HEAD is detached at C1.");
        });

        it("explains what detached means before the branches", () => {
            expect(lines(describeGraph(git, en)).slice(0, 2)).toEqual([
                "Detached means HEAD points at a commit, not at a branch.",
                "main points to C2.",
            ]);
        });

        it("still says so when no branch is left at all", () => {
            run("git branch -D main");

            expect(describeGraph(git, en).summary.text).toBe("2 commits and no branches; HEAD is detached at C1.");
        });
    });

    describe("tags", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "First");
            commit("b.txt", "Second");
            commit("c.txt", "Third");
        });

        it("says which commit each tag marks, newest first", () => {
            run("git tag v1.0");
            run('git tag -a v0.9 -m "Beta" HEAD~1');

            const tagLines = lines(describeGraph(git, en)).filter(line => line.startsWith("Tag "));
            expect(tagLines).toEqual(["Tag v1.0 marks C2.", "Tag v0.9 marks C1."]);
        });

        it("caps a long tag list", () => {
            for (let i = 0; i < 7; i++) run(`git tag v0.${i} HEAD~${i % 3}`);

            const tagLines = lines(describeGraph(git, en)).filter(line => /\btags?\b/i.test(line));
            expect(tagLines).toHaveLength(6);
            expect(tagLines[5]).toBe("And 2 more tags.");
        });
    });

    describe("remote-tracking branches", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git remote add origin https://github.com/user/repo.git");
            run("git push -u origin main");
        });

        it("says origin/main is on the same commit right after a push", () => {
            expect(lines(describeGraph(git, en))).toContain("origin/main points to C0, the same commit as main.");
        });

        it("says main is ahead when there are commits to push", () => {
            commit("b.txt", "Local work");

            expect(lines(describeGraph(git, en))).toContain(
                "origin/main points to C0; main is 1 commit ahead (not pushed yet).",
            );
        });

        it("says main is behind after fetching a teammate's commits", () => {
            git.setRemoteCommits("main", [
                { id: "t1", message: "Teammate fix", files: { "/team.txt": "fix" } },
                { id: "t2", message: "Teammate docs", files: { "/team-docs.txt": "docs" } },
            ]);
            run("git fetch");

            const description = describeGraph(git, en);
            expect(description.summary.text).toBe("3 commits and 1 branch; HEAD is on main at C0.");
            expect(lines(description)).toContain(
                "origin/main points to C2; main is 2 commits behind (not pulled yet).",
            );
        });

        it("says when main and origin/main have diverged", () => {
            git.setRemoteCommits("main", [{ id: "t1", message: "Teammate fix", files: { "/team.txt": "fix" } }]);
            run("git fetch");
            commit("b.txt", "Local work");

            // Local work is the newer commit, so the graph numbers it C1 and the fetched one C2.
            expect(lines(describeGraph(git, en))).toContain(
                "origin/main points to C2; main is 1 commit ahead and 1 commit behind.",
            );
        });

        it("marks remote-tracking refs apart from local branches for the visible pills", () => {
            const parts = describeGraph(git, en).lines.flatMap(line => line.parts);
            expect(parts).toContainEqual({ type: "remote", name: "origin/main", role: "main" });
        });
    });

    describe("uncommitted work", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "First");
            commit("b.txt", "Second");
        });

        it("counts staged, changed and untracked files in one line", () => {
            fs.writeFile("/a.txt", "changed");
            fs.writeFile("/c.txt", "new and staged");
            run("git add c.txt");
            fs.writeFile("/d.txt", "new");
            fs.writeFile("/e.txt", "new");

            expect(lines(describeGraph(git, en))).toContain(
                "Not committed yet: 1 staged file, 1 changed file and 2 untracked files.",
            );
        });

        it("counts files with merge conflicts", () => {
            run("git switch -c feature");
            fs.writeFile("/a.txt", "feature version");
            run("git commit -am 'Feature edit'");
            run("git switch main");
            fs.writeFile("/a.txt", "main version");
            run("git commit -am 'Main edit'");
            run("git merge feature");

            expect(lines(describeGraph(git, en))).toContain("Not committed yet: 1 file with conflicts.");
        });

        it("says nothing about the working tree when it is clean", () => {
            expect(lines(describeGraph(git, en)).some(line => line.startsWith("Not committed"))).toBe(false);
        });
    });

    describe("long histories", () => {
        beforeEach(() => {
            run("git init");
            for (let i = 1; i <= 20; i++) commit(`file-${i}.txt`, `Commit number ${i}`);
        });

        it("lists only the newest commits and says how many older ones there are", () => {
            const description = describeGraph(git, en);
            const commitLines = lines(description).filter(line => /^C\d+( \(HEAD\))?: /.test(line));

            expect(description.summary.text).toBe("20 commits and 1 branch; HEAD is on main at C19.");
            expect(commitLines).toHaveLength(8);
            expect(commitLines[0]).toBe(`C19 (HEAD): Commit number 20 (${short("HEAD")}).`);
            expect(lines(description).at(-1)).toBe("And 12 older commits.");
        });

        it("takes the cap as an option", () => {
            const commitLines = lines(describeGraph(git, en, { maxCommits: 3 })).filter(line =>
                /^C\d+( \(HEAD\))?: /.test(line),
            );
            expect(commitLines).toHaveLength(3);
            expect(lines(describeGraph(git, en, { maxCommits: 3 })).at(-1)).toBe("And 17 older commits.");
        });

        it("uses the singular for exactly one older commit", () => {
            expect(lines(describeGraph(git, en, { maxCommits: 19 })).at(-1)).toBe("And 1 older commit.");
        });

        it("shortens a very long commit message and only reads its subject line", () => {
            run(
                `git commit --allow-empty -m "Refactor the whole authentication flow so that sessions survive a reload" -m "Body text"`,
            );

            expect(lines(describeGraph(git, en))[2]).toBe(
                `C20 (HEAD): Refactor the whole authentication flow so that sessions… (${short("HEAD")}).`,
            );
        });
    });

    describe("the commit list", () => {
        beforeEach(() => {
            run("git init");
            commit("a.txt", "Initial commit");
            commit("b.txt", "Add README");
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            commit("style.txt", "Style login form");
            run("git switch main");
            commit("docs.txt", "Update docs");
        });

        it("is newest first even where the graph numbers the commits in another order", () => {
            const description = describeGraph(git, en);
            const log = lines(description).slice(lines(description).indexOf("Commits, newest first:") + 1);

            // The graph numbers main's newest commit C2, below the older feature commits C3 and C4;
            // the list keeps each commit's label but goes by when it was made, like `git log`.
            expect(log).toEqual([
                `C2 (HEAD): Update docs (${short("main")}).`,
                `C4: Style login form (${short("feature")}).`,
                `C3: Add login form (${short("feature~1")}).`,
                `C1: Add README (${short("main~1")}).`,
                `C0: Initial commit (${short("main~2")}).`,
            ]);
        });

        it("cuts the oldest commits, not the ones the graph happens to draw lowest", () => {
            const description = describeGraph(git, en, { maxCommits: 2 });
            const log = description.lines.filter(line => line.kind === "commit").map(line => line.text);
            expect(log).toEqual([
                `C2 (HEAD): Update docs (${short("main")}).`,
                `C4: Style login form (${short("feature")}).`,
                "And 3 older commits.",
            ]);
        });

        it("marks the commit a detached HEAD is on, in words and as a part", () => {
            run("git switch --detach HEAD~1");

            const description = describeGraph(git, en);
            const row = description.lines.find(line => line.kind === "commit" && line.text.includes("(HEAD)"));
            expect(row?.text).toBe(`C1 (HEAD): Add README (${short("HEAD")}).`);
            expect(row?.parts).toContainEqual({ type: "head" });
            // Only one row carries HEAD.
            expect(description.lines.filter(line => line.text.includes("(HEAD)"))).toHaveLength(1);
        });
    });

    describe("a real level", () => {
        it("tells Stash/1's feature and hotfix apart after a commit on feature (en and de)", () => {
            new LevelManager().setupLevel("Stash", 1, fs, git);
            run("git add .");
            run('git commit -m "WIP on feature"');

            // hotfix was cut from feature after its first commit; then feature moved on. Told the
            // other way round as well, each branch was said to branch off the other.
            const english = describeGraph(git, en);
            expect(english.lines.filter(line => line.kind === "branch").map(line => line.text)).toEqual([
                "main points to C0.",
                "feature points to C2, branches off main at C0 and has 2 commits of its own.",
                "hotfix points to C3, branches off feature at C1 and has 1 commit of its own.",
            ]);
            expectNoCycle(english);

            const german = describeGraph(git, de);
            expect(german.lines.filter(line => line.kind === "branch").map(line => line.text)).toEqual([
                "main zeigt auf C0.",
                "feature zeigt auf C2, zweigt bei C0 von main ab und hat 2 eigene Commits.",
                "hotfix zeigt auf C3, zweigt bei C1 von feature ab und hat 1 eigenen Commit.",
            ]);
            expectNoCycle(german);
        });

        it("tells Merge/1 without a cycle after the player commits on develop", () => {
            new LevelManager().setupLevel("Merge", 1, fs, git);
            fs.writeFile("/develop-note.txt", "note");
            run("git add develop-note.txt");
            run('git commit -m "Note on develop"');

            expectNoCycle(describeGraph(git, en));
            expectNoCycle(describeGraph(git, de));
        });
    });

    describe("parts", () => {
        it("spell out exactly the line's text, so the visible list and the plain text never drift", () => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git remote add origin https://github.com/user/repo.git");
            run("git push -u origin main");
            run("git switch -c feature");
            commit("b.txt", "Feature work");
            run("git tag v1.0");
            run("git switch main");
            commit("c.txt", "Main work");
            run("git merge feature");
            fs.writeFile("/d.txt", "untracked");

            for (const lang of Object.keys(translations) as Lang[]) {
                const description = describeGraph(git, translator(lang));
                for (const line of [description.summary, ...description.lines]) {
                    const spelled = line.parts
                        .map(part => {
                            switch (part.type) {
                                case "text":
                                case "message":
                                case "hash":
                                    return part.text;
                                case "branch":
                                case "remote":
                                case "tag":
                                    return part.name;
                                case "commit":
                                    return part.label;
                                case "head":
                                    return "HEAD";
                            }
                        })
                        .join("");
                    expect(spelled).toBe(line.text);
                    // A key that is missing in a language would leak out as "graphText.…".
                    expect(line.text).not.toMatch(/graphText\.|\{\w+\}/);
                }
            }
        });
    });

    describe("in German", () => {
        it("describes a forked feature branch", () => {
            run("git init");
            commit("a.txt", "Initial commit");
            commit("b.txt", "Add README");
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            commit("style.txt", "Style login form");

            const description = describeGraph(git, de);

            expect(description.summary.text).toBe("4 Commits und 2 Branches; HEAD steht auf feature bei C3.");
            expect(lines(description).slice(0, 3)).toEqual([
                "main zeigt auf C1.",
                "feature zeigt auf C3, zweigt bei C1 von main ab und hat 2 eigene Commits.",
                "Commits, neueste zuerst:",
            ]);
        });

        it("describes the empty states", () => {
            expect(describeGraph(git, de).summary.text).toBe(
                "Noch kein Git-Repository, also gibt es auch noch keinen Graphen.",
            );
            run("git init");
            expect(describeGraph(git, de).summary.text).toBe(
                "Das Repository hat noch keine Commits; HEAD steht auf main.",
            );
        });

        it("describes a detached HEAD, a merge and a tag", () => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git switch -c feature");
            commit("login.txt", "Add login form");
            run("git switch main");
            commit("docs.txt", "Update docs");
            run("git merge feature");
            run("git tag v1.0");
            run("git switch --detach HEAD~1");

            const description = describeGraph(git, de);
            expect(description.summary.text).toBe("4 Commits und 2 Branches; HEAD ist losgelöst und steht auf C1.");
            expect(lines(description).slice(0, 5)).toEqual([
                "Losgelöst heißt: HEAD zeigt direkt auf einen Commit statt auf einen Branch.",
                "main zeigt auf C3.",
                "feature zeigt auf C2 und ist in main gemergt.",
                "C3 ist ein Merge-Commit, der C1 und C2 zusammenführt.",
                "Tag v1.0 markiert C3.",
            ]);
        });

        it("describes a remote that is ahead and uncommitted work", () => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git remote add origin https://github.com/user/repo.git");
            run("git push -u origin main");
            git.setRemoteCommits("main", [{ id: "t1", message: "Teammate fix", files: { "/team.txt": "fix" } }]);
            run("git fetch");
            fs.writeFile("/a.txt", "changed");

            expect(lines(describeGraph(git, de))).toEqual(
                expect.arrayContaining([
                    "origin/main zeigt auf C1; main liegt 1 Commit zurück (noch nicht gepullt).",
                    "Noch nicht committet: 1 geänderte Datei.",
                ]),
            );
        });

        it("says a branch is behind when main moved past it, and names HEAD in the list", () => {
            run("git init");
            commit("a.txt", "Initial commit");
            run("git branch old-idea");
            commit("b.txt", "Move on");

            expect(lines(describeGraph(git, de))).toEqual([
                "main zeigt auf C1.",
                "old-idea zeigt auf C0 und liegt 1 Commit hinter main.",
                "Commits, neueste zuerst:",
                `C1 (HEAD): Move on (${short("HEAD")}).`,
                `C0: Initial commit (${short("HEAD~1")}).`,
            ]);
        });

        it("caps a long history", () => {
            run("git init");
            for (let i = 1; i <= 10; i++) commit(`file-${i}.txt`, `Commit ${i}`);

            expect(lines(describeGraph(git, de)).at(-1)).toBe("Dazu kommen 2 ältere Commits.");
        });
    });
});

describe("branchRole", () => {
    it("follows the Git legend: grape main, coral fix, cyan feature", () => {
        expect(branchRole("main")).toBe("main");
        expect(branchRole("master")).toBe("main");
        expect(branchRole("trunk")).toBe("main");
        expect(branchRole("hotfix/login")).toBe("fix");
        expect(branchRole("bugfix-123")).toBe("fix");
        expect(branchRole("fix")).toBe("fix");
        expect(branchRole("feature/login")).toBe("feature");
        expect(branchRole("develop")).toBe("feature");
        // "prefix" contains "fix" but is not a fix branch.
        expect(branchRole("prefixed")).toBe("feature");
    });
});

describe("laneRoles", () => {
    const rolesNow = () => {
        const graph = buildCommitGraph(git.getAllCommits(), git.getBranchHeads(), git.getCurrentBranch());
        const roles = laneRoles(graph);
        return (revision: string) => roles.get(git.resolveCommit(revision)!);
    };

    it("colours a lane by its branch, not by its column, so HEAD on a feature branch stays cyan", () => {
        run("git init");
        commit("a.txt", "Initial commit");
        commit("b.txt", "Second");
        run("git switch -c feature");
        commit("c.txt", "Feature work");
        run("git switch main");
        run("git switch -c hotfix/login");
        commit("d.txt", "Fix login");
        run("git switch feature");

        const role = rolesNow();
        // HEAD is on feature, so the layout puts feature in column 0, where main used to be.
        expect(role("feature")).toBe("feature");
        expect(role("hotfix/login")).toBe("fix");
        expect(role("main")).toBe("main");
        expect(role("main~1")).toBe("main");
    });

    it("keeps main's lane for a branch with no commits of its own, and calls a deleted branch's tip a feature", () => {
        run("git init");
        commit("a.txt", "Initial commit");
        run("git switch -c topic");
        commit("b.txt", "Topic work");
        run("git switch main");
        commit("c.txt", "Main work");
        run('git merge topic -m "Merge topic"');
        const topicTip = git.resolveCommit("topic")!;
        run("git branch -d topic");
        run("git switch -c fix/next");

        const graph = buildCommitGraph(git.getAllCommits(), git.getBranchHeads(), git.getCurrentBranch());
        const roles = laneRoles(graph);
        expect(roles.get(git.resolveCommit("HEAD")!)).toBe("main");
        expect(roles.get(git.resolveCommit("HEAD^1")!)).toBe("main");
        expect(roles.get(topicTip)).toBe("feature");
        expect(roles.size).toBe(graph.nodes.length);
    });
});
