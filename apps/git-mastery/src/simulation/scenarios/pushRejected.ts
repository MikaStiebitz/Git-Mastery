import { teamIdentity } from "../builder";
import {
    contains,
    fetchedTip,
    fileAt,
    gitHubBranches,
    gitHubTip,
    isClean,
    isLinear,
    justFailed,
    justRan,
    localTip,
    printed,
    workingFile,
} from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Malik's rate limiting for `/login` is one commit on his laptop, and `git push` came back with
 * "fetch first": Aylin pushed two commits to `main` this morning. Nothing is broken. Git refuses
 * to drop commits it has not seen, so the fix is to bring them in, put Malik's commit on top and
 * push again. Just as that push goes out, Jonas pushes a hotfix and it is rejected once more,
 * which is the whole lesson: on a shared branch you integrate and push again, as often as it
 * takes, and you never `--force` your way past it. Doing it with a rebase keeps `main` the
 * straight line Jonas wants.
 */

const RATE_LIMIT = `// At most 5 login attempts per minute from one IP address.
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 5;
const attempts = new Map();

module.exports = function rateLimit(req, res, next) {
  const now = Date.now();
  const recent = (attempts.get(req.ip) ?? []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    return res.status(429).json({ error: "too-many-attempts" });
  }
  attempts.set(req.ip, [...recent, now]);
  next();
};
`;

const RATE_LIMIT_PATH = "src/middleware/rateLimit.js";

/** The one line in `src/app.js` that puts the rate limit in front of the login route. */
const REGISTER_LINE = `app.use("/login", require("./middleware/rateLimit"));`;

const APP_BEFORE = `const express = require("express");
const cors = require("cors");
const config = require("./config");
const auth = require("./routes/auth");
const products = require("./routes/products");

const app = express();
app.use(express.json());
app.use(cors({ origin: config.corsOrigins }));

app.use("/login", auth);
app.use("/products", products);

module.exports = app;
`;

const APP_MALIK = APP_BEFORE.replace(`app.use("/login", auth);`, `${REGISTER_LINE}\napp.use("/login", auth);`);

const CHARGE_BEFORE = `const stripe = require("../stripe");

async function charge(order, card) {
  return stripe.charges.create({
    amount: order.total,
    currency: "eur",
    source: card.token,
  });
}

module.exports = { charge };
`;

const CHARGE_EXPIRY = `const stripe = require("../stripe");

function isExpired(card, now = new Date()) {
  return new Date(card.expYear, card.expMonth) <= now;
}

async function charge(order, card) {
  if (isExpired(card)) {
    throw new Error("card-expired");
  }
  return stripe.charges.create({
    amount: order.total,
    currency: "eur",
    source: card.token,
  });
}

module.exports = { charge, isExpired };
`;

const CHARGE_AUDIT = `const stripe = require("../stripe");
const audit = require("./audit");

function isExpired(card, now = new Date()) {
  return new Date(card.expYear, card.expMonth) <= now;
}

async function charge(order, card) {
  if (isExpired(card)) {
    audit.declined(order, "card-expired");
    throw new Error("card-expired");
  }
  return stripe.charges.create({
    amount: order.total,
    currency: "eur",
    source: card.token,
  });
}

module.exports = { charge, isExpired };
`;

const AUDIT = `// Declined payments, for support. Never log card data here.
function declined(order, reason) {
  console.warn(JSON.stringify({ event: "payment-declined", order: order.id, reason }));
}

module.exports = { declined };
`;

const CONFIG_BEFORE = `module.exports = {
  port: process.env.PORT || 3000,
  corsOrigins: ["https://lumo.dev"],
};
`;

const CONFIG_HOTFIX = `module.exports = {
  port: process.env.PORT || 3000,
  corsOrigins: ["https://lumo.dev", "https://checkout.lumo.dev"],
};
`;

/** What Aylin's two commits leave behind, and what Jonas's hotfix changes. */
const AYLIN_FILES = { "src/payments/charge.js": CHARGE_AUDIT, "src/payments/audit.js": AUDIT };
const JONAS_HOTFIX = {
    message: "Hotfix: allow checkout.lumo.dev in CORS",
    files: { "src/config.js": CONFIG_HOTFIX },
};

