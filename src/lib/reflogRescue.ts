/**
 * Reflog Rescue: every rule of the arcade game, and nothing that renders.
 *
 * Each round is a real accident — a reset one commit too far, a force-deleted branch, an amend
 * that swallowed a commit — and the reflog it would leave behind. The player finds the lost
 * commit, then picks the command that brings it back. The skill being taught is *reading* the
 * reflog: every lost commit here can be found from the reflog messages alone, so the cheapest
 * round is one move (the right pick) and every `git show` or wrong guess on the way costs points.
 *
 * Everything lives here rather than in the component for two reasons. The rules are tested
 * without rendering anything (`src/test/lib/reflogRescue.test.ts` plays every round the game can
 * deal), and the account Worker clamps arcade high scores to a ceiling that has to be the true
 * maximum of these rules — `maxScore()` is that number, and a parity test holds the Worker's
 * `MINIGAME_SCORE_CEILING` to it.
 *
 * Git's own output (reflog lines, commit subjects, file names, commands) is data here and stays in
 * English, exactly as Git prints it. Everything a player reads as prose — the stories, the goals,
 * why an entry is not the lost commit, what a command would have done — is a translation key
 * derived from the scenario and option ids, so adding a scenario cannot forget a string without a
 * test noticing.
 */

export type Difficulty = "beginner" | "advanced" | "pro";

const DIFFICULTY_RANK: Record<Difficulty, number> = { beginner: 0, advanced: 1, pro: 2 };

/** Rounds per game. */
export const ROUNDS = 5;

/** Points a round is worth before penalties. */
export const ROUND_BASE = 30;
/** Every move beyond the one a round needs (the right pick) costs this much. */
export const MOVE_PENALTY = 5;
/** Picking a command that would not rescue the commit. */
export const WRONG_RESCUE_PENALTY = 10;
/** A finished round is never worth less than this, however it went. */
export const ROUND_FLOOR = 5;

/**
 * The speed bonus. Modest on purpose: the game is about reading carefully, so the bonus can
 * break a tie but never outweighs a single wasted move by much.
 */
export const TIME_BONUS_MAX = 10;
export const TIME_BONUS_WINDOW_MS = 45_000;

/**
 * Reflog lines shown per difficulty. Always the newest ones: trimming from the old end keeps
 * `HEAD@{n}` meaning the same line at every difficulty, and the old end is where the decoys that
 * only a careful reader can rule out live.
 */
export const VISIBLE_ENTRIES: Readonly<Record<Difficulty, number>> = Object.freeze({
    beginner: 6,
    advanced: 7,
    pro: 8,
});

/** Rescue commands offered per difficulty. Beginners choose from three, everyone else from four. */
export const RESCUE_OPTIONS: Readonly<Record<Difficulty, number>> = Object.freeze({
    beginner: 3,
    advanced: 4,
    pro: 4,
});

/** Prefix of every translation key the game uses. */
export const KEY_PREFIX = "minigame.reflogRescue";

export interface FileChange {
    path: string;
    added: number;
    removed: number;
}

export interface CommitInfo {
    subject: string;
    /** Author date, as minutes before "now". Amends and rebases keep the original author date. */
    minutesAgo: number;
    /**
     * First parent first; a merge has two. A parent that is not in the scenario's `commits` is
     * older history the round never shows, and the history tests stop walking there.
     */
    parents: readonly string[];
    /**
     * What `git show --stat` lists. For a merge, Git prints the diffstat against the first parent:
     * everything the merge brought in.
     */
    files: readonly FileChange[];
}

/**
 * Why a reflog entry is not the commit the player is looking for.
 *
 * Entries whose commit is where HEAD is now need no reason: that one is derived. The others are
 * either still on a branch, an old copy that a rebase replayed, or a scenario-specific reason
 * with its own translation key.
 */
export type WhyNot =
    | { kind: "reachable"; branch: string }
    | { kind: "rewritten"; copy: string; branch: string }
    | { kind: "custom"; id: string };

export interface ReflogEntry {
    hash: string;
    /** Everything after `HEAD@{n}: `, exactly as Git prints it. */
    message: string;
    why?: WhyNot;
}

export interface RescueOption {
    id: string;
    command: string;
    correct?: true;
    /** The lowest difficulty that offers this option. The subtlest wrong answers are for later. */
    from: Difficulty;
}

export type GraphTone = "grape" | "cyan" | "coral";

/**
 * How the rescue changes the little commit graph, drawn the way the real command behaves:
 *
 * - `extend`: the lost commit is a child of the branch tip, and the rescue (`reset --hard`) moves
 *   the branch forward onto it.
 * - `move`: the lost commit is a sibling of the tip, a second child of the tip's parent. The
 *   rescue (`reset --soft`) moves the branch sideways onto it and leaves the old tip dangling.
 * - `copy`: the lost commit hangs off history no branch has any more. The rescue (`cherry-pick`)
 *   commits a copy of it, with the new hash `copy`, on the tip; the original stays where it was.
 * - `branch`: the lost commit, with `commits - 1` lost commits below it, hangs off line node
 *   `from`. The rescue (`git branch`) gives it a new branch, `name`, and leaves HEAD alone.
 */
