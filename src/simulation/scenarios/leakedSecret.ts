import {
    commitsSince,
    contains,
    fileAt,
    gitHubBranches,
    gitHubTags,
    gitHubTip,
    isClean,
    justRan,
    localTip,
    printed,
    workingFile,
} from "../checks";
import { GitRepository } from "~/models/GitRepository";
import type { Scenario, SimState } from "../types";

/**
 * Aylin's payment webhook is done: two commits on `feature/payment-webhook`, not pushed yet. Right
 * before the push she looked at them once more and saw `.env` in the older one, "Add payment provider
 * config": her local settings file, with the live key for the payment provider in it. The repository's
 * `.gitignore` only knows `node_modules/`, so `git add .` had simply taken it along.
 *
 * A commit that deletes `.env` on top does not help: the push carries the whole history, and the
 * older commit still has the key. Because nothing is pushed, that commit itself can be rewritten:
 * `git rebase -i` stops at it (`edit`), `git rm --cached` takes the file out of Git but leaves it on
 * disk, and `.env` goes into the `.gitignore` so it cannot sneak back in. Once a key has reached
 * GitHub, rewriting is too late: then the only real fix is revoking it.
 */

const BRANCH = "feature/payment-webhook";
const KEY = "lumo_pay_live_7f3Kq9Lm2Xv8Rt4Wz6Nc1Bp5";
const CONFIG_SUBJECT = "Add payment provider config";
const WEBHOOK_SUBJECT = "Add checkout webhook";

const GITIGNORE = "node_modules/\n";

const ENV = `PORT=4000
DATABASE_URL=postgres://localhost:5432/lumo_dev
LUMO_PAY_SECRET=${KEY}
`;

const PACKAGE_JSON = `{
  "name": "lumo-api",
  "private": true,
  "type": "module",
  "scripts": {
    "start": "node --env-file=.env src/server.js"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
}
`;

const README = `# lumo-api

The backend of the Lumo shop.

## Running it locally

Put your local settings (database URL, API keys) into a \`.env\` file, then run \`npm start\`.
`;

const SERVER_START = `import express from "express";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(process.env.PORT ?? 4000);
`;

const SERVER_ORDERS = `import express from "express";
import { ordersRouter } from "./orders.js";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/orders", ordersRouter);

app.listen(process.env.PORT ?? 4000);
`;

const SERVER_WEBHOOK = `import express from "express";
import { ordersRouter } from "./orders.js";
import { webhookRouter } from "./webhook.js";

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/orders", ordersRouter);
app.use("/webhooks", webhookRouter);

app.listen(process.env.PORT ?? 4000);
`;

const ORDERS = `import { Router } from "express";

export const ordersRouter = Router();

ordersRouter.get("/:id", async (req, res) => {
  res.json({ id: req.params.id, status: "open" });
});
`;

const PAYMENTS = `export const payments = {
  apiBase: "https://payments.example.com/v2",
  secretKey: process.env.LUMO_PAY_SECRET,
  webhookPath: "/webhooks/payment",
  currency: "EUR",
};
`;

const WEBHOOK = `import { Router } from "express";
import { createHmac } from "node:crypto";
import { payments } from "../config/payments.js";

export const webhookRouter = Router();

webhookRouter.post("/payment", (req, res) => {
  const signature = createHmac("sha256", payments.secretKey)
    .update(JSON.stringify(req.body))
    .digest("hex");
  if (req.get("x-signature") !== signature) return res.status(401).end();
  // TODO: mark the order as paid
  res.status(204).end();
});
`;

/** What Aylin wrote on the branch, file by file, as it has to arrive in the pull request. */
const HER_WORK: Record<string, string> = {
    "config/payments.js": PAYMENTS,
    "src/webhook.js": WEBHOOK,
    "src/server.js": SERVER_WEBHOOK,
};

/** Where `feature/payment-webhook` points on this laptop (null if someone deleted it). */
function branchTip(state: SimState): string | null {
    return localTip(state.repo, BRANCH);
}

/** A `.env` file, wherever it sits. */
function isEnvFile(path: string): boolean {
    return path === ".env" || path.endsWith("/.env");
}