function originMain(state: SimState): string | null {
    return gitHubTip(state, "main");
}

/** True if every one of `files` is in `commit` with exactly this content. */
function hasFiles(state: SimState, commit: string | null, files: Record<string, string>): boolean {
    return Object.entries(files).every(([path, content]) => fileAt(state.repo, commit, path) === content);
}

/** Malik's middleware is in `commit` and `app.js` registers it. Content, so a rebased copy counts. */
function hasRateLimit(state: SimState, commit: string | null): boolean {
    return (
        fileAt(state.repo, commit, RATE_LIMIT_PATH) === RATE_LIMIT &&
        (fileAt(state.repo, commit, "src/app.js") ?? "").includes(REGISTER_LINE)
    );
}

function jonasHasPushed(state: SimState): boolean {
    return !!state.facts.jonasTip;
}

/** Aylin's commits are in `tip`'s history, and her files still read the way she left them. */
function keepsAylinsWork(state: SimState, tip: string | null): boolean {
    return contains(state.repo, tip, state.facts.aylinTip!) && hasFiles(state, tip, AYLIN_FILES);
}

/** Jonas's hotfix (once he has pushed it) is in `tip`'s history, with his change intact. */
function keepsJonasWork(state: SimState, tip: string | null): boolean {
    if (!jonasHasPushed(state)) return true;
    return contains(state.repo, tip, state.facts.jonasTip!) && hasFiles(state, tip, JONAS_HOTFIX.files);
}

function rateLimitIsOnGitHub(state: SimState): boolean {
    return hasRateLimit(state, originMain(state));
}

/** Malik's push went out, and everything the team had on `main` is still there, untouched. */
function teamWorkSurvivedThePush(state: SimState): boolean {
    const tip = originMain(state);
    return rateLimitIsOnGitHub(state) && keepsAylinsWork(state, tip) && keepsJonasWork(state, tip);
}

/** Malik's `main` is exactly GitHub's, his commit included, with nothing staged, changed or half-merged. */
function mainIsInSync(state: SimState): boolean {
    const local = localTip(state.repo, "main");
    return local !== null && local === originMain(state) && hasRateLimit(state, local) && isClean(state);
}

/** Everything GitHub's `main` has is in Malik's `main` too, so pushing it would be a fast-forward. */
function mainHasEverythingFromGitHub(state: SimState): boolean {
    return contains(state.repo, localTip(state.repo, "main"), originMain(state));
}

/** GitHub's history from Jonas's hotfix (or Aylin's commits, if he never pushed) on is a straight line. */
function mainIsLinear(state: SimState): boolean {
    return isLinear(state.repo, state.facts.jonasTip ?? state.facts.aylinTip!, originMain(state));
}

/**
 * `main` on GitHub no longer has `commit` (a force push over it, or `main` deleted). GitHub is read
 * by URL: `git remote remove` or `set-url` to the SSH address changes this laptop, not GitHub.
 */
function gitHubLost(state: SimState, commit: string): boolean {
    return !contains(state.repo, originMain(state), commit);
}

/** Aylin's work is on a branch or HEAD here, so the next push could go through: Jonas beats it to it. */
function aylinsWorkIsHere(state: SimState): boolean {
    const tips = [...Object.values(state.repo.getBranchHeads()), state.repo.getHeadCommitId()];
    return tips.some(tip => contains(state.repo, tip, state.facts.aylinTip!));
}

/**
 * Events write down what they did, the way the setup does with `b.fact`, so later checks can find
 * it. Checks only read facts; an event is the one place that may add one.
 */
function remember(state: SimState, name: string, id: string | null): void {
    if (id) state.facts[name] = id;
}

/**
 * Malik's rate limiting still exists where he can get it back without digging: a branch, HEAD,
 * GitHub, the stash, or the files in front of him (a soft or mixed reset leaves it there).
 */