export type GraphRescue =
    | { kind: "extend" }
    | { kind: "move" }
    | { kind: "copy"; copy: string }
    | { kind: "branch"; name: string; from: number; tone: GraphTone; commits: 1 | 2 };

/**
 * The little commit graph beside the story: `nodes` commits on `branch`, ending at the tip HEAD is
 * on, and the lost commit drawn the way `rescue` describes. Tones follow the Git legend: grape for
 * main, cyan for a feature branch, coral for a fix. The drawing is a schematic (a long history
 * shows as its last few commits), but every parent pointer it draws is a real one: the tests hold
 * it to the scenario's commits.
 */
export interface GraphSpec {
    branch: string;
    tone: GraphTone;
    nodes: 2 | 3;
    rescue: GraphRescue;
}

export interface Scenario {
    id: string;
    lostHash: string;
    commits: Readonly<Record<string, CommitInfo>>;
    /**
     * Where each branch the story mentions points once the accident has happened. HEAD is on
     * `graph.branch`. A commit that none of these reach is lost; that is what the game is about.
     */
    branches: Readonly<Record<string, string>>;
    /** Newest first: index n is `HEAD@{n}`. */
    reflog: readonly ReflogEntry[];
    options: readonly RescueOption[];
    graph: GraphSpec;
}

/** One dealt round: a scenario trimmed to a difficulty, with its options shuffled. */
export interface Round {
    scenario: Scenario;
    entries: readonly ReflogEntry[];
    lostIndex: number;
    options: readonly RescueOption[];
}

// ─── Full hashes ─────────────────────────────────────────────────────────────────────────────

/**
 * The full 40-digit hash behind a short one. Git abbreviates hashes in `git reflog` but prints
 * them in full on `git show`'s `commit` line and in the reflog message it writes when you leave a
 * detached HEAD, so the game needs both, and they have to agree. Derived rather than written out:
 * FNV-1a over the short hash seeds a xorshift that spells out the remaining 33 hex digits, so the
 * same commit always gets the same full hash.
 */
export function fullHash(short: string): string {
    let state = 0x811c9dc5;
    for (let i = 0; i < short.length; i++) {
        state = Math.imul(state ^ short.charCodeAt(i), 0x01000193) >>> 0;
    }
    // xorshift32 never leaves zero, so make sure it never starts there.
    state = state || 1;
    let hash = short;
    while (hash.length < 40) {
        state = (state ^ (state << 13)) >>> 0;
        state = (state ^ (state >>> 17)) >>> 0;
        state = (state ^ (state << 5)) >>> 0;
        hash += (state >>> 28).toString(16);
    }
    return hash;
}

// ─── The accidents ───────────────────────────────────────────────────────────────────────────
//
// Each reflog is a consistent history, oldest at the bottom, and `src/test/lib/reflogRescue.test.ts`
// replays it against the commits' parents: a commit's parent is where HEAD was just before it, a
// reset lands on the ancestor it names, a merge that Git would have fast-forwarded is caught, an
// amend keeps its original's parent, and the lost commit is the one commit no branch reaches.
// Branch tips are checked the same way, so a "still on main" reason has to be true.

