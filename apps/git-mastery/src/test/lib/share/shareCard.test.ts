import { describe, expect, it } from "vitest";
import { getCertificates } from "~/lib/certificate";
import {
    SHARE_PLATFORMS,
    fillTemplate,
    formatsFor,
    getPlatformShareUrl,
    getShareFilename,
    getShareMessage,
    getShareText,
    getShareUrl,
    type LevelShareCard,
    type MinigameShareCard,
    type ProgressShareCard,
    type ShareCard,
} from "~/lib/share/shareCard";
import en from "~/translations/en/share";

const t = (key: string) => (en as Record<string, string>)[key] ?? key;

const level: LevelShareCard = {
    kind: "level",
    stageId: "Branches",
    stageName: "Branches",
    levelId: 2,
    levelName: "Switching Branches",
    stars: 2,
    stageCleared: false,
    graph: null,
    commands: [],
};

const progress: ProgressShareCard = {
    kind: "progress",
    rankId: "brancher",
    rankName: "Brancher",
    difficultyName: "Beginner",
    levelsDone: 12,
    levelsTotal: 60,
    stars: 31,
    score: 1200,
    stages: [],
    currentStage: 0,
};

const minigame: MinigameShareCard = {
    kind: "minigame",
    gameId: "commit-rush",
    gameName: "Commit Rush",
    score: 480,
    best: 480,
    newBest: true,
};

const certificate: ShareCard = {
    kind: "certificate",
    certificate: getCertificates({})[0]!,
    holderName: "Ada Lovelace",
    certId: "GM-BEG-ABC1234",
    issuedAt: "2026-09-29T10:00:00.000Z",
    stages: [],
};

describe("share links", () => {
    it("opens the shared level itself", () => {
        const url = new URL(getShareUrl(level));
        expect(url.pathname).toBe("/branches/");
        expect(url.searchParams.get("stage")).toBe("Branches");
        expect(url.searchParams.get("level")).toBe("2");
    });

    it("sends a score to the arcade and progress to the home page", () => {
        expect(new URL(getShareUrl(minigame)).pathname).toBe("/arcade/");
        expect(new URL(getShareUrl(progress)).pathname).toBe("/");
        expect(new URL(getShareUrl(certificate)).pathname).toBe("/");
    });
});

describe("captions", () => {
    it("fills every placeholder of every caption", () => {
        for (const card of [
            level,
            { ...level, stars: 3 },
            progress,
            certificate,
            minigame,
            { ...minigame, newBest: false },
        ]) {
            expect(getShareText(card, t)).not.toMatch(/\{\w+\}/);
        }
    });

    it("praises a perfect run differently", () => {
        expect(getShareText(level, t)).toContain("★★☆");
        expect(getShareText({ ...level, stars: 3 }, t)).toContain("Perfect run");
    });

    it("puts the link on its own line after the caption", () => {
        const message = getShareMessage(minigame, t, "  My caption  ");
        expect(message).toBe(`My caption\n${getShareUrl(minigame)}`);
    });

    it("leaves unknown placeholders visible", () => {
        expect(fillTemplate("{a} and {b}", { a: 1 })).toBe("1 and {b}");
    });
});

describe("formats and files", () => {
    it("offers the certificate itself only for a certificate", () => {
        expect(formatsFor(level)).toEqual(["landscape", "square", "story"]);
        expect(formatsFor(certificate)).toEqual(["certificate", "landscape", "square", "story"]);
    });

    it("names files after what they show", () => {
        expect(getShareFilename(level, "square")).toBe("gitmastery-branches-level-2-square.png");
        expect(getShareFilename(minigame, "story")).toBe("gitmastery-commit-rush-480-story.png");
        expect(getShareFilename(progress, "landscape")).toBe("gitmastery-progress-brancher-landscape.png");
        expect(getShareFilename(certificate, "certificate")).toMatch(/^gitmastery-\w+-certificate\.png$/);
        expect(getShareFilename(certificate, "square")).toMatch(/^gitmastery-\w+-certificate-square\.png$/);
    });
});

describe("platform links", () => {
    const text = "I cleared a level ★★☆";
    const url = "https://example.com/branches/?stage=Branches&level=2";

    it("builds a valid https link for every platform", () => {
        for (const platform of SHARE_PLATFORMS) {
            const link = new URL(getPlatformShareUrl(platform, text, url));
            expect(link.protocol).toBe("https:");
        }
    });

    it("passes text and link the way each platform reads them", () => {
        const x = new URL(getPlatformShareUrl("x", text, url));
        expect(x.searchParams.get("text")).toBe(text);
        expect(x.searchParams.get("url")).toBe(url);

        const linkedin = new URL(getPlatformShareUrl("linkedin", text, url));
        expect(linkedin.searchParams.get("url")).toBe(url);

        const whatsapp = new URL(getPlatformShareUrl("whatsapp", text, url));
        expect(whatsapp.searchParams.get("text")).toBe(`${text}\n${url}`);

        const bluesky = new URL(getPlatformShareUrl("bluesky", text, url));
        expect(bluesky.searchParams.get("text")).toBe(`${text}\n${url}`);

        const reddit = new URL(getPlatformShareUrl("reddit", `${text}\nsecond line`, url));
        expect(reddit.searchParams.get("title")).toBe(text);

        const telegram = new URL(getPlatformShareUrl("telegram", text, url));
        expect(telegram.searchParams.get("url")).toBe(url);
        expect(telegram.searchParams.get("text")).toBe(text);
    });
});
