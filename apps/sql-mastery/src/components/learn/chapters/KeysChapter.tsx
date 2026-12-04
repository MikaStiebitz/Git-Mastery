"use client";

import { AlertTriangle, Check, CircleSlash, KeyRound, Link2, Plus } from "lucide-react";
import { useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { KEY_EXPERIMENTS, SLICE_SEED, type KeyExperiment } from "~/lib/learn/experiments";
import { SLICE_CUSTOMERS, SLICE_ORDERS } from "~/lib/learn/joins";
import { useSqlRun } from "~/lib/learn/run";

import { LearnShell } from "../LearnShell";
import { LinkedTables, type LinkedLine, type LinkedRow } from "../LinkedTables";
import { Bullets, Figure, P, Section, SqlBlock, SubHeading, TryHint } from "../primitives";

function CustomerGrid({ rows, added, clash }: { rows: (string | number | null)[][]; added?: number; clash?: number }) {
    return (
        <div className="scroll-frame gm-scroll">
            <table className="sql-grid w-full min-w-max">
                <thead>
                    <tr>
                        <th className="bg-gm-deep border-gm-line w-8 border-e border-b-2" aria-hidden="true" />
                        <th
                            scope="col"
                            className="bg-gm-deep border-gm-line w-20 border-b-2 px-3 py-2 text-end font-semibold">
                            <span className="text-gm-cyan inline-flex items-center gap-1.5">
                                <KeyRound className="h-3 w-3" aria-hidden="true" />
                                id
                            </span>
                            <span className="type-tag block font-normal">INTEGER</span>
                        </th>
                        <th
                            scope="col"
                            className="bg-gm-deep border-gm-line border-s border-b-2 border-s-[var(--color-gm-rule)] px-3 py-2 text-start font-semibold">
                            <span className="text-gm-cyan">name</span>
                            <span className="type-tag block font-normal">TEXT</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => {
                        const isNew = index === added;
                        const isClash = row[0] === clash;
                        return (
                            <tr
                                key={index}
                                className={isNew ? "mark-mint animate-row-in" : isClash ? "mark-coral" : ""}>
                                <td className="bg-gm-gutter border-gm-line border-e border-b border-b-[var(--color-gm-rule)] text-center">
                                    {isNew && (
                                        <Plus
                                            className="text-gm-lime mx-auto h-3.5 w-3.5"
                                            strokeWidth={3}
                                            aria-hidden="true"
                                        />
                                    )}
                                    {isClash && (
                                        <CircleSlash
                                            className="text-gm-coral mx-auto h-3.5 w-3.5"
                                            strokeWidth={2.5}
                                            aria-hidden="true"
                                        />
                                    )}
                                </td>
                                <td className="text-gm-cyan border-b border-b-[var(--color-gm-rule)] px-3 py-1.5 text-end font-semibold">
                                    {row[0]}
                                </td>
                                <td className="text-gm-ink border-s border-b border-s-[var(--color-gm-rule)] border-b-[var(--color-gm-rule)] px-3 py-1.5">
                                    {row[1]}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/** Two INSERTs into the slice's customers, run for real: one breaks the primary key, one does not. */
function KeyExperimentSheet() {
    const { t } = useI18n();
    const [chosen, setChosen] = useState<KeyExperiment | null>(null);
    const run = useSqlRun(SLICE_SEED, chosen?.sql ?? null);
    const start = SLICE_CUSTOMERS.map(c => [c.id, c.name]);

    let outcome: React.ReactNode = null;
    if (!chosen) {
        outcome = (
            <>
                <CustomerGrid rows={start} />
                <p className="text-gm-ink-dim px-4 py-3 text-sm">{t("learn.keys.experiment.idle")}</p>
            </>
        );
    } else if (run.status === "loading" || run.status === "idle") {
        outcome = (
            <p className="text-gm-ink-dim px-4 py-4 text-sm" role="status">
                {t("learn.running")}
            </p>
        );
    } else if (run.status === "failed") {
        outcome = <p className="text-gm-coral px-4 py-4 text-sm">{t("learn.failed")}</p>;
    } else if (!run.outcome.ok) {
        outcome = (
            <>
                <p className="mark-coral text-gm-coral flex items-start gap-2 px-4 py-3 [font-family:var(--font-code)] text-[0.8125rem]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                        <span className="font-bold">{t("learn.error")}:</span> {run.outcome.error}
                    </span>
                </p>
                <CustomerGrid rows={start} clash={chosen.takenId} />
                <p className="text-gm-ink px-4 py-3 text-sm leading-relaxed">
                    {t("learn.keys.experiment.duplicateResult")}
                </p>
            </>
        );
    } else {
        const rows = run.outcome.results[0]?.rows ?? [];
        outcome = (
            <>
                <p className="mark-mint text-gm-lime flex items-center gap-2 px-4 py-3 [font-family:var(--font-code)] text-[0.8125rem]">
                    <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                    {t("learn.ok")}
                </p>
                <CustomerGrid rows={rows as (string | number | null)[][]} added={rows.length - 1} />
                <p className="text-gm-ink px-4 py-3 text-sm leading-relaxed">
                    {t("learn.keys.experiment.automaticResult")}
                </p>
            </>
        );
    }

    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">customers</span>
                    <span className="sheet-title">{t("learn.keys.experiment.title")}</span>
                    <span className="sheet-meta">SQLite</span>
                </div>
                <div className="border-gm-line border-b-2 p-4">
                    <p className="text-gm-ink-soft text-sm leading-relaxed">{t("learn.keys.experiment.body")}</p>
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                        {KEY_EXPERIMENTS.map(experiment => (
                            <button
                                key={experiment.id}
                                type="button"
                                aria-pressed={chosen?.id === experiment.id}
                                onClick={() => setChosen(experiment)}
                                className={`btn-arcade btn-arcade-sm ${chosen?.id === experiment.id ? "btn-arcade-cyan" : "btn-arcade-night"}`}>
                                {t(`learn.keys.experiment.${experiment.id}`)}
                            </button>
                        ))}
                    </div>
                </div>
                {chosen && <SqlBlock code={chosen.sql} className="border-gm-line border-b-2" />}
                <div aria-live="polite">{outcome}</div>
            </div>
        </Figure>
    );
}

/** Orders point at customers: pick an order and follow its customer_id. */
function ForeignKeyDemo() {
    const { t } = useI18n();
    const [orderId, setOrderId] = useState(7);
    const order = SLICE_ORDERS.find(o => o.id === orderId)!;
    const customer = SLICE_CUSTOMERS.find(c => c.id === order.customerId);

    const orderRows: LinkedRow[] = SLICE_ORDERS.map(o => {
        const selected = o.id === orderId;
        const dangling = !SLICE_CUSTOMERS.some(c => c.id === o.customerId);
        return {
            key: String(o.id),
            cells: [String(o.id), String(o.customerId)],
            tone: selected ? (dangling ? "coral" : "amber") : null,
            mark: selected ? (
                dangling ? (
                    <CircleSlash className="text-gm-coral h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                    <Link2 className="text-gm-cyan h-3.5 w-3.5" aria-hidden="true" />
                )
            ) : null,
        };
    });
    const customerRows: LinkedRow[] = SLICE_CUSTOMERS.map(c => ({
        key: String(c.id),
        cells: [String(c.id), c.name],
        tone: c.id === customer?.id ? "amber" : null,
        mark: c.id === customer?.id ? <KeyRound className="text-gm-cyan h-3.5 w-3.5" aria-hidden="true" /> : null,
    }));
    const lines: LinkedLine[] = SLICE_ORDERS.flatMap((o, from) => {
        const to = SLICE_CUSTOMERS.findIndex(c => c.id === o.customerId);
        if (to < 0) return [];
        const lit = o.id === orderId;
        return [{ from, to, tone: lit ? "amber" : "quiet", strong: lit } satisfies LinkedLine];
    });
    const selectedIndex = SLICE_ORDERS.findIndex(o => o.id === orderId);
    const stubs = customer ? [] : [{ side: "left" as const, row: selectedIndex }];

    return (
        <Figure caption={t("learn.keys.fk.excerpt")}>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">orders.customer_id → customers.id</span>
                </div>
                <div className="px-2 py-5 sm:px-5">
                    <LinkedTables
                        left={{
                            name: "orders",
                            columns: [
                                { name: "id", type: "INTEGER", numeric: true },
                                { name: "customer_id", type: "INTEGER", numeric: true },
                            ],
                            rows: orderRows,
                            select: {
                                label: t("learn.keys.fk.title"),
                                value: String(orderId),
                                onChange: key => setOrderId(Number(key)),
                                rowLabel: row => t("learn.keys.fk.pick", { order: row.key }),
                            },
                        }}
                        right={{
                            name: "customers",
                            columns: [
                                { name: "id", type: "INTEGER", numeric: true },
                                { name: "name", type: "TEXT" },
                            ],
                            rows: customerRows,
                        }}
                        lines={lines}
                        stubs={stubs}
                        label={t("learn.keys.fk.alt")}
                    />
                </div>
                <p
                    className={`border-gm-line border-t-2 px-4 py-3 text-[0.9375rem] leading-relaxed ${customer ? "text-gm-ink" : "text-gm-coral"}`}
                    aria-live="polite">
                    {customer
                        ? t("learn.keys.fk.found", { order: order.id, customer: order.customerId, name: customer.name })
                        : t("learn.keys.fk.missing", { order: order.id, customer: order.customerId })}
                </p>
            </div>
        </Figure>
    );
}

export function KeysChapter() {
    const { t } = useI18n();
    return (
        <LearnShell slug="keys" lede={t("learn.keys.lede")}>
            <Section title={t("learn.keys.pk.title")}>
                <P text={t("learn.keys.pk.body")} />
                <SubHeading>{t("learn.keys.why.title")}</SubHeading>
                <Bullets items={[1, 2, 3, 4].map(n => t(`learn.keys.why.${n as 1 | 2 | 3 | 4}`))} />
                <KeyExperimentSheet />
            </Section>
            <Section title={t("learn.keys.fk.title")}>
                <P text={t("learn.keys.fk.body")} />
                <TryHint text={t("learn.keys.fk.try")} />
                <ForeignKeyDemo />
                <P text={t("learn.keys.fk.why")} className="mt-8" />
                <P text={t("learn.keys.fk.schema")} />
                <SqlBlock
                    code={"customer_id INTEGER NOT NULL\n    REFERENCES customers (id)"}
                    className="border-gm-line mt-3 rounded-lg border-2"
                />
            </Section>
        </LearnShell>
    );
}
