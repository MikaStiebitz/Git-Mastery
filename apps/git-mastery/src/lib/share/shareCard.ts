import { getPageUrl } from "~/lib/site";
import type { Certificate } from "~/lib/certificate";
import { formatStars } from "~/lib/stars";
import type { CardGraph } from "~/lib/share/cardGraph";

/**
 * Share cards: an image and a link for a moment worth showing off.
 *
 * Everything here is data — what a card says, where its link goes, what the caption reads. The
 * drawing lives in `renderShareCard.ts`, so this module runs in tests and on the server alike.
 *
 * The site is a static export with no backend for shares, so a link can only point at pages that
 * already exist. That is also the honest design: a shared level opens that very level, ready to
 * play, rather than a landing page that has to be clicked through first.
 */

export type ShareCardKind = "level" | "progress" | "certificate" | "minigame";

export interface LevelShareCard {
    kind: "level";
    stageId: string;
    stageName: string;
    levelId: number;
    levelName: string;
    /** 1–3, see lib/stars. */
    stars: number;
    /** This level finished its stage. */
    stageCleared: boolean;
    /** The player's repository when they shared, or null when it has no commits yet. */
    graph: CardGraph | null;
    /** Commands the player typed in this level, oldest first. */
    commands: string[];
}

export interface StageStation {
    name: string;
    done: number;
    total: number;
}

export interface ProgressShareCard {
    kind: "progress";
    /** Rank id, e.g. "brancher" (see lib/ranks). */
    rankId: string;
    rankName: string;
    /** Difficulty label, already translated. */
    difficultyName: string;
    levelsDone: number;
    levelsTotal: number;
    stars: number;
    score: number;
    /** The stages of the difficulty being played, in order. */
    stages: StageStation[];
    /** Index into `stages` of the stage the player is on, or -1. */
    currentStage: number;
}

export interface CertificateShareCard {
    kind: "certificate";
    certificate: Certificate;
    /** The locked name printed on the certificate. */
    holderName: string;
    certId: string;
    /** ISO timestamp of first issue. */
    issuedAt: string;
    stages: StageStation[];
}

export interface MinigameShareCard {
    kind: "minigame";
    gameId: string;
    gameName: string;
    score: number;
    best: number;
    newBest: boolean;
}

export type ShareCard = LevelShareCard | ProgressShareCard | CertificateShareCard | MinigameShareCard;

/** Image shapes. Landscape is the link-preview shape, square the feed post, story the full-screen one. */
export type ShareFormat = "landscape" | "square" | "story" | "certificate";

export const SHARE_FORMAT_SIZE: Record<Exclude<ShareFormat, "certificate">, { width: number; height: number }> = {
    landscape: { width: 1200, height: 630 },
    square: { width: 1080, height: 1080 },
    story: { width: 1080, height: 1920 },
};

/** Formats offered for a card. A course certificate can also be shared as the certificate itself. */
export function formatsFor(card: ShareCard): ShareFormat[] {
    const social: ShareFormat[] = ["landscape", "square", "story"];
    return card.kind === "certificate" ? ["certificate", ...social] : social;
}

/** Where the card's link takes the people who see it. */
export function getShareUrl(card: ShareCard): string {
    switch (card.kind) {
        case "level": {
            // The same URL the level page itself keeps in the address bar, so the link opens the level.
            const params = new URLSearchParams({ stage: card.stageId, level: String(card.levelId) });
            return `${getPageUrl(`/${card.stageId.toLowerCase()}/`)}?${params.toString()}`;
        }
        case "minigame":
            return getPageUrl("/arcade/");
        case "progress":
        case "certificate":
            return getPageUrl("/");
    }
}

type Translate = (key: string) => string;

/** Fills `{name}` placeholders. Unknown placeholders are left alone so a missing value is visible. */
export function fillTemplate(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/**
 * The caption that goes with the image, without the link.
 *
 * Kept separate from the URL because platforms handle the two differently: X and Bluesky take one
 * text field, LinkedIn takes only a URL, the native share sheet takes both.
 */
export function getShareText(card: ShareCard, t: Translate): string {
    switch (card.kind) {
        case "level":
            return fillTemplate(t(card.stars >= 3 ? "share.text.levelPerfect" : "share.text.level"), {
                level: card.levelName,
                stage: card.stageName,
                // Text glyphs ("★★☆"), so the stars survive every platform's caption field.
                stars: formatStars(card.stars),
            });
        case "progress":
            return fillTemplate(t("share.text.progress"), {
                levels: card.levelsDone,
                rank: card.rankName,
                stars: card.stars,
            });
        case "certificate":
            return fillTemplate(t("share.text.certificate"), {
                course: card.certificate.title,
                levels: card.certificate.levelsTotal,
            });
        case "minigame":
            return fillTemplate(t(card.newBest ? "share.text.minigameBest" : "share.text.minigame"), {
                game: card.gameName,
                score: card.score,
            });
    }
}

/** Caption and link in one block, for places that take a single text: the clipboard, WhatsApp. */
export function getShareMessage(card: ShareCard, t: Translate, text = getShareText(card, t)): string {
    return `${text.trim()}\n${getShareUrl(card)}`;
}

function slug(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48);
}

export function getShareFilename(card: ShareCard, format: ShareFormat): string {
    const subject = (() => {
        switch (card.kind) {
            case "level":
                return `${slug(card.stageId)}-level-${card.levelId}`;
            case "progress":
                return `progress-${slug(card.rankId)}`;
            case "certificate":
                return `${card.certificate.difficultyId}-certificate`;
            case "minigame":
                return `${slug(card.gameId)}-${card.score}`;
        }
    })();
    // The certificate format is the certificate itself; "-certificate-certificate" reads like a typo.
    return format === "certificate" ? `gitmastery-${subject}.png` : `gitmastery-${subject}-${format}.png`;
}

export type SharePlatform = "x" | "linkedin" | "whatsapp" | "bluesky" | "reddit" | "telegram";

export const SHARE_PLATFORMS: SharePlatform[] = ["x", "linkedin", "whatsapp", "bluesky", "reddit", "telegram"];

/**
 * Web share links per platform. None of them can carry an image — that is the platforms' choice,
 * not ours — so the dialog copies the image to the clipboard first and says so.
 */
export function getPlatformShareUrl(platform: SharePlatform, text: string, url: string): string {
    const q = (params: Record<string, string>) => new URLSearchParams(params).toString();
    const message = `${text.trim()}\n${url}`;
    switch (platform) {
        case "x":
            return `https://x.com/intent/post?${q({ text: text.trim(), url })}`;
        case "linkedin":
            // LinkedIn reads the page's own preview and ignores any text passed in.
            return `https://www.linkedin.com/sharing/share-offsite/?${q({ url })}`;
        case "whatsapp":
            return `https://wa.me/?${q({ text: message })}`;
        case "bluesky":
            return `https://bsky.app/intent/compose?${q({ text: message })}`;
        case "reddit":
            return `https://www.reddit.com/submit?${q({ url, title: text.trim().split("\n")[0] ?? "" })}`;
        case "telegram":
            return `https://t.me/share/url?${q({ url, text: text.trim() })}`;
    }
}