/**
 * The commit carries the secret: a `.env` file, or the key itself in any file. Checking the content
 * matters: `git mv .env config/secrets.env` changes the name, not what a push would upload.
 */
function hasKey(repo: GitRepository, commit: string): boolean {
    return Object.entries(repo.treeOf(commit)).some(([path, content]) => isEnvFile(path) || content.includes(KEY));
}

/**
 * Every commit on this laptop that a push could send: from branches, tags and HEAD. Not the reflog,
 * `ORIG_HEAD` or the stash. Those stay local, and Git cleans them up by itself.
 */
function commitsOnTheLaptop(repo: GitRepository): string[] {
    const starts = [...Object.values(repo.getBranchHeads()), ...repo.getTags().values()];
    const head = repo.getHeadCommitId();
    if (head) starts.push(head);
    return repo.revList(starts.filter(id => repo.hasCommit(id)));
}

/** Every commit GitHub has: on any of its branches or tags. */
function commitsOnGitHub(state: SimState): string[] {
    const starts = [...Object.values(gitHubBranches(state)), ...Object.values(gitHubTags(state))];
    return state.repo.revList(starts.filter(id => state.repo.hasCommit(id)));
}

/** Goal 1: no commit that a push could send still has the key. */
function keyIsInNoCommit(state: SimState): boolean {
    return !commitsOnTheLaptop(state.repo).some(id => hasKey(state.repo, id));
}

/** The failure: some commit on GitHub has the key. From then on it counts as public. */
function keyIsOnGitHub(state: SimState): boolean {
    return commitsOnGitHub(state).some(id => hasKey(state.repo, id));
}

/** The branch's own history (everything its tip reaches) still has the key. */
function branchHistoryHasKey(state: SimState): boolean {
    const tip = branchTip(state);
    return !!tip && state.repo.revList([tip]).some(id => hasKey(state.repo, id));
}

/** Her branch builds on the team's main and has her config and webhook exactly as she wrote them. */
function herWorkIsOnTheBranch(state: SimState): boolean {
    const tip = branchTip(state);
    if (!contains(state.repo, tip, state.facts.originMain!)) return false;
    return Object.entries(HER_WORK).every(([path, content]) => fileAt(state.repo, tip, path) === content);
}

/** The newest commit on the branch has no key, but an older one below it still does. */
function keyStillInAnOlderCommit(state: SimState): boolean {
    const tip = branchTip(state);
    return !!tip && !hasKey(state.repo, tip) && branchHistoryHasKey(state);
}

/** Her branch is clean, but another branch, a tag or a detached HEAD still reaches the old commits. */
function keyOnlyOnAnotherRef(state: SimState): boolean {
    return !!branchTip(state) && !branchHistoryHasKey(state) && !keyIsInNoCommit(state);
}

/** Goal 2: her branch still has her work, and nowhere in its history is the key. */
function branchIsCleanWithHerWork(state: SimState): boolean {
    return herWorkIsOnTheBranch(state) && !branchHistoryHasKey(state);
}

/** Goal 3: the `.gitignore` in her latest commit (not just the one on disk) keeps `.env` out of Git. */
function gitignoreIsCommitted(state: SimState): boolean {
    const gitignore = fileAt(state.repo, branchTip(state), ".gitignore") ?? "";
    return GitRepository.ignoreFileMatches(gitignore, ".env");
}

/** Her local `.env` is still on disk, exactly as it was. Without it the app does not start. */
function localEnvIsUntouched(state: SimState): boolean {
    return workingFile(state, ".env") === ENV;
}

/** Goal 4: the `.env` stays on her laptop, unchanged, and Git leaves it alone (not tracked, ignored). */
function localEnvStaysLocal(state: SimState): boolean {
    return localEnvIsUntouched(state) && !state.repo.isFileTracked(".env") && state.repo.isIgnored(".env");
}

/** Goal 5: GitHub has the branch as it is here, with nothing left half done, so she can open the PR. */
function branchIsOnGitHub(state: SimState): boolean {
    const tip = branchTip(state);
    return tip !== null && gitHubTip(state, BRANCH) === tip && isClean(state);
}