export const SCENARIOS: readonly Scenario[] = [
    {
        // `reset --hard HEAD~2` instead of `HEAD~1`: the debug commit went, and the work below it.
        id: "resetTooFar",
        lostHash: "3fa92c0",
        commits: {
            "5d8e2f1": {
                subject: "Update checkout copy",
                minutesAgo: 48,
                parents: ["6a1e2b5"],
                files: [{ path: "src/checkout/copy.ts", added: 6, removed: 4 }],
            },
            "9c41b7e": {
                subject: "Debug: log cart totals",
                minutesAgo: 6,
                parents: ["3fa92c0"],
                files: [{ path: "src/cart/total.ts", added: 3, removed: 0 }],
            },
            "3fa92c0": {
                subject: "Add payment form",
                minutesAgo: 22,
                parents: ["5d8e2f1"],
                files: [
                    { path: "src/checkout/PaymentForm.tsx", added: 84, removed: 0 },
                    { path: "src/checkout/api.ts", added: 12, removed: 2 },
                ],
            },
            "6a1e2b5": {
                subject: "Fix price rounding",
                minutesAgo: 300,
                parents: ["e0b4c8a"],
                files: [{ path: "src/cart/price.ts", added: 2, removed: 2 }],
            },
            "2e7c913": {
                subject: "Style cart badge",
                minutesAgo: 190,
                parents: ["1c9f4d3"],
                files: [{ path: "src/cart/Badge.css", added: 18, removed: 3 }],
            },
            "1c9f4d3": {
                subject: "Add cart page",
                minutesAgo: 230,
                parents: ["6a1e2b5"],
                files: [
                    { path: "src/cart/CartPage.tsx", added: 61, removed: 0 },
                    { path: "src/routes.ts", added: 2, removed: 0 },
                ],
            },
        },
        branches: { main: "5d8e2f1", "feature/cart": "2e7c913" },
        reflog: [
            { hash: "5d8e2f1", message: "reset: moving to HEAD~2" },
            { hash: "9c41b7e", message: "commit: Debug: log cart totals", why: { kind: "custom", id: "debug" } },
            { hash: "3fa92c0", message: "commit: Add payment form" },
            { hash: "5d8e2f1", message: "commit: Update checkout copy" },
            {
                hash: "6a1e2b5",
                message: "checkout: moving from feature/cart to main",
                why: { kind: "reachable", branch: "main" },
            },
            {
                hash: "2e7c913",
                message: "commit: Style cart badge",
                why: { kind: "reachable", branch: "feature/cart" },
            },
            { hash: "1c9f4d3", message: "commit: Add cart page", why: { kind: "reachable", branch: "feature/cart" } },
            {
                hash: "6a1e2b5",
                message: "checkout: moving from main to feature/cart",
                why: { kind: "reachable", branch: "main" },
            },
        ],
        options: [
            { id: "resetToLost", command: "git reset --hard 3fa92c0", correct: true, from: "beginner" },
            { id: "resetToDebug", command: "git reset --hard HEAD@{1}", from: "beginner" },
            { id: "revert", command: "git revert HEAD", from: "beginner" },
            { id: "checkout", command: "git checkout 3fa92c0", from: "advanced" },
        ],
        graph: { branch: "main", tone: "grape", nodes: 2, rescue: { kind: "extend" } },
    },
    {
        // `branch -D` on a branch that was never merged. Its tip is the commit HEAD was on right
        // before "checkout: moving from feature/search to main".
        id: "deletedBranch",
        lostHash: "f4a7e33",
        commits: {
            "71c0e4a": {
                subject: "Bump version to 2.3.1",
                minutesAgo: 3,
                parents: ["c2d9b18"],
                files: [{ path: "package.json", added: 1, removed: 1 }],
            },
            c2d9b18: {
                subject: "Fix footer links",
                minutesAgo: 95,
                parents: ["a6e3f90"],
                files: [{ path: "src/Footer.tsx", added: 4, removed: 4 }],
            },
            f4a7e33: {
                subject: "Add search filters",
                minutesAgo: 18,
                parents: ["0b8c5d2"],
                files: [
                    { path: "src/search/Filters.tsx", added: 57, removed: 0 },
                    { path: "src/search/api.ts", added: 9, removed: 1 },
                ],
            },
            "0b8c5d2": {
                subject: "Add search endpoint",
                minutesAgo: 41,
                parents: ["c2d9b18"],
                files: [
                    { path: "src/search/api.ts", added: 38, removed: 0 },
                    { path: "src/server/routes.ts", added: 3, removed: 0 },
                ],
            },
            a6e3f90: {
                subject: "Fix typos in onboarding",
                minutesAgo: 160,
                parents: ["3e8d1c4"],
                files: [{ path: "src/onboarding/copy.ts", added: 7, removed: 7 }],
            },
            "3e8d1c4": {
                subject: "Update README",
                minutesAgo: 210,
                parents: ["9b2f7d6"],
                files: [{ path: "README.md", added: 12, removed: 3 }],
            },
        },
        branches: { main: "71c0e4a", "fix/typos": "a6e3f90" },
        reflog: [
            { hash: "71c0e4a", message: "commit: Bump version to 2.3.1" },
            {
                hash: "c2d9b18",
                message: "checkout: moving from feature/search to main",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "f4a7e33", message: "commit: Add search filters" },
            { hash: "0b8c5d2", message: "commit: Add search endpoint", why: { kind: "custom", id: "notTip" } },
            {
                hash: "c2d9b18",
                message: "checkout: moving from main to feature/search",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "c2d9b18", message: "commit: Fix footer links", why: { kind: "reachable", branch: "main" } },
            { hash: "a6e3f90", message: "merge fix/typos: Fast-forward", why: { kind: "reachable", branch: "main" } },
            { hash: "3e8d1c4", message: "commit: Update README", why: { kind: "reachable", branch: "main" } },
        ],
        options: [
            { id: "branchAtTip", command: "git branch feature/search f4a7e33", correct: true, from: "beginner" },
            { id: "checkoutNew", command: "git checkout -b feature/search", from: "beginner" },
            { id: "resetMain", command: "git reset --hard f4a7e33", from: "beginner" },
            { id: "branchAtOlder", command: "git branch feature/search 0b8c5d2", from: "advanced" },
        ],
        graph: {
            branch: "main",
            tone: "grape",
            nodes: 2,
            rescue: { kind: "branch", name: "feature/search", from: 0, tone: "cyan", commits: 2 },
        },
    },
    {
        // `commit --amend` instead of a new commit. The amended commit keeps the original author
        // date, which is why both show the same "Date:" when inspected, and the original's parent,
        // which makes the two of them siblings.
        id: "greedyAmend",
        lostHash: "a93b4c7",
        commits: {
            "6e1f0d2": {
                subject: "Add password reset",
                minutesAgo: 25,
                parents: ["4b7d2e9"],
                files: [
                    { path: "src/auth/LoginForm.tsx", added: 72, removed: 0 },
                    { path: "src/auth/PasswordReset.tsx", added: 58, removed: 0 },
                    { path: "src/auth/routes.ts", added: 9, removed: 1 },
                ],
            },
            a93b4c7: {
                subject: "Add login form",
                minutesAgo: 25,
                parents: ["4b7d2e9"],
                files: [
                    { path: "src/auth/LoginForm.tsx", added: 72, removed: 0 },
                    { path: "src/auth/routes.ts", added: 4, removed: 1 },
                ],
            },
            "4b7d2e9": {
                subject: "Add user model",
                minutesAgo: 50,
                parents: ["d27a9e8"],
                files: [{ path: "src/auth/User.ts", added: 46, removed: 0 }],
            },
            d27a9e8: {
                subject: "Add session store",
                minutesAgo: 75,
                parents: ["0c6a5d1"],
                files: [{ path: "src/auth/session.ts", added: 39, removed: 0 }],
            },
            "0c6a5d1": {
                subject: "Release 1.4.0",
                minutesAgo: 120,
                parents: ["7f2b8e1"],
                files: [
                    { path: "CHANGELOG.md", added: 18, removed: 0 },
                    { path: "package.json", added: 1, removed: 1 },
                ],
            },
            "7f2b8e1": {
                subject: "Update changelog",
                minutesAgo: 180,
                parents: ["5a9c3d2"],
                files: [{ path: "CHANGELOG.md", added: 6, removed: 1 }],
            },
            "5a9c3d2": {
                subject: "Add CI cache",
                minutesAgo: 240,
                parents: ["3d4e5f6"],
                files: [{ path: ".github/workflows/ci.yml", added: 8, removed: 2 }],
            },
        },
        branches: { auth: "6e1f0d2", main: "0c6a5d1" },
        reflog: [
            { hash: "6e1f0d2", message: "commit (amend): Add password reset", why: { kind: "custom", id: "amended" } },
            { hash: "a93b4c7", message: "commit: Add login form" },
            { hash: "4b7d2e9", message: "commit: Add user model", why: { kind: "reachable", branch: "auth" } },
            { hash: "d27a9e8", message: "commit: Add session store", why: { kind: "reachable", branch: "auth" } },
            {
                hash: "0c6a5d1",
                message: "checkout: moving from main to auth",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "0c6a5d1", message: "pull: Fast-forward", why: { kind: "reachable", branch: "main" } },
            { hash: "7f2b8e1", message: "commit: Update changelog", why: { kind: "reachable", branch: "main" } },
            { hash: "5a9c3d2", message: "commit: Add CI cache", why: { kind: "reachable", branch: "main" } },
        ],
        options: [
            { id: "resetSoft", command: "git reset --soft a93b4c7", correct: true, from: "beginner" },
            { id: "resetHard", command: "git reset --hard a93b4c7", from: "beginner" },
            { id: "revert", command: "git revert HEAD", from: "beginner" },
            { id: "amendAgain", command: "git commit --amend", from: "advanced" },
        ],
        graph: { branch: "auth", tone: "cyan", nodes: 2, rescue: { kind: "move" } },
    },
    {
        // An interactive rebase with one todo line deleted. The rebase replays the other commits
        // as copies (new hashes, same subjects and author dates) and the dropped one is left
        // behind on the old history. Since Git 2.26 the reflog says `rebase`, not `rebase -i`.
        id: "droppedInRebase",
        lostHash: "e5f6a7b",
        commits: {
            "3c4d5e6": {
                subject: "Add chart legend",
                minutesAgo: 35,
                parents: ["9a8b7c6"],
                files: [
                    { path: "src/report/Chart.tsx", added: 6, removed: 2 },
                    { path: "src/report/Legend.tsx", added: 41, removed: 0 },
                ],
            },
            "9a8b7c6": {
                subject: "Add report page",
                minutesAgo: 80,
                parents: ["7f6e5d4"],
                files: [
                    { path: "src/report/ReportPage.tsx", added: 93, removed: 0 },
                    { path: "src/routes.ts", added: 2, removed: 0 },
                ],
            },
            "7f6e5d4": {
                subject: "Update dashboard queries",
                minutesAgo: 20,
                parents: ["0d9e8f7"],
                files: [{ path: "src/dashboard/queries.ts", added: 14, removed: 9 }],
            },
            b1c2d3e: {
                subject: "Add chart legend",
                minutesAgo: 35,
                parents: ["e5f6a7b"],
                files: [
                    { path: "src/report/Chart.tsx", added: 6, removed: 2 },
                    { path: "src/report/Legend.tsx", added: 41, removed: 0 },
                ],
            },
            e5f6a7b: {
                subject: "Add CSV export",
                minutesAgo: 55,
                parents: ["2a3b4c5"],
                files: [
                    { path: "src/report/Toolbar.tsx", added: 7, removed: 1 },
                    { path: "src/report/exportCsv.ts", added: 48, removed: 0 },
                ],
            },
            "2a3b4c5": {
                subject: "Add report page",
                minutesAgo: 80,
                parents: ["0d9e8f7"],
                files: [
                    { path: "src/report/ReportPage.tsx", added: 93, removed: 0 },
                    { path: "src/routes.ts", added: 2, removed: 0 },
                ],
            },
            "0d9e8f7": {
                subject: "Tune dashboard query",
                minutesAgo: 150,
                parents: ["5c6d7e8"],
                files: [{ path: "src/dashboard/queries.ts", added: 5, removed: 5 }],
            },
        },
        branches: { report: "3c4d5e6", main: "0d9e8f7", "origin/main": "7f6e5d4" },
        reflog: [
            { hash: "3c4d5e6", message: "rebase (finish): returning to refs/heads/report" },
            { hash: "3c4d5e6", message: "rebase (pick): Add chart legend" },
            {
                hash: "9a8b7c6",
                message: "rebase (pick): Add report page",
                why: { kind: "reachable", branch: "report" },
            },
            {
                hash: "7f6e5d4",
                message: "rebase (start): checkout origin/main",
                why: { kind: "reachable", branch: "origin/main" },
            },
            {
                hash: "b1c2d3e",
                message: "commit: Add chart legend",
                why: { kind: "rewritten", copy: "3c4d5e6", branch: "report" },
            },
            { hash: "e5f6a7b", message: "commit: Add CSV export" },
            {
                hash: "2a3b4c5",
                message: "commit: Add report page",
                why: { kind: "rewritten", copy: "9a8b7c6", branch: "report" },
            },
            {
                hash: "0d9e8f7",
                message: "checkout: moving from main to report",
                why: { kind: "reachable", branch: "main" },
            },
        ],
        options: [
            { id: "cherryPick", command: "git cherry-pick e5f6a7b", correct: true, from: "beginner" },
            { id: "abort", command: "git rebase --abort", from: "beginner" },
            { id: "resetHard", command: "git reset --hard e5f6a7b", from: "beginner" },
            { id: "revert", command: "git revert e5f6a7b", from: "advanced" },
        ],
        graph: { branch: "report", tone: "cyan", nodes: 3, rescue: { kind: "copy", copy: "8d2f4a1" } },
    },
    {
        // A commit made on a detached HEAD (checked out a tag), then `git switch main`. Git even
        // names the abandoned commit, in full, in the reflog line it writes for the switch.
        id: "detachedHead",
        lostHash: "9d8c7b6",
        commits: {
            "4e5f6a7": {
                subject: "Add dark mode toggle",
                minutesAgo: 30,
                parents: ["2b3c4d5"],
                files: [
                    { path: "src/theme/DarkModeToggle.tsx", added: 36, removed: 0 },
                    { path: "src/theme/index.ts", added: 3, removed: 1 },
                ],
            },
            "9d8c7b6": {
                subject: "Fix crash on empty cart",
                minutesAgo: 9,
                parents: ["1a2b3c4"],
                files: [
                    { path: "src/cart/CartPage.test.tsx", added: 14, removed: 0 },
                    { path: "src/cart/CartPage.tsx", added: 5, removed: 2 },
                ],
            },
            "1a2b3c4": {
                subject: "Release v2.0.0",
                minutesAgo: 2880,
                parents: ["0e1f2a3"],
                files: [
                    { path: "CHANGELOG.md", added: 22, removed: 0 },
                    { path: "package.json", added: 1, removed: 1 },
                ],
            },
            "2b3c4d5": {
                subject: "Fix crash on login",
                minutesAgo: 70,
                parents: ["8c9d0e1"],
                files: [{ path: "src/auth/LoginForm.tsx", added: 3, removed: 1 }],
            },
            "8c9d0e1": {
                subject: "Merge branch 'feature/profile'",
                minutesAgo: 100,
                parents: ["3f4a5b6", "7a8b9c0"],
                files: [{ path: "src/profile/ProfilePage.tsx", added: 77, removed: 0 }],
            },
            "3f4a5b6": {
                subject: "Polish settings page",
                minutesAgo: 180,
                parents: ["1a2b3c4"],
                files: [{ path: "src/settings/SettingsPage.tsx", added: 12, removed: 8 }],
            },
            "7a8b9c0": {
                subject: "Add profile page",
                minutesAgo: 130,
                parents: ["6b7c8d9"],
                files: [{ path: "src/profile/ProfilePage.tsx", added: 77, removed: 0 }],
            },
        },
        branches: { main: "4e5f6a7", "feature/profile": "7a8b9c0" },
        reflog: [
            { hash: "4e5f6a7", message: `checkout: moving from ${fullHash("9d8c7b6")} to main` },
            { hash: "9d8c7b6", message: "commit: Fix crash on empty cart" },
            {
                hash: "1a2b3c4",
                message: "checkout: moving from main to v2.0.0",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "4e5f6a7", message: "commit: Add dark mode toggle" },
            { hash: "2b3c4d5", message: "commit: Fix crash on login", why: { kind: "reachable", branch: "main" } },
            {
                hash: "8c9d0e1",
                message: "merge feature/profile: Merge made by the 'ort' strategy.",
                why: { kind: "reachable", branch: "main" },
            },
            {
                hash: "3f4a5b6",
                message: "checkout: moving from feature/profile to main",
                why: { kind: "reachable", branch: "main" },
            },
            {
                hash: "7a8b9c0",
                message: "commit: Add profile page",
                why: { kind: "reachable", branch: "feature/profile" },
            },
        ],
        options: [
            { id: "branchAtFix", command: "git branch hotfix/empty-cart 9d8c7b6", correct: true, from: "beginner" },
            { id: "switchCreate", command: "git switch -c hotfix/empty-cart", from: "beginner" },
            { id: "checkoutFix", command: "git checkout 9d8c7b6", from: "beginner" },
            { id: "resetMain", command: "git reset --hard 9d8c7b6", from: "advanced" },
        ],
        graph: {
            branch: "main",
            tone: "grape",
            nodes: 3,
            rescue: { kind: "branch", name: "hotfix/empty-cart", from: 0, tone: "coral", commits: 1 },
        },
    },
    {
        // A merge undone with `reset --hard HEAD~1` after its branch was already deleted. The
        // merge commit is the one thing that still points at all of the branch's work. `main`
        // gained "Fix tax rounding" after the branch was cut, so this is a real merge commit: had
        // `main` not moved, Git would have fast-forwarded and there would be no merge to lose.
        id: "undoneMerge",
        lostHash: "d4e5f6a",
        commits: {
            "6a7b8c9": {
                subject: "Fix tax rounding",
                minutesAgo: 14,
                parents: ["5f6a7b8"],
                files: [{ path: "src/invoices/tax.ts", added: 4, removed: 3 }],
            },
            d4e5f6a: {
                subject: "Merge branch 'feature/invoices'",
                minutesAgo: 8,
                parents: ["6a7b8c9", "c3d4e5f"],
                files: [
                    { path: "package.json", added: 1, removed: 0 },
                    { path: "src/invoices/Invoice.ts", added: 54, removed: 0 },
                    { path: "src/invoices/pdf.ts", added: 88, removed: 0 },
                ],
            },
            c3d4e5f: {
                subject: "Add invoice PDF export",
                minutesAgo: 26,
                parents: ["b2c3d4e"],
                files: [
                    { path: "package.json", added: 1, removed: 0 },
                    { path: "src/invoices/pdf.ts", added: 88, removed: 0 },
                ],
            },
            b2c3d4e: {
                subject: "Add invoice model",
                minutesAgo: 52,
                parents: ["5f6a7b8"],
                files: [{ path: "src/invoices/Invoice.ts", added: 54, removed: 0 }],
            },
            "5f6a7b8": {
                subject: "Add VAT field",
                minutesAgo: 140,
                parents: ["2c3d4e5"],
                files: [{ path: "src/invoices/vat.ts", added: 17, removed: 2 }],
            },
        },
        branches: { main: "6a7b8c9" },
        reflog: [
            { hash: "6a7b8c9", message: "reset: moving to HEAD~1" },
            { hash: "d4e5f6a", message: "merge feature/invoices: Merge made by the 'ort' strategy." },
            { hash: "6a7b8c9", message: "commit: Fix tax rounding" },
            {
                hash: "5f6a7b8",
                message: "checkout: moving from feature/invoices to main",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "c3d4e5f", message: "commit: Add invoice PDF export", why: { kind: "custom", id: "branchWork" } },
            { hash: "b2c3d4e", message: "commit: Add invoice model", why: { kind: "custom", id: "branchWork" } },
            {
                hash: "5f6a7b8",
                message: "checkout: moving from main to feature/invoices",
                why: { kind: "reachable", branch: "main" },
            },
            { hash: "5f6a7b8", message: "commit: Add VAT field", why: { kind: "reachable", branch: "main" } },
        ],
        options: [
            { id: "resetToMerge", command: "git reset --hard d4e5f6a", correct: true, from: "beginner" },
            { id: "mergeAgain", command: "git merge feature/invoices", from: "beginner" },
            { id: "revert", command: "git revert HEAD", from: "beginner" },
            { id: "cherryPick", command: "git cherry-pick d4e5f6a", from: "advanced" },
        ],
        graph: { branch: "main", tone: "grape", nodes: 2, rescue: { kind: "extend" } },
    },
];

