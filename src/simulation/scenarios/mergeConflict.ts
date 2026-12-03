import {
    contains,
    fileAt,
    hasConflictMarkers,
    isClean,
    justRan,
    localTip,
    originTip,
    printed,
    workingFile,
} from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Sofia's pull request for the new banner cannot be merged: while she changed the banner headline,
 * Tim added a coupon link on `main`, on the line right below it. She brought `main` into her branch
 * with `git merge origin/main`, and Git stopped with a conflict. Nothing is broken: Git merged
 * everything it could on its own (the stylesheet) and only asks a human about the two neighbouring
 * lines. Keep both changes, delete the markers, tell Git with `git add`, finish the merge, push the
 * branch, and the pull request turns green. Rebasing the branch onto `origin/main` works just as well.
 *
 * The classic slip is committing the markers and "fixing" them in a second commit. A local commit can
 * still be amended, but once it is on GitHub the markers are in the history for good, so the pro goal
 * is that no commit with markers ever gets there.
 */

const BRANCH = "feature/new-banner";
const BANNER = "src/banner.js";
const STYLES = "src/banner.css";

/** The three lines the conflict is about, as they appear in the file (without the indentation). */
const OLD_HEADLINE = '<h2 class="banner-title">Welcome to Lumo</h2>';
const NEW_HEADLINE = '<h2 class="banner-title">Meet the new Lumo collection</h2>';
const COUPON = '<a class="banner-coupon" href="/coupon">10% off your first order</a>';

const banner = (...lines: string[]) => `export function renderBanner(root) {
  const banner = document.createElement("section");
  banner.className = "banner";
  banner.innerHTML = \`
${lines.map(line => `    ${line}`).join("\n")}
    <p class="banner-text">Fresh picks for your home, every week.</p>
  \`;
  root.prepend(banner);
}
`;

const BANNER_BASE = banner(OLD_HEADLINE);
const BANNER_SOFIA = banner(NEW_HEADLINE);
const BANNER_TIM = banner(OLD_HEADLINE, COUPON);
/** What Sofia needs: her headline, and Tim's coupon link right below it. */
const BANNER_RESOLVED = banner(NEW_HEADLINE, COUPON);

/** Sofia's line in the stylesheet: far enough from Tim's addition that Git merges it on its own. */
const SOFIA_BACKGROUND = "background: linear-gradient(120deg, #ffe8d6, #f8c8dc);";

const STYLES_BASE = `.banner {
  padding: 2rem;
  background: #f4f4f4;
}

.banner-title {
  font-size: 2rem;
}
`;
const STYLES_SOFIA = STYLES_BASE.replace(
    "padding: 2rem;\n  background: #f4f4f4;",
    `padding: 3rem 2rem;\n  ${SOFIA_BACKGROUND}`,
);
const COUPON_STYLE = "\n.banner-coupon {\n  font-weight: 600;\n  text-decoration: underline;\n}\n";
const STYLES_TIM = STYLES_BASE + COUPON_STYLE;
/** Both stylesheet changes: what Git's automatic merge makes of them. */
const STYLES_MERGED = STYLES_SOFIA + COUPON_STYLE;

const NEWSLETTER_BASE = `export function subscribe(form) {
  return fetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email: form.email.value }),
  });
}
`;
const NEWSLETTER_LENA = `const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function subscribe(form) {
  const email = form.email.value.trim();
  if (!EMAIL.test(email)) return Promise.reject(new Error("invalid-email"));
  return fetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
`;

/** A file's lines without indentation or blank lines: how a person compares two versions by eye. */
function linesOf(content: string | null): string[] {
    return (content ?? "")
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);
}

function countOf(content: string | null, line: string): number {
    return linesOf(content).filter(l => l === line).length;
}

/**
 * The banner script as Sofia needs it: her headline and Tim's coupon link, once each, no conflict
 * markers, and every other line as it should be (so the old headline is gone). Indentation and
 * blank lines do not matter, and neither does the order of the two lines.
 */
function bannerIsResolved(content: string | null): boolean {
    if (content === null || hasConflictMarkers(content)) return false;
    if (countOf(content, NEW_HEADLINE) !== 1 || countOf(content, COUPON) !== 1) return false;
    const rest = (text: string) => linesOf(text).filter(line => line !== NEW_HEADLINE && line !== COUPON);
    return rest(content).join("\n") === rest(BANNER_RESOLVED).join("\n");
}

/** Every file except the banner script is what Git merged on its own: main's files plus Sofia's styles. */
function otherFilesAsMerged(state: SimState, commit: string): boolean {
    const tree = state.repo.treeOf(commit);
    const expected: Record<string, string> = { ...state.repo.treeOf(state.facts.timTip!), [STYLES]: STYLES_MERGED };
    const paths = new Set([...Object.keys(tree), ...Object.keys(expected)]);
    return [...paths].every(path => path === BANNER || tree[path] === expected[path]);
}

/** A commit with `<<<<<<<`, `=======` or `>>>>>>>` lines in any of its files. */
function commitHasMarkers(state: SimState, commit: string | null): boolean {
    if (!commit || !state.repo.hasCommit(commit)) return false;
    return Object.values(state.repo.treeOf(commit)).some(content => hasConflictMarkers(content));
}

