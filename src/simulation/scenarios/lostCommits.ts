import { commitsSince, contains, isClean, isOn, justRan, localTip, printed, sameTree } from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Priya had three commits on her local `feature/dark-mode`: the dark mode toggle, the dark surface
 * colors, and a neon accent that looked awful. To undo only the neon she ran
 * `git reset --hard HEAD~1`; her editor did not reload, so it looked like nothing happened, and she
 * ran it twice more. Every run worked: the branch went back one commit each time, down to `main`.
 *
 * Nothing is deleted. Git keeps the commits, and `git reflog` lists every place HEAD has been, so the
 * branch as it was right before the neon is one `git reset --hard` away. The trap is the copy-paste
 * rescue `git reset --hard HEAD@{1}`: it undoes only the last of the three resets. The skill is to
 * read the reflog and pick the right line. The branch was never pushed, so the neon can simply
 * vanish from the history; a revert works too, but leaves an undo commit nobody needs.
 */

const BRANCH = "feature/dark-mode";
const THEME = "src/styles/theme.css";
const TOGGLE = "src/theme-toggle.js";

const README =
    "# lumo-web\n\nThe Lumo online shop.\n\n## How we work\n\n- `main` is protected: every change goes through a pull request.\n- Branch names: `feature/...` or `fix/...`.\n";

const page = (headerExtra: string, scripts: string) => `<!doctype html>
<html lang="en">
  <head>
    <title>Lumo</title>
    <link rel="stylesheet" href="/src/styles/theme.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="logo" href="/">Lumo</a>${headerExtra}
    </header>
    <main id="shop"></main>
${scripts}  </body>
</html>
`;

const INDEX_BASE = page("", '    <script type="module" src="/src/shop.js"></script>\n');
const INDEX_TOGGLE = page(
    '\n      <button id="theme-toggle" type="button" aria-label="Switch to dark mode">Dark mode</button>',
    '    <script type="module" src="/src/shop.js"></script>\n    <script type="module" src="/src/theme-toggle.js"></script>\n',
);

const TOGGLE_JS = `const KEY = "lumo-theme";
const root = document.documentElement;

const saved = localStorage.getItem(KEY);
if (saved) root.dataset.theme = saved;

document.getElementById("theme-toggle").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem(KEY, next);
});
`;

const THEME_BASE = `:root {
  --color-surface: #ffffff;
  --color-text: #1d1d1f;
  --color-muted: #6e6e73;
  --color-accent: #5b5bd6;
}

body {
  background: var(--color-surface);
  color: var(--color-text);
}
`;

const darkBlock = (...extra: string[]) => `
[data-theme="dark"] {
  --color-surface: #16181d;
  --color-text: #ececf1;
  --color-muted: #9b9ba7;
${extra.map(line => `  ${line}\n`).join("")}}
`;

const THEME_DARK = THEME_BASE + darkBlock();
const THEME_NEON = THEME_BASE + darkBlock("--color-accent: #39ff14;");

const SHOP_LOADING = 'export function renderShop(root) {\n  root.textContent = "Loading products…";\n}\n';
const SHOP_GRID =
    'export function renderShop(root, products) {\n  root.innerHTML = products.map(p => `<article>${p.name}</article>`).join("");\n}\n';

/** Where `feature/dark-mode` points now (null if someone deleted it). */
function branchTip(state: SimState): string | null {
    return localTip(state.repo, BRANCH);
}

/**
 * The change of `commit` is on the branch: the commit itself, or a copy of it with the same patch
 * (a cherry-pick or rebase gives the copy a new id, and that is just as good).
 */
function branchHasChangeOf(state: SimState, commit: string): boolean {
    const { repo } = state;
    const tip = branchTip(state);
    if (contains(repo, tip, commit)) return true;
    const patch = repo.patchId(commit);
    return commitsSince(repo, state.facts.base!, tip).some(id => repo.patchId(id) === patch);
}

/** Goal 1: the toggle and the dark surface colors are both back on the branch. */
function goodCommitsAreBack(state: SimState): boolean {
    return branchHasChangeOf(state, state.facts.toggle!) && branchHasChangeOf(state, state.facts.surfaces!);
}