function rateLimitIsSafe(state: SimState): boolean {
    const { repo } = state;
    const commits = [...Object.values(repo.getBranchHeads()), repo.getHeadCommitId(), originMain(state)];
    const stashed = repo.getStashEntries().flatMap(entry => [entry.index, entry.worktree, entry.untracked]);
    return (
        commits.some(id => fileAt(repo, id, RATE_LIMIT_PATH) === RATE_LIMIT) ||
        [repo.getIndex(), ...stashed].some(tree => tree[RATE_LIMIT_PATH] === RATE_LIMIT) ||
        workingFile(state, RATE_LIMIT_PATH) === RATE_LIMIT
    );
}

/**
 * HEAD is on top of Aylin's commits, but what is staged puts her files back the way they were. That
 * is what `git reset --soft origin/main` does with a commit made before her work existed.
 */
function stagedUndoesAylinsWork(state: SimState): boolean {
    if (!contains(state.repo, state.repo.getHeadCommitId(), state.facts.aylinTip!)) return false;
    const index = state.repo.getIndex();
    return Object.entries(AYLIN_FILES).some(([path, content]) => index[path] !== content);
}

/** A merge commit on Malik's `main` that GitHub does not have yet: still easy to redo as a rebase. */
function unpushedMergeCommit(state: SimState): boolean {
    return !isLinear(state.repo, originMain(state), localTip(state.repo, "main"));
}

/** What this laptop last heard from GitHub about `main` (`origin/main`), or null. */
function lastFetchedMain(state: SimState): string | null {
    return fetchedTip(state, "main");
}

function fetchedSinceYesterday(state: SimState): boolean {
    return lastFetchedMain(state) !== state.facts.originAtStart;
}

function fetchedJonasHotfix(state: SimState): boolean {
    return jonasHasPushed(state) && contains(state.repo, lastFetchedMain(state), state.facts.jonasTip!);
}

/** A push that asked for force: `-f`, `--force`, `--force-with-lease` or a `+` refspec. */
const FORCE_PUSH = /^git push\b.*\s(-[a-z]*f[a-z]*|--force(-with-lease)?(=\S+)?|\+\S+)(\s|$)/;

/**
 * `git config` that changes a setting (a key and a value, like `git config pull.rebase true`, or Git
 * 2.46's `set` and `unset`), not one that only reads it (`--get*`, `--list`, `-l`, or the `get` and
 * `list` subcommands): Malik would rather keep his laptop's setup as it is.
 */
const SETS_CONFIG =
    /^git config(?!.*\s(?:--get\S*|--list|-l)(?:\s|$))(?!(?:\s+-\S+)*\s+(?:get|list)(?:\s|$))(?:\s+(?:--(?:global|local|system)\s+)?(?:--add\s+)?\w[\w.-]*\s+\S|.*\s--(?:unset|unset-all|replace-all|remove-section|rename-section)\b)/;

