import { createFileStructure, createGitState, createInitialState } from "../LevelCreator";
import {
    allOf,
    branchAtMark,
    branchContains,
    branchExists,
    cleanWorkingTree,
    commitsAheadOf,
    commitWithSubject,
    fileNotOnBranch,
    fileOnBranch,
    fileOnBranchLacks,
    isLinear,
    markOnBranch,
    messageOnBranch,
    noConflictMarkers,
    noMessageOnBranch,
    noOperationInProgress,
    remoteBranchAtMark,
    remoteBranchHasMessage,
    remoteHasTag,
    remoteInSync,
    sameFilesAsMark,
    tagAtBranchTip,
    tagIsAnnotated,
    tipParentIsMark,
    tipSubjectIs,
} from "~/lib/exam/checks";
import type { ExamTask } from "~/lib/exam/types";
import { PLAYER } from "./shared";

/**
 * Final exam, Pro course (Rebase, Advanced, Archaeology, Mastery).
 *
 * Slots: 0 = rebasing, 1 = rewriting history, 2 = recovering, 3 = shipping a release.
 * Every task states an outcome; the goals check the repository, never the commands.
 */

// ------------------------------------------------------------- slot 0: rebase onto main (orders API)

const ORDERS_README = `# orders-service

REST API behind the Shopwave storefront.

    npm install
    npm start
`;

const ORDERS_PACKAGE_V1 = `{
  "name": "orders-service",
  "version": "1.4.0",
  "scripts": {
    "start": "node src/server.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
`;

const ORDERS_PACKAGE_V2 = `{
  "name": "orders-service",
  "version": "1.4.0",
  "scripts": {
    "start": "node src/server.js"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
}
`;

const ORDERS_SERVER_V1 = `const express = require("express");

const app = express();
app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(process.env.PORT || 3000);
`;

const ORDERS_SERVER_V2 = `const express = require("express");

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log(\`\${req.method} \${req.url}\`);
  next();
});

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(process.env.PORT || 3000);
`;

const ORDERS_ROUTE_V1 = `const { Router } = require("express");

const router = Router();
const orders = [];

router.get("/orders", (req, res) => res.json(orders));

router.post("/orders", (req, res) => {
  const order = { id: orders.length + 1, ...req.body };
  orders.push(order);
  res.status(201).json(order);
});

module.exports = router;
`;

const ORDERS_ROUTE_V2 = `const { Router } = require("express");

const router = Router();
const orders = [];

router.get("/orders", (req, res) => res.json(orders));

router.post("/orders", (req, res) => {
  if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
    return res.status(400).json({ error: "An order needs at least one item" });
  }
  const order = { id: orders.length + 1, ...req.body };
  orders.push(order);
  res.status(201).json(order);
});

module.exports = router;
`;

/**
 * A colleague's two commits reached `main` on `origin` while `feature/api` was being written; the
 * local `main` is stale. Update it, then put the branch on top without a merge commit.
 */
const rebaseOntoMain: ExamTask = {
    id: "pro-rebase-onto-main",
    course: "pro",
    slot: 0,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", ORDERS_README),
            createFileStructure("/package.json", ORDERS_PACKAGE_V1),
            createFileStructure("/src/server.js", ORDERS_SERVER_V1),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/api",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/package.json", "/src/server.js"] },
                {
                    message: "Add orders endpoint",
                    files: ["/src/routes/orders.js"],
                    branch: "feature/api",
                    author: PLAYER,
                    contents: { "/src/routes/orders.js": ORDERS_ROUTE_V1 },
                },
                {
                    message: "Validate order payload",
                    files: ["/src/routes/orders.js"],
                    author: PLAYER,
                    contents: { "/src/routes/orders.js": ORDERS_ROUTE_V2 },
                },
            ],
            remotes: { origin: "https://github.com/shopwave/orders-service.git" },
            // Pushed by a colleague; this clone has not fetched them yet.
            remoteCommits: [
                {
                    branch: "main",
                    commits: [
                        {
                            id: "orders-express",
                            message: "Upgrade express to 4.19",
                            files: { "/package.json": ORDERS_PACKAGE_V2 },
                        },
                        {
                            id: "orders-logging",
                            message: "Log every request",
                            files: { "/src/server.js": ORDERS_SERVER_V2 },
                        },
                    ],
                },
            ],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("origin-main", repo.getRemoteBranches("origin").main);
    },
    goals: [
        { id: "main-updated", check: remoteInSync("origin", "main") },
        { id: "based", check: markOnBranch("feature/api", "origin-main") },
        { id: "linear", check: isLinear("feature/api") },
        {
            id: "commits",
            check: allOf(
                commitWithSubject("feature/api", "Add orders endpoint"),
                commitWithSubject("feature/api", "Validate order payload"),
                fileOnBranch("feature/api", "src/routes/orders.js", "at least one item"),
            ),
        },
    ],
};