/** Some commit on GitHub, on any branch, has conflict markers in it. */
function markersOnGitHub(state: SimState): boolean {
    const tips = Object.values(state.repo.getRemoteBranches("origin")).filter(id => state.repo.hasCommit(id));
    return state.repo.revList(tips).some(id => commitHasMarkers(state, id));
}

/**
 * Sofia's work is on the branch: her commits themselves (a merge), or copies of them with her
 * headline and her banner style (a rebase).
 */
function hasSofiasWork(state: SimState, tip: string | null): boolean {
    if (contains(state.repo, tip, state.facts.sofiaTip!)) return true;
    const styles = fileAt(state.repo, tip, STYLES) ?? "";
    return countOf(fileAt(state.repo, tip, BANNER), NEW_HEADLINE) > 0 && styles.includes(SOFIA_BACKGROUND);
}

/** Tim's commit (the tip of main on GitHub) is part of the branch, so GitHub has nothing left to merge. */
function hasMain(state: SimState, tip: string | null): boolean {
    return contains(state.repo, tip, state.facts.timTip!);
}

/** A merge or rebase is under way, or done: Tim's version of the banner is in play. */
function bringingInMain(state: SimState): boolean {
    const { repo } = state;
    return repo.isMerging() || repo.getRebaseState() !== null || hasMain(state, localTip(repo, BRANCH));
}

/** Goal 1: nothing half-done, and the branch has both main and Sofia's work. */
function mergeIsFinished(state: SimState): boolean {
    const tip = localTip(state.repo, BRANCH);
    return isClean(state) && hasMain(state, tip) && hasSofiasWork(state, tip);
}

/** Goal 2: the branch's last commit has both changes in the banner, and every other file merged right. */
function bannerHasBoth(state: SimState): boolean {
    const tip = localTip(state.repo, BRANCH);
    return !!tip && bannerIsResolved(fileAt(state.repo, tip, BANNER)) && otherFilesAsMerged(state, tip);
}

/** Goal 3: GitHub's copy of the branch is the merged one, so the pull request has no conflicts left. */
function branchIsPushed(state: SimState): boolean {
    const local = localTip(state.repo, BRANCH);
    return hasMain(state, local) && originTip(state.repo, BRANCH) === local;
}

/** The banner script in the working tree, as Sofia would see it in the editor. */
function workingBanner(state: SimState): string | null {
    return workingFile(state, BANNER);
}

/** The banner script once the markers are gone from it (by hand, or with --ours/--theirs), else null. */
function editedBanner(state: SimState): string | null {
    const content = workingBanner(state);
    if (!bringingInMain(state) || content === null || hasConflictMarkers(content)) return null;
    return content;
}

/** The conflict is edited away, but one of the two changes went with it. */
function resolvedWithout(state: SimState, missing: string, kept: string): boolean {
    const content = editedBanner(state);
    return content !== null && countOf(content, missing) === 0 && countOf(content, kept) > 0;
}

/** Only the marker lines were deleted: both blocks stayed, and with them the old headline. */
function keptTheOldHeadline(state: SimState): boolean {
    const content = editedBanner(state);
    return content !== null && countOf(content, NEW_HEADLINE) > 0 && countOf(content, OLD_HEADLINE) > 0;
}

/** Git's answer to a commit (or `rebase --continue`) while a conflict is not marked as solved yet. */
const NOT_MARKED_SOLVED =
    /Committing is not possible because you have unmerged files|mark them as resolved using git add/;

