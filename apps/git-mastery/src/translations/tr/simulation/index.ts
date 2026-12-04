/**
 * The colleague simulation's cases: one file per case, so a case's lines (briefing, answers,
 * reactions, debrief) can be read, reviewed and translated together.
 *
 * Deliberately NOT part of the global dictionary in `src/translations/index.ts`: that one ships with
 * every page, and this dialogue is only ever read on /simulation. The page's own chrome (nav label,
 * buttons, headings) lives in `./ui.ts`, which is global. See `src/simulation/strings.ts`.
 */
import wrongBranch from "./wrong-branch";
import pushRejected from "./push-rejected";
import mergeConflict from "./merge-conflict";
import hotfixStash from "./hotfix-stash";
import lostCommits from "./lost-commits";
import revertPushed from "./revert-pushed";
import leakedSecret from "./leaked-secret";

const simulation: Record<string, string> = {
    ...wrongBranch,
    ...pushRejected,
    ...mergeConflict,
    ...hotfixStash,
    ...lostCommits,
    ...revertPushed,
    ...leakedSecret,
};

export default simulation;