// ------------------------------------------------------ slot 0: rebase with a conflict (storefront)

const STORE_README = `# Shopwave storefront

The customer-facing web shop.
`;

const STORE_CONFIG_BASE = `export const config = {
  apiUrl: "https://api.shopwave.dev",
  timeout: 5000,
};
`;

const STORE_CONFIG_MAIN = `export const config = {
  apiUrl: "https://api.shopwave.dev",
  timeout: 5000,
  retries: 3,
};
`;

const STORE_CONFIG_FEATURE = `export const config = {
  apiUrl: "https://api.shopwave.dev",
  timeout: 5000,
  currency: "EUR",
};
`;

const STORE_API = `import { config } from "./config.js";

export async function get(path, attempt = 1) {
  try {
    const res = await fetch(config.apiUrl + path, { signal: AbortSignal.timeout(config.timeout) });
    return await res.json();
  } catch (error) {
    if (attempt >= config.retries) throw error;
    return get(path, attempt + 1);
  }
}
`;

const STORE_PRICE = `import { config } from "./config.js";

export function formatPrice(cents) {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: config.currency }).format(cents / 100);
}
`;

/** `main` and `feature/currency` both added a setting on the same line of `src/config.js`. */
const rebaseConflict: ExamTask = {
    id: "pro-rebase-conflict",
    course: "pro",
    slot: 0,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", STORE_README),
            createFileStructure("/src/config.js", STORE_CONFIG_BASE),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/currency",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/src/config.js"] },
                {
                    message: "Add currency setting",
                    files: ["/src/config.js"],
                    branch: "feature/currency",
                    author: PLAYER,
                    contents: { "/src/config.js": STORE_CONFIG_FEATURE },
                },
                {
                    message: "Format prices in the shop currency",
                    files: ["/src/price.js"],
                    author: PLAYER,
                    contents: { "/src/price.js": STORE_PRICE },
                },
                {
                    message: "Retry failed API requests",
                    files: ["/src/config.js", "/src/api.js"],
                    branch: "main",
                    contents: { "/src/config.js": STORE_CONFIG_MAIN, "/src/api.js": STORE_API },
                },
                { message: "", files: [], branch: "feature/currency" },
            ],
            remotes: { origin: "https://github.com/shopwave/storefront.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        { id: "rebased", check: allOf(branchContains("feature/currency", "main"), isLinear("feature/currency")) },
        {
            id: "commits",
            check: allOf(
                commitWithSubject("feature/currency", "Add currency setting"),
                commitWithSubject("feature/currency", "Format prices in the shop currency"),
            ),
        },
        {
            id: "config",
            check: allOf(
                fileOnBranch("feature/currency", "src/config.js", "retries: 3"),
                fileOnBranch("feature/currency", "src/config.js", 'currency: "EUR"'),
                noConflictMarkers("feature/currency", "src/config.js"),
            ),
        },
        { id: "finished", check: allOf(noOperationInProgress(), cleanWorkingTree()) },
    ],
};

// --------------------------------------------------------- slot 1: squash WIP commits (storefront)

