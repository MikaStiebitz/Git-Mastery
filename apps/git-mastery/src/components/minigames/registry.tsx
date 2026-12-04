import type { ReactNode, ComponentType } from "react";
import { GitBranch, GitCommit, GitMerge, GitGraph, HistoryIcon } from "lucide-react";
import { BranchMaster } from "./BranchMaster";
import { CommitChampion } from "./CommitChampion";
import { MergeMaster } from "./MergeMaster";
import { GraphPuzzle } from "./GraphPuzzle";
import { ReflogRescue } from "./ReflogRescue";

export type MinigameDifficulty = "easy" | "medium" | "hard";

export interface MinigameComponentProps {
    onComplete: (score: number) => void;
    onClose: () => void;
    difficulty?: "beginner" | "advanced" | "pro";
    /** What finishing pays, as the arcade tile promised it. A game may name it on its claim button. */
    reward?: MinigameReward;
}

export interface MinigameReward {
    /** The coins a claim pays right now, Double XP or a seasonal event included. */
    coins: number;
    /** The registry's base amount, so a doubled number can say what it was doubled from. */
    base: number;
    /** Paid on an earlier play: a game pays once, so this run only records its score. */
    claimed: boolean;
}

export interface MinigameDef {
    id: string;
    nameKey: string;
    descriptionKey: string;
    categoryKey: string;
    difficulty: MinigameDifficulty;
    coins: number;
    icon: ReactNode;
    Component: ComponentType<MinigameComponentProps>;
}

// Single source of truth for every minigame, consumed by both the home dialog
// and the /arcade page.
export const MINIGAMES: MinigameDef[] = [
    {
        id: "branch-master",
        nameKey: "minigame.branchMaster.name",
        descriptionKey: "minigame.branchMaster.description",
        categoryKey: "minigame.branchMaster.category",
        difficulty: "easy",
        coins: 10,
        icon: <GitBranch className="h-6 w-6" />,
        Component: BranchMaster,
    },
    {
        id: "graph-puzzle",
        nameKey: "minigame.graphPuzzle.name",
        descriptionKey: "minigame.graphPuzzle.description",
        categoryKey: "minigame.graphPuzzle.category",
        difficulty: "medium",
        coins: 25,
        icon: <GitGraph className="h-6 w-6" />,
        Component: GraphPuzzle,
    },
    {
        id: "commit-champion",
        nameKey: "minigame.commitChampion.name",
        descriptionKey: "minigame.commitChampion.description",
        categoryKey: "minigame.commitChampion.category",
        difficulty: "medium",
        coins: 20,
        icon: <GitCommit className="h-6 w-6" />,
        Component: CommitChampion,
    },
    {
        id: "merge-master",
        nameKey: "minigame.mergeMaster.name",
        descriptionKey: "minigame.mergeMaster.description",
        categoryKey: "minigame.mergeMaster.category",
        difficulty: "hard",
        coins: 30,
        icon: <GitMerge className="h-6 w-6" />,
        Component: MergeMaster,
    },
    {
        // Recovering lost work is an advanced topic, so it pays like the other hard game. Its
        // rules, scenarios and maximum score live in `src/lib/reflogRescue.ts`.
        id: "reflog-rescue",
        nameKey: "minigame.reflogRescue.name",
        descriptionKey: "minigame.reflogRescue.description",
        categoryKey: "minigame.reflogRescue.category",
        difficulty: "hard",
        coins: 30,
        icon: <HistoryIcon className="h-6 w-6" />,
        Component: ReflogRescue,
    },
];
