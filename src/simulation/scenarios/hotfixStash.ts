import type { GitRepository } from "~/models/GitRepository";
import {
    commitsSince,
    contains,
    fileAt,
    gitHubRemotes,
    gitHubTip,
    isOn,
    justRan,
    localTip,
    printed,
    workingFile,
} from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Kenji is halfway through the wishlist on `feature/wishlist` when the shop starts showing prices
 * like "19.9 €": yesterday's commit on `main` formats prices with `toFixed(1)`. In lumo-shop every
 * push to `main` deploys, so the one-line fix can go live in a minute, but Git won't let him switch:
 * `wishlist.js` is changed and differs on `main`, so switching would overwrite it. (The brand-new,
 * untracked `wishlist.css` would just come along to `main`, which is the sneakier problem.)
 *
 * Uncommitted work belongs to no branch; it is on the desk. `git stash -u` clears the desk, `main`
 * gets a hotfix that touches nothing but `src/price.js`, and `git stash pop` back on the feature
 * branch puts everything where it was. A work-in-progress commit that is taken back afterwards
 * (`git reset HEAD~1`) works too. The traps: `git add .` on `main` sweeps the stylesheet into the
 * hotfix, the fix ends up on top of the feature branch, or a forced switch throws the work away.
 */

const FEATURE = "feature/wishlist";
const PRICE = "src/price.js";
const WISHLIST = "src/wishlist.js";
const STYLES = "src/wishlist.css";

const README = `# lumo-shop

The Lumo checkout service: cart, prices, checkout.

## How we work

- Small changes go straight to \`main\`, bigger ones get a \`feature/...\` branch.
- Every push to \`main\` is deployed to shop.lumo.dev automatically.
- Never force-push \`main\`.
`;

const price = (decimals: number) => `// Prices are stored in cents: 1990 means 19.90 €.
export function formatPrice(cents) {
  return \`\${(cents / 100).toFixed(${decimals})} €\`;
}
`;

const CART_V1 = `import { formatPrice } from "./price.js";

export function cartTotal(items) {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}

export function renderTotal(root, items) {
  root.textContent = formatPrice(cartTotal(items));
}
`;

const CART_V2 = `import { formatPrice } from "./price.js";

const FREE_SHIPPING_FROM = 5000;
const SHIPPING = 490;

export function cartTotal(items) {
  const subtotal = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  return subtotal >= FREE_SHIPPING_FROM ? subtotal : subtotal + SHIPPING;
}

export function renderTotal(root, items) {
  root.textContent = formatPrice(cartTotal(items));
}
`;

const WISHLIST_V1 = `const KEY = "lumo-wishlist";

export function loadWishlist() {
  return JSON.parse(localStorage.getItem(KEY) ?? "[]");
}
`;

const WISHLIST_V2 = `${WISHLIST_V1}
function saveWishlist(ids) {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function addToWishlist(productId) {
  const ids = loadWishlist();
  if (!ids.includes(productId)) saveWishlist([...ids, productId]);
}

export function removeFromWishlist(productId) {
  saveWishlist(loadWishlist().filter(id => id !== productId));
}
`;

/** Kenji's work in progress: half a render function that does not even parse yet. */
const WISHLIST_WIP = `${WISHLIST_V2}
// TODO: prices, empty state, "move to cart"
export function renderWishlist(root, products) {
  const items = loadWishlist().map(id => products.find(p => p.id === id));
  root.innerHTML = items
    .map(p => \`<li class="wishlist-item">\${p.name} <button data-remove="\${p.id}">♡</button></li>\`)
    .join("");
  root.querySelector(".wishlist-empty").hidden =
}
`;

const STYLES_WIP = `.wishlist {
  display: grid;
  gap: 0.75rem;
}

.wishlist-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
`;

function originMain(state: SimState): string | null {
    return gitHubTip(state, "main");
}

function headCommit(state: SimState): string | null {
    return state.repo.getHeadCommitId();
}

/** Two decimals, and no trace of the one-decimal version. Any edit that gets there counts. */
function priceIsFixed(content: string | null): boolean {
    return !!content && content.includes("toFixed(2)") && !content.includes("toFixed(1)");
}

/** True if the two commits differ in nothing but `src/price.js`. */
function onlyPriceChanged(repo: GitRepository, from: string, to: string): boolean {
    const before = repo.treeOf(from);
    const after = repo.treeOf(to);
    const paths = new Set([...Object.keys(before), ...Object.keys(after)]);
    return [...paths].every(path => path === PRICE || before[path] === after[path]);
}

// ------------------------------------------------------------------------------- the hotfix (goals 1, 2)