// ─── Translation keys ────────────────────────────────────────────────────────────────────────

export function scenarioKey(scenario: Scenario, part: "title" | "story" | "goal"): string {
    return `${KEY_PREFIX}.s.${scenario.id}.${part}`;
}

/** What choosing this command does, right or wrong, in one sentence. */
export function optionKey(scenario: Scenario, option: RescueOption): string {
    return `${KEY_PREFIX}.s.${scenario.id}.opt.${option.id}`;
}

/** `HEAD@{n}`: the selector Git prints for reflog entry n. */
export function selector(index: number): string {
    return `HEAD@{${index}}`;
}

/**
 * Why entry `index` is not the lost commit, as a translation key and its placeholders, or `null`
 * for the lost commit itself.
 */
export function whyNot(round: Round, index: number): { key: string; params: Record<string, string> } | null {
    const entry = round.entries[index];
    if (!entry || index === round.lostIndex) return null;

    const params: Record<string, string> = { hash: entry.hash, selector: selector(index) };
    const why = entry.why;
    if (why?.kind === "custom") return { key: `${KEY_PREFIX}.s.${round.scenario.id}.why.${why.id}`, params };
    if (why?.kind === "reachable")
        return { key: `${KEY_PREFIX}.why.reachable`, params: { ...params, branch: why.branch } };
    if (why?.kind === "rewritten") {
        return { key: `${KEY_PREFIX}.why.rewritten`, params: { ...params, copy: why.copy, branch: why.branch } };
    }
    // No reason given means the entry is HEAD's own commit (the tests hold the data to that).
    return { key: `${KEY_PREFIX}.why.current`, params };
}