const CART_JS = `export const cart = [];

export function addToCart(product, quantity = 1) {
  cart.push({ product, quantity });
}
`;

const SHOP_INDEX = `<!doctype html>
<html lang="en">
  <head>
    <title>Shopwave</title>
  </head>
  <body>
    <h1>Shopwave</h1>
    <a href="checkout.html">Go to checkout</a>
    <script type="module" src="src/cart.js"></script>
  </body>
</html>
`;

const CHECKOUT_HTML_V1 = `<!doctype html>
<html lang="en">
  <head>
    <title>Checkout | Shopwave</title>
  </head>
  <body>
    <h1>Checkout</h1>
    <form id="checkout">
      <input name="email" type="email" placeholder="Email" />
      <input name="address" placeholder="Shiping address" />
      <button>Place order</button>
    </form>
    <script type="module" src="src/checkout.js"></script>
  </body>
</html>
`;

const CHECKOUT_HTML_V2 = `<!doctype html>
<html lang="en">
  <head>
    <title>Checkout | Shopwave</title>
  </head>
  <body>
    <h1>Checkout</h1>
    <form id="checkout">
      <input name="email" type="email" placeholder="Email" />
      <input name="address" placeholder="Shipping address" />
      <p id="checkout-error" hidden></p>
      <button>Place order</button>
    </form>
    <script type="module" src="src/checkout.js"></script>
  </body>
</html>
`;

const CHECKOUT_JS_V1 = `import { cart } from "./cart.js";

const form = document.querySelector("#checkout");

form.addEventListener("submit", async event => {
  event.preventDefault();
  await fetch("/api/orders", { method: "POST", body: JSON.stringify({ cart }) });
});
`;

const CHECKOUT_JS_V2 = `import { cart } from "./cart.js";

const form = document.querySelector("#checkout");
const error = document.querySelector("#checkout-error");

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (cart.length === 0) {
    // TODO show message
    return;
  }
  await fetch("/api/orders", { method: "POST", body: JSON.stringify({ cart }) });
});
`;

const CHECKOUT_JS_V3 = `import { cart } from "./cart.js";

const form = document.querySelector("#checkout");
const error = document.querySelector("#checkout-error");

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (cart.length === 0) {
    error.textContent = "Your cart is empty.";
    error.hidden = false;
    return;
  }
  await fetch("/api/orders", { method: "POST", body: JSON.stringify({ cart }) });
});
`;

/** Four messy commits become one clean commit called `Add checkout page`, with the same files. */
const squashWip: ExamTask = {
    id: "pro-squash-wip",
    course: "pro",
    slot: 1,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", STORE_README),
            createFileStructure("/index.html", SHOP_INDEX),
            createFileStructure("/src/cart.js", CART_JS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/checkout",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/index.html"] },
                { message: "Add shopping cart", files: ["/src/cart.js"] },
                {
                    message: "Add checkout page",
                    files: ["/checkout.html", "/src/checkout.js"],
                    branch: "feature/checkout",
                    author: PLAYER,
                    contents: { "/checkout.html": CHECKOUT_HTML_V1, "/src/checkout.js": CHECKOUT_JS_V1 },
                },
                {
                    message: "wip",
                    files: ["/src/checkout.js"],
                    author: PLAYER,
                    contents: { "/src/checkout.js": CHECKOUT_JS_V2 },
                },
                {
                    message: "wip 2",
                    files: ["/src/checkout.js"],
                    author: PLAYER,
                    contents: { "/src/checkout.js": CHECKOUT_JS_V3 },
                },
                {
                    message: "fix typo",
                    files: ["/checkout.html"],
                    author: PLAYER,
                    contents: { "/checkout.html": CHECKOUT_HTML_V2 },
                },
            ],
            remotes: { origin: "https://github.com/shopwave/storefront.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("checkout-tip", repo.getBranchTip("feature/checkout"));
    },
    goals: [
        { id: "one-commit", check: commitsAheadOf("feature/checkout", "main", 1) },
        { id: "subject", check: tipSubjectIs("feature/checkout", "Add checkout page") },
        { id: "content", check: sameFilesAsMark("feature/checkout", "checkout-tip") },
    ],
};