/** GitHub's `main` still has everything that was live, and on top of it, prices with two decimals. */
function fixIsLive(state: SimState): boolean {
    const tip = originMain(state);
    return contains(state.repo, tip, state.facts.liveMain!) && priceIsFixed(fileAt(state.repo, tip, PRICE));
}

/**
 * Something went out on top of what was live, and it brought nothing of the wishlist: none of
 * Kenji's commits, no `wishlist.js`, no `wishlist.css`. Only `src/price.js` may differ.
 */
function hotfixIsClean(state: SimState): boolean {
    const { repo, facts } = state;
    const tip = originMain(state);
    if (!tip || tip === facts.liveMain || !contains(repo, tip, facts.liveMain!)) return false;
    return !contains(repo, tip, facts.featureFirst!) && onlyPriceChanged(repo, facts.liveMain!, tip);
}

/** The fix is out, and only the fix. */
function hotfixIsLive(state: SimState): boolean {
    return fixIsLive(state) && hotfixIsClean(state);
}

/** One commit straight on top of what was live, touching nothing but `price.js`: easy to review, easy to revert. */
function hotfixIsOneCleanCommit(state: SimState): boolean {
    const tip = originMain(state);
    const hotfix = tip ? state.repo.getCommit(tip) : undefined;
    return (
        !!tip &&
        hotfix?.parents.length === 1 &&
        hotfix.parents[0] === state.facts.liveMain &&
        onlyPriceChanged(state.repo, state.facts.liveMain!, tip)
    );
}

// ------------------------------------------------------------------------------ Kenji's desk (goal 3)

/** Kenji's half-done files are in front of him, exactly as he left them. */
function workInTheFiles(state: SimState): boolean {
    return workingFile(state, WISHLIST) === WISHLIST_WIP && workingFile(state, STYLES) === STYLES_WIP;
}

/** His branch has both his commits: the originals, or copies with the same changes (rebased onto the fix). */
function branchKeepsHisCommits(state: SimState): boolean {
    const { repo, facts } = state;
    const tip = localTip(repo, FEATURE);
    if (contains(repo, tip, facts.featureTip!)) return true;
    const changes = new Set(commitsSince(repo, facts.liveMain!, tip).map(id => repo.patchId(id)));
    return [facts.featureFirst!, facts.featureTip!].every(id => changes.has(repo.patchId(id)));
}

/** His branch tip holds half-done work: a work-in-progress commit nobody took back. */
function halfDoneWorkIsCommitted(state: SimState): boolean {
    const tip = localTip(state.repo, FEATURE);
    return fileAt(state.repo, tip, WISHLIST) === WISHLIST_WIP || fileAt(state.repo, tip, STYLES) !== null;
}

/**
 * Kenji's desk as he left it: on his branch (attached) with his commits, his half-done files exactly
 * as they were and not committed, nothing half-merged.
 */
function atHisWishlist(state: SimState): boolean {
    const { repo } = state;
    return (
        isOn(state, FEATURE) &&
        branchKeepsHisCommits(state) &&
        workInTheFiles(state) &&
        !halfDoneWorkIsCommitted(state) &&
        repo.getUnmergedPaths().length === 0 &&
        !repo.isMerging() &&
        repo.getRebaseState() === null
    );
}

/** The fix went out, and Kenji is back at his wishlist as if nothing had happened. */
function backAtWork(state: SimState): boolean {
    return fixIsLive(state) && atHisWishlist(state);
}

// ---------------------------------------------------------------------------------------- disasters

/**
 * Every commit Git can still show: what branches, tags, HEAD and origin point at, and what HEAD's
 * reflog remembers (a work-in-progress commit undone with `reset --hard` is still there).
 */
function commitsGitRemembers(repo: GitRepository): string[] {
    const remembered = repo
        .getRefLog("HEAD")
        .map(entry => entry.newId)
        .filter(id => repo.hasCommit(id));
    return [...new Set([...Object.keys(repo.getAllCommits()), ...repo.revList(remembered)])];
}

/**
 * This exact content still exists somewhere Kenji can get it back from: the files, the index, a
 * stash entry (tracked or untracked part), or a commit. If not, it is gone for good.
 */
function survives(state: SimState, content: string): boolean {
    const { repo } = state;
    const trees = [
        repo.readWorkingTree(),
        repo.getIndex(),
        ...repo.getStashEntries().flatMap(entry => [entry.index, entry.worktree, entry.untracked]),
    ];
    if (trees.some(tree => Object.values(tree).includes(content))) return true;
    return commitsGitRemembers(repo).some(id => Object.values(repo.treeOf(id)).includes(content));
}

