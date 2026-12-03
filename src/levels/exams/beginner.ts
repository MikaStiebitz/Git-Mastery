import { createFileStructure, createGitState, createInitialState } from "../LevelCreator";
import {
    allOf,
    branchAtMark,
    branchMissing,
    cleanWorkingTree,
    fileInWorkingTree,
    fileMissingFromWorkingTree,
    fileNeverOnBranch,
    fileNotOnBranch,
    fileOnBranch,
    fileOnBranchExactly,
    isRepository,
    noBranchHoldsMark,
    onBranch,
    remoteInSync,
    remoteUrlIs,
    tracksUpstream,
} from "~/lib/exam/checks";
import type { ExamTask } from "~/lib/exam/types";
import { PLAYER } from "./shared";

/**
 * Final exam, Beginner course (Intro, Files, Branches, Remote).
 *
 * Slots: 0 = first commits, 1 = working with files, 2 = branches, 3 = remotes.
 * Every task states an outcome; the goals check the repository, never the commands.
 */

const PORTFOLIO_HTML = `<!doctype html>
<html lang="en">
  <head>
    <title>Portfolio</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <h1>Hi, I'm Robin</h1>
  </body>
</html>
`;

const PORTFOLIO_CSS = `body {
  font-family: system-ui, sans-serif;
  margin: 4rem auto;
  max-width: 40rem;
}
`;

/** No repository yet: create one and record the two files that are already there. */
const firstCommit: ExamTask = {
    id: "beginner-first-commit",
    course: "beginner",
    slot: 0,
    initialState: createInitialState({
        files: [createFileStructure("/index.html", PORTFOLIO_HTML), createFileStructure("/style.css", PORTFOLIO_CSS)],
        git: createGitState({ initialized: false }),
    }),
    goals: [
        { id: "repo", check: allOf(isRepository(), onBranch("main")) },
        {
            id: "committed",
            check: allOf(
                fileOnBranch("main", "index.html", "Hi, I'm Robin"),
                fileOnBranch("main", "style.css", "font-family"),
            ),
        },
        { id: "clean", check: cleanWorkingTree() },
    ],
};

// ------------------------------------------------------------------- slot 0: partial commit (Tasky)

const TASKY_README = `# Tasky

A tiny to-do list that runs in the browser.
`;

const TASKY_HTML = `<!doctype html>
<html lang="en">
  <head>
    <title>Tasky</title>
  </head>
  <body>
    <form id="new-todo">
      <input name="title" placeholder="What needs doing?" />
    </form>
    <ul id="todos"></ul>
    <script src="src/app.js"></script>
  </body>
</html>
`;

const TASKY_APP_V1 = `const list = document.querySelector("#todos");
const form = document.querySelector("#new-todo");

function addTodo(text) {
  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  addTodo(form.elements.title.value);
  form.reset();
});
`;

/** The finished change: empty to-dos are ignored. */
const TASKY_APP_V2 = `const list = document.querySelector("#todos");
const form = document.querySelector("#new-todo");

function addTodo(text) {
  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = form.elements.title.value.trim();
  if (!title) return;
  addTodo(title);
  form.reset();
});
`;

const TASKY_EXPERIMENT = `// WIP: drag and drop sorting, does not work yet.
// Do not commit until the drop handler is done.
let dragged = null;

list.addEventListener("dragstart", event => {
  dragged = event.target;
});
`;

/** A finished change and an unfinished experiment side by side: commit only the first. */
const partialCommit: ExamTask = {
    id: "beginner-partial-commit",
    course: "beginner",
    slot: 0,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", TASKY_README),
            createFileStructure("/index.html", TASKY_HTML),
            createFileStructure("/src/app.js", TASKY_APP_V1),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [{ message: "Initial commit", files: ["/README.md", "/index.html", "/src/app.js"] }],
            fileChanges: [
                { path: "/src/app.js", status: "modified", content: TASKY_APP_V2 },
                { path: "/src/experiment.js", status: "untracked", content: TASKY_EXPERIMENT },
            ],
            remotes: { origin: "https://github.com/tasky-app/tasky.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        { id: "app", check: fileOnBranch("main", "src/app.js", "if (!title) return;") },
        {
            id: "experiment",
            check: allOf(
                fileNeverOnBranch("main", "src/experiment.js"),
                fileInWorkingTree("src/experiment.js", "drag and drop sorting"),
            ),
        },
    ],
};