// ------------------------------------------------------------ slot 1: drop a commit (admin reports)

const ADMIN_README = `# Shopwave admin

Internal dashboard for the Shopwave team.
`;

const ADMIN_DB = `const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function query(sql, params = []) {
  const { rows } = await pool.query(sql, params);
  return rows;
}
`;

const REPORT_V1 = `import { query } from "./db.js";

export async function monthlyReport(month) {
  const orders = await query("SELECT * FROM orders WHERE month = $1", [month]);
  const total = orders.reduce((sum, order) => sum + order.total, 0);
  return { month, orders: orders.length, total };
}
`;

const REPORT_V2 = `import { query } from "./db.js";
import { debug } from "./debug.js";

export async function monthlyReport(month) {
  const orders = await query("SELECT * FROM orders WHERE month = $1", [month]);
  debug("monthlyReport", month, orders);
  const total = orders.reduce((sum, order) => sum + order.total, 0);
  return { month, orders: orders.length, total };
}
`;

const REPORT_V3 = `${REPORT_V2}
export function toCsv(report) {
  return ["month,orders,total", \`\${report.month},\${report.orders},\${report.total}\`].join("\\n");
}
`;

const DEBUG_JS = `export function debug(...values) {
  console.log("[debug]", new Date().toISOString(), ...values);
}
`;

/** The middle of three unpublished commits has to vanish as if it never happened. */
const dropCommit: ExamTask = {
    id: "pro-drop-commit",
    course: "pro",
    slot: 1,
    initialState: createInitialState({
        files: [createFileStructure("/README.md", ADMIN_README), createFileStructure("/src/db.js", ADMIN_DB)],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/reports",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/src/db.js"] },
                {
                    message: "Add monthly report",
                    files: ["/src/report.js"],
                    branch: "feature/reports",
                    author: PLAYER,
                    contents: { "/src/report.js": REPORT_V1 },
                },
                {
                    message: "Add debug logging",
                    files: ["/src/debug.js", "/src/report.js"],
                    author: PLAYER,
                    contents: { "/src/debug.js": DEBUG_JS, "/src/report.js": REPORT_V2 },
                },
                {
                    message: "Export report as CSV",
                    files: ["/src/report.js"],
                    author: PLAYER,
                    contents: { "/src/report.js": REPORT_V3 },
                },
            ],
            remotes: { origin: "https://github.com/shopwave/admin.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        {
            id: "no-commit",
            check: allOf(branchExists("feature/reports"), noMessageOnBranch("feature/reports", "Add debug logging")),
        },
        {
            id: "no-code",
            check: allOf(
                fileNotOnBranch("feature/reports", "src/debug.js"),
                fileOnBranchLacks("feature/reports", "src/report.js", "debug"),
            ),
        },
        {
            id: "kept",
            check: allOf(
                branchContains("feature/reports", "main"),
                commitWithSubject("feature/reports", "Add monthly report"),
                commitWithSubject("feature/reports", "Export report as CSV"),
                fileOnBranch("feature/reports", "src/report.js", "export function toCsv"),
                fileOnBranch("feature/reports", "src/report.js", "export async function monthlyReport"),
            ),
        },
    ],
};

// ------------------------------------------------------- slot 2: rescue a reset commit (checkout API)

const PAY_README_V1 = `# payments

Card payments for the Shopwave checkout.
`;

const PAY_README_V2 = `# payments

Card payments for the Shopwave checkout.

## Setup

1. Copy \`.env.example\` to \`.env\` and add your Stripe test key.
2. Run \`npm install\` and \`npm test\`.
`;

const PAY_PACKAGE = `{
  "name": "payments",
  "version": "0.3.0",
  "scripts": {
    "test": "vitest run"
  }
}
`;

