"use client";

import { Info } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import type { WriteMode } from "~/lib/builderMode";
import { parseToModel, type PickSlot } from "~/lib/queryBuilder";

import { SqlEditor, type SqlEditorProps } from "../console/SqlEditor";
import type { useSqlConsole } from "../console/useSqlConsole";
import { ModeSwitch } from "./ModeSwitch";
import { QueryBuilder } from "./QueryBuilder";
import type { QueryBuilderState } from "./useQueryBuilder";

type ConsoleOptions = Omit<SqlEditorProps, "console" | "toolbar" | "inputHidden" | "className" | "autoFocus">;

interface WriteColumnProps {
    sql: ReturnType<typeof useSqlConsole>;
    builder: QueryBuilderState;
    mode: WriteMode;
    onModeChange: (mode: WriteMode) => void;
    /** False where the builder cannot write the answer: the builder mode then shows the editor. */
    builderAvailable: boolean;
    /** Called when a slot starts waiting for the table view, so the page can bring it into view. */
    onArm?: () => void;
    /** Above the editor while typing, e.g. the toolbox. */
    toolbar?: ReactNode;
    console: ConsoleOptions;
    /** The editor sheet's size while it is the place to write, and while it only shows the builder's results. */
    consoleClassName: string;
    outputClassName: string;
    className?: string;
}

/** Whether the page should let the table view fill the builder's waiting slot, and how. */
export function tablePicks(builder: QueryBuilderState, active: boolean) {
    const { armed, pick } = builder;
    if (!active || !armed) return {};
    return {
        onPickColumn: (table: string, column: string) => pick({ table, column }),
        ...(armed.kind === "table" ? { onPickTable: (table: string) => pick({ table }) } : {}),
    };
}

/**
 * The writing side of a page: the Editor | Builder switch, the builder when it is chosen, and the
 * SQL editor, whose results always show what ran. Switching to the builder takes along a statement
 * written in the editor when the builder can read it; "Open in editor" hands the built statement
 * back, ready to change and run.
 */
export function WriteColumn({
    sql,
    builder,
    mode,
    onModeChange,
    builderAvailable,
    onArm,
    toolbar,
    console: consoleOptions,
    consoleClassName,
    outputClassName,
    className = "",
}: WriteColumnProps) {
    const { t } = useI18n();
    const building = mode === "builder" && builderAvailable;
    const consoleRef = useRef<HTMLDivElement>(null);
    const focusInput = useRef(false);

    // After "Open in editor", the editor is visible again once React has rendered the switch.
    useEffect(() => {
        if (mode !== "console" || !focusInput.current) return;
        focusInput.current = false;
        // The caret goes to the end of the statement, ready to go on writing.
        sql.draft.setDraft(sql.draft.text);
        sql.draft.focus();
        consoleRef.current?.scrollIntoView?.({ block: "nearest" });
    }, [mode, sql.draft]);

    const changeMode = (next: WriteMode) => {
        if (next === mode) return;
        if (next === "builder" && builderAvailable && sql.draft.text.trim()) {
            const typed = parseToModel(sql.draft.text);
            if (typed) builder.setModel(typed);
        }
        if (next === "console") builder.arm(undefined);
        onModeChange(next);
    };

    const arm = (slot: PickSlot | undefined) => {
        builder.arm(slot);
        if (slot) onArm?.();
    };

    const run = (text: string) => {
        void sql.run(text);
        // On a phone the output sits below the builder: bring it up so the verdict is seen.
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        consoleRef.current?.scrollIntoView?.({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    };

    return (
        <div className={`flex min-w-0 flex-col gap-3 ${className}`}>
            <ModeSwitch mode={mode} onChange={changeMode} />
            {mode === "builder" &&
                (builderAvailable ? (
                    <QueryBuilder
                        model={builder.model}
                        onChange={builder.setModel}
                        schema={sql.schema}
                        dbId={sql.dbId}
                        dataVersion={sql.dataVersion}
                        disabled={sql.status !== "ready"}
                        busy={sql.busy}
                        onRun={run}
                        onOpenInConsole={text => {
                            sql.draft.setDraft(text);
                            focusInput.current = true;
                            changeMode("console");
                        }}
                        onStartOver={builder.startOver}
                        armed={builder.armed}
                        onArm={arm}
                    />
                ) : (
                    <p className="border-gm-line bg-gm-gutter text-gm-ink-soft flex items-start gap-2 rounded-[8px] border-2 p-3 text-sm leading-relaxed">
                        <Info className="text-gm-cyan mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("builder.unsupported")}
                    </p>
                ))}
            <div ref={consoleRef} className="min-w-0 scroll-mt-4">
                <SqlEditor
                    console={sql}
                    {...consoleOptions}
                    toolbar={building ? undefined : toolbar}
                    inputHidden={building}
                    autoFocus={!building}
                    className={building ? outputClassName : consoleClassName}
                />
            </div>
        </div>
    );
}
