/**
 * The chapters of the "Basics" area (/learn/): an optional, ungraded introduction to databases for
 * people who start from zero. Each chapter is its own static page at /learn/<slug>/.
 */

export const CHAPTER_SLUGS = ["tables", "keys", "relationships", "er-diagrams", "joins", "next-steps"] as const;

export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];

export function isChapterSlug(value: string): value is ChapterSlug {
    return (CHAPTER_SLUGS as readonly string[]).includes(value);
}

/** The chapter's position, counted from 1, as shown in the table of contents ("03"). */
export function chapterNumber(slug: ChapterSlug): number {
    return CHAPTER_SLUGS.indexOf(slug) + 1;
}

/** The two-digit label of a chapter, like the stage numbers on the course map. */
export function chapterLabel(slug: ChapterSlug): string {
    return String(chapterNumber(slug)).padStart(2, "0");
}

export function chapterPath(slug: ChapterSlug): string {
    return `/learn/${slug}/`;
}

/** The chapters before and after this one, for the pager. */
export function neighbours(slug: ChapterSlug): { previous?: ChapterSlug; next?: ChapterSlug } {
    const index = CHAPTER_SLUGS.indexOf(slug);
    return { previous: CHAPTER_SLUGS[index - 1], next: CHAPTER_SLUGS[index + 1] };
}