const PAYMENT_V1 = `export async function charge(card, amount) {
  const res = await fetch("/api/charge", {
    method: "POST",
    body: JSON.stringify({ card, amount }),
  });
  return res.json();
}
`;

const PAYMENT_V2 = `export function validateCard(number) {
  const digits = number.replace(/\\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) digit = digit * 2 > 9 ? digit * 2 - 9 : digit * 2;
    sum += digit;
  }
  return sum % 10 === 0;
}

export async function charge(card, amount) {
  if (!validateCard(card.number)) throw new Error("Invalid card number");
  const res = await fetch("/api/charge", {
    method: "POST",
    body: JSON.stringify({ card, amount }),
  });
  return res.json();
}
`;

/**
 * Yesterday's commit was thrown away with a hard reset, and a new commit has been made since: the
 * lost one has to come back without losing the new one.
 */
const reflogRescue: ExamTask = {
    id: "pro-reflog-rescue",
    course: "pro",
    slot: 2,
    initialState: createInitialState({
        files: [createFileStructure("/README.md", PAY_README_V1), createFileStructure("/package.json", PAY_PACKAGE)],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/package.json"] },
                {
                    message: "Add card charging",
                    files: ["/src/payment.js"],
                    contents: { "/src/payment.js": PAYMENT_V1 },
                },
                {
                    message: "Add payment validation",
                    files: ["/src/payment.js"],
                    author: PLAYER,
                    contents: { "/src/payment.js": PAYMENT_V2 },
                },
            ],
            lostCommits: 1,
            remotes: { origin: "https://github.com/shopwave/payments.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ repo, fs, run, mark }) => {
        mark("lost", repo.getRefLog("HEAD")[0]?.oldId);
        fs.writeFile("/README.md", PAY_README_V2);
        run('git commit -am "Document setup steps"');
        mark("readme", repo.getBranchTip("main"));
    },
    goals: [
        { id: "restored", check: commitWithSubject("main", "Add payment validation") },
        { id: "code", check: fileOnBranch("main", "src/payment.js", "function validateCard") },
        {
            id: "kept",
            check: allOf(
                commitWithSubject("main", "Document setup steps"),
                fileOnBranch("main", "README.md", "## Setup"),
            ),
        },
    ],
};

// --------------------------------------------------- slot 2: bring back a deleted branch (handbook)

const HANDBOOK_README = `# Team handbook

Everything a new Shopwave developer needs in week one.
`;

const HANDBOOK_INDEX = `<!doctype html>
<html lang="en">
  <head>
    <title>Shopwave handbook</title>
  </head>
  <body>
    <input id="search" placeholder="Search the handbook" />
    <main id="content"></main>
    <script type="module" src="src/search.js"></script>
  </body>
</html>
`;

const HANDBOOK_GUIDE = `# Getting started

1. Ask for access to GitHub and Slack.
2. Clone the storefront and run \`npm start\`.
3. Pick a "good first issue" from the board.
`;

const SEARCH_V1 = `const pages = await fetch("pages.json").then(res => res.json());

export function search(term) {
  const needle = term.toLowerCase();
  return pages.filter(page => page.text.toLowerCase().includes(needle));
}
`;

const SEARCH_V2 = `const pages = await fetch("pages.json").then(res => res.json());

export function search(term) {
  const needle = term.toLowerCase();
  return pages
    .filter(page => page.text.toLowerCase().includes(needle))
    .sort((a, b) => Number(b.title.toLowerCase().includes(needle)) - Number(a.title.toLowerCase().includes(needle)));
}
`;

const HANDBOOK_REVIEW = `# Code review checklist

- The pull request says what it changes and why.
- New code has tests, and the build is green.
- No secrets, debug output or commented-out code.
`;

/**
 * A branch with work nobody else has was force-deleted, and `main` was updated right after, so the
 * branch's tip is no longer the newest entry in the reflog. It has to come back exactly as it was,
 * and this time be backed up on `origin`.
 */
const restoreDeletedBranch: ExamTask = {
    id: "pro-restore-deleted-branch",
    course: "pro",
    slot: 2,
    initialState: createInitialState({
        files: [createFileStructure("/README.md", HANDBOOK_README), createFileStructure("/index.html", HANDBOOK_INDEX)],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/index.html"] },
                {
                    message: "Add getting started guide",
                    files: ["/docs/getting-started.md"],
                    contents: { "/docs/getting-started.md": HANDBOOK_GUIDE },
                },
            ],
            remotes: { origin: "https://github.com/shopwave/handbook.git" },
            // A colleague's commit, picked up by the update after the branch was deleted.
            remoteCommits: [
                {
                    branch: "main",
                    commits: [
                        {
                            id: "handbook-review",
                            message: "Add code review checklist",
                            files: { "/docs/code-review.md": HANDBOOK_REVIEW },
                        },
                    ],
                },
            ],
        }),
    }),
    prepare: ({ repo, fs, run, mark }) => {
        run("git switch -c feature/search");
        fs.writeFile("/src/search.js", SEARCH_V1);
        run("git add src/search.js");
        run('git commit -m "Add handbook search"');
        fs.writeFile("/src/search.js", SEARCH_V2);
        run('git commit -am "Rank title matches first"');
        mark("search-tip", repo.getBranchTip("feature/search"));
        run("git switch main");
        run("git branch -D feature/search");
        run("git pull");
        mark("main-start", repo.getBranchTip("main"));
    },
    goals: [
        { id: "restored", check: branchAtMark("feature/search", "search-tip") },
        { id: "backed-up", check: remoteBranchAtMark("origin", "feature/search", "search-tip") },
        { id: "main-unchanged", check: branchAtMark("main", "main-start") },
    ],
};