export const pushRejected: Scenario = {
    id: "push-rejected",
    number: 2,
    difficulty: "beginner",
    colleague: { name: "Malik", roleKey: "sim.role.backend", initials: "MA" },
    teammates: { jonas: { name: "Jonas", roleKey: "sim.role.techLead", initials: "JO" } },
    repoName: "lumo-api",
    titleKey: "sim.pushRejected.title",
    teaserKey: "sim.pushRejected.teaser",
    topics: ["git pull --rebase", "git fetch", "git rebase", "git push"],

    setup: b => {
        b.init({ user: "Malik", repo: "lumo-api" });
        b.commit("Set up Express API", {
            author: "Jonas",
            hoursAgo: 620,
            files: {
                "README.md":
                    "# lumo-api\n\nThe backend of the Lumo shop.\n\n## How we work\n\n- Small changes go straight to `main`, no pull request needed.\n- Keep `main` a straight line: no merge commits.\n- Never force-push `main`. Everyone pulls from it.\n",
                "package.json":
                    '{\n  "name": "lumo-api",\n  "private": true,\n  "main": "src/app.js",\n  "dependencies": {\n    "cors": "^2.8.5",\n    "express": "^4.21.0"\n  }\n}\n',
                "src/app.js": APP_BEFORE,
                "src/config.js": CONFIG_BEFORE,
                "src/routes/auth.js":
                    'const router = require("express").Router();\n\nrouter.post("/", async (req, res) => {\n  const user = await req.users.verify(req.body.email, req.body.password);\n  if (!user) return res.status(401).json({ error: "wrong-credentials" });\n  res.json({ token: user.sessionToken() });\n});\n\nmodule.exports = router;\n',
                "src/routes/products.js":
                    'const router = require("express").Router();\n\nrouter.get("/", async (req, res) => {\n  res.json(await req.db.products.all());\n});\n\nmodule.exports = router;\n',
            },
        });
        b.commit("Add card payments", {
            author: "Aylin",
            hoursAgo: 210,
            files: { "src/payments/charge.js": CHARGE_BEFORE },
        });
        b.commit("Paginate the product list", {
            author: "Malik",
            hoursAgo: 26,
            files: {
                "src/routes/products.js":
                    'const router = require("express").Router();\n\nrouter.get("/", async (req, res) => {\n  const page = Number(req.query.page ?? 1);\n  res.json(await req.db.products.page(page, 24));\n});\n\nmodule.exports = router;\n',
            },
        });
        b.publish();
        b.fact("originAtStart", b.repo.getBranchTip("main"));

        // This morning, while Malik was working: Aylin's payments work went up to main.
        b.fact(
            "aylinTip",
            b.teammatePush("main", [
                {
                    message: "Reject expired cards before charging",
                    author: "Aylin",
                    hoursAgo: 4,
                    files: { "src/payments/charge.js": CHARGE_EXPIRY },
                },
                {
                    message: "Log declined payments without card data",
                    author: "Aylin",
                    hoursAgo: 3.5,
                    files: AYLIN_FILES,
                },
            ]),
        );

        b.fact(
            "malikCommit",
            b.commit("Add rate limiting to /login", {
                author: "Malik",
                hoursAgo: 0.2,
                files: { "src/middleware/rateLimit.js": RATE_LIMIT, "src/app.js": APP_MALIK },
            }),
        );
        b.type("git push");
    },

    intro: [
        { from: "colleague", key: "sim.pushRejected.intro1" },
        { from: "colleague", key: "sim.pushRejected.intro2" },
        { from: "colleague", key: "sim.pushRejected.intro3" },
    ],

    questions: [
        {
            id: "rules",
            askKey: "sim.pushRejected.q.rules",
            answer: [{ from: "colleague", key: "sim.pushRejected.a.rules" }],
        },
        {
            id: "pr",
            askKey: "sim.pushRejected.q.pr",
            answer: [{ from: "colleague", key: "sim.pushRejected.a.pr" }],
        },
        {
            id: "aylin",
            askKey: "sim.pushRejected.q.aylin",
            answer: [{ from: "colleague", key: "sim.pushRejected.a.aylin" }],
        },
    ],

    hints: [
        { key: "sim.pushRejected.hint1", when: state => !mainHasEverythingFromGitHub(state) },
        { key: "sim.pushRejected.hint2", when: state => !mainHasEverythingFromGitHub(state) },
        {
            key: "sim.pushRejected.hint3",
            when: state =>
                mainHasEverythingFromGitHub(state) &&
                hasRateLimit(state, localTip(state.repo, "main")) &&
                !rateLimitIsOnGitHub(state),
        },
        { key: "sim.pushRejected.hint4" },
    ],

    goals: [
        { id: "team", labelKey: "sim.pushRejected.goal.team", check: teamWorkSurvivedThePush },
        { id: "pushed", labelKey: "sim.pushRejected.goal.pushed", check: rateLimitIsOnGitHub },
        { id: "synced", labelKey: "sim.pushRejected.goal.synced", check: mainIsInSync },
    ],

    bonus: { labelKey: "sim.pushRejected.bonus", check: mainIsLinear },

    // The twist: the moment Malik's push could finally go through, Jonas is faster.
    interrupts: [
        {
            id: "jonasHotfix",
            when: (state, command) =>
                /^git push\b/.test(command) && aylinsWorkIsHere(state) && !rateLimitIsOnGitHub(state),
            apply: state => {
                // Jonas pushes to the team's GitHub, whatever this laptop calls its remote.
                state.repo.setRemoteCommits(
                    "main",
                    [{ id: "", ...JONAS_HOTFIX, author: teamIdentity("Jonas"), date: new Date() }],
                    { url: state.gitHub },
                );
                remember(state, "jonasTip", originMain(state));
            },
            lines: [{ from: "teammate", who: "jonas", key: "sim.pushRejected.jonasHotfix" }],
        },
    ],

    reactions: [
        {
            // --force-with-lease noticed commits that were never fetched, and refused to drop them.
            id: "leaseSaved",
            when: state => printed(state, /\(stale info\)/),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.leaseSaved" }],
        },
        {
            id: "rejectedAgain",
            when: state =>
                jonasHasPushed(state) && justFailed(state, /^git push\b/) && printed(state, /\[rejected\].*-> main \(/),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.rejectedAgain" }],
        },
        {
            id: "malikGone",
            when: state => !rateLimitIsSafe(state),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.malikGone" }],
        },
        {
            // Live, before it is committed or pushed: the trap of `reset --soft origin/main`.
            id: "aylinUndone",
            when: stagedUndoesAylinsWork,
            lines: [{ from: "colleague", key: "sim.pushRejected.r.aylinUndone" }],
        },
        {
            // Failures are judged first, so reaching this means the force happened to lose nothing.
            id: "forcedOk",
            when: state => justRan(state, FORCE_PUSH) && printed(state, /-> main\b/),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.forcedOk" }],
        },
        {
            id: "mergeCommit",
            when: state => unpushedMergeCommit(state) && !rateLimitIsOnGitHub(state),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.mergeCommit" }],
        },
        {
            id: "malikBack",
            when: state => state.fired.has("malikGone") && rateLimitIsSafe(state),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.malikBack" }],
        },
        {
            id: "otherBranch",
            when: state => Object.keys(gitHubBranches(state)).some(name => name !== "main"),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.otherBranch" }],
        },
        {
            // Fetched again after Jonas's push, instead of pushing blind.
            id: "fetchedAgain",
            when: state => fetchedJonasHotfix(state) && !rateLimitIsOnGitHub(state),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.fetchedAgain" }],
        },
        {
            id: "config",
            when: state => justRan(state, SETS_CONFIG),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.config" }],
        },
        {
            // A first look, before anything was fetched: Git only knows what GitHub had yesterday.
            id: "look",
            when: state => justRan(state, /^git (status|log)\b/) && !fetchedSinceYesterday(state),
            lines: [{ from: "colleague", key: "sim.pushRejected.r.look" }],
        },
    ],

    failures: [
        {
            id: "aylinLost",
            when: state => gitHubLost(state, state.facts.originAtStart!) || gitHubLost(state, state.facts.aylinTip!),
            lines: [
                { from: "colleague", key: "sim.pushRejected.f.aylinLost.line1" },
                { from: "colleague", key: "sim.pushRejected.f.aylinLost.line2" },
            ],
            explanationKey: "sim.pushRejected.f.aylinLost.explanation",
            rescueKey: "sim.pushRejected.f.aylinLost.rescue",
        },
        {
            id: "jonasLost",
            when: state => jonasHasPushed(state) && gitHubLost(state, state.facts.jonasTip!),
            lines: [
                { from: "colleague", key: "sim.pushRejected.f.jonasLost.line1" },
                { from: "colleague", key: "sim.pushRejected.f.jonasLost.line2" },
            ],
            explanationKey: "sim.pushRejected.f.jonasLost.explanation",
            rescueKey: "sim.pushRejected.f.jonasLost.rescue",
        },
    ],

    outro: [
        { from: "colleague", key: "sim.pushRejected.outro1" },
        { from: "colleague", key: "sim.pushRejected.outro2" },
    ],

    debrief: {
        summaryKey: "sim.pushRejected.debrief.summary",
        solution: ["git pull --rebase", "git push", "git pull --rebase", "git push"],
        tipKey: "sim.pushRejected.debrief.tip",
    },
};
