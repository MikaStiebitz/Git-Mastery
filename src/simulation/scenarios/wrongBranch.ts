import {
    contains,
    isClean,
    justFailed,
    justRan,
    localTip,
    originTip,
    printed,
    sameTree,
    workSurvives,
} from "../checks";
import type { Scenario, SimState } from "../types";

/**
 * Lena's first week: two commits on her local `main`, and GitHub's branch protection turned the
 * push down. Branches are only pointers, so nothing has to be copied — a new branch points at her
 * work, `main` goes back to `origin/main`, and the branch goes up for a pull request.
 */

const BRANCH = "fix/newsletter-form";

const NEWSLETTER_V1 = `export function subscribe(form) {
  const email = form.email.value;
  return fetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
`;

const NEWSLETTER_V2 = `const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function subscribe(form) {
  const email = form.email.value.trim();
  if (!EMAIL.test(email)) {
    return Promise.reject(new Error("invalid-email"));
  }
  return fetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
`;

const NEWSLETTER_V3 = `const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function subscribe(form) {
  const email = form.email.value.trim();
  const error = form.querySelector(".newsletter-error");
  if (!EMAIL.test(email)) {
    error.textContent = "Please enter a valid email address.";
    error.hidden = false;
    return Promise.reject(new Error("invalid-email"));
  }
  error.hidden = true;
  return fetch("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
`;

/** True if some branch other than `main` carries Lena's work (her commits, or an identical copy). */
function workOnABranch(state: SimState, except: string[] = ["main"]): string | null {
    for (const [name, tip] of Object.entries(state.repo.getBranchHeads())) {
        if (except.includes(name)) continue;
        if (contains(state.repo, tip, state.facts.lenaTip!) || sameTree(state.repo, tip, state.facts.lenaTip!))
            return name;
    }
    return null;
}

/** Lena's work is still somewhere a ref points (a branch, HEAD, origin) — not only in the reflog. */
function workIsSafe(state: SimState): boolean {
    return workSurvives(state.repo, state.facts.lenaTip!);
}

/** Lena's commits, or an identical copy of them, are at or below `tip`. */
function hasWork(state: SimState, tip: string | null): boolean {
    return contains(state.repo, tip, state.facts.lenaTip!) || sameTree(state.repo, tip, state.facts.lenaTip!);
}

/**
 * The branch carries her work. A branch that exists only on GitHub counts too (`git push origin
 * main:fix/newsletter-form`): she can open the pull request, and `git switch` brings it back locally.
 */
function branchHasWork(state: SimState): boolean {
    const local = localTip(state.repo, BRANCH);
    return hasWork(state, local ?? originTip(state.repo, BRANCH));
}

/** `main` is back where GitHub has it, with nothing of Lena's left staged or changed. */
function mainIsClean(state: SimState): boolean {
    return localTip(state.repo, "main") === state.facts.originMain && isClean(state);
}

/** GitHub has the branch with her work, and a local twin (if there is one) has nothing unpushed. */
function branchIsPushed(state: SimState): boolean {
    const remote = originTip(state.repo, BRANCH);
    const local = localTip(state.repo, BRANCH);
    return hasWork(state, remote) && (local === null || local === remote);
}