// ---------------------------------------------------- slot 3: hotfix by cherry-pick (forum release)

const FORUM_README = `# Threadline

A small community forum.
`;

const FORUM_PACKAGE = `{
  "name": "threadline",
  "version": "1.0.0",
  "scripts": {
    "start": "vite"
  }
}
`;

const COMMENTS_V1 = `export function renderComment(comment) {
  return \`<article class="comment">
    <strong>\${comment.author}</strong>
    <p>\${comment.text}</p>
  </article>\`;
}
`;

const COMMENTS_V2 = `function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderComment(comment) {
  return \`<article class="comment">
    <strong>\${escapeHtml(comment.author)}</strong>
    <p>\${escapeHtml(comment.text)}</p>
  </article>\`;
}
`;

const FEED_V1 = `// Experimental: personalised home feed, behind the "feed" flag.
export function buildFeed(threads, user) {
  return threads.filter(thread => user.follows.includes(thread.category));
}
`;

const FEED_V2 = `// Experimental: personalised home feed, behind the "feed" flag.
export function buildFeed(threads, user) {
  return threads
    .filter(thread => user.follows.includes(thread.category))
    .sort((a, b) => b.replies + b.likes * 2 - (a.replies + a.likes * 2));
}
`;

/** Only the security fix from `develop` ships: on `main`, tagged `v1.0.1`, published with its tag. */
const cherryPickHotfix: ExamTask = {
    id: "pro-cherry-pick-hotfix",
    course: "pro",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", FORUM_README),
            createFileStructure("/package.json", FORUM_PACKAGE),
            createFileStructure("/src/comments.js", COMMENTS_V1),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "develop",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/package.json", "/src/comments.js"] },
                {
                    message: "Add experimental feed",
                    files: ["/src/feed.js"],
                    branch: "develop",
                    contents: { "/src/feed.js": FEED_V1 },
                },
                {
                    message: "Fix XSS in comments",
                    files: ["/src/comments.js"],
                    contents: { "/src/comments.js": COMMENTS_V2 },
                },
                { message: "Tune feed ranking", files: ["/src/feed.js"], contents: { "/src/feed.js": FEED_V2 } },
            ],
            remotes: { origin: "https://github.com/threadline/forum.git" },
            remoteCommits: [
                { branch: "main", commits: [] },
                { branch: "develop", commits: [] },
            ],
        }),
    }),
    prepare: ({ run }) => {
        // v1.0.0 was released from main and published earlier.
        run(`git tag -a v1.0.0 main -m "Threadline 1.0.0"`);
        run("git push origin v1.0.0");
    },
    goals: [
        {
            id: "fix",
            check: allOf(
                messageOnBranch("main", "Fix XSS in comments"),
                fileOnBranch("main", "src/comments.js", "escapeHtml(comment.text)"),
            ),
        },
        {
            id: "only-fix",
            check: allOf(
                noMessageOnBranch("main", "Add experimental feed"),
                noMessageOnBranch("main", "Tune feed ranking"),
                fileNotOnBranch("main", "src/feed.js"),
            ),
        },
        { id: "tag", check: tagAtBranchTip("v1.0.1", "main") },
        {
            id: "published",
            check: allOf(
                remoteInSync("origin", "main"),
                remoteBranchHasMessage("origin", "main", "Fix XSS in comments"),
                remoteHasTag("origin", "v1.0.1"),
            ),
        },
    ],
};

