import type { MetadataRoute } from "next";
import { allStages } from "~/levels";
import { SCENARIOS } from "~/simulation/scenarios";
import { EXAM_COURSES } from "~/lib/exam/rules";
import { getPageUrl } from "~/lib/site";
import { RESCUE_SITUATIONS } from "~/lib/rescue/situations";
import { rescueUrl } from "~/lib/rescue/links";

export const dynamic = "force-static";

/**
 * Every URL as the static export serves it, with the trailing slash: that is the canonical form,
 * and the form without one redirects. The sitemap is XML that Next writes out as-is, so the `&` in
 * level URLs is escaped here.
 */
function page(path: string): string {
    return getPageUrl(path.endsWith("/") ? path : `${path}/`);
}

export default function sitemap(): MetadataRoute.Sitemap {
    // Static pages
    const staticPages = [
        {
            url: page("/"),
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 1.0,
        },
        {
            url: page("/faq"),
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.6,
        },
        {
            url: page("/installation"),
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.7,
        },
        {
            url: page("/playground"),
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.8,
        },
        {
            url: page("/arcade"),
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.7,
        },
        {
            url: rescueUrl(),
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.8,
        },
        // The classroom hub explains classes to signed-out visitors. Its class and join pages are
        // left out: they only make sense with an id or a code in the URL.
        {
            url: page("/classroom"),
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.6,
        },
        {
            url: page("/simulation"),
            lastModified: new Date(),
            changeFrequency: "weekly" as const,
            priority: 0.8,
        },
        ...SCENARIOS.map(scenario => ({
            url: page(`/simulation/${scenario.id}`),
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.7,
        })),
        // Impressum is excluded from sitemap (has noindex)
    ];

    // One page per mishap in the emergency finder: these are what people search for.
    const rescuePages: MetadataRoute.Sitemap = RESCUE_SITUATIONS.map(situation => ({
        url: rescueUrl(situation.slug),
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.7,
    }));

    // Stage-based level pages - generate URLs for all actual levels
    const levelPages: MetadataRoute.Sitemap = [];

    // ?stage= takes the stage key ("TeamWork"), the same as the links inside the app: progress is
    // stored under the key, so a lowercase id would load the level but never count it as done.
    Object.entries(allStages).forEach(([stageKey, stage]) => {
        const stageId = stage.id.toLowerCase();
        const numLevels = Object.keys(stage.levels).length;

        // Generate URL for each level in this stage
        for (let level = 1; level <= numLevels; level++) {
            levelPages.push({
                url: `${page(`/${stageId}`)}?stage=${stageKey}&amp;level=${level}`,
                lastModified: new Date(),
                changeFrequency: "monthly" as const,
                priority: 0.8,
            });
        }
    });

    // One final exam per course
    const examPages: MetadataRoute.Sitemap = EXAM_COURSES.map(course => ({
        url: page(`/exam/${course}`),
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
    }));

    return [...staticPages, ...rescuePages, ...levelPages, ...examPages];
}