export const wrongBranch: Scenario = {
    id: "wrong-branch",
    number: 1,
    difficulty: "beginner",
    colleague: { name: "Lena", roleKey: "sim.role.juniorFrontend", initials: "LE" },
    repoName: "lumo-web",
    titleKey: "sim.wrongBranch.title",
    teaserKey: "sim.wrongBranch.teaser",
    topics: ["git branch", "git reset --hard", "git push -u"],

    setup: b => {
        b.init({ user: "Lena", repo: "lumo-web" });
        b.commit("Initial shop layout", {
            author: "Jonas",
            hoursAgo: 340,
            files: {
                "README.md":
                    "# lumo-web\n\nThe Lumo online shop.\n\n## How we work\n\n- `main` is protected: every change goes through a pull request.\n- Branch names: `feature/...` or `fix/...`.\n",
                "index.html":
                    '<!doctype html>\n<html lang="en">\n  <head><title>Lumo</title></head>\n  <body>\n    <main id="shop"></main>\n    <form id="newsletter"></form>\n  </body>\n</html>\n',
                "src/shop.js": 'export function renderShop(root) {\n  root.textContent = "Loading products…";\n}\n',
            },
        });
        b.commit("Add product grid", {
            author: "Sofia",
            hoursAgo: 75,
            files: {
                "src/shop.js":
                    'export function renderShop(root, products) {\n  root.innerHTML = products.map(p => `<article>${p.name}</article>`).join("");\n}\n',
            },
        });
        b.commit("Add newsletter signup form", {
            author: "Malik",
            hoursAgo: 28,
            files: { "src/newsletter.js": NEWSLETTER_V1 },
        });
        b.publish().protect("main");
        b.fact("originMain", b.repo.getBranchTip("main"));

        b.fact(
            "lenaFirst",
            b.commit("Validate email in newsletter form", {
                author: "Lena",
                hoursAgo: 1.5,
                files: { "src/newsletter.js": NEWSLETTER_V2 },
            }),
        );
        b.fact(
            "lenaTip",
            b.commit("Show error message under the field", {
                author: "Lena",
                hoursAgo: 0.3,
                files: {
                    "src/newsletter.js": NEWSLETTER_V3,
                    "src/newsletter.css":
                        ".newsletter-error {\n  color: var(--color-error);\n  font-size: 0.875rem;\n}\n",
                },
            }),
        );
        b.type("git push");
    },

    intro: [
        { from: "colleague", key: "sim.wrongBranch.intro1" },
        { from: "colleague", key: "sim.wrongBranch.intro2" },
        { from: "colleague", key: "sim.wrongBranch.intro3" },
    ],

    questions: [
        {
            id: "pushed",
            askKey: "sim.wrongBranch.q.pushed",
            answer: [{ from: "colleague", key: "sim.wrongBranch.a.pushed" }],
        },
        {
            id: "why",
            askKey: "sim.wrongBranch.q.why",
            answer: [{ from: "colleague", key: "sim.wrongBranch.a.why" }],
        },
        {
            id: "keep",
            askKey: "sim.wrongBranch.q.keep",
            answer: [{ from: "colleague", key: "sim.wrongBranch.a.keep" }],
        },
    ],

    hints: [
        { key: "sim.wrongBranch.hint1", when: state => !branchHasWork(state) },
        { key: "sim.wrongBranch.hint2", when: state => branchHasWork(state) && !mainIsClean(state) },
        { key: "sim.wrongBranch.hint3", when: state => branchHasWork(state) && !branchIsPushed(state) },
        { key: "sim.wrongBranch.hint4" },
    ],

    goals: [
        { id: "branch", labelKey: "sim.wrongBranch.goal.branch", check: branchHasWork },
        { id: "main", labelKey: "sim.wrongBranch.goal.main", check: mainIsClean },
        { id: "pushed", labelKey: "sim.wrongBranch.goal.pushed", check: branchIsPushed },
    ],

    // "Save first, then reset": Lena's commits never had to be dug out of the reflog.
    marks: [{ id: "workLost", when: state => !workIsSafe(state) }],
    bonus: { labelKey: "sim.wrongBranch.bonus", check: state => !state.marks.has("workLost") },

    reactions: [
        {
            id: "lost",
            when: state => !workIsSafe(state),
            lines: [
                { from: "colleague", key: "sim.wrongBranch.r.lost1" },
                { from: "colleague", key: "sim.wrongBranch.r.lost2" },
            ],
        },
        {
            id: "recovered",
            when: state => state.fired.has("lost") && workIsSafe(state),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.recovered" }],
        },
        {
            id: "pushMainAgain",
            when: state => justFailed(state, /^git push\b/) && state.last!.output.some(l => l.includes("GH006")),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.pushMainAgain" }],
        },
        {
            // A renamed main still tracks origin/main, and Git will not guess where it should go.
            id: "upstreamMismatch",
            when: state => printed(state, /upstream branch of your current branch does not match/),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.upstreamMismatch" }],
        },
        {
            id: "status",
            when: state => justRan(state, /^git status\b/) && !mainIsClean(state),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.status" }],
        },
        {
            id: "log",
            when: state => justRan(state, /^git log\b/),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.log" }],
        },
        {
            id: "wrongName",
            when: state => !branchHasWork(state) && workOnABranch(state) !== null,
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.wrongName" }],
        },
        {
            id: "branchCreated",
            when: state => branchHasWork(state) && !mainIsClean(state),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.branchCreated" }],
        },
        {
            id: "mainClean",
            when: state => branchHasWork(state) && mainIsClean(state) && !branchIsPushed(state),
            lines: [{ from: "colleague", key: "sim.wrongBranch.r.mainClean" }],
        },
    ],

    failures: [],

    outro: [
        { from: "colleague", key: "sim.wrongBranch.outro1" },
        { from: "colleague", key: "sim.wrongBranch.outro2" },
    ],

    debrief: {
        summaryKey: "sim.wrongBranch.debrief.summary",
        solution: [`git branch ${BRANCH}`, "git reset --hard origin/main", `git push -u origin ${BRANCH}`],
        tipKey: "sim.wrongBranch.debrief.tip",
    },
};
