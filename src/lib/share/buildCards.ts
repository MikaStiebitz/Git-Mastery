import { allStages } from "~/levels";
import { difficulties } from "~/config/difficulties";
import type { Certificate } from "~/lib/certificate";
import { getDifficultyProgress, getStageProgress } from "~/lib/courseProgress";
import { getRankStatus } from "~/lib/ranks";
import { foldCompletedLevels, toStageKey } from "~/lib/stageIds";
import { levelStarCount, starKey, totalStars } from "~/lib/stars";
import {
    commandsFromTranscript,
    layoutCardGraph,
    snapshotRepository,
    type SnapshotSource,
} from "~/lib/share/cardGraph";
import type {
    CertificateShareCard,
    LevelShareCard,
    MinigameShareCard,
    ProgressShareCard,
    StageStation,
} from "~/lib/share/shareCard";
import type { DifficultyLevel } from "~/types";

/**
 * Turning the game's state into share cards.
 *
 * Every builder reads progress through the same helpers the rest of the app uses (course progress,
 * stars, ranks), so a card can never claim a number the home page would disagree with.
 */

type Translate = (key: string) => string;

function stageEntry(stageId: string) {
    return allStages[toStageKey(stageId) as keyof typeof allStages];
}

/** Every stage of a difficulty as a station on the rail, in course order. */
export function stationsFor(
    difficultyId: DifficultyLevel,
    completedLevels: Record<string, number[]>,
    t: Translate,
): StageStation[] {
    const folded = foldCompletedLevels(completedLevels);
    const config = difficulties.find(d => d.id === difficultyId);
    return (config?.stages ?? []).map(stageId => {
        const progress = getStageProgress(stageId, folded);
        const stage = stageEntry(stageId);
        return { name: stage ? t(stage.name) : stageId, done: progress.done, total: progress.total };
    });
}

export interface LevelCardInput {
    stageId: string;
    levelId: number;
    completedLevels: Record<string, number[]>;
    levelStars: Record<string, number> | undefined;
    repository: SnapshotSource;
    /** The terminal transcript of this level, as GameContext keeps it. */
    transcript: readonly string[];
    t: Translate;
}

export function buildLevelCard(input: LevelCardInput): LevelShareCard | null {
    const stageKey = toStageKey(input.stageId);
    const stage = stageEntry(stageKey);
    const level = stage?.levels[input.levelId as keyof typeof stage.levels] as { name: string } | undefined;
    if (!stage || !level) return null;

    const folded = foldCompletedLevels(input.completedLevels);
    const completed = folded[stageKey]?.includes(input.levelId) ?? false;

    return {
        kind: "level",
        stageId: stageKey,
        stageName: input.t(stage.name),
        levelId: input.levelId,
        levelName: input.t(level.name),
        stars: Math.max(1, levelStarCount(input.levelStars, starKey(stageKey, input.levelId), completed)),
        stageCleared: getStageProgress(stageKey, folded).complete,
        graph: layoutCardGraph(snapshotRepository(input.repository)),
        commands: commandsFromTranscript(input.transcript),
    };
}

export interface ProgressCardInput {
    completedLevels: Record<string, number[]>;
    levelStars: Record<string, number> | undefined;
    score: number;
    currentStage: string;
    difficulty: DifficultyLevel;
    t: Translate;
}

export function buildProgressCard(input: ProgressCardInput): ProgressShareCard {
    const folded = foldCompletedLevels(input.completedLevels);
    const rank = getRankStatus(input.score);

    let levelsDone = 0;
    let levelsTotal = 0;
    for (const difficulty of difficulties) {
        const progress = getDifficultyProgress(difficulty.id as DifficultyLevel, folded);
        levelsDone += progress.levelsDone;
        levelsTotal += progress.levelsTotal;
    }

    // The rail shows the course the player is in: the one their current stage belongs to, or the
    // one they picked if the current stage is somewhere else.
    const currentKey = toStageKey(input.currentStage);
    const difficultyId =
        (difficulties.find(d => d.stages.includes(currentKey))?.id as DifficultyLevel | undefined) ?? input.difficulty;
    const config = difficulties.find(d => d.id === difficultyId);
    const stages = stationsFor(difficultyId, folded, input.t);
    const onCurrent = config?.stages.indexOf(currentKey) ?? -1;
    const firstOpen = stages.findIndex(station => station.done < station.total);

    return {
        kind: "progress",
        rankId: rank.rank.id,
        rankName: input.t(`rank.${rank.rank.id}`),
        difficultyName: input.t(`difficulty.${difficultyId}`),
        levelsDone,
        levelsTotal,
        stars: totalStars(folded, input.levelStars),
        score: input.score,
        stages,
        currentStage: onCurrent >= 0 ? onCurrent : firstOpen,
    };
}

export interface CertificateCardInput {
    certificate: Certificate;
    holderName: string;
    certId: string;
    issuedAt: Date;
    completedLevels: Record<string, number[]>;
    t: Translate;
}

export function buildCertificateCard(input: CertificateCardInput): CertificateShareCard {
    return {
        kind: "certificate",
        certificate: input.certificate,
        holderName: input.holderName,
        certId: input.certId,
        issuedAt: input.issuedAt.toISOString(),
        stages: stationsFor(input.certificate.difficultyId, input.completedLevels, input.t),
    };
}

export interface MinigameCardInput {
    gameId: string;
    gameName: string;
    score: number;
    /** The best score before this game. */
    previousBest: number;
}

export function buildMinigameCard(input: MinigameCardInput): MinigameShareCard {
    const score = Math.max(0, Math.round(input.score));
    const previous = Math.max(0, Math.round(input.previousBest));
    return {
        kind: "minigame",
        gameId: input.gameId,
        gameName: input.gameName,
        score,
        best: Math.max(score, previous),
        // A first game is a high score too, but only if it scored at all.
        newBest: score > previous,
    };
}
