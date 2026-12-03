import type { RescueSituation, RescueVariant } from "./types";

/**
 * Every translation key the emergency finder reads, in one place, so the components and the
 * integrity test agree on the naming scheme.
 *
 * Per situation:
 *   rescue.<slug>.phrase     continues the sentence "Help, I …" (rescue.prefix)
 *   rescue.<slug>.summary    one sentence: the row subtitle and the meta description
 *   rescue.<slug>.why        what is going on and why the fix works
 *   rescue.<slug>.terms      extra search words in that language, comma separated
 *   rescue.<slug>.warning    optional callout, when `warning` is set
 * Per variant:
 *   rescue.<slug>.<variant>.label   toggle label (not for "local"/"pushed", which are shared)
 *   rescue.<slug>.<variant>.<n>     the note under step n (1-based)
 */

/** Variant ids whose toggle label is shared by every situation. */
export const SHARED_VARIANT_LABELS: Record<string, string> = {
    local: "rescue.variant.local",
    pushed: "rescue.variant.pushed",
};

export const rescueKeys = {
    phrase: (slug: string) => `rescue.${slug}.phrase`,
    summary: (slug: string) => `rescue.${slug}.summary`,
    why: (slug: string) => `rescue.${slug}.why`,
    terms: (slug: string) => `rescue.${slug}.terms`,
    warning: (slug: string) => `rescue.${slug}.warning`,
    variantLabel: (slug: string, variant: string) =>
        SHARED_VARIANT_LABELS[variant] ?? `rescue.${slug}.${variant}.label`,
    step: (slug: string, variant: string, index: number) => `rescue.${slug}.${variant}.${index + 1}`,
    category: (category: string) => `rescue.category.${category}`,
};

/** All keys one situation needs, for the completeness test. */
export function keysForSituation(situation: RescueSituation): string[] {
    const { slug } = situation;
    const keys = [rescueKeys.phrase(slug), rescueKeys.summary(slug), rescueKeys.why(slug), rescueKeys.terms(slug)];
    if (situation.warning) keys.push(rescueKeys.warning(slug));
    for (const variant of situation.variants) {
        keys.push(...keysForVariant(situation, variant));
    }
    return keys;
}

function keysForVariant(situation: RescueSituation, variant: RescueVariant): string[] {
    const keys: string[] = [];
    if (situation.variants.length > 1) keys.push(rescueKeys.variantLabel(situation.slug, variant.id));
    variant.steps.forEach((_, i) => keys.push(rescueKeys.step(situation.slug, variant.id, i)));
    return keys;
}
