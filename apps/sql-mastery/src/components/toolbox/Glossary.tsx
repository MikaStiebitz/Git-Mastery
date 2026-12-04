"use client";

import { ChevronDown, Wrench } from "lucide-react";
import { useId, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import type { Tool, Toolbox } from "~/lib/toolbox";

import { keywordKey } from "../console/useSqlConsole";

function Entries({ tools }: { tools: Tool[] }) {
    const { t } = useI18n();
    return (
        <dl className="space-y-2">
            {tools.map(tool => (
                <div key={tool.id} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                    <dt className="shrink-0 sm:w-28">
                        <code
                            className={`bg-gm-deep rounded-[0.5rem] px-1.5 py-0.5 [font-family:var(--font-code)] text-[0.8125rem] font-semibold whitespace-nowrap ${
                                tool.required ? "text-gm-cyan" : "text-gm-ink"
                            }`}>
                            {tool.id}
                        </code>
                    </dt>
                    <dd className="text-gm-ink-soft min-w-0 text-sm leading-relaxed [text-wrap:pretty]">
                        {t(keywordKey(tool.id))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

/**
 * The toolbox as a cheat sheet in the Task tab: what each keyword of the level does, in a line.
 * What earlier levels taught is one tap away. The same text is in the console as `.help KEYWORD`.
 */
export function Glossary({ toolbox }: { toolbox: Toolbox }) {
    const { t } = useI18n();
    const [showKnown, setShowKnown] = useState(false);
    const knownId = useId();
    if (toolbox.level.length === 0) return null;

    return (
        <section className="gm-inset p-3 sm:p-4" aria-labelledby={`${knownId}-title`}>
            <h2 id={`${knownId}-title`} className="text-gm-ink mb-3 flex items-center gap-2 text-sm font-semibold">
                <Wrench className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                {t("toolbox.glossary")}
            </h2>
            <Entries tools={toolbox.level} />
            {toolbox.known.length > 0 && (
                <>
                    <button
                        type="button"
                        onClick={() => setShowKnown(shown => !shown)}
                        aria-expanded={showKnown}
                        aria-controls={knownId}
                        className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan -ms-2 mt-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                        <ChevronDown
                            className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${showKnown ? "rotate-180" : ""}`}
                            aria-hidden="true"
                        />
                        {showKnown ? t("toolbox.hideKnown") : t("toolbox.showKnown", { count: toolbox.known.length })}
                    </button>
                    <div id={knownId} hidden={!showKnown} className="border-gm-line mt-2 border-t pt-3">
                        <Entries tools={toolbox.known} />
                    </div>
                </>
            )}
        </section>
    );
}