/** Kenji's afternoon is gone: his `wishlist.js` changes or his new stylesheet exist nowhere any more. */
function workIsLost(state: SimState): boolean {
    return !survives(state, WISHLIST_WIP) || !survives(state, STYLES_WIP);
}

/**
 * Every commit GitHub's `main` has had: what was live, and everything pushed there since (read from
 * the tracking ref of each remote that points at GitHub, so a push to some other URL never counts).
 */
function everOnGitHubMain(state: SimState): string[] {
    const pushed = gitHubRemotes(state).flatMap(name =>
        state.repo.getRefLog(`refs/remotes/${name}/main`).map(entry => entry.newId),
    );
    return [state.facts.liveMain!, ...pushed].filter(id => state.repo.hasCommit(id));
}

/** GitHub's `main` lost something it had (a force push or a deleted branch): the deploy runs without it. */
function gitHubMainRewritten(state: SimState): boolean {
    const tip = originMain(state);
    return everOnGitHubMain(state).some(id => !contains(state.repo, tip, id));
}

// ------------------------------------------------------------------------------- typical slips

/** The stylesheet is staged or committed somewhere other than Kenji's branch: on its way into the hotfix. */
function stylesHeadForTheHotfix(state: SimState): boolean {
    const { repo } = state;
    if (isOn(state, FEATURE)) return false;
    return STYLES in repo.getIndex() || fileAt(repo, headCommit(state), STYLES) !== null;
}

/** A commit with the fix sits on top of Kenji's feature commits, and the fix is not live yet. */
function fixOnTheFeature(state: SimState): boolean {
    const head = headCommit(state);
    return (
        !fixIsLive(state) &&
        contains(state.repo, head, state.facts.featureFirst!) &&
        priceIsFixed(fileAt(state.repo, head, PRICE))
    );
}

/** Kenji's half-done `wishlist.js` is in the files of a checkout without his commits (a pop on `main`). */
function workOnMain(state: SimState): boolean {
    return (
        workingFile(state, WISHLIST) === WISHLIST_WIP &&
        !contains(state.repo, headCommit(state), state.facts.featureFirst!)
    );
}

/** Back on his branch after the detour, and his half-done files are not there (still in the stash, say). */
function backWithoutHisWork(state: SimState): boolean {
    return state.marks.has("leftHisBranch") && isOn(state, FEATURE) && !workInTheFiles(state);
}

/** Back on his branch after the detour, with his half-done work turned into a commit. */
function backWithHalfDoneCommit(state: SimState): boolean {
    return state.marks.has("leftHisBranch") && isOn(state, FEATURE) && halfDoneWorkIsCommitted(state);
}

