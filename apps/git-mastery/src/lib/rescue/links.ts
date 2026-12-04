import { allStages } from "~/levels";
import { getPageUrl } from "~/lib/site";
import type { RescuePractice } from "./types";

type StageKey = keyof typeof allStages;

export const RESCUE_BASE_PATH = "/rescue";

/**
 * Writing direction for these pages. The rest of the app does not switch to right-to-left yet,
 * but this content is mostly running text, so Persian readers get it the right way round here.
 * The app's one definition, re-exported so these pages keep importing it from here.
 */
export { textDirection } from "~/lib/languages";

export function rescueHref(slug?: string): string {
    return slug ? `${RESCUE_BASE_PATH}/${slug}` : RESCUE_BASE_PATH;
}

/**
 * The absolute address for search engines (sitemap, structured data). It keeps the trailing
 * slash the static export serves, so it matches the canonical link instead of redirecting to it.
 */
export function rescueUrl(slug?: string): string {
    return getPageUrl(`${rescueHref(slug)}/`);
}

/**
 * Link to a level, built the way the navbar and the home page build theirs: the lowercase stage
 * id in the path and the capitalised stage key in `?stage=`, because the key is what progress is
 * stored under and what the level page keeps in sync.
 */
export function practiceHref({ stage, level }: RescuePractice): string {
    const entry = allStages[stage as StageKey];
    const id = entry ? entry.id : stage.toLowerCase();
    return `/${id}?stage=${stage}&level=${level}`;
}

/** The stage and level, or null when the link would point at nothing. */
export function resolvePractice(practice: RescuePractice) {
    const stage = allStages[practice.stage as StageKey];
    if (!stage) return null;
    const level = stage.levels[practice.level];
    if (!level) return null;
    return { stage, level };
}
