"use client";

import { Card, CardContent } from "@mastery/ui/card";
import { useEffect, useMemo } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { COURSES, visibleSeed } from "~/content";
import { useWriteMode } from "~/lib/builderMode";
import { withTable } from "~/lib/queryBuilder";

import { useQueryBuilder } from "./builder/useQueryBuilder";
import { tablePicks, WriteColumn } from "./builder/WriteColumn";
import { useSqlConsole } from "./console/useSqlConsole";
import { TablesPanel } from "./TablesPanel";
import { PageLayout } from "./layout/PageLayout";

/** The whole shop database with nothing to solve: a place to try things. */
export function Playground() {
    const { t } = useI18n();
    const seed = useMemo(() => visibleSeed(COURSES[0]!), []);
    const sql = useSqlConsole({ seed });
    const [mode, setMode] = useWriteMode();
    const builder = useQueryBuilder(undefined);
    const building = mode === "builder";

    // The builder starts on the first table once the database is open, instead of an empty slot.
    const firstTable = sql.schema[0]?.name;
    const { model, setModel } = builder;
    useEffect(() => {
        if (firstTable && !model.table) setModel(withTable(model, firstTable));
    }, [firstTable, model, setModel]);

    return (
        <PageLayout>
            <div className="container mx-auto p-3 sm:p-4">
                <header className="mb-4 sm:mb-6">
                    <h1 className="font-display text-gm-ink text-2xl leading-[1.05] sm:text-3xl">
                        {t("playground.title")}
                    </h1>
                    <p className="text-gm-ink-soft mt-2 max-w-[62ch] text-sm leading-relaxed sm:text-base">
                        {t("playground.subtitle")}
                    </p>
                </header>
                <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                    <WriteColumn
                        sql={sql}
                        builder={builder}
                        mode={mode}
                        onModeChange={setMode}
                        builderAvailable
                        console={{
                            path: `~/${t("playground.path")}/byte-shop.db`,
                            onReset: () => void sql.reset(),
                            resetLabel: t("playground.reset"),
                        }}
                        consoleClassName="h-[520px] lg:h-[624px]"
                        outputClassName="h-[360px] sm:h-[400px]"
                    />
                    <Card
                        className={`flex min-w-0 flex-col overflow-hidden lg:h-[680px] ${
                            building ? "lg:sticky lg:top-4" : ""
                        }`}>
                        <CardContent className="flex min-h-[360px] flex-1 flex-col p-3 sm:p-5">
                            <TablesPanel
                                dbId={sql.dbId}
                                seed={seed}
                                schema={sql.schema}
                                dataVersion={sql.dataVersion}
                                {...tablePicks(builder, building)}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageLayout>
    );
}
