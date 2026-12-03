import { createFileStructure, createGitState, createInitialState } from "../LevelCreator";
import {
    allOf,
    branchAtMark,
    branchMissing,
    cleanWorkingTree,
    fileInWorkingTree,
    fileNeverOnBranch,
    fileNotOnBranch,
    fileOnBranch,
    fileOnBranchLacks,
    fileOnRemoteBranch,
    fileTracked,
    jsonOnBranch,
    markOnBranch,
    markOnRemoteBranch,
    markOrCopyOnBranch,
    noConflictMarkers,
    noOperationInProgress,
    not,
    onBranch,
    remoteInSync,
    stashHolds,
    tagAtBranchTip,
} from "~/lib/exam/checks";
import type { ExamCheck, ExamTask } from "~/lib/exam/types";

/**
 * Final exam, Advanced course (Merge, Workflow, TeamWork, Reset, Stash).
 *
 * Slots: 0 = merging, 1 = undoing, 2 = stashing, 3 = team and release workflow.
 * Every task states an outcome; the goals check the repository, never the commands.
 */

// ---------------------------------------------------------------- slot 0: merge with a conflict

const LANDING_HTML = `<!doctype html>
<html lang="en">
  <head>
    <title>Brightdesk</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <h1>Brightdesk</h1>
    <p>The help desk your customers will like.</p>
    <a href="pricing.html">See pricing</a>
  </body>
</html>
`;

const PRICING_BASE = `<section class="pricing">
  <h2>Simple pricing</h2>
  <p class="price">Pro: $9 / month</p>
  <a class="button" href="/signup">Start free trial</a>
</section>
`;

const PRICING_MAIN = `<section class="pricing">
  <h2>Plans for growing teams</h2>
  <p class="price">Pro: $9 / month</p>
  <a class="button" href="/signup">Start free trial</a>
</section>
`;

const PRICING_FEATURE = `<section class="pricing">
  <h2>Simple pricing</h2>
  <p class="price">Pro: $12 / month</p>
  <a class="button" href="/signup">Start free trial</a>
</section>
`;

const LANDING_CSS = `body {
  font-family: system-ui, sans-serif;
  margin: 0 auto;
  max-width: 56rem;
}

.price {
  font-size: 1.5rem;
}
`;

/**
 * `main` got a new heading while `feature/pricing` raised the price on the very next line, so the
 * merge conflicts. Graded on the merged file: main's heading, the feature's price, nothing else.
 */
