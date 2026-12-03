import type { Scenario } from "../types";
import { hotfixStash } from "./hotfixStash";
import { leakedSecret } from "./leakedSecret";
import { lostCommits } from "./lostCommits";
import { mergeConflict } from "./mergeConflict";
import { pushRejected } from "./pushRejected";
import { revertPushed } from "./revertPushed";
import { wrongBranch } from "./wrongBranch";

/** Every case, in the order the overview lists them (and their case numbers). */
export const SCENARIOS: readonly Scenario[] = [
    wrongBranch,
    pushRejected,
    mergeConflict,
    hotfixStash,
    lostCommits,
    revertPushed,
    leakedSecret,
].sort((a, b) => a.number - b.number);

export function getScenario(id: string): Scenario | undefined {
    return SCENARIOS.find(scenario => scenario.id === id);
}

/** The case after this one, for the debrief's "next case" button. */
export function getNextScenario(id: string): Scenario | undefined {
    const index = SCENARIOS.findIndex(scenario => scenario.id === id);
    return index >= 0 ? SCENARIOS[index + 1] : undefined;
}