/** A commit has this subject, compared loosely: retyped with another case or a full stop, it still counts. */
function hasSubject(repo: GitRepository, commit: string, subject: string): boolean {
    const loose = (text: string) => text.trim().replace(/\.$/, "").toLowerCase();
    return loose(repo.getCommit(commit)?.message.split("\n")[0] ?? "") === loose(subject);
}

/**
 * The bonus: her two commits are still two commits with their own messages: the config one without
 * the webhook, and the webhook one after it. Squashing everything into one commit loses it.
 */
function herCommitsStaySeparate(state: SimState): boolean {
    const { repo, facts } = state;
    const mine = commitsSince(repo, facts.originMain!, branchTip(state));
    const config = mine.find(id => hasSubject(repo, id, CONFIG_SUBJECT));
    const webhook = mine.find(id => hasSubject(repo, id, WEBHOOK_SUBJECT));
    if (!config || !webhook || !repo.isAncestor(config, webhook)) return false;
    return fileAt(repo, config, "config/payments.js") === PAYMENTS && fileAt(repo, config, "src/webhook.js") === null;
}

/**
 * Some of her work is neither on the branch nor on disk anymore: a `drop` in the rebase todo, or a
 * hard reset. (Halfway through a rebase or after a soft reset it is still on disk, which is fine.)
 */
function herWorkIsGone(state: SimState): boolean {
    const tip = branchTip(state);
    return Object.entries(HER_WORK).some(
        ([path, content]) => fileAt(state.repo, tip, path) !== content && workingFile(state, path) !== content,
    );
}

/** The latest commit says "ignore `.env`" in its `.gitignore`, but still has `.env` in it. */
function ignoredButStillCommitted(state: SimState): boolean {
    const head = state.repo.getHeadCommitId();
    if (!head) return false;
    const tree = state.repo.treeOf(head);
    return ".env" in tree && GitRepository.ignoreFileMatches(tree[".gitignore"] ?? "", ".env");
}

/** A shell command this terminal does not have, matching `pattern` (the commands typed, not Git's). */
function notAvailable(state: SimState, pattern: RegExp): boolean {
    return !!state.last && pattern.test(state.last.command) && printed(state, /command not found|is not a git command/);
}