// -------------------------------------------------- slot 3: fix the release commit and tag it (notes)

const NOTES_README = `# Pocketnotes

Notes that sync between your devices.
`;

const NOTES_PACKAGE_V1 = `{
  "name": "pocketnotes",
  "version": "2.4.0",
  "scripts": {
    "build": "vite build"
  }
}
`;

const NOTES_PACKAGE_V2 = `{
  "name": "pocketnotes",
  "version": "3.0.0",
  "scripts": {
    "build": "vite build"
  }
}
`;

const NOTES_APP = `import { loadNotes, renderNotes } from "./notes.js";

renderNotes(await loadNotes());
`;

const NOTES_EXPORT = `export function exportPdf(note) {
  return window.print({ title: note.title });
}
`;

const NOTES_CHANGELOG = `# Changelog

## 3.0.0

- Export any note as PDF
- Notes now sync across devices
- Breaking: the old local-only storage format is no longer read
`;

/** The unpushed release commit has a typo and is missing the changelog: fix it in place and tag it. */
const amendRelease: ExamTask = {
    id: "pro-amend-release",
    course: "pro",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", NOTES_README),
            createFileStructure("/package.json", NOTES_PACKAGE_V1),
            createFileStructure("/src/app.js", NOTES_APP),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/package.json", "/src/app.js"] },
                { message: "Add PDF export", files: ["/src/export.js"], contents: { "/src/export.js": NOTES_EXPORT } },
            ],
            fileChanges: [{ path: "/CHANGELOG.md", status: "untracked", content: NOTES_CHANGELOG }],
            remotes: { origin: "https://github.com/pocketnotes/app.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ repo, fs, run, mark }) => {
        // The release commit was made after the last push, and without the changelog.
        mark("before-release", repo.getBranchTip("main"));
        fs.writeFile("/package.json", NOTES_PACKAGE_V2);
        run("git add package.json");
        run('git commit -m "Prepare relase"');
    },
    goals: [
        { id: "message", check: tipSubjectIs("main", "Prepare release") },
        {
            id: "changelog",
            check: allOf(
                fileOnBranch("main", "CHANGELOG.md", "## 3.0.0"),
                fileOnBranch("main", "package.json", '"version": "3.0.0"'),
            ),
        },
        { id: "no-extra", check: tipParentIsMark("main", "before-release") },
        { id: "tag", check: allOf(tagAtBranchTip("v3.0.0", "main"), tagIsAnnotated("v3.0.0")) },
    ],
};

export const proExamTasks: ExamTask[] = [
    rebaseOntoMain,
    rebaseConflict,
    squashWip,
    dropCommit,
    reflogRescue,
    restoreDeletedBranch,
    cherryPickHotfix,
    amendRelease,
];