/**
 * Goal 2: the branch is checked out and looks exactly like it did right before the neon, with no
 * changed files left over (a soft or mixed reset moves the branch, but not the files).
 */
function onlyTheNeonIsGone(state: SimState): boolean {
    return sameTree(state.repo, branchTip(state), state.facts.surfaces!) && isClean(state) && isOn(state, BRANCH);
}

/** The bonus: the branch's history is just the two good commits, with no commit that undoes the neon. */
function historyIsJustTheGoodCommits(state: SimState): boolean {
    const { repo, facts } = state;
    const patches = commitsSince(repo, facts.base!, branchTip(state)).map(id => repo.patchId(id));
    return (
        patches.length === 2 &&
        patches[0] === repo.patchId(facts.surfaces!) &&
        patches[1] === repo.patchId(facts.toggle!)
    );
}

/** The toggle is back, the dark surface colors are not: what the copy-pasted `HEAD@{1}` gives. */
function onlyTheToggleIsBack(state: SimState): boolean {
    return branchHasChangeOf(state, state.facts.toggle!) && !branchHasChangeOf(state, state.facts.surfaces!);
}

/** All three are back, the neon included. */
function neonIsBackToo(state: SimState): boolean {
    return goodCommitsAreBack(state) && branchHasChangeOf(state, state.facts.neon!);
}

/** A revert of a commit on the branch is done or under way (`git revert --no-commit` waits for a commit). */
function revertOnTheBranch(state: SimState): boolean {
    const { repo, facts } = state;
    if (repo.getSequencer()?.kind === "revert") return true;
    return commitsSince(repo, facts.base!, branchTip(state)).some(id =>
        /^Revert "|This reverts commit /m.test(repo.getCommit(id)?.message ?? ""),
    );
}

/** Files show up as changed, with no merge, rebase or revert running: a soft or mixed reset. */
function filesLeftChanged(state: SimState): boolean {
    const { repo } = state;
    if (repo.isMerging() || repo.getRebaseState() !== null || repo.getSequencer() !== null) return false;
    return !isClean(state);
}

/** HEAD sits on a commit instead of on the branch, outside of a rebase (which detaches on its own). */
function detachedOutsideARebase(state: SimState): boolean {
    return state.repo.isDetached() && state.repo.getRebaseState() === null;
}

/** Everything is where the three resets left it: on the branch, which is back on `main`. */
function backAtTheStart(state: SimState): boolean {
    const { repo, facts } = state;
    return isOn(state, BRANCH) && branchTip(state) === facts.base && repo.getHeadCommitId() === facts.base;
}

/**
 * Something had come back, and now it is all gone again. The classic: a second `HEAD@{1}`, which
 * means "where HEAD was one step ago" and so undoes the first one instead of going further back.
 */
function goneAgain(state: SimState): boolean {
    return (state.fired.has("oneBack") || state.fired.has("allBack")) && backAtTheStart(state);
}

