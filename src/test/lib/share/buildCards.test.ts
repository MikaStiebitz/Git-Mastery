import { describe, expect, it } from "vitest";
import { allStages } from "~/levels";
import { difficulties } from "~/config/difficulties";
import { getCertificates } from "~/lib/certificate";
import { getRankStatus } from "~/lib/ranks";
import { totalStars } from "~/lib/stars";
import {
    buildCertificateCard,
    buildLevelCard,
    buildMinigameCard,
    buildProgressCard,
    stationsFor,
} from "~/lib/share/buildCards";
import type { SnapshotSource } from "~/lib/share/cardGraph";

/** Translation keys come back as themselves, so the tests can see which key was used. */
const t = (key: string) => key;

const emptyRepository: SnapshotSource = {
    getAllCommits: () => ({}),
    getBranchHeads: () => ({}),
    getBranchName: () => "main",
    getHeadCommitId: () => null,
};

const allLevelsOf = (stageKey: string) => Object.keys(allStages[stageKey as keyof typeof allStages].levels).map(Number);

describe("buildLevelCard", () => {
    it("describes the level the player is on", () => {
        const card = buildLevelCard({
            stageId: "branches",
            levelId: 2,
            completedLevels: { Branches: [1, 2] },
            levelStars: { "branches/2": 3 },
            repository: emptyRepository,
            transcript: ["$ git switch -c feature", "Switched to a new branch 'feature'"],
            t,
        })!;
        expect(card).toMatchObject({
            kind: "level",
            stageId: "Branches",
            stageName: "branches.name",
            levelId: 2,
            levelName: "branches.level2.name",
            stars: 3,
            stageCleared: false,
            graph: null,
            commands: ["git switch -c feature"],
        });
    });

    it("says when the level finished its stage", () => {
        const card = buildLevelCard({
            stageId: "Intro",
            levelId: 4,
            completedLevels: { intro: allLevelsOf("Intro") },
            levelStars: {},
            repository: emptyRepository,
            transcript: [],
            t,
        })!;
        expect(card.stageCleared).toBe(true);
        // A completed level without a stored result counts one star, as on the level map.
        expect(card.stars).toBe(1);
    });

    it("never shows zero stars, even before the save lands", () => {
        const card = buildLevelCard({
            stageId: "Intro",
            levelId: 1,
            completedLevels: {},
            levelStars: undefined,
            repository: emptyRepository,
            transcript: [],
            t,
        })!;
        expect(card.stars).toBe(1);
    });

    it("returns null for a level that does not exist", () => {
        const input = { completedLevels: {}, levelStars: {}, repository: emptyRepository, transcript: [], t };
        expect(buildLevelCard({ ...input, stageId: "Intro", levelId: 99 })).toBeNull();
        expect(buildLevelCard({ ...input, stageId: "Nowhere", levelId: 1 })).toBeNull();
    });
});

describe("buildProgressCard", () => {
    it("agrees with the rank, star and level counts the rest of the app shows", () => {
        const completedLevels = { Intro: allLevelsOf("Intro"), files: [1, 2] };
        const levelStars = { "intro/1": 3, "intro/2": 2 };
        const card = buildProgressCard({
            completedLevels,
            levelStars,
            score: 150,
            currentStage: "Files",
            difficulty: "beginner",
            t,
        });
        const totalLevels = Object.keys(allStages).reduce((sum, key) => sum + allLevelsOf(key).length, 0);

        expect(card.rankId).toBe(getRankStatus(150).rank.id);
        expect(card.rankName).toBe(`rank.${card.rankId}`);
        expect(card.levelsDone).toBe(allLevelsOf("Intro").length + 2);
        expect(card.levelsTotal).toBe(totalLevels);
        expect(card.stars).toBe(totalStars(completedLevels, levelStars));
        expect(card.difficultyName).toBe("difficulty.beginner");
        expect(card.stages.map(s => s.name)).toEqual(
            difficulties
                .find(d => d.id === "beginner")!
                .stages.map(key => allStages[key as keyof typeof allStages].name),
        );
        expect(card.currentStage).toBe(1);
        expect(card.stages[0]).toMatchObject({ done: allLevelsOf("Intro").length, total: allLevelsOf("Intro").length });
    });

    it("shows the course the current stage belongs to", () => {
        const card = buildProgressCard({
            completedLevels: {},
            levelStars: {},
            score: 0,
            currentStage: "Rebase",
            difficulty: "beginner",
            t,
        });
        expect(card.difficultyName).toBe("difficulty.pro");
        expect(card.currentStage).toBe(0);
    });
});

describe("buildCertificateCard", () => {
    it("carries the locked name, id and issue date", () => {
        const certificate = getCertificates({})[0]!;
        const card = buildCertificateCard({
            certificate,
            holderName: "Ada Lovelace",
            certId: "GM-BEG-ABC1234",
            issuedAt: new Date("2026-09-29T10:00:00Z"),
            completedLevels: {},
            t,
        });
        expect(card.holderName).toBe("Ada Lovelace");
        expect(card.issuedAt).toBe("2026-09-29T10:00:00.000Z");
        expect(card.stages).toHaveLength(difficulties.find(d => d.id === certificate.difficultyId)!.stages.length);
    });
});

describe("buildMinigameCard", () => {
    it("knows a new high score", () => {
        expect(buildMinigameCard({ gameId: "g", gameName: "G", score: 120.6, previousBest: 100 })).toMatchObject({
            score: 121,
            best: 121,
            newBest: true,
        });
    });

    it("keeps the old best when the run was lower", () => {
        expect(buildMinigameCard({ gameId: "g", gameName: "G", score: 40, previousBest: 100 })).toMatchObject({
            score: 40,
            best: 100,
            newBest: false,
        });
    });

    it("does not call a zero a high score", () => {
        expect(buildMinigameCard({ gameId: "g", gameName: "G", score: 0, previousBest: 0 }).newBest).toBe(false);
    });
});

describe("stationsFor", () => {
    it("lists every stage of a course with its progress", () => {
        const stations = stationsFor("advanced", { merge: [1] }, t);
        expect(stations.map(s => s.name)).toEqual(
            difficulties
                .find(d => d.id === "advanced")!
                .stages.map(key => allStages[key as keyof typeof allStages].name),
        );
        expect(stations[0]).toMatchObject({ done: 1, total: allLevelsOf("Merge").length });
    });
});
