import { commitsSince, contains, fileAt, isClean, justRan, localTip, originTip, printed, workingFile } from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Checkout is broken in production: the cart total is only the last item's price. Yesterday Jonas
 * "simplified" one line of `src/cart.js` (`total = total + …` became `total = …`), it deployed, and
 * everyone has pulled it since. This morning Tim's coupon codes went into the same file, a few lines
 * away. Jonas is on the incident call and hands over his laptop.
 *
 * The lesson: a pushed commit is undone with a new commit on top (`git revert`), never by rewriting
 * shared history. And you revert the commit, not the file: checking out yesterday's `cart.js` fixes
 * the total but silently throws away Tim's coupons, which changed the same file since.
 */

const CART = "src/cart.js";

/** The line as it was meant to be, the line Jonas left behind, and what he was going for. */
const TOTAL_LINE = "    total = total + item.price * item.quantity;";
const BUG_LINE = "    total = item.price * item.quantity;";
const INTENDED_LINE = "    total += item.price * item.quantity;";

const ITEM_COUNT = `
export function itemCount(items) {
  return items.reduce((count, item) => count + item.quantity, 0);
}
`;

const CART_START = `export function cartTotal(items) {
  let total = 0;
  for (const item of items) {
${TOTAL_LINE}
  }
  return total;
}
`;

/** Priya's harmless change yesterday: a counter for the badge, at the end of the file. */
const CART_BADGE = CART_START + ITEM_COUNT;

/** Jonas's "Simplify cart total": one line, and the `+` went missing. */
const CART_BAD = CART_BADGE.replace(TOTAL_LINE, BUG_LINE);

/** Tim's coupon codes this morning, written on top of the broken line (he tested with one item). */
function withCoupons(totalLine: string): string {
    return `const COUPONS = {
  WELCOME10: 0.1,
  LUMO20: 0.2,
};

export function cartTotal(items, couponCode) {
  let total = 0;
  for (const item of items) {
${totalLine}
  }
  const discount = COUPONS[couponCode] ?? 0;
  return Math.round(total * (1 - discount) * 100) / 100;
}
${ITEM_COUNT}`;
}

const CART_COUPONS = withCoupons(BUG_LINE);

/** What `git revert` of Jonas's commit leaves: Tim's file, with only Jonas's line taken back. */
const CART_REVERTED = withCoupons(TOTAL_LINE);

/** Fixing the line by hand the way Jonas meant it is just as correct (but not a revert). */
const CART_HAND_FIXED = withCoupons(INTENDED_LINE);

/** The lines Tim added. All of them must still be there. */
const COUPON_LINES = [
    "const COUPONS = {",
    "WELCOME10: 0.1,",
    "LUMO20: 0.2,",
    "export function cartTotal(items, couponCode) {",
    "const discount = COUPONS[couponCode] ?? 0;",
    "return Math.round(total * (1 - discount) * 100) / 100;",
];

const CHECKOUT = (subtotal: string) => `import { cartTotal } from "./cart.js";
import { shippingFor } from "./shipping.js";

export function checkoutSummary(cart) {
  const subtotal = ${subtotal};
  const shipping = shippingFor(cart.country, subtotal);
  return { subtotal, shipping, total: subtotal + shipping };
}
`;

const SHIPPING = (de: string, at: string, ch: string) => `const RATES = {
  DE: ${de},
  AT: ${at},
  CH: ${ch},
};

export function shippingFor(country, subtotal) {
  if (subtotal >= 50) return 0;
  return RATES[country] ?? 14.9;
}
`;

const PAYMENT = (onFailure: string) => `export async function charge(order, card) {
  const response = await fetch("https://pay.lumo.dev/charges", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: order.total, currency: "EUR", card: card.token }),
  });
  if (!response.ok) {${onFailure}
    throw new Error("payment-failed");
  }
  return response.json();
}
`;

/** Spacing never decides whether code is right: compare files and lines without it. */
function squash(text: string): string {
    return text.replace(/\s+/g, "");
}

function linesOf(content: string | null): string[] {
    return (content ?? "").split("\n").map(squash);
}

function cartAt(state: SimState, commit: string | null): string | null {
    return fileAt(state.repo, commit, CART);
}

/** The cart still has the line that keeps only the last item's price. */
function hasBug(content: string | null): boolean {
    return linesOf(content).includes(squash(BUG_LINE));
}

