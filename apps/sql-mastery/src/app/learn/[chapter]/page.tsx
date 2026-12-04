import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LearnChapter } from "~/components/learn/LearnChapter";
import { CHAPTER_SLUGS, isChapterSlug } from "~/lib/learn/chapters";
import { en } from "~/translations/en";

interface ChapterPageProps {
    params: Promise<{ chapter: string }>;
}

// Every chapter is a static page; there is nothing to render for an unknown one.
export const dynamicParams = false;

export function generateStaticParams() {
    return CHAPTER_SLUGS.map(chapter => ({ chapter }));
}

export async function generateMetadata({ params }: ChapterPageProps): Promise<Metadata> {
    const { chapter } = await params;
    if (!isChapterSlug(chapter)) return {};
    return {
        title: `${en[`learn.chapter.${chapter}.title`]} · ${en["learn.nav"]} · SQL Mastery`,
        description: en[`learn.chapter.${chapter}.summary`],
    };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
    const { chapter } = await params;
    if (!isChapterSlug(chapter)) notFound();
    return <LearnChapter slug={chapter} />;
}