export const hotfixStash: Scenario = {
    id: "hotfix-stash",
    number: 4,
    difficulty: "advanced",
    colleague: { name: "Kenji", roleKey: "sim.role.fullstack", initials: "KE" },
    repoName: "lumo-shop",
    titleKey: "sim.hotfixStash.title",
    teaserKey: "sim.hotfixStash.teaser",
    topics: ["git stash -u", "git stash pop", "git commit -a"],

    setup: b => {
        b.init({ user: "Kenji", repo: "lumo-shop" });
        b.commit("Set up checkout service", {
            author: "Jonas",
            hoursAgo: 520,
            files: { "README.md": README, [PRICE]: price(2), "src/cart.js": CART_V1 },
        });
        b.commit("Add shipping costs to the cart total", {
            author: "Malik",
            hoursAgo: 96,
            files: { "src/cart.js": CART_V2 },
        });
        b.commit("Shorten price labels", { author: "Tim", hoursAgo: 30, files: { [PRICE]: price(1) } });
        b.fact("liveMain", b.repo.getBranchTip("main"));

        b.branch(FEATURE).switch(FEATURE);
        b.fact(
            "featureFirst",
            b.commit("Add wishlist storage", { author: "Kenji", hoursAgo: 26, files: { [WISHLIST]: WISHLIST_V1 } }),
        );
        b.fact(
            "featureTip",
            b.commit("Add and remove wishlist items", {
                author: "Kenji",
                hoursAgo: 5,
                files: { [WISHLIST]: WISHLIST_V2 },
            }),
        );
        b.publish();

        // This afternoon's work: nothing of it committed yet.
        b.write({ [WISHLIST]: WISHLIST_WIP, [STYLES]: STYLES_WIP });
        b.type("git status");
        b.type("git switch main");
    },

    intro: [
        { from: "colleague", key: "sim.hotfixStash.intro1" },
        { from: "colleague", key: "sim.hotfixStash.intro2" },
        { from: "colleague", key: "sim.hotfixStash.intro3" },
    ],

    questions: [
        {
            id: "commit",
            askKey: "sim.hotfixStash.q.commit",
            answer: [{ from: "colleague", key: "sim.hotfixStash.a.commit" }],
        },
        {
            id: "main",
            askKey: "sim.hotfixStash.q.main",
            answer: [{ from: "colleague", key: "sim.hotfixStash.a.main" }],
        },
        {
            id: "ship",
            askKey: "sim.hotfixStash.q.ship",
            answer: [{ from: "colleague", key: "sim.hotfixStash.a.ship" }],
        },
    ],

    hints: [
        { key: "sim.hotfixStash.hint1", when: state => !hotfixIsLive(state) && isOn(state, FEATURE) },
        { key: "sim.hotfixStash.hint2", when: state => !hotfixIsLive(state) && !isOn(state, FEATURE) },
        { key: "sim.hotfixStash.hint3", when: state => hotfixIsLive(state) && !backAtWork(state) },
        { key: "sim.hotfixStash.hint4" },
    ],

    goals: [
        { id: "fix", labelKey: "sim.hotfixStash.goal.fix", check: fixIsLive },
        { id: "clean", labelKey: "sim.hotfixStash.goal.clean", check: hotfixIsClean },
        { id: "back", labelKey: "sim.hotfixStash.goal.back", check: backAtWork },
    ],

    // Kenji's panic waits until he is actually back on his branch, not the moment his desk is cleared.
    marks: [{ id: "leftHisBranch", when: state => !isOn(state, FEATURE) }],

    bonus: { labelKey: "sim.hotfixStash.bonus", check: hotfixIsOneCleanCommit },

    reactions: [
        {
            id: "stylesInHotfix",
            when: stylesHeadForTheHotfix,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.stylesInHotfix" }],
        },
        {
            id: "workOnMain",
            when: workOnMain,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.workOnMain" }],
        },
        {
            id: "fixOnFeature",
            when: fixOnTheFeature,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.fixOnFeature" }],
        },
        {
            id: "whereIsMyWork",
            when: backWithoutHisWork,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.whereIsMyWork" }],
        },
        {
            id: "workBack",
            when: state => state.fired.has("whereIsMyWork") && isOn(state, FEATURE) && workInTheFiles(state),
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.workBack" }],
        },
        {
            id: "wipCommitted",
            when: backWithHalfDoneCommit,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.wipCommitted" }],
        },
        {
            id: "deployed",
            when: hotfixIsLive,
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.deployed" }],
        },
        {
            id: "switchRefused",
            when: state => printed(state, /would be overwritten by checkout/),
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.switchRefused" }],
        },
        {
            id: "worktree",
            when: state => /^git worktree\b/.test(state.last?.command ?? "") && printed(state, /is not a git command/),
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.worktree" }],
        },
        {
            id: "editor",
            when: state => printed(state, /^(echo|printf|sed|vim?|nvim|emacs|code): command not found/),
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.editor" }],
        },
        {
            id: "status",
            when: state => justRan(state, /^git status\b/) && isOn(state, FEATURE) && workInTheFiles(state),
            lines: [{ from: "colleague", key: "sim.hotfixStash.r.status" }],
        },
    ],

    failures: [
        {
            id: "mainRewritten",
            when: gitHubMainRewritten,
            lines: [
                { from: "colleague", key: "sim.hotfixStash.f.mainRewritten.line1" },
                { from: "colleague", key: "sim.hotfixStash.f.mainRewritten.line2" },
            ],
            explanationKey: "sim.hotfixStash.f.mainRewritten.explanation",
            rescueKey: "sim.hotfixStash.f.mainRewritten.rescue",
        },
        {
            id: "workLost",
            when: workIsLost,
            lines: [
                { from: "colleague", key: "sim.hotfixStash.f.workLost.line1" },
                { from: "colleague", key: "sim.hotfixStash.f.workLost.line2" },
            ],
            explanationKey: "sim.hotfixStash.f.workLost.explanation",
            rescueKey: "sim.hotfixStash.f.workLost.rescue",
        },
    ],

    outro: [
        { from: "colleague", key: "sim.hotfixStash.outro1" },
        { from: "colleague", key: "sim.hotfixStash.outro2" },
    ],

    debrief: {
        summaryKey: "sim.hotfixStash.debrief.summary",
        solution: [
            "git stash -u",
            "git switch main",
            { command: "nano src/price.js", noteKey: "sim.hotfixStash.debrief.note.fix" },
            'git commit -am "Fix: show prices with two decimals"',
            "git push",
            "git switch feature/wishlist",
            "git stash pop",
        ],
        tipKey: "sim.hotfixStash.debrief.tip",
    },
};
