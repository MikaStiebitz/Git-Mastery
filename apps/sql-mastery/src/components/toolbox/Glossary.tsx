"use client";

import { ChevronDown, Wrench } from "lucide-react";
import { useId, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import type { Tool, Toolbox } from "~/lib/toolbox";

import { keywordKey } from "../console/useSqlConsole";
import { RecordRow } from "../sheet/Record";

/** Keyword and meaning as two columns: plain mono words, amber where the level needs them. */
function Entries({ tools }: { tools: Tool[] }) {
    const { t } = useI18n();
    return (
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-[minmax(4.5rem,max-content)_minmax(0,1fr)]">
            {tools.map(tool => (
                <div key={tool.id} className="contents">
                    <dt
                        className={`[font-family:var(--font-code)] text-[0.8125rem] leading-6 font-semibold whitespace-nowrap ${
                            tool.required ? "text-gm-cyan" : "text-gm-ink"
                        }`}>
                        {tool.id}
                    </dt>
                    <dd className="text-gm-ink-soft -mt-1.5 min-w-0 text-sm leading-relaxed [text-wrap:pretty] sm:mt-0 sm:leading-6">
                        {t(keywordKey(tool.id))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/**
 * The toolbox as a cheat sheet in the Task tab: one row of the task record, with what each keyword
 * of the level does in a line. What earlier levels taught is one tap away. The same text is in the
 * console as `.help KEYWORD`.
 */
export function Glossary({ toolbox }: { toolbox: Toolbox }) {
    const { t } = useI18n();
    const [showKnown, setShowKnown] = useState(false);
    const knownId = useId();
    if (toolbox.level.length === 0) return null;

    return (
        <RecordRow label={t("level.record.commands")} icon={<Wrench aria-hidden="true" />}>
            <p className="sr-only">{t("toolbox.glossary")}</p>
            <Entries tools={toolbox.level} />
            {toolbox.known.length > 0 && (
                <>
                    <button
                        type="button"
                        onClick={() => setShowKnown(shown => !shown)}
                        aria-expanded={showKnown}
                        aria-controls={knownId}
                        className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan -ms-2 mt-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                        <ChevronDown
                            className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${showKnown ? "rotate-180" : ""}`}
                            aria-hidden="true"
                        />
                        {showKnown ? t("toolbox.hideKnown") : t("toolbox.showKnown", { count: toolbox.known.length })}
                    </button>
                    <div id={knownId} hidden={!showKnown} className="border-gm-rule mt-2 border-t pt-3">
                        <Entries tools={toolbox.known} />
                    </div>
                </>
            )}
        </RecordRow>
    );
}