/** Every line of Tim's coupon codes is still in the cart. */
function hasCoupons(content: string | null): boolean {
    const lines = linesOf(content);
    return COUPON_LINES.every(line => lines.includes(squash(line)));
}

/** The total adds up every item again: one of the two right lines is there, the broken one is not. */
function addsUp(content: string | null): boolean {
    const lines = linesOf(content);
    return !hasBug(content) && (lines.includes(squash(TOTAL_LINE)) || lines.includes(squash(INTENDED_LINE)));
}

/** The cart is Tim's file with the total fixed, and nothing else changed. */
function isFixedCart(content: string | null): boolean {
    if (content === null) return false;
    return squash(content) === squash(CART_REVERTED) || squash(content) === squash(CART_HAND_FIXED);
}

/** Every file other than the cart reads exactly as it did on `main` before anyone touched it. */
function restUnchanged(state: SimState, commit: string | null): boolean {
    if (!commit || !state.repo.hasCommit(commit)) return false;
    const before = state.repo.treeOf(state.facts.mainBefore!);
    const after = state.repo.treeOf(commit);
    const paths = new Set([...Object.keys(before), ...Object.keys(after)]);
    paths.delete(CART);
    return [...paths].every(path => before[path] === after[path]);
}

function gitHubMain(state: SimState): string | null {
    return originTip(state.repo, "main");
}

/** The history everyone has pulled is still all there on GitHub, with something new on top. */
function fixGoesOnTop(state: SimState): boolean {
    const tip = gitHubMain(state);
    return tip !== state.facts.mainBefore && contains(state.repo, tip, state.facts.mainBefore!);
}

/** On GitHub (which is what deploys), the cart adds up again, coupons included, nothing else touched. */
function fixedOnGitHub(state: SimState): boolean {
    const tip = gitHubMain(state);
    return isFixedCart(cartAt(state, tip)) && restUnchanged(state, tip);
}

/** Jonas's `main` is GitHub's, fix included, with nothing staged, changed or half-done. */
function mainMatchesGitHub(state: SimState): boolean {
    const local = localTip(state.repo, "main");
    return local !== null && local === gitHubMain(state) && isFixedCart(cartAt(state, local)) && isClean(state);
}

/** The fix is committed on Jonas's `main`, on top of everything, and only waits for the push. */
function fixReadyHere(state: SimState): boolean {
    const local = localTip(state.repo, "main");
    return contains(state.repo, local, state.facts.mainBefore!) && isFixedCart(cartAt(state, local));
}

/**
 * Exactly one new commit on GitHub's `main`, straight on top of what everyone has, that takes back
 * Jonas's change and nothing else: what `git revert` makes (with its own message or not).
 */
function cleanRevert(state: SimState): boolean {
    const tip = gitHubMain(state);
    if (commitsSince(state.repo, state.facts.mainBefore!, tip).length !== 1) return false;
    const parents = state.repo.getCommit(tip!)?.parents ?? [];
    return (
        parents.length === 1 &&
        parents[0] === state.facts.mainBefore &&
        squash(cartAt(state, tip) ?? "") === squash(CART_REVERTED) &&
        restUnchanged(state, tip)
    );
}

/**
 * GitHub's `main` lost commits everyone has pulled (a force push over them, or `main` deleted).
 * Judged only while the laptop knows `origin`: `git remote remove` is local and leaves GitHub as it was.
 */
function historyRewritten(state: SimState): boolean {
    return "origin" in state.repo.getRemotes() && !contains(state.repo, gitHubMain(state), state.facts.mainBefore!);
}

/** Nothing has happened yet: both `main`s where they were, nothing changed in the files. */
function untouched(state: SimState): boolean {
    const before = state.facts.mainBefore!;
    return localTip(state.repo, "main") === before && gitHubMain(state) === before && isClean(state);
}

/** Jonas's local `main` no longer has everything GitHub had: a reset back, or a rebase that dropped a commit. */
function mainLostCommits(state: SimState): boolean {
    const local = localTip(state.repo, "main");
    return local !== null && !contains(state.repo, local, state.facts.mainBefore!);
}

/**
 * On top of today's `main`, the cart adds up again but Tim's coupons are gone: an old copy of the
 * whole file. Looking at an old commit (a detached HEAD, a bisect step) is not that, so HEAD must
 * already have everything.
 */
