"use client";

import { useI18n } from "~/contexts/LanguageContext";

import { ErDiagram } from "../ErDiagram";
import { LearnShell } from "../LearnShell";
import { Bullets, P, Section, TryHint } from "../primitives";

export function ErChapter() {
    const { t } = useI18n();
    return (
        <LearnShell slug="er-diagrams" lede={t("learn.er.lede")}>
            <Section title={t("learn.er.read.title")}>
                <Bullets
                    items={[t("learn.er.read.1"), t("learn.er.read.2"), t("learn.er.read.3"), t("learn.er.read.4")]}
                />
            </Section>
            <Section title={t("learn.er.diagram.title")}>
                <TryHint text={t("learn.er.diagram.try")} />
                <ErDiagram />
            </Section>
            <Section title={t("learn.er.hidden.title")}>
                <P text={t("learn.er.hidden.body")} />
            </Section>
        </LearnShell>
    );
}
