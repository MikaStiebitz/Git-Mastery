import type { LaneRole } from "./types";

/**
 * The Git legend of the app, as data: which colour a branch name stands for. Grape is the trunk,
 * cyan a feature branch, coral a fix. The same regexes colour the classic graph
 * (src/components/GitGraph.tsx), so both graphs always agree on what a name means.
 */
export type BranchRole = Extract<LaneRole, "main" | "feature" | "fix">;

const MAIN_BRANCH = /^(main|master|trunk)$/i;
const FIX_BRANCH = /(^|[/_-])(fix|hotfix|bugfix|bug|patch|revert)/i;

/** The role of a name exactly as the legend's regexes read it. */
const nameRole = (name: string): BranchRole =>
    MAIN_BRANCH.test(name) ? "main" : FIX_BRANCH.test(name) ? "fix" : "feature";

/**
 * The legend role of a branch name. A remote-tracking name ("origin/main") counts as the branch
 * after its first slash, so `origin/main` is the trunk colour like `main`. The fix pattern looks at
 * the whole name on purpose: local names such as `fix/login` or `hotfix/1.2` carry the word in
 * front of the slash.
 */
export function branchRole(name: string): BranchRole {
    const slash = name.indexOf("/");
    if (slash >= 0 && MAIN_BRANCH.test(name.slice(slash + 1))) return "main";
    return nameRole(name);
}

/**
 * The legend role of a remote-tracking branch: exactly the role of the branch on the remote, so a
 * remote called `bugtracker` does not turn every one of its branches into a fix, and the remote's
 * `feature/main` stays a feature.
 */
export function remoteBranchRole(name: string): BranchRole {
    return nameRole(name.slice(name.indexOf("/") + 1));
}