const mergeConflict: ExamTask = {
    id: "advanced-merge-conflict",
    course: "advanced",
    slot: 0,
    initialState: createInitialState({
        files: [
            createFileStructure("/index.html", LANDING_HTML),
            createFileStructure("/pricing.html", PRICING_BASE),
            createFileStructure("/styles.css", LANDING_CSS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main", "feature/pricing"],
            commits: [
                { message: "Add landing and pricing pages", files: ["/index.html", "/pricing.html", "/styles.css"] },
                {
                    message: "Raise Pro price to $12",
                    files: ["/pricing.html"],
                    branch: "feature/pricing",
                    contents: { "/pricing.html": PRICING_FEATURE },
                },
                {
                    message: "Rework pricing heading",
                    files: ["/pricing.html"],
                    branch: "main",
                    contents: { "/pricing.html": PRICING_MAIN },
                },
            ],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("feature", repo.getBranchTip("feature/pricing"));
    },
    goals: [
        { id: "merged", check: markOrCopyOnBranch("main", "feature") },
        {
            id: "content",
            check: allOf(
                fileOnBranch("main", "pricing.html", "Plans for growing teams"),
                fileOnBranch("main", "pricing.html", "$12 / month"),
                fileOnBranchLacks("main", "pricing.html", "Simple pricing"),
                fileOnBranchLacks("main", "pricing.html", "$9 / month"),
                noConflictMarkers("main", "pricing.html"),
            ),
        },
        { id: "finished", check: allOf(noOperationInProgress(), cleanWorkingTree()) },
    ],
};

// ------------------------------------------------------------- slot 0: finish a stopped merge

const CONFIG_BASE = `{
  "apiUrl": "https://api.shopfront.dev",
  "timeout": 10,
  "logLevel": "info"
}
`;

const CONFIG_HOTFIX = `{
  "apiUrl": "https://api.shopfront.dev",
  "timeout": 30,
  "logLevel": "info"
}
`;

const CONFIG_RETRIES = `{
  "apiUrl": "https://api.shopfront.dev",
  "timeout": 10,
  "retries": 3,
  "logLevel": "info"
}
`;

const SHOP_SERVER = `const config = require("./config.json");

async function fetchProducts() {
  const response = await fetch(\`\${config.apiUrl}/products\`, { signal: AbortSignal.timeout(config.timeout * 1000) });
  return response.json();
}

module.exports = { fetchProducts };
`;

/**
 * The repository starts in the middle of a conflicted merge of `hotfix/timeout` into `main`. The
 * merge is run for real in `prepare`, so the conflict, both sides and `git merge --abort` are exactly
 * what the engine itself produces.
 */
const finishMerge: ExamTask = {
    id: "advanced-finish-merge",
    course: "advanced",
    slot: 0,
    initialState: createInitialState({
        files: [
            createFileStructure("/config.json", CONFIG_BASE),
            createFileStructure("/server.js", SHOP_SERVER),
            createFileStructure("/README.md", "# Shopfront API client\n\nFetches products for the shop front.\n"),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main", "hotfix/timeout"],
            commits: [
                { message: "Add API client", files: ["/config.json", "/server.js", "/README.md"] },
                {
                    message: "Raise API timeout to 30 seconds",
                    files: ["/config.json"],
                    branch: "hotfix/timeout",
                    contents: { "/config.json": CONFIG_HOTFIX },
                },
                {
                    message: "Retry failed API requests",
                    files: ["/config.json"],
                    branch: "main",
                    contents: { "/config.json": CONFIG_RETRIES },
                },
            ],
        }),
    }),
    prepare: ({ repo, run, mark }) => {
        mark("hotfix", repo.getBranchTip("hotfix/timeout"));
        run("git merge hotfix/timeout");
    },
    goals: [
        { id: "merged", check: markOrCopyOnBranch("main", "hotfix") },
        {
            id: "config",
            check: jsonOnBranch(
                "main",
                "config.json",
                value =>
                    value.timeout === 30 &&
                    value.retries === 3 &&
                    value.logLevel === "info" &&
                    value.apiUrl === "https://api.shopfront.dev",
            ),
        },
        { id: "finished", check: allOf(noOperationInProgress(), cleanWorkingTree()) },
    ],
};

// ------------------------------------------------------------- slot 1: undo a published commit

const SERVICE_CONFIG_OFF = `module.exports = {
  port: 8080,
  experimentalCache: false,
  cacheTtlSeconds: 60,
};
`;

const SERVICE_CONFIG_ON = `module.exports = {
  port: 8080,
  experimentalCache: true,
  cacheTtlSeconds: 60,
};
`;

const SERVICE_SERVER = `const http = require("http");
const config = require("./config");

const server = http.createServer((req, res) => {
  res.end("ok");
});

server.listen(config.port);
`;

const SERVICE_SERVER_HEALTH = `const http = require("http");
const config = require("./config");

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.end(JSON.stringify({ status: "up" }));
    return;
  }
  res.end("ok");
});

server.listen(config.port);
`;

const SERVICE_CACHE = `const store = new Map();

module.exports = {
  get: key => store.get(key),
  set: (key, value) => store.set(key, value),
};
`;

/** Everything "Enable experimental cache" changed is back the way it was before, at `main`'s tip. */
const cacheUndoneOnMain: ExamCheck = allOf(
    fileOnBranch("main", "src/config.js", /experimentalCache:\s*false/),
    fileNotOnBranch("main", "src/cache.js"),
);

/** `main` is on `origin`; the newest commit has to be undone without rewriting what was pushed. */
const revertPublic: ExamTask = {
    id: "advanced-revert-public",
    course: "advanced",
    slot: 1,
    initialState: createInitialState({
        files: [
            createFileStructure("/src/config.js", SERVICE_CONFIG_OFF),
            createFileStructure("/src/server.js", SERVICE_SERVER),
            createFileStructure("/README.md", "# Orders service\n\nServes the order API.\n"),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [
                { message: "Set up orders service", files: ["/src/config.js", "/src/server.js", "/README.md"] },
                {
                    message: "Add health check endpoint",
                    files: ["/src/server.js"],
                    contents: { "/src/server.js": SERVICE_SERVER_HEALTH },
                },
                {
                    message: "Enable experimental cache",
                    files: ["/src/config.js", "/src/cache.js"],
                    contents: { "/src/config.js": SERVICE_CONFIG_ON, "/src/cache.js": SERVICE_CACHE },
                },
            ],
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("cache", repo.getBranchTip("main"));
    },
    goals: [
        { id: "kept", check: markOnBranch("main", "cache") },
        { id: "undone", check: cacheUndoneOnMain },
        // Only that one commit is undone: the health check from the commit before it stays.
        { id: "health", check: fileOnBranch("main", "src/server.js", '"/health"') },
        { id: "pushed", check: allOf(cacheUndoneOnMain, remoteInSync("origin", "main")) },
    ],
};

// ----------------------------------------------------------- slot 1: take back a local commit

const STORE_APP = `const API_URL = "https://api.greenleaf.shop";

async function loadProducts() {
  const response = await fetch(\`\${API_URL}/products\`);
  return response.json();
}

module.exports = { loadProducts };
`;

const STORE_APP_RETRY = `const API_URL = "https://api.greenleaf.shop";

async function fetchWithRetry(url, attempts = 3) {
  for (let i = 1; i <= attempts; i++) {
    const response = await fetch(url);
    if (response.ok || i === attempts) return response;
  }
}

async function loadProducts() {
  const response = await fetchWithRetry(\`\${API_URL}/products\`);
  return response.json();
}

module.exports = { loadProducts };
`;

const SECRETS_ENV = `PAYMENT_API_KEY=pk_demo_4f9a2c71e0
DATABASE_PASSWORD=greenleaf-dev-only
`;

/** The newest, not yet pushed commit took `secrets.env` along with the change it was meant for. */
const undoLocalCommit: ExamTask = {
    id: "advanced-undo-local-commit",
    course: "advanced",
    slot: 1,
    initialState: createInitialState({
        files: [
            createFileStructure("/src/app.js", STORE_APP),
            createFileStructure("/README.md", "# Greenleaf shop\n\nOnline store for house plants.\n"),
            createFileStructure("/.gitignore", "node_modules/\n"),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [{ message: "Set up shop front", files: ["/src/app.js", "/README.md", "/.gitignore"] }],
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ fs, run }) => {
        fs.writeFile("/src/app.js", STORE_APP_RETRY);
        fs.writeFile("/secrets.env", SECRETS_ENV);
        run("git add src/app.js secrets.env");
        run('git commit -m "Retry failed product requests"');
    },
    goals: [
        { id: "no-secret", check: fileNeverOnBranch("main", "secrets.env") },
        { id: "change", check: fileOnBranch("main", "src/app.js", "fetchWithRetry") },
        // Still on disk, but neither tracked nor staged, so the next commit cannot pick it up again.
        {
            id: "on-disk",
            check: allOf(fileInWorkingTree("secrets.env", "PAYMENT_API_KEY"), not(fileTracked("secrets.env"))),
        },
    ],
};

// ------------------------------------------------------------ slot 2: interrupt work for a fix

const PROFILE_JS = `export function renderProfile(user) {
  return \`<h2>\${user.name}</h2>\`;
}
`;

const PROFILE_JS_WIP = `export function renderProfile(user) {
  return \`<h2>\${user.name}</h2>\${renderAvatar(user)}\`;
}

function renderAvatar(user) {
  // TODO: fall back to initials when there is no picture
  return \`<img class="avatar" src="\${user.avatarUrl}" alt="" />\`;
}
`;

const README_TYPO = `# Pinboard

Share links with your team.

## Instalation

    npm install
    npm start
`;

const PINBOARD_APP = `import { renderProfile } from "./profile.js";

const app = document.querySelector("#app");
app.innerHTML = "<h1>Pinboard</h1>" + renderProfile({ name: "Robin" });
`;

/** Half-done work on a feature branch, and a typo on `main` that cannot wait. */
const stashHotfix: ExamTask = {
    id: "advanced-stash-hotfix",
    course: "advanced",
    slot: 2,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", README_TYPO),
            createFileStructure("/src/app.js", 'document.querySelector("#app").innerHTML = "<h1>Pinboard</h1>";\n'),
            createFileStructure("/src/profile.js", PROFILE_JS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/profile",
            branches: ["main", "feature/profile"],
            commits: [
                { message: "Set up Pinboard", files: ["/README.md", "/src/app.js"], branch: "main" },
                {
                    message: "Add profile page skeleton",
                    files: ["/src/profile.js", "/src/app.js"],
                    branch: "feature/profile",
                    contents: { "/src/app.js": PINBOARD_APP },
                },
            ],
            fileChanges: [{ path: "/src/profile.js", status: "modified", content: PROFILE_JS_WIP }],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("profile", repo.getBranchTip("feature/profile"));
    },
    goals: [
        {
            id: "fixed",
            check: allOf(
                fileOnBranch("main", "README.md", /^#+ *Installation *$/m),
                fileOnBranchLacks("main", "README.md", "Instalation"),
                fileNotOnBranch("main", "src/profile.js"),
            ),
        },
        { id: "back", check: allOf(onBranch("feature/profile"), branchAtMark("feature/profile", "profile")) },
        {
            id: "work",
            check: allOf(
                fileInWorkingTree("src/profile.js", "renderAvatar"),
                fileOnBranchLacks("feature/profile", "src/profile.js", "renderAvatar"),
            ),
        },
    ],
};

// --------------------------------------------------------- slot 2: the right stash, on a branch

const SEARCH_JS = `export function search(products, query) {
  const q = query.trim().toLowerCase();
  return products.filter(p => p.name.toLowerCase().includes(q));
}
`;

const SEARCH_JS_FILTER = `export function search(products, query, filterBy = {}) {
  const q = query.trim().toLowerCase();
  return products
    .filter(p => p.name.toLowerCase().includes(q))
    .filter(p => !filterBy.category || p.category === filterBy.category)
    .filter(p => !filterBy.maxPrice || p.price <= filterBy.maxPrice);
}
`;

const API_JS = `export async function getProducts() {
  const response = await fetch("/api/products");
  return response.json();
}
`;

const API_JS_DEBUG = `export async function getProducts() {
  const response = await fetch("/api/products");
  console.debug("products status", response.status);
  return response.json();
}
`;

/** Two stash entries; only the older one belongs on the new branch, the other stays put away. */
const stashApplyBranch: ExamTask = {
    id: "advanced-stash-apply-branch",
    course: "advanced",
    slot: 2,
    initialState: createInitialState({
        files: [
            createFileStructure("/src/search.js", SEARCH_JS),
            createFileStructure("/src/api.js", API_JS),
            createFileStructure("/index.html", '<!doctype html>\n<title>Plantshop</title>\n<div id="app"></div>\n'),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [
                { message: "Set up Plantshop", files: ["/index.html", "/src/api.js"] },
                { message: "Add product search", files: ["/src/search.js"] },
            ],
            stashes: [
                {
                    message: "search filter",
                    changes: [{ path: "/src/search.js", status: "modified", content: SEARCH_JS_FILTER }],
                },
                {
                    message: "debug logging",
                    changes: [{ path: "/src/api.js", status: "modified", content: API_JS_DEBUG }],
                },
            ],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("main", repo.getBranchTip("main"));
    },
    goals: [
        {
            id: "branch",
            check: allOf(
                fileOnBranch("feature/search-filter", "src/search.js", "filterBy"),
                fileOnBranchLacks("feature/search-filter", "src/api.js", "console.debug"),
            ),
        },
        { id: "main", check: branchAtMark("main", "main") },
        { id: "clean", check: cleanWorkingTree() },
        { id: "debug-kept", check: stashHolds("src/api.js", "console.debug") },
    ],
};

// ------------------------------------------------------------------ slot 3: pull, then push

const CART_JS = `export function cartTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`;

const CART_JS_COUPON = `export function cartTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function applyCoupon(total, coupon) {
  return coupon.percentOff ? total * (1 - coupon.percentOff / 100) : total;
}
`;

const CHECKOUT_JS = `export function placeOrder(cart, address) {
  return fetch("/api/orders", { method: "POST", body: JSON.stringify({ cart, address }) });
}
`;

const CHECKOUT_JS_VALIDATED = `export function placeOrder(cart, address) {
  if (!validateAddress(address)) throw new Error("Invalid shipping address");
  return fetch("/api/orders", { method: "POST", body: JSON.stringify({ cart, address }) });
}

function validateAddress(address) {
  return Boolean(address.street && address.city && address.zip);
}
`;

/** Your commit is local only; a colleague pushed a commit of their own (another file) meanwhile. */
const pullBeforePush: ExamTask = {
    id: "advanced-pull-before-push",
    course: "advanced",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/src/cart.js", CART_JS),
            createFileStructure("/src/checkout.js", CHECKOUT_JS),
            createFileStructure("/README.md", "# Corner Shop\n\nCart and checkout for the corner shop.\n"),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            branches: ["main"],
            commits: [
                { message: "Set up cart and checkout", files: ["/src/cart.js", "/src/checkout.js", "/README.md"] },
            ],
            remoteCommits: [
                {
                    branch: "main",
                    commits: [
                        {
                            id: "colleague",
                            message: "Validate shipping address",
                            files: { "/src/checkout.js": CHECKOUT_JS_VALIDATED },
                        },
                    ],
                },
            ],
        }),
    }),
    prepare: ({ repo, fs, run, mark }) => {
        mark("colleague", repo.getRemoteBranches("origin")["main"]);
        fs.writeFile("/src/cart.js", CART_JS_COUPON);
        run("git add src/cart.js");
        run('git commit -m "Add coupon support to cart"');
    },
    goals: [
        {
            id: "published",
            check: allOf(
                markOnRemoteBranch("origin", "main", "colleague"),
                fileOnRemoteBranch("origin", "main", "src/cart.js", "applyCoupon"),
            ),
        },
        { id: "synced", check: remoteInSync("origin", "main") },
        { id: "finished", check: allOf(noOperationInProgress(), cleanWorkingTree()) },
    ],
};

// ------------------------------------------------------------------- slot 3: ship a release

const PACKAGE_1 = `{
  "name": "corner-shop",
  "version": "1.4.2",
  "private": true
}
`;

const PACKAGE_2 = `{
  "name": "corner-shop",
  "version": "2.0.0",
  "private": true
}
`;

const CHANGELOG_1 = `# Changelog

## 1.4.2
- Fix tax rounding on invoices
`;

const CHANGELOG_2 = `# Changelog

## 2.0.0
- Wishlist page

## 1.4.2
- Fix tax rounding on invoices
`;

const WISHLIST_JS = `export function addToWishlist(list, product) {
  return list.some(p => p.id === product.id) ? list : [...list, product];
}
`;

const TOTAL_JS = `export function orderTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
`;

const TOTAL_JS_ROUNDED = `export function orderTotal(items) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return Math.round(total * 100) / 100;
}
`;

/** Git flow: `release/2.0` (cut from `develop`) is signed off; `main` got a hotfix in the meantime. */
const releaseTag: ExamTask = {
    id: "advanced-release-tag",
    course: "advanced",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/package.json", PACKAGE_1),
            createFileStructure("/CHANGELOG.md", CHANGELOG_1),
            createFileStructure("/src/total.js", TOTAL_JS),
            createFileStructure("/src/wishlist.js", WISHLIST_JS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "release/2.0",
            branches: ["main", "develop", "release/2.0"],
            commits: [
                {
                    message: "Release 1.4.2",
                    files: ["/package.json", "/CHANGELOG.md", "/src/total.js"],
                    branch: "main",
                },
                { message: "Add wishlist page", files: ["/src/wishlist.js"], branch: "develop" },
                {
                    message: "Bump version to 2.0.0",
                    files: ["/package.json"],
                    branch: "release/2.0",
                    contents: { "/package.json": PACKAGE_2 },
                },
                {
                    message: "Update changelog for 2.0.0",
                    files: ["/CHANGELOG.md"],
                    branch: "release/2.0",
                    contents: { "/CHANGELOG.md": CHANGELOG_2 },
                },
                {
                    message: "Round order totals to cents",
                    files: ["/src/total.js"],
                    branch: "main",
                    contents: { "/src/total.js": TOTAL_JS_ROUNDED },
                },
            ],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("main", repo.getBranchTip("main"));
    },
    goals: [
        {
            id: "merged",
            check: allOf(
                markOnBranch("main", "main"),
                fileOnBranch("main", "package.json", '"version": "2.0.0"'),
                fileOnBranch("main", "CHANGELOG.md", "## 2.0.0"),
                fileOnBranch("main", "src/wishlist.js", "addToWishlist"),
            ),
        },
        { id: "tagged", check: tagAtBranchTip("v2.0.0", "main") },
        { id: "deleted", check: branchMissing("release/2.0") },
    ],
};

export const advancedExamTasks: ExamTask[] = [
    mergeConflict,
    finishMerge,
    revertPublic,
    undoLocalCommit,
    stashHotfix,
    stashApplyBranch,
    pullBeforePush,
    releaseTag,
];