export const leakedSecret: Scenario = {
    id: "leaked-secret",
    number: 7,
    difficulty: "pro",
    colleague: { name: "Aylin", roleKey: "sim.role.backend", initials: "AY" },
    repoName: "lumo-api",
    titleKey: "sim.leakedSecret.title",
    teaserKey: "sim.leakedSecret.teaser",
    topics: ["git rebase -i", "git rm --cached", ".gitignore", "git commit --amend"],

    setup: b => {
        b.init({ user: "Aylin", repo: "lumo-api" });
        b.commit("Initial API skeleton", {
            author: "Jonas",
            hoursAgo: 520,
            files: {
                ".gitignore": GITIGNORE,
                "README.md": README,
                "package.json": PACKAGE_JSON,
                "src/server.js": SERVER_START,
            },
        });
        b.commit("Add orders endpoint", {
            author: "Malik",
            hoursAgo: 46,
            files: { "src/orders.js": ORDERS, "src/server.js": SERVER_ORDERS },
        });
        b.publish();
        b.fact("originMain", b.repo.getBranchTip("main"));

        // `git add .` took the .env along: the .gitignore only knows node_modules/.
        b.branch(BRANCH).switch(BRANCH);
        b.commit(CONFIG_SUBJECT, {
            author: "Aylin",
            hoursAgo: 3,
            files: { "config/payments.js": PAYMENTS, ".env": ENV },
        });
        b.commit(WEBHOOK_SUBJECT, {
            author: "Aylin",
            hoursAgo: 0.4,
            files: { "src/webhook.js": WEBHOOK, "src/server.js": SERVER_WEBHOOK },
        });
        b.type("git log --oneline");
        b.type("git show --stat HEAD~1");
    },

    intro: [
        { from: "colleague", key: "sim.leakedSecret.intro1" },
        { from: "colleague", key: "sim.leakedSecret.intro2" },
        { from: "colleague", key: "sim.leakedSecret.intro3" },
    ],

    questions: [
        {
            id: "pushed",
            askKey: "sim.leakedSecret.q.pushed",
            answer: [{ from: "colleague", key: "sim.leakedSecret.a.pushed" }],
        },
        {
            id: "env",
            askKey: "sim.leakedSecret.q.env",
            answer: [{ from: "colleague", key: "sim.leakedSecret.a.env" }],
        },
        {
            id: "commits",
            askKey: "sim.leakedSecret.q.commits",
            answer: [{ from: "colleague", key: "sim.leakedSecret.a.commits" }],
        },
    ],

    hints: [
        { key: "sim.leakedSecret.hint1", when: state => !keyIsInNoCommit(state) },
        { key: "sim.leakedSecret.hint2", when: state => !keyIsInNoCommit(state) },
        {
            key: "sim.leakedSecret.hint3",
            when: state => keyIsInNoCommit(state) && !(gitignoreIsCommitted(state) && branchIsOnGitHub(state)),
        },
        { key: "sim.leakedSecret.hint4" },
    ],

    goals: [
        { id: "key", labelKey: "sim.leakedSecret.goal.key", check: keyIsInNoCommit },
        { id: "work", labelKey: "sim.leakedSecret.goal.work", check: branchIsCleanWithHerWork },
        { id: "ignore", labelKey: "sim.leakedSecret.goal.ignore", check: gitignoreIsCommitted },
        { id: "env", labelKey: "sim.leakedSecret.goal.env", check: localEnvStaysLocal },
        { id: "pushed", labelKey: "sim.leakedSecret.goal.pushed", check: branchIsOnGitHub },
    ],

    bonus: { labelKey: "sim.leakedSecret.bonus", check: herCommitsStaySeparate },

    reactions: [
        {
            id: "workGone",
            when: herWorkIsGone,
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.workGone" }],
        },
        {
            id: "envGone",
            when: state => !localEnvIsUntouched(state),
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.envGone" }],
        },
        {
            // The classic: a commit that deletes `.env`, on top of the one that added it.
            id: "removedOnTop",
            when: keyStillInAnOlderCommit,
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.removedOnTop" }],
        },
        {
            // A "backup" branch made before the rewrite still has the key, ready for `git push --all`.
            id: "keyElsewhere",
            when: keyOnlyOnAnotherRef,
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.keyElsewhere" }],
        },
        {
            // The other classic: `.gitignore` only keeps out files Git does not track yet.
            id: "ignoredButTracked",
            when: ignoredButStillCommitted,
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.ignoredButTracked" }],
        },
        {
            id: "nano",
            when: state => notAvailable(state, /^(echo|printf|cat|touch|vim?|nvim|emacs|code)\b/),
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.nano" }],
        },
        {
            id: "filterRepo",
            when: state => notAvailable(state, /filter-repo|filter-branch|\bbfg\b/),
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.filterRepo" }],
        },
        {
            id: "look",
            when: state => justRan(state, /^git (log|show)\b/) && !keyIsInNoCommit(state),
            lines: [{ from: "colleague", key: "sim.leakedSecret.r.look" }],
        },
    ],

    failures: [
        {
            id: "keyOnGitHub",
            when: keyIsOnGitHub,
            lines: [
                { from: "colleague", key: "sim.leakedSecret.f.keyOnGitHub.line1" },
                { from: "colleague", key: "sim.leakedSecret.f.keyOnGitHub.line2" },
            ],
            explanationKey: "sim.leakedSecret.f.keyOnGitHub.explanation",
            rescueKey: "sim.leakedSecret.f.keyOnGitHub.rescue",
        },
    ],

    outro: [
        { from: "colleague", key: "sim.leakedSecret.outro1" },
        { from: "colleague", key: "sim.leakedSecret.outro2" },
    ],

    debrief: {
        summaryKey: "sim.leakedSecret.debrief.summary",
        solution: [
            { command: "git rebase -i HEAD~2", noteKey: "sim.leakedSecret.debrief.note.edit" },
            "git rm --cached .env",
            { command: "nano .gitignore", noteKey: "sim.leakedSecret.debrief.note.ignore" },
            "git add .gitignore",
            "git commit --amend --no-edit",
            "git rebase --continue",
            `git push -u origin ${BRANCH}`,
        ],
        tipKey: "sim.leakedSecret.debrief.tip",
    },
};
