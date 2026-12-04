import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LevelView } from "~/components/LevelView";
import { ALL_LEVELS, findLevel } from "~/content";

interface LevelPageProps {
    params: Promise<{ id: string }>;
}

// Every level is a static page; there is nothing to render for an unknown id.
export const dynamicParams = false;

export function generateStaticParams() {
    return ALL_LEVELS.map(entry => ({ id: entry.level.id }));
}

export async function generateMetadata({ params }: LevelPageProps): Promise<Metadata> {
    const entry = findLevel((await params).id);
    if (!entry) return {};
    // Level numbers start again in every course, so the title names the course.
    return {
        title: `${entry.level.title.en} · ${entry.course.title.en} Level ${entry.number} · SQL Mastery`,
        description: entry.level.goal.en.replaceAll("`", ""),
    };
}

export default async function LevelPage({ params }: LevelPageProps) {
    const { id } = await params;
    if (!findLevel(id)) notFound();
    return <LevelView levelId={id} />;
}