export const lostCommits: Scenario = {
    id: "lost-commits",
    number: 5,
    difficulty: "advanced",
    colleague: { name: "Priya", roleKey: "sim.role.designEngineer", initials: "PR" },
    repoName: "lumo-web",
    titleKey: "sim.lostCommits.title",
    teaserKey: "sim.lostCommits.teaser",
    topics: ["git reflog", "git reset --hard", "HEAD@{n}"],

    setup: b => {
        b.init({ user: "Priya", repo: "lumo-web" });
        b.commit("Initial shop layout", {
            author: "Jonas",
            hoursAgo: 340,
            files: { "README.md": README, "index.html": INDEX_BASE, "src/shop.js": SHOP_LOADING },
        });
        b.commit("Add color tokens", { author: "Priya", hoursAgo: 96, files: { [THEME]: THEME_BASE } });
        b.commit("Add product grid", { author: "Sofia", hoursAgo: 50, files: { "src/shop.js": SHOP_GRID } });
        b.publish().protect("main");
        b.fact("base", b.repo.getBranchTip("main"));

        // Her branch, only on this laptop: two good commits and the neon on top.
        b.branch(BRANCH).switch(BRANCH);
        b.fact(
            "toggle",
            b.commit("Add dark mode toggle", {
                author: "Priya",
                hoursAgo: 4,
                files: { [TOGGLE]: TOGGLE_JS, "index.html": INDEX_TOGGLE },
            }),
        );
        b.fact(
            "surfaces",
            b.commit("Add dark surface colors", { author: "Priya", hoursAgo: 2.5, files: { [THEME]: THEME_DARK } }),
        );
        b.fact(
            "neon",
            b.commit("Add neon accent color", { author: "Priya", hoursAgo: 0.4, files: { [THEME]: THEME_NEON } }),
        );

        // "Nothing happened" (the editor had not reloaded), so she ran it twice more.
        b.type("git reset --hard HEAD~1");
        b.type("git reset --hard HEAD~1");
        b.type("git reset --hard HEAD~1");
        b.type("git log --oneline");
    },

    intro: [
        { from: "colleague", key: "sim.lostCommits.intro1" },
        { from: "colleague", key: "sim.lostCommits.intro2" },
        // The copy-paste rescue from the internet: it undoes only the last of her three resets.
        { from: "colleague", key: "sim.lostCommits.intro3", vars: { command: "git reset --hard HEAD@{1}" } },
    ],

    questions: [
        {
            id: "pushed",
            askKey: "sim.lostCommits.q.pushed",
            answer: [{ from: "colleague", key: "sim.lostCommits.a.pushed" }],
        },
        {
            id: "intent",
            askKey: "sim.lostCommits.q.intent",
            answer: [{ from: "colleague", key: "sim.lostCommits.a.intent" }],
        },
        {
            id: "urgent",
            askKey: "sim.lostCommits.q.urgent",
            answer: [{ from: "colleague", key: "sim.lostCommits.a.urgent" }],
        },
    ],

    hints: [
        { key: "sim.lostCommits.hint1", when: state => !goodCommitsAreBack(state) && !detachedOutsideARebase(state) },
        { key: "sim.lostCommits.hint2", when: state => !goodCommitsAreBack(state) && !detachedOutsideARebase(state) },
        {
            key: "sim.lostCommits.hint3",
            when: state => goodCommitsAreBack(state) && !onlyTheNeonIsGone(state) && !detachedOutsideARebase(state),
        },
        // The full route, and what to do about a detached HEAD.
        { key: "sim.lostCommits.hint4" },
    ],

    goals: [
        { id: "back", labelKey: "sim.lostCommits.goal.back", check: goodCommitsAreBack },
        { id: "neonGone", labelKey: "sim.lostCommits.goal.neonGone", check: onlyTheNeonIsGone },
    ],

    bonus: { labelKey: "sim.lostCommits.bonus", check: historyIsJustTheGoodCommits },

    reactions: [
        {
            id: "revert",
            when: revertOnTheBranch,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.revert" }],
        },
        {
            id: "detached",
            when: detachedOutsideARebase,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.detached" }],
        },
        {
            id: "filesChanged",
            when: filesLeftChanged,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.filesChanged" }],
        },
        {
            id: "oneBack",
            when: onlyTheToggleIsBack,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.oneBack" }],
        },
        {
            id: "goneAgain",
            when: goneAgain,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.goneAgain" }],
        },
        {
            id: "allBack",
            when: neonIsBackToo,
            lines: [{ from: "colleague", key: "sim.lostCommits.r.allBack" }],
        },
        {
            id: "reflog",
            when: state => justRan(state, /^git reflog\b/),
            lines: [{ from: "colleague", key: "sim.lostCommits.r.reflog" }],
        },
        {
            id: "look",
            when: state => justRan(state, /^git (status|log)\b/) && backAtTheStart(state),
            lines: [{ from: "colleague", key: "sim.lostCommits.r.look" }],
        },
        {
            // Tools that are not on this laptop (or not in Git at all).
            id: "noSuchTool",
            when: state => printed(state, /command not found|is not a git command/),
            lines: [{ from: "colleague", key: "sim.lostCommits.r.noSuchTool" }],
        },
    ],

    failures: [],

    outro: [
        { from: "colleague", key: "sim.lostCommits.outro1" },
        { from: "colleague", key: "sim.lostCommits.outro2" },
    ],

    debrief: {
        summaryKey: "sim.lostCommits.debrief.summary",
        solution: ["git reflog", "git reset --hard HEAD@{2}"],
        tipKey: "sim.lostCommits.debrief.tip",
    },
};