function fixedWithoutCoupons(state: SimState): boolean {
    const file = workingFile(state, CART);
    return (
        addsUp(file) && !hasCoupons(file) && contains(state.repo, state.repo.getHeadCommitId(), state.facts.mainBefore!)
    );
}

/** What `show`, `log -p`, `blame`, `diff` or `bisect` just printed points at Jonas's commit. */
function culpritOnScreen(state: SimState): boolean {
    if (!justRan(state, /^git (show|log|blame|diff|bisect)\b/)) return false;
    const bad = state.facts.badCommit!;
    const buggy = squash(BUG_LINE);
    return state.last!.output.some(
        line =>
            line.startsWith(`${bad} is the first bad commit`) ||
            (line.startsWith("+") && squash(line.slice(1)) === buggy) ||
            (line.startsWith(bad.slice(0, 7)) && squash(line).endsWith(buggy)),
    );
}

/** A push that asked for force: `-f`, `--force`, `--force-with-lease` or a `+` refspec. */
const FORCE_PUSH = /^git push\b.*\s(-[a-z]*f[a-z]*|--force(-with-lease)?(=\S+)?|\+\S+)(\s|$)/;

/** The last command was one this terminal does not have. */
function unsupported(state: SimState, command: RegExp): boolean {
    return !!state.last && command.test(state.last.command) && printed(state, /command not found|is not a git command/);
}