// --------------------------------------------------------------------- slot 1: rename (team notes)

const NOTES = `# Project notes

- Deploys go out every Friday at 10:00
- Staging lives at https://staging.tasky.dev
- Ask Mia before changing any API route
`;

const NOTES_README = `# Tasky

A tiny to-do list that runs in the browser. Team notes live in \`docs/\`.
`;

const DOCS_SETUP = `# Local setup

1. Open \`index.html\` in your browser.
2. Edit \`src/app.js\` and reload the page.
`;

/** `notes.txt` becomes `docs/notes.md` (next to the docs already there), content untouched, in a commit. */
const renameFile: ExamTask = {
    id: "beginner-rename-file",
    course: "beginner",
    slot: 1,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", NOTES_README),
            createFileStructure("/index.html", TASKY_HTML),
            createFileStructure("/src/app.js", TASKY_APP_V2),
            createFileStructure("/docs/setup.md", DOCS_SETUP),
            createFileStructure("/notes.txt", NOTES),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                {
                    message: "Initial commit",
                    files: ["/README.md", "/index.html", "/src/app.js", "/docs/setup.md"],
                },
                { message: "Add team notes", files: ["/notes.txt"] },
            ],
            remotes: { origin: "https://github.com/tasky-app/tasky.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        { id: "moved", check: fileOnBranchExactly("main", "docs/notes.md", NOTES) },
        { id: "old-gone", check: fileNotOnBranch("main", "notes.txt") },
        { id: "clean", check: cleanWorkingTree() },
    ],
};

// -------------------------------------------------------------------- slot 1: remove (API server)

const API_PACKAGE = `{
  "name": "orders-api",
  "version": "1.2.0",
  "scripts": {
    "start": "node src/server.js"
  }
}
`;

const API_SERVER = `const http = require("http");

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ status: "ok" }));
});

server.listen(3000);
`;

const API_README = `# orders-api

Run \`npm start\` and open http://localhost:3000.
`;

const DEBUG_LOG = `[2024-03-04 09:12:01] DEBUG connecting to db at localhost:5432
[2024-03-04 09:12:01] DEBUG GET /orders 200 12ms
[2024-03-04 09:12:07] DEBUG GET /orders/17 404 3ms
[2024-03-04 09:13:44] DEBUG POST /orders 201 41ms
`;

/** A log file that was committed by accident: out of the repository and off the disk. */
const removeFile: ExamTask = {
    id: "beginner-remove-file",
    course: "beginner",
    slot: 1,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", API_README),
            createFileStructure("/package.json", API_PACKAGE),
            createFileStructure("/src/server.js", API_SERVER),
            createFileStructure("/debug.log", DEBUG_LOG),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/package.json"] },
                { message: "Add health endpoint", files: ["/src/server.js", "/debug.log"] },
            ],
            remotes: { origin: "https://github.com/shopline/orders-api.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        { id: "removed", check: fileNotOnBranch("main", "debug.log") },
        { id: "deleted", check: fileMissingFromWorkingTree("debug.log") },
        {
            id: "others",
            check: allOf(
                fileOnBranch("main", "README.md", "orders-api"),
                fileOnBranch("main", "package.json", "orders-api"),
                fileOnBranch("main", "src/server.js", "createServer"),
            ),
        },
        { id: "clean", check: cleanWorkingTree() },
    ],
};

// ------------------------------------------------------------- slot 2: feature branch (portfolio)

const SITE_INDEX = `<!doctype html>
<html lang="en">
  <head>
    <title>Robin Meyer</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <nav><a href="index.html">Home</a> <a href="about.html">About</a></nav>
    <h1>Hi, I'm Robin</h1>
  </body>
</html>
`;

const SITE_ABOUT = `<!doctype html>
<html lang="en">
  <head>
    <title>About | Robin Meyer</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <h1>About me</h1>
    <p>Frontend developer from Leipzig.</p>
  </body>
</html>
`;

const SITE_CONTACT = `<!doctype html>
<html lang="en">
  <head>
    <title>Contact | Robin Meyer</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <h1>Get in touch</h1>
    <form action="https://formspree.io/f/robin" method="post">
      <input type="email" name="email" placeholder="Your email" />
      <textarea name="message"></textarea>
      <button>Send</button>
    </form>
  </body>
</html>
`;