// ─── Dealing ─────────────────────────────────────────────────────────────────────────────────

/** Fisher–Yates over a copy, with the random source injectable so tests can pin a deck. */
function shuffle<T>(items: readonly T[], random: () => number): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        const held = copy[i] as T;
        copy[i] = copy[j] as T;
        copy[j] = held;
    }
    return copy;
}

export function buildRound(scenario: Scenario, difficulty: Difficulty, random: () => number = Math.random): Round {
    const entries = scenario.reflog.slice(0, VISIBLE_ENTRIES[difficulty]);
    const rank = DIFFICULTY_RANK[difficulty];
    const options = shuffle(
        scenario.options.filter(option => DIFFICULTY_RANK[option.from] <= rank),
        random,
    );
    return {
        scenario,
        entries,
        lostIndex: entries.findIndex(entry => entry.hash === scenario.lostHash),
        options,
    };
}

/** A game: `ROUNDS` different accidents in a random order. */
export function buildDeck(difficulty: Difficulty, random: () => number = Math.random): Round[] {
    return shuffle(SCENARIOS, random)
        .slice(0, ROUNDS)
        .map(scenario => buildRound(scenario, difficulty, random));
}

// ─── Moves ───────────────────────────────────────────────────────────────────────────────────

/** What the player has done in the current round. Immutable: every action returns a new one. */
export interface RoundProgress {
    inspected: readonly number[];
    wrongPicks: readonly number[];
    found: boolean;
    /** Id of the rescue command chosen, once one is. */
    rescue: string | null;
}