export const mergeConflict: Scenario = {
    id: "merge-conflict",
    number: 3,
    difficulty: "advanced",
    colleague: { name: "Sofia", roleKey: "sim.role.frontend", initials: "SO" },
    repoName: "lumo-web",
    titleKey: "sim.mergeConflict.title",
    teaserKey: "sim.mergeConflict.teaser",
    topics: ["git merge origin/main", "git add", "git merge --continue", "git push"],

    setup: b => {
        b.init({ user: "Sofia", repo: "lumo-web" });
        b.commit("Initial shop layout", {
            author: "Jonas",
            hoursAgo: 340,
            files: {
                "README.md":
                    "# lumo-web\n\nThe Lumo online shop.\n\n## How we work\n\n- `main` is protected: every change goes through a pull request.\n- Branch names: `feature/...` or `fix/...`.\n",
                "index.html":
                    '<!doctype html>\n<html lang="en">\n  <head><title>Lumo</title></head>\n  <body>\n    <main id="shop"></main>\n    <form id="newsletter"></form>\n  </body>\n</html>\n',
                "src/newsletter.js": NEWSLETTER_BASE,
            },
        });
        b.commit("Add homepage banner", {
            author: "Priya",
            hoursAgo: 120,
            files: { [BANNER]: BANNER_BASE, [STYLES]: STYLES_BASE },
        });

        b.branch(BRANCH).switch(BRANCH);
        b.commit("New headline for the collection banner", {
            author: "Sofia",
            hoursAgo: 30,
            files: { [BANNER]: BANNER_SOFIA },
        });
        b.fact(
            "sofiaTip",
            b.commit("Collection colours for the banner", {
                author: "Sofia",
                hoursAgo: 28,
                files: { [STYLES]: STYLES_SOFIA },
            }),
        );
        // Her branch is on GitHub with the pull request open; main has moved on since.
        b.publish().protect("main");
        b.fact(
            "timTip",
            b.teammatePush("main", [
                {
                    message: "Validate email in newsletter form",
                    author: "Lena",
                    hoursAgo: 20,
                    files: { "src/newsletter.js": NEWSLETTER_LENA },
                },
                {
                    message: "Add coupon link to the banner",
                    author: "Tim",
                    hoursAgo: 3,
                    files: { [BANNER]: BANNER_TIM, [STYLES]: STYLES_TIM },
                },
            ]),
        );

        b.type("git fetch");
        b.type("git merge origin/main");
    },

    intro: [
        { from: "colleague", key: "sim.mergeConflict.intro1" },
        { from: "colleague", key: "sim.mergeConflict.intro2" },
        { from: "colleague", key: "sim.mergeConflict.intro3" },
    ],

    questions: [
        {
            id: "result",
            askKey: "sim.mergeConflict.q.result",
            answer: [{ from: "colleague", key: "sim.mergeConflict.a.result" }],
        },
        {
            id: "branch",
            askKey: "sim.mergeConflict.q.branch",
            answer: [{ from: "colleague", key: "sim.mergeConflict.a.branch" }],
        },
        {
            id: "main",
            askKey: "sim.mergeConflict.q.main",
            answer: [{ from: "colleague", key: "sim.mergeConflict.a.main" }],
        },
    ],

    hints: [
        { key: "sim.mergeConflict.hint1", when: state => !bringingInMain(state) },
        {
            key: "sim.mergeConflict.hint2",
            when: state => bringingInMain(state) && !bannerIsResolved(workingBanner(state)),
        },
        {
            key: "sim.mergeConflict.hint3",
            when: state => bringingInMain(state) && bannerIsResolved(workingBanner(state)),
        },
        { key: "sim.mergeConflict.hint4" },
    ],

    goals: [
        { id: "merged", labelKey: "sim.mergeConflict.goal.merged", check: mergeIsFinished },
        { id: "banner", labelKey: "sim.mergeConflict.goal.banner", check: bannerHasBoth },
        { id: "pushed", labelKey: "sim.mergeConflict.goal.pushed", check: branchIsPushed },
    ],

    // A marker commit can still be amended away on the laptop; once it is on GitHub, it is history.
    marks: [{ id: "markersOnGitHub", when: markersOnGitHub }],
    bonus: { labelKey: "sim.mergeConflict.bonus", check: state => !state.marks.has("markersOnGitHub") },

    reactions: [
        {
            id: "markersCommitted",
            when: state => commitHasMarkers(state, state.repo.getHeadCommitId()),
            lines: [
                { from: "colleague", key: "sim.mergeConflict.r.markersCommitted1" },
                { from: "colleague", key: "sim.mergeConflict.r.markersCommitted2" },
            ],
        },
        {
            id: "couponLost",
            when: state => resolvedWithout(state, COUPON, NEW_HEADLINE),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.couponLost" }],
        },
        {
            id: "headlineLost",
            when: state => resolvedWithout(state, NEW_HEADLINE, COUPON),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.headlineLost" }],
        },
        {
            id: "twoHeadlines",
            when: keptTheOldHeadline,
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.twoHeadlines" }],
        },
        {
            // The file is done, only `git add` is missing. (With markers still in it, Git's words say enough.)
            id: "notMarked",
            when: state => printed(state, NOT_MARKED_SOLVED) && !hasConflictMarkers(workingBanner(state)),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.notMarked" }],
        },
        {
            id: "mergeUndone",
            when: state => !bringingInMain(state),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.mergeUndone" }],
        },
        {
            id: "status",
            when: state => justRan(state, /^git status\b/) && state.repo.getUnmergedPaths().length > 0,
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.status" }],
        },
        {
            id: "pushMain",
            when: state => printed(state, /GH006: Protected branch update failed/),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.pushMain" }],
        },
        {
            // No other editor on this laptop: the file is edited with nano, the Files tab, or the
            // conflict editor `git mergetool` opens.
            id: "editor",
            when: state =>
                printed(state, /command not found|is not a git command/) &&
                /^(vim?|code|emacs|echo|subl)\b/.test(state.last!.command),
            lines: [{ from: "colleague", key: "sim.mergeConflict.r.editor" }],
        },
    ],

    failures: [],

    outro: [
        { from: "colleague", key: "sim.mergeConflict.outro1" },
        { from: "colleague", key: "sim.mergeConflict.outro2" },
    ],

    debrief: {
        summaryKey: "sim.mergeConflict.debrief.summary",
        solution: [
            { command: `nano ${BANNER}`, noteKey: "sim.mergeConflict.debrief.note.resolve" },
            `git add ${BANNER}`,
            "git merge --continue",
            "git push",
        ],
        tipKey: "sim.mergeConflict.debrief.tip",
    },
};
