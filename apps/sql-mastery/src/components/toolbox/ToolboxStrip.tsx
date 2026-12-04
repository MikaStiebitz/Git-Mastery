"use client";

import { ScrollRow } from "@mastery/ui/ScrollRow";
import { Check, Columns3, Table2 } from "lucide-react";

import { useI18n } from "~/contexts/LanguageContext";
import { stateKey, type Tool, type Toolbox, type ToolState } from "~/lib/toolbox";

import { keywordKey } from "../console/useSqlConsole";

const STATE_CLASSES: Record<ToolState, string> = {
    used: "border-gm-lime-edge/70 text-gm-lime",
    next: "border-gm-cyan bg-gm-cyan/10 text-gm-cyan",
    open: "border-gm-line text-gm-ink hover:border-gm-grape-hi",
};

function Chip({
    tool,
    state,
    dim,
    onInsert,
}: {
    tool: Tool;
    state: ToolState;
    dim?: boolean;
    onInsert: (tool: Tool) => void;
}) {
    const { t } = useI18n();
    const Icon = tool.kind === "table" ? Table2 : tool.kind === "column" ? Columns3 : undefined;
    // The label holds the visible name, so voice control finds the chip by what it shows.
    const notes = [
        state !== "open" ? t(`toolbox.state.${state}`) : undefined,
        tool.required ? t("toolbox.state.required") : undefined,
    ].filter(Boolean);
    const label = [t("toolbox.insert", { keyword: tool.id }), ...notes].join(", ");
    return (
        <button
            type="button"
            onClick={() => onInsert(tool)}
            aria-label={label}
            title={tool.kind === "keyword" ? t(keywordKey(tool.id)) : undefined}
            data-state={state}
            className={`focus-visible:outline-gm-cyan bg-gm-void flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] border-2 px-2.5 [font-family:var(--font-code)] text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                STATE_CLASSES[state]
            } ${dim && state === "open" ? "text-gm-ink-dim" : ""}`}>
            {state === "used" && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {state === "next" && (
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="bg-gm-cyan absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none" />
                    <span className="bg-gm-cyan relative h-2 w-2 rounded-full" />
                </span>
            )}
            {Icon && <Icon className="text-gm-ink-dim h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {tool.id}
        </button>
    );
}

/**
 * The toolbox as a row of chips above the console's input: the level's keywords, the ones learned
 * earlier, then the level's tables and columns. A tap writes the keyword's template at the caret.
 */
export function ToolboxStrip({
    toolbox,
    states,
    onInsert,
}: {
    toolbox: Toolbox;
    states: Record<string, ToolState>;
    onInsert: (tool: Tool) => void;
}) {
    const { t } = useI18n();
    const groups = [
        { id: "level", label: t("toolbox.level"), tools: toolbox.level, dim: false },
        { id: "known", label: t("toolbox.known"), tools: toolbox.known, dim: true },
        { id: "names", label: t("toolbox.names"), tools: toolbox.names, dim: true },
    ].filter(group => group.tools.length > 0);
    if (groups.length === 0) return null;

    return (
        <div className="border-gm-line border-b" role="region" aria-label={t("toolbox.label")}>
            <ScrollRow className="flex items-center gap-1.5 px-3 py-1.5">
                {groups.map((group, index) => (
                    <div key={group.id} role="group" aria-label={group.label} className="flex items-center gap-1.5">
                        {index > 0 && (
                            <span className="bg-gm-line mx-1 h-6 w-0.5 shrink-0 rounded-full" aria-hidden="true" />
                        )}
                        {group.tools.map(tool => (
                            <Chip
                                key={stateKey(tool)}
                                tool={tool}
                                state={states[stateKey(tool)] ?? "open"}
                                dim={group.dim}
                                onInsert={onInsert}
                            />
                        ))}
                    </div>
                ))}
            </ScrollRow>
        </div>
    );
}
