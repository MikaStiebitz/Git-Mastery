import type { MetadataRoute } from "next";

import { ALL_LEVELS, levelPath } from "~/content";
import { CHAPTER_SLUGS, chapterPath } from "~/lib/learn/chapters";
import { pageUrl } from "~/lib/site";

export const dynamic = "force-static";

/** Every page as the static export serves it, with the trailing slash that is its canonical form. */
export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: pageUrl("/"), changeFrequency: "weekly", priority: 1 },
        { url: pageUrl("/learn/"), changeFrequency: "monthly", priority: 0.8 },
        ...CHAPTER_SLUGS.map(slug => ({
            url: pageUrl(chapterPath(slug)),
            changeFrequency: "monthly" as const,
            priority: 0.7,
        })),
        { url: pageUrl("/playground/"), changeFrequency: "monthly", priority: 0.6 },
        { url: pageUrl("/shop/"), changeFrequency: "monthly", priority: 0.4 },
        ...ALL_LEVELS.map(entry => ({
            url: pageUrl(levelPath(entry.level.id)),
            changeFrequency: "monthly" as const,
            priority: 0.5,
        })),
    ];
}
