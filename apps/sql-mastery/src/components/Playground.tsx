"use client";

import { Database, Table2 } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { DATASETS, findDataset, type Dataset } from "~/content";
import { useWriteMode } from "~/lib/builderMode";
import { currentCourse, useHydrated, useProgress } from "~/lib/progress";
import { withTable } from "~/lib/queryBuilder";

import { useQueryBuilder } from "./builder/useQueryBuilder";
import { tablePicks, WriteColumn } from "./builder/WriteColumn";
import { DRAFT_KEY_PREFIX, useSqlConsole } from "./console/useSqlConsole";
import { TablesPanel } from "./TablesPanel";
import { PageLayout } from "./layout/PageLayout";
import { Sheet } from "./sheet/Sheet";

/** The dataset last picked in the playground: a convenience on this device, nothing more. */
export const PLAYGROUND_DATASET_KEY = "sql-mastery-playground-dataset";

function readStoredDataset(): string | null {
    try {
        return localStorage.getItem(PLAYGROUND_DATASET_KEY);
    } catch {
        return null;
    }
}

function subscribeStorage(onChange: () => void) {
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
}

/**
 * Which dataset the playground shows: the one picked on this page, else the one picked last time,
 * else the one of the course the learner is working on.
 */
function usePlaygroundDataset(): [Dataset, (id: string) => void] {
    const progress = useProgress();
    const stored = useSyncExternalStore(subscribeStorage, readStoredDataset, () => null);
    const [picked, setPicked] = useState<string>();
    const dataset = findDataset(picked) ?? findDataset(stored) ?? currentCourse(progress).dataset;
    const pick = useCallback((id: string) => {
        setPicked(id);
        try {
            localStorage.setItem(PLAYGROUND_DATASET_KEY, id);
        } catch {
            // Storage blocked: the choice lasts for this page only.
        }
    }, []);
    return [dataset, pick];
}

/** A shop database with nothing to solve: a place to try things. */
export function Playground() {
    const { t } = useI18n();
    const hydrated = useHydrated();
    const [dataset, setDataset] = usePlaygroundDataset();

    return (
        <PageLayout>
            <div className="container mx-auto p-3 sm:p-4">
                <header className="mb-4 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0">
                        <h1 className="font-display text-gm-ink text-2xl leading-[1.05] sm:text-3xl">
                            {t("playground.title")}
                        </h1>
                        <p className="text-gm-ink-soft mt-2 max-w-[62ch] text-sm leading-relaxed sm:text-base">
                            {t("playground.subtitle")}
                        </p>
                    </div>
                    <DatasetPicker value={dataset.id} onChange={setDataset} />
                </header>
                {/* The editor opens its database once the stored choice is known, so a learner in
                    the advanced course does not get the beginner shop first. A new pick reopens the
                    database in place, so focus stays on the picker. */}
                {hydrated ? (
                    <PlaygroundConsole dataset={dataset} />
                ) : (
                    <div
                        className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
                        aria-hidden="true">
                        <div className="sheet h-[520px] lg:h-[680px]" />
                        <div className="sheet h-[360px] lg:h-[680px]" />
                    </div>
                )}
            </div>
        </PageLayout>
    );
}

/** Real radio buttons, so arrow keys and screen readers work as everywhere else. */
function DatasetPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
    const { t, pick } = useI18n();
    return (
        <fieldset className="min-w-0 shrink-0">
            <legend className="text-gm-ink-dim mb-1.5 flex items-center gap-1.5 [font-family:var(--font-code)] text-xs font-semibold">
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                {t("playground.dataset")}
            </legend>
            {/* One ruled strip of cells, like a sheet's header: the picked database is pressed in. */}
            <div className="border-gm-line bg-gm-gutter flex w-full flex-wrap overflow-hidden rounded-[8px] border-2 sm:w-fit">
                {DATASETS.map(dataset => (
                    <label
                        key={dataset.id}
                        className="has-[:focus-visible]:outline-gm-cyan has-[:checked]:bg-gm-deep has-[:checked]:text-gm-ink text-gm-ink-soft hover:text-gm-ink border-gm-line flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 not-first:border-s has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-3 motion-reduce:transition-none sm:flex-none">
                        <input
                            type="radio"
                            name="playground-dataset"
                            value={dataset.id}
                            checked={value === dataset.id}
                            onChange={() => onChange(dataset.id)}
                            className="peer sr-only"
                        />
                        {/* A radio dot: a ring, filled amber once picked, so the choice is not colour alone. */}
                        <span
                            className="border-gm-line peer-checked:border-gm-cyan flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 peer-checked:[&>span]:block"
                            aria-hidden="true">
                            <span className="bg-gm-cyan hidden h-1.5 w-1.5 rounded-full" />
                        </span>
                        {pick(dataset.name)}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function PlaygroundConsole({ dataset }: { dataset: Dataset }) {
    const { t } = useI18n();
    const seed = dataset.schema + dataset.visible;
    const sql = useSqlConsole({ seed, draftKey: `${DRAFT_KEY_PREFIX}playground` });
    const [mode, setMode] = useWriteMode();
    const builder = useQueryBuilder(undefined);
    const building = mode === "builder";

    // The builder starts on the first table once the database is open, and moves to it again when
    // another dataset no longer has the table it was on.
    const tables = sql.schema.map(table => table.name);
    const firstTable = tables[0];
    const knowsTable = !builder.model.table || tables.includes(builder.model.table);
    const { model, setModel } = builder;
    useEffect(() => {
        if (firstTable && (!model.table || !knowsTable)) setModel(withTable(model, firstTable));
    }, [firstTable, knowsTable, model, setModel]);

    return (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <WriteColumn
                sql={sql}
                builder={builder}
                mode={mode}
                onModeChange={setMode}
                builderAvailable
                console={{
                    path: `~/${t("playground.path")}/${dataset.id}.db`,
                    onReset: () => void sql.reset(),
                    resetLabel: t("playground.reset"),
                }}
                consoleClassName="min-h-[520px] lg:h-[624px]"
                outputClassName="min-h-[280px] lg:h-[400px]"
            />
            <Sheet
                tab={
                    <>
                        <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("tables.label")}
                    </>
                }
                meta={[`${dataset.id}.db`]}
                className={`flex min-w-0 flex-col overflow-hidden lg:h-[680px] ${building ? "lg:sticky lg:top-4" : ""}`}
                bodyClassName="flex min-h-[360px] flex-1 flex-col p-3 sm:p-4">
                <TablesPanel
                    dbId={sql.dbId}
                    seed={seed}
                    schema={sql.schema}
                    dataVersion={sql.dataVersion}
                    {...tablePicks(builder, building)}
                />
            </Sheet>
        </div>
    );
}