export const revertPushed: Scenario = {
    id: "revert-pushed",
    number: 6,
    difficulty: "pro",
    colleague: { name: "Jonas", roleKey: "sim.role.techLead", initials: "JO" },
    teammates: { tim: { name: "Tim", roleKey: "sim.role.frontend", initials: "TI" } },
    repoName: "lumo-shop",
    titleKey: "sim.revertPushed.title",
    teaserKey: "sim.revertPushed.teaser",
    topics: ["git log -p", "git blame", "git revert", "git push"],

    setup: b => {
        b.init({ user: "Jonas", repo: "lumo-shop" });
        b.commit("Set up checkout service", {
            author: "Jonas",
            hoursAgo: 1180,
            files: {
                "README.md":
                    "# lumo-shop\n\nThe checkout service of the Lumo shop: cart, shipping, payment.\n\n## How we work\n\n- Small changes go straight to `main`.\n- Every push to `main` deploys to production.\n- `main` is shared: never rewrite it, never force-push it.\n",
                "package.json":
                    '{\n  "name": "lumo-shop",\n  "private": true,\n  "type": "module",\n  "scripts": {\n    "start": "node src/server.js"\n  }\n}\n',
                [CART]: CART_START,
                "src/checkout.js": CHECKOUT("cartTotal(cart.items)"),
                "src/shipping.js": SHIPPING("4.9", "6.9", "12.9"),
            },
        });
        b.commit("Charge cards through the payment API", {
            author: "Aylin",
            hoursAgo: 410,
            files: { "src/payment.js": PAYMENT("") },
        });
        b.commit("Count items for the cart badge", {
            author: "Priya",
            hoursAgo: 27,
            files: { [CART]: CART_BADGE },
        });
        b.fact(
            "badCommit",
            b.commit("Simplify cart total", { author: "Jonas", hoursAgo: 22.3, files: { [CART]: CART_BAD } }),
        );
        b.commit("Update shipping rates", {
            author: "Malik",
            hoursAgo: 5.5,
            files: { "src/shipping.js": SHIPPING("5.49", "7.49", "13.9") },
        });
        b.commit("Add coupon codes", {
            author: "Tim",
            hoursAgo: 3.2,
            files: { [CART]: CART_COUPONS, "src/checkout.js": CHECKOUT("cartTotal(cart.items, cart.couponCode)") },
        });
        b.commit("Log failed payments with the order id", {
            author: "Aylin",
            hoursAgo: 1.1,
            files: { "src/payment.js": PAYMENT('\n    console.warn("payment failed for order", order.id);') },
        });
        b.publish();
        b.fact("mainBefore", b.repo.getBranchTip("main"));

        b.type("git status");
        b.type("git log --oneline -5");
    },

    intro: [
        { from: "colleague", key: "sim.revertPushed.intro1" },
        { from: "colleague", key: "sim.revertPushed.intro2" },
        { from: "colleague", key: "sim.revertPushed.intro3" },
    ],

    questions: [
        {
            id: "pushed",
            askKey: "sim.revertPushed.q.pushed",
            answer: [{ from: "colleague", key: "sim.revertPushed.a.pushed" }],
        },
        {
            id: "coupons",
            askKey: "sim.revertPushed.q.coupons",
            answer: [{ from: "colleague", key: "sim.revertPushed.a.coupons" }],
        },
        {
            id: "rollback",
            askKey: "sim.revertPushed.q.rollback",
            answer: [{ from: "colleague", key: "sim.revertPushed.a.rollback" }],
        },
    ],

    hints: [
        { key: "sim.revertPushed.hint1", when: state => !fixReadyHere(state) && !fixedOnGitHub(state) },
        { key: "sim.revertPushed.hint2", when: state => !fixReadyHere(state) && !fixedOnGitHub(state) },
        { key: "sim.revertPushed.hint3", when: state => !fixedOnGitHub(state) },
        { key: "sim.revertPushed.hint4" },
    ],

    goals: [
        { id: "history", labelKey: "sim.revertPushed.goal.history", check: fixGoesOnTop },
        { id: "fixed", labelKey: "sim.revertPushed.goal.fixed", check: fixedOnGitHub },
        { id: "synced", labelKey: "sim.revertPushed.goal.synced", check: mainMatchesGitHub },
    ],

    bonus: { labelKey: "sim.revertPushed.bonus", check: cleanRevert },

    reactions: [
        {
            // Pushed means deployed: Tim notices before anyone tells him.
            id: "couponsLive",
            when: state => fixGoesOnTop(state) && !hasCoupons(cartAt(state, gitHubMain(state))),
            lines: [{ from: "teammate", who: "tim", key: "sim.revertPushed.r.couponsLive" }],
        },
        {
            // Live, while it is still only on this laptop.
            id: "mainLostCommits",
            when: mainLostCommits,
            lines: [{ from: "colleague", key: "sim.revertPushed.r.mainLostCommits" }],
        },
        {
            id: "couponsGone",
            when: fixedWithoutCoupons,
            lines: [{ from: "colleague", key: "sim.revertPushed.r.couponsGone" }],
        },
        {
            id: "culprit",
            when: culpritOnScreen,
            lines: [{ from: "colleague", key: "sim.revertPushed.r.culprit" }],
        },
        {
            // Failures are judged first, so reaching this means the force happened to lose nothing.
            id: "forced",
            when: state => justRan(state, FORCE_PUSH) && printed(state, /-> main\b/),
            lines: [{ from: "colleague", key: "sim.revertPushed.r.forced" }],
        },
        {
            id: "bisectRun",
            when: state => printed(state, /'git bisect run' needs a script/),
            lines: [{ from: "colleague", key: "sim.revertPushed.r.bisectRun" }],
        },
        {
            id: "editor",
            when: state => unsupported(state, /^(echo|vim?|emacs|code|sed|perl)\b/),
            lines: [{ from: "colleague", key: "sim.revertPushed.r.editor" }],
        },
        {
            id: "look",
            when: state => justRan(state, /^git (status|log)\b/) && untouched(state),
            lines: [{ from: "colleague", key: "sim.revertPushed.r.look" }],
        },
    ],

    failures: [
        {
            id: "historyRewritten",
            when: historyRewritten,
            lines: [
                { from: "colleague", key: "sim.revertPushed.f.historyRewritten.line1" },
                { from: "colleague", key: "sim.revertPushed.f.historyRewritten.line2" },
            ],
            explanationKey: "sim.revertPushed.f.historyRewritten.explanation",
            rescueKey: "sim.revertPushed.f.historyRewritten.rescue",
        },
    ],

    outro: [
        { from: "colleague", key: "sim.revertPushed.outro1" },
        { from: "colleague", key: "sim.revertPushed.outro2" },
    ],

    debrief: {
        summaryKey: "sim.revertPushed.debrief.summary",
        solution: [
            "git log -p -- src/cart.js",
            { command: "git revert <id>", noteKey: "sim.revertPushed.debrief.note.id" },
            "git push",
        ],
        tipKey: "sim.revertPushed.debrief.tip",
    },
};
