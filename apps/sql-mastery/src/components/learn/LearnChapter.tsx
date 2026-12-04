"use client";

import type { ChapterSlug } from "~/lib/learn/chapters";

import { ErChapter } from "./chapters/ErChapter";
import { JoinsChapter } from "./chapters/JoinsChapter";
import { KeysChapter } from "./chapters/KeysChapter";
import { NextStepsChapter } from "./chapters/NextStepsChapter";
import { RelationshipsChapter } from "./chapters/RelationshipsChapter";
import { TablesChapter } from "./chapters/TablesChapter";

const CHAPTERS: Record<ChapterSlug, () => React.JSX.Element> = {
    tables: TablesChapter,
    keys: KeysChapter,
    relationships: RelationshipsChapter,
    "er-diagrams": ErChapter,
    joins: JoinsChapter,
    "next-steps": NextStepsChapter,
};

export function LearnChapter({ slug }: { slug: ChapterSlug }) {
    const Chapter = CHAPTERS[slug];
    return <Chapter />;
}