/** New work belongs on its own branch: `main` must not move. */
const featureBranch: ExamTask = {
    id: "beginner-feature-branch",
    course: "beginner",
    slot: 2,
    initialState: createInitialState({
        files: [
            createFileStructure("/index.html", SITE_INDEX),
            createFileStructure("/about.html", SITE_ABOUT),
            createFileStructure("/style.css", PORTFOLIO_CSS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Add home page", files: ["/index.html", "/style.css"], author: PLAYER },
                { message: "Add about page", files: ["/about.html"], author: PLAYER },
            ],
            fileChanges: [{ path: "/contact.html", status: "untracked", content: SITE_CONTACT }],
            remotes: { origin: "https://github.com/robin/portfolio.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    prepare: ({ repo, mark }) => {
        mark("main-start", repo.getBranchTip("main"));
    },
    goals: [
        { id: "committed", check: fileOnBranch("feature/contact", "contact.html", "Get in touch") },
        { id: "main-unchanged", check: branchAtMark("main", "main-start") },
        { id: "clean", check: cleanWorkingTree() },
    ],
};

// ------------------------------------------------------------- slot 2: branch cleanup (bakery shop)

const SHOP_README = `# Crumb & Co.

The website of our bakery.
`;

const SHOP_INDEX_V1 = `<!doctype html>
<html lang="en">
  <head>
    <title>Crumb & Co.</title>
    <link rel="stylesheet" href="css/site.css" />
  </head>
  <body>
    <header>Crumb & Co.</header>
    <main>Fresh bread every morning.</main>
  </body>
</html>
`;

const SHOP_INDEX_V2 = `<!doctype html>
<html lang="en">
  <head>
    <title>Crumb & Co.</title>
    <link rel="stylesheet" href="css/site.css" />
  </head>
  <body>
    <header>
      <img src="logo.svg" alt="Crumb & Co." />
      <nav><a href="#menu">Menu</a> <a href="#hours">Opening hours</a></nav>
    </header>
    <main>Fresh bread every morning.</main>
  </body>
</html>
`;

const SHOP_CSS = `body {
  font-family: Georgia, serif;
  background: #fffaf3;
}
`;

const SHOP_DARK_CSS = `@media (prefers-color-scheme: dark) {
  body {
    background: #1d1a16;
    color: #f2e8dc;
  }
}
`;

const SHOP_SEARCH = `const input = document.querySelector("#search");

// TODO: filter the menu while typing
input.addEventListener("input", () => {});
`;

/**
 * Three branches besides `main`: one merged, one abandoned, one still in progress. Only the first two
 * may go, and the abandoned one can only go by force.
 */
const branchCleanup: ExamTask = {
    id: "beginner-branch-cleanup",
    course: "beginner",
    slot: 2,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", SHOP_README),
            createFileStructure("/index.html", SHOP_INDEX_V1),
            createFileStructure("/css/site.css", SHOP_CSS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/index.html", "/css/site.css"] },
                {
                    message: "Redesign the header",
                    files: ["/index.html"],
                    branch: "feature/old-header",
                    contents: { "/index.html": SHOP_INDEX_V2 },
                },
                { message: "", files: [], branch: "main" },
                {
                    message: "Try a dark color scheme",
                    files: ["/css/dark.css"],
                    branch: "experiment/dark-mode",
                    contents: { "/css/dark.css": SHOP_DARK_CSS },
                },
                { message: "", files: [], branch: "main" },
                {
                    message: "Add search box",
                    files: ["/src/search.js"],
                    branch: "feature/search",
                    contents: { "/src/search.js": SHOP_SEARCH },
                },
            ],
            remotes: { origin: "https://github.com/crumb-and-co/website.git" },
        }),
    }),
    prepare: ({ repo, run, mark }) => {
        // A teammate merged the header redesign (as a pull request would) and pushed it.
        repo.setSetupMode(true);
        run(`git merge --no-ff feature/old-header -m "Merge branch 'feature/old-header'"`);
        repo.setSetupMode(false);
        run("git push origin main");
        mark("main-start", repo.getBranchTip("main"));
        mark("search-tip", repo.getBranchTip("feature/search"));
        mark("dark-tip", repo.getBranchTip("experiment/dark-mode"));
    },
    goals: [
        { id: "merged-gone", check: branchMissing("feature/old-header") },
        {
            id: "experiment-gone",
            check: allOf(branchMissing("experiment/dark-mode"), noBranchHoldsMark("dark-tip")),
        },
        { id: "search-kept", check: branchAtMark("feature/search", "search-tip") },
        { id: "main-unchanged", check: branchAtMark("main", "main-start") },
    ],
};