export function freshProgress(): RoundProgress {
    return { inspected: [], wrongPicks: [], found: false, rescue: null };
}

/**
 * Moves used so far. The right pick is itself a move, so a perfect round is one move, and that is
 * the one move the scoring never charges for.
 */
export function movesUsed(progress: RoundProgress): number {
    return progress.inspected.length + progress.wrongPicks.length + (progress.found ? 1 : 0);
}

const onScreen = (round: Round, index: number) => Number.isInteger(index) && index >= 0 && index < round.entries.length;

/** `git show HEAD@{n}`. Costs a move the first time; what has been printed stays printed. */
export function inspectEntry(round: Round, progress: RoundProgress, index: number): RoundProgress {
    if (progress.found || !onScreen(round, index) || progress.inspected.includes(index)) return progress;
    return { ...progress, inspected: [...progress.inspected, index] };
}

/** Call entry `index` the lost commit. A wrong call costs a move and is remembered. */
export function pickEntry(
    round: Round,
    progress: RoundProgress,
    index: number,
): { progress: RoundProgress; result: "found" | "wrong" | "ignored" } {
    if (progress.found || !onScreen(round, index) || progress.wrongPicks.includes(index)) {
        return { progress, result: "ignored" };
    }
    if (index === round.lostIndex) return { progress: { ...progress, found: true }, result: "found" };
    return { progress: { ...progress, wrongPicks: [...progress.wrongPicks, index] }, result: "wrong" };
}

/** Choose the rescue command. One try, and only once the lost commit has been found. */
export function chooseRescue(
    round: Round,
    progress: RoundProgress,
    optionId: string,
): { progress: RoundProgress; correct: boolean } | null {
    if (!progress.found || progress.rescue !== null) return null;
    const option = round.options.find(candidate => candidate.id === optionId);
    if (!option) return null;
    return { progress: { ...progress, rescue: option.id }, correct: option.correct === true };
}

// ─── Scoring ─────────────────────────────────────────────────────────────────────────────────

/** Bonus points for answering within the window: linear from `TIME_BONUS_MAX` down to zero. */
export function timeBonus(elapsedMs: number): number {
    if (Number.isNaN(elapsedMs)) return 0;
    const elapsed = Math.max(0, elapsedMs);
    const left = Math.max(0, TIME_BONUS_WINDOW_MS - elapsed);
    return Math.round((TIME_BONUS_MAX * left) / TIME_BONUS_WINDOW_MS);
}

/** Whole seconds of bonus window left, for the HUD clock. */
export function bonusSecondsLeft(elapsedMs: number): number {
    return Math.max(0, Math.ceil((TIME_BONUS_WINDOW_MS - Math.max(0, elapsedMs)) / 1000));
}

/** What a round paid, part by part. The parts always add up to `total`. */
export interface ScoreBreakdown {
    /** `ROUND_BASE`. */
    base: number;
    /** Zero or negative: `MOVE_PENALTY` for every move beyond the one a round needs. */
    moves: number;
    /** Zero or negative: `WRONG_RESCUE_PENALTY` if the command would not have rescued it. */
    wrongCommand: number;
    /** Zero or positive: what tops a bad round back up to `ROUND_FLOOR`. */
    floor: number;
    /** Zero or positive: the speed bonus, which only a correct rescue earns. */
    speed: number;
    total: number;
}