// ------------------------------------------------------------------- slot 3: publish a branch (Tasky)

const TASKY_LOGIN_HTML = `<form id="login">
  <input type="email" name="email" />
  <input type="password" name="password" />
  <button>Log in</button>
</form>
`;

const TASKY_LOGIN_JS = `export function validateLogin({ email, password }) {
  if (!email.includes("@")) return "Please enter a valid email address.";
  if (password.length < 8) return "Your password needs at least 8 characters.";
  return null;
}
`;

/** The last fix, still uncommitted: an address typed with a stray space no longer fails. */
const TASKY_LOGIN_JS_FIXED = `export function validateLogin({ email, password }) {
  const address = email.trim();
  if (!address.includes("@")) return "Please enter a valid email address.";
  if (password.length < 8) return "Your password needs at least 8 characters.";
  return null;
}
`;

/**
 * Two local commits on a branch nobody has seen yet, and a last fix not even committed: commit it,
 * publish the branch and pair it with its remote copy. Pushing before committing leaves the fix out.
 */
const publishBranch: ExamTask = {
    id: "beginner-publish-branch",
    course: "beginner",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/README.md", TASKY_README),
            createFileStructure("/index.html", TASKY_HTML),
            createFileStructure("/src/app.js", TASKY_APP_V2),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "feature/login",
            commits: [
                { message: "Initial commit", files: ["/README.md", "/index.html", "/src/app.js"] },
                {
                    message: "Add login form",
                    files: ["/login.html"],
                    branch: "feature/login",
                    contents: { "/login.html": TASKY_LOGIN_HTML },
                    author: PLAYER,
                },
                {
                    message: "Validate email and password",
                    files: ["/src/login.js"],
                    contents: { "/src/login.js": TASKY_LOGIN_JS },
                    author: PLAYER,
                },
            ],
            fileChanges: [{ path: "/src/login.js", status: "modified", content: TASKY_LOGIN_JS_FIXED }],
            remotes: { origin: "https://github.com/tasky-app/tasky.git" },
            remoteCommits: [{ branch: "main", commits: [] }],
        }),
    }),
    goals: [
        { id: "fix", check: fileOnBranch("feature/login", "src/login.js", "email.trim()") },
        { id: "pushed", check: remoteInSync("origin", "feature/login") },
        { id: "tracking", check: tracksUpstream("feature/login", "origin") },
    ],
};

// ----------------------------------------------------------------- slot 3: connect a remote (portfolio)

const PORTFOLIO_REMOTE_URL = "https://github.com/robin/portfolio.git";

/** A project that only ever lived on one laptop: give it a home on GitHub. */
const connectRemote: ExamTask = {
    id: "beginner-connect-remote",
    course: "beginner",
    slot: 3,
    initialState: createInitialState({
        files: [
            createFileStructure("/index.html", SITE_INDEX),
            createFileStructure("/about.html", SITE_ABOUT),
            createFileStructure("/style.css", PORTFOLIO_CSS),
        ],
        git: createGitState({
            initialized: true,
            currentBranch: "main",
            commits: [
                { message: "Add home page", files: ["/index.html", "/style.css"], author: PLAYER },
                { message: "Add about page", files: ["/about.html"], author: PLAYER },
            ],
            remotes: {},
        }),
    }),
    goals: [
        { id: "remote", check: remoteUrlIs("origin", PORTFOLIO_REMOTE_URL) },
        { id: "pushed", check: remoteInSync("origin", "main") },
        { id: "tracking", check: tracksUpstream("main", "origin") },
    ],
};

export const beginnerExamTasks: ExamTask[] = [
    firstCommit,
    partialCommit,
    renameFile,
    removeFile,
    featureBranch,
    branchCleanup,
    publishBranch,
    connectRemote,
];