export function scoreBreakdown({
    moves,
    rescuedCorrectly,
    elapsedMs,
}: {
    moves: number;
    rescuedCorrectly: boolean;
    elapsedMs: number;
}): ScoreBreakdown {
    const extraMoves = Number.isFinite(moves) ? Math.max(0, Math.floor(moves) - 1) : 0;
    // `0 - x` rather than `-x`, so a round without penalties reports 0 and not -0.
    const movePenalty = 0 - extraMoves * MOVE_PENALTY;
    const wrongCommand = rescuedCorrectly ? 0 : 0 - WRONG_RESCUE_PENALTY;
    const earned = ROUND_BASE + movePenalty + wrongCommand;
    const floor = Math.max(0, ROUND_FLOOR - earned);
    // The bonus rewards a quick *rescue*. Paying it for a quick wrong answer let a fast miss
    // outscore a slower round that got the command right.
    const speed = rescuedCorrectly ? timeBonus(elapsedMs) : 0;
    return {
        base: ROUND_BASE,
        moves: movePenalty,
        wrongCommand,
        floor,
        speed,
        total: earned + floor + speed,
    };
}

export function roundScore(play: { moves: number; rescuedCorrectly: boolean; elapsedMs: number }): number {
    return scoreBreakdown(play).total;
}

/** The most one round can pay: one move, the right command, no time spent. */
export function maxRoundScore(): number {
    return roundScore({ moves: 1, rescuedCorrectly: true, elapsedMs: 0 });
}

/**
 * The most a whole game can pay. The account Worker clamps reported high scores to its
 * `MINIGAME_SCORE_CEILING`, and a parity test holds that ceiling to this number.
 */
export function maxScore(): number {
    return ROUNDS * maxRoundScore();
}

export type Verdict = "flawless" | "solid" | "learning";

/** One line for the results screen. A clean round is a straight pick plus the right command. */
export function verdictFor(rounds: ReadonlyArray<{ moves: number; rescuedCorrectly: boolean }>): Verdict {
    const clean = rounds.filter(round => round.moves <= 1 && round.rescuedCorrectly).length;
    if (rounds.length > 0 && clean === rounds.length) return "flawless";
    if (clean * 2 > rounds.length) return "solid";
    return "learning";
}

// ─── `git show --stat` ───────────────────────────────────────────────────────────────────────

/**
 * Git's `--date=relative` wording, with Git's own thresholds from `date.c`: minutes below 90
 * minutes, hours below 36 hours, then days, each rounded. English on purpose: it is Git's output,
 * not the game's.
 */
export function relativeDate(minutesAgo: number): string {
    const unit = (value: number, name: string) => `${value} ${name}${value === 1 ? "" : "s"} ago`;
    if (minutesAgo < 90) return unit(Math.max(1, Math.round(minutesAgo)), "minute");
    if (minutesAgo < 36 * 60) return unit(Math.round(minutesAgo / 60), "hour");
    return unit(Math.round(minutesAgo / (60 * 24)), "day");
}

/** The closing line of a diffstat: "2 files changed, 94 insertions(+), 2 deletions(-)". */
export function diffSummary(files: readonly FileChange[]): string {
    const added = files.reduce((sum, file) => sum + file.added, 0);
    const removed = files.reduce((sum, file) => sum + file.removed, 0);
    const parts = [`${files.length} file${files.length === 1 ? "" : "s"} changed`];
    if (added > 0) parts.push(`${added} insertion${added === 1 ? "" : "s"}(+)`);
    if (removed > 0) parts.push(`${removed} deletion${removed === 1 ? "" : "s"}(-)`);
    return parts.join(", ");
}

/** Widest +/- bar, in characters. Narrow enough to stay on one line on a phone. */
const STAT_BAR_WIDTH = 20;

/**
 * The +/- bar of one diffstat line, scaled so the largest change in the commit fits
 * `STAT_BAR_WIDTH`, the way Git scales to the terminal. A change never scales down to nothing.
 */
export function statBar(file: FileChange, largestChange: number): { plus: number; minus: number } {
    const scale = largestChange > STAT_BAR_WIDTH ? STAT_BAR_WIDTH / largestChange : 1;
    const scaled = (count: number) => (count > 0 ? Math.max(1, Math.round(count * scale)) : 0);
    let plus = scaled(file.added);
    const minus = scaled(file.removed);
    // Rounding both up can overshoot by one; trim the larger side, never the one-character side.
    if (plus + minus > STAT_BAR_WIDTH) plus = STAT_BAR_WIDTH - minus;
    return { plus, minus };
}
