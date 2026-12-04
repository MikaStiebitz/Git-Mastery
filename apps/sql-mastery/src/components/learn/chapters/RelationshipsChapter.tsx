"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { useId, useState } from "react";

import { RichText } from "~/components/RichText";
import { useI18n } from "~/contexts/LanguageContext";
import {
    ALL_ENDS,
    CARDINALITIES,
    endId,
    EXACTLY_ONE,
    INSTANCES,
    isCorrect,
    QUIZ,
    quizScore,
    rangeLabel,
    ZERO_OR_MANY,
    ZERO_OR_ONE,
    type Cardinality,
    type End,
    type InstanceExample,
    type QuizAnswers,
} from "~/lib/learn/cardinality";
import { GLYPH } from "~/lib/learn/erLayout";

import { EndMark } from "../../sheet/EndMark";
import { LearnShell } from "../LearnShell";
import { NotationToggle, useNotation } from "../NotationToggle";
import { Figure, P, Section, TryHint } from "../primitives";

const LINE = "var(--color-gm-grape-hi)";

// ── The model: two or three boxes and the lines between them ──────────────────

const MODELS: Record<
    Cardinality,
    { boxes: { name: string; x: number; width: number }[]; ends: [End, End][]; width: number }
> = {
    "1:1": {
        width: 400,
        boxes: [
            { name: "customers", x: 10, width: 140 },
            { name: "cards", x: 250, width: 140 },
        ],
        ends: [[EXACTLY_ONE, ZERO_OR_ONE]],
    },
    "1:n": {
        width: 400,
        boxes: [
            { name: "customers", x: 10, width: 140 },
            { name: "orders", x: 250, width: 140 },
        ],
        ends: [[EXACTLY_ONE, ZERO_OR_MANY]],
    },
    "n:m": {
        width: 430,
        boxes: [
            { name: "customers", x: 0, width: 110 },
            { name: "orders", x: 170, width: 90 },
            { name: "products", x: 320, width: 110 },
        ],
        ends: [
            [EXACTLY_ONE, ZERO_OR_MANY],
            [ZERO_OR_MANY, EXACTLY_ONE],
        ],
    },
};

function Model({ kind }: { kind: Cardinality }) {
    const notation = useNotation();
    const model = MODELS[kind];
    const y = 32;
    return (
        <svg viewBox={`0 0 ${model.width} 64`} className="block h-auto w-full" aria-hidden="true" focusable="false">
            {model.ends.map(([fromEnd, toEnd], index) => {
                const from = model.boxes[index]!;
                const to = model.boxes[index + 1]!;
                const a = { x: from.x + from.width, y, dx: 1 as const };
                const b = { x: to.x, y, dx: -1 as const };
                return (
                    <g key={index}>
                        <line x1={a.x} x2={b.x} y1={y} y2={y} strokeWidth={2} style={{ stroke: LINE }} />
                        <EndMark
                            at={a}
                            end={fromEnd}
                            notation={notation}
                            stroke={LINE}
                            background="var(--color-gm-night)"
                        />
                        <EndMark
                            at={b}
                            end={toEnd}
                            notation={notation}
                            stroke={LINE}
                            background="var(--color-gm-night)"
                        />
                    </g>
                );
            })}
            {model.boxes.map(box => (
                <g key={box.name}>
                    <rect
                        x={box.x + 1}
                        y={12}
                        width={box.width - 2}
                        height={40}
                        rx={7}
                        strokeWidth={2}
                        style={{ fill: "var(--color-gm-deep)", stroke: "var(--color-gm-line)" }}
                    />
                    <text
                        x={box.x + box.width / 2}
                        y={37}
                        textAnchor="middle"
                        style={{
                            fill: "var(--color-gm-cyan)",
                            fontFamily: "var(--font-code)",
                            fontWeight: 600,
                            fontSize: 14,
                        }}>
                        {box.name}
                    </text>
                </g>
            ))}
        </svg>
    );
}

// ── The data: rows as chips, a line per link ─────────────────────────────────

const CHIP_H = 26;
const CHIP_GAP = 8;
const TOP = 26;

function Instances({ example }: { example: InstanceExample }) {
    const three = example.columns.length === 3;
    const columns = three
        ? [
              { x: 0, width: 118 },
              { x: 154, width: 48 },
              { x: 238, width: 118 },
          ]
        : [
              { x: 0, width: 128 },
              { x: 228, width: 128 },
          ];
    const width = 356;
    const tallest = Math.max(...example.columns.map(column => column.length));
    const height = TOP + tallest * (CHIP_H + CHIP_GAP);
    const position = new Map<string, { column: number; y: number }>();
    example.columns.forEach((column, c) =>
        column.forEach((node, index) => position.set(node.id, { column: c, y: TOP + index * (CHIP_H + CHIP_GAP) })),
    );
    const linked = new Set(example.edges.flat());

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" aria-hidden="true" focusable="false">
            {example.tables.map((table, c) => (
                <text
                    key={table}
                    x={columns[c]!.x + 2}
                    y={14}
                    style={{
                        fill: "var(--color-gm-cyan)",
                        fontFamily: "var(--font-code)",
                        fontSize: 11,
                        fontWeight: 600,
                    }}>
                    {table}
                </text>
            ))}
            {example.edges.map(([from, to]) => {
                const a = position.get(from)!;
                const b = position.get(to)!;
                const x1 = columns[a.column]!.x + columns[a.column]!.width;
                const x2 = columns[b.column]!.x;
                const y1 = a.y + CHIP_H / 2;
                const y2 = b.y + CHIP_H / 2;
                const mid = (x1 + x2) / 2;
                return (
                    <path
                        key={`${from}-${to}`}
                        d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                        fill="none"
                        strokeWidth={2}
                        style={{ stroke: LINE }}
                    />
                );
            })}
            {example.columns.map((column, c) =>
                column.map(node => {
                    const { y } = position.get(node.id)!;
                    const alone = !linked.has(node.id);
                    const box = columns[c]!;
                    return (
                        <g key={node.id}>
                            <rect
                                x={box.x + 1}
                                y={y}
                                width={box.width - 2}
                                height={CHIP_H}
                                rx={6}
                                strokeWidth={1.5}
                                strokeDasharray={alone ? "4 3" : undefined}
                                style={{
                                    fill: "var(--color-gm-night)",
                                    stroke: alone ? "var(--color-gm-coral)" : "var(--color-gm-line)",
                                }}
                            />
                            <text
                                x={box.x + box.width / 2}
                                y={y + 17}
                                textAnchor="middle"
                                style={{
                                    fill: alone ? "var(--color-gm-ink-dim)" : "var(--color-gm-ink)",
                                    fontFamily: node.label.startsWith("#") ? "var(--font-code)" : "var(--font-sans)",
                                    fontSize: 12,
                                }}>
                                {node.label}
                            </text>
                        </g>
                    );
                }),
            )}
        </svg>
    );
}

function KindExplorer() {
    const { t } = useI18n();
    const name = useId();
    const [kind, setKind] = useState<Cardinality>("1:n");
    const example = INSTANCES[kind];

    return (
        <Figure caption={t(`learn.rel.alt.${kind}`)}>
            <div className="mb-3 flex justify-end">
                <NotationToggle />
            </div>
            <div className="sheet overflow-hidden">
                <fieldset className="contents">
                    <legend className="sr-only">{t("learn.rel.kinds.label")}</legend>
                    <div className="sheet-head flex-wrap">
                        {CARDINALITIES.map(option => {
                            const checked = option === kind;
                            return (
                                <label
                                    key={option}
                                    className={`has-[:focus-visible]:outline-gm-cyan flex min-h-[2.625rem] cursor-pointer items-center gap-2 px-4 transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-3 ${
                                        checked
                                            ? "bg-gm-night text-gm-cyan border-gm-line -mb-[2px] border-e-2 first:rounded-ss-[8px]"
                                            : "text-gm-ink-dim hover:text-gm-ink border-gm-line border-e"
                                    }`}>
                                    <input
                                        type="radio"
                                        name={name}
                                        checked={checked}
                                        onChange={() => setKind(option)}
                                        className="sr-only"
                                    />
                                    <span className="[font-family:var(--font-code)] text-sm font-bold">{option}</span>
                                    <span className="hidden text-xs sm:inline">{t(`learn.rel.kind.${option}`)}</span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
                <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <div className="border-gm-line border-b-2 p-4 md:border-e-2 md:border-b-0">
                        <p className="text-gm-ink-dim mb-3 text-xs font-semibold">{t("learn.rel.model")}</p>
                        <div dir="ltr">
                            <Model kind={kind} />
                        </div>
                        <p className="text-gm-ink mt-4 text-[0.9375rem] leading-relaxed" aria-live="polite">
                            {t(`learn.rel.sentence.${kind}`)}
                        </p>
                    </div>
                    <div className="bg-gm-void/40 p-4">
                        <p className="text-gm-ink-dim mb-3 text-xs font-semibold">{t("learn.rel.data")}</p>
                        <div dir="ltr" className="mx-auto max-w-[24rem]">
                            <Instances example={example} />
                        </div>
                    </div>
                </div>
                <p className="border-gm-line text-gm-ink-soft border-t-2 px-4 py-3 text-sm leading-relaxed">
                    <RichText text={t(`learn.rel.about.${kind}`)} />
                </p>
            </div>
        </Figure>
    );
}

// ── Crow's foot, piece by piece ───────────────────────────────────────────────

const SCALE = 2.6;

function EndBuilder() {
    const { t } = useI18n();
    const minName = useId();
    const maxName = useId();
    const [end, setEnd] = useState<End>(ZERO_OR_MANY);
    const edge = 214;
    const y = 52;
    const at = { x: edge, y, dx: -1 as const };
    // Where the two parts sit, in diagram units, for the labels under them.
    const maxCenter = edge - SCALE * (end.max === "many" ? GLYPH.apex / 2 : GLYPH.maxBar);
    const minDistance = end.max === "many" ? GLYPH.minAfterFoot : GLYPH.minAfterBar;
    const minCenter = edge - SCALE * (end.min === 0 ? minDistance + GLYPH.circle - 2 : minDistance);

    const option = (name: string, checked: boolean, label: string, onChange: () => void) => (
        <label
            key={label}
            className={`has-[:focus-visible]:outline-gm-cyan flex h-9 cursor-pointer items-center rounded-full px-3 text-xs font-bold transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                checked ? "bg-gm-grape text-gm-ink" : "text-gm-ink-dim hover:text-gm-ink"
            }`}>
            <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
            {label}
        </label>
    );

    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("learn.rel.builder.tab")}</span>
                    <span className="sheet-title" />
                </div>
                <div className="border-gm-line grid gap-4 border-b-2 p-4 sm:grid-cols-2">
                    <fieldset>
                        <legend className="text-gm-ink-dim mb-2 text-xs font-semibold">
                            {t("learn.rel.builder.min")}
                        </legend>
                        <div className="gm-inset inline-flex gap-0.5 rounded-full p-0.5">
                            {option(minName, end.min === 0, t("learn.rel.builder.zero"), () =>
                                setEnd({ ...end, min: 0 }),
                            )}
                            {option(minName, end.min === 1, t("learn.rel.builder.oneMin"), () =>
                                setEnd({ ...end, min: 1 }),
                            )}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend className="text-gm-ink-dim mb-2 text-xs font-semibold">
                            {t("learn.rel.builder.max")}
                        </legend>
                        <div className="gm-inset inline-flex gap-0.5 rounded-full p-0.5">
                            {option(maxName, end.max === "one", t("learn.rel.builder.one"), () =>
                                setEnd({ ...end, max: "one" }),
                            )}
                            {option(maxName, end.max === "many", t("learn.rel.builder.many"), () =>
                                setEnd({ ...end, max: "many" }),
                            )}
                        </div>
                    </fieldset>
                </div>
                <div className="grid items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem]">
                    <div dir="ltr">
                        <svg
                            viewBox="0 -4 300 116"
                            className="mx-auto block h-auto w-full max-w-[26rem]"
                            aria-hidden="true"
                            focusable="false">
                            <line x1={10} x2={edge} y1={y} y2={y} strokeWidth={3} style={{ stroke: LINE }} />
                            <g transform={`translate(${edge} ${y}) scale(${SCALE}) translate(${-edge} ${-y})`}>
                                <EndMark
                                    at={at}
                                    end={end}
                                    notation="crow"
                                    stroke={LINE}
                                    strokeWidth={1.2}
                                    background="var(--color-gm-night)"
                                />
                            </g>
                            <rect
                                x={edge}
                                y={22}
                                width={76}
                                height={60}
                                rx={8}
                                strokeWidth={2}
                                style={{ fill: "var(--color-gm-deep)", stroke: "var(--color-gm-line)" }}
                            />
                            <text
                                x={edge + 38}
                                y={57}
                                textAnchor="middle"
                                style={{
                                    fill: "var(--color-gm-cyan)",
                                    fontFamily: "var(--font-code)",
                                    fontSize: 13,
                                    fontWeight: 600,
                                }}>
                                {t("learn.rel.builder.table")}
                            </text>
                            {[
                                { x: maxCenter, label: t("learn.rel.builder.partMax"), below: true },
                                { x: minCenter, label: t("learn.rel.builder.partMin"), below: false },
                            ].map(part => (
                                <g key={part.label}>
                                    <line
                                        x1={part.x}
                                        x2={part.x}
                                        y1={part.below ? 76 : 18}
                                        y2={part.below ? 88 : 28}
                                        strokeWidth={1.5}
                                        style={{ stroke: "var(--color-gm-ink-dim)" }}
                                    />
                                    <text
                                        x={part.x}
                                        y={part.below ? 104 : 12}
                                        textAnchor="middle"
                                        style={{
                                            fill: "var(--color-gm-ink-soft)",
                                            fontFamily: "var(--font-sans)",
                                            fontSize: 12,
                                        }}>
                                        {part.label}
                                    </text>
                                </g>
                            ))}
                        </svg>
                    </div>
                    <div className="text-center sm:text-start" aria-live="polite">
                        <p className="text-gm-cyan [font-family:var(--font-code)] text-3xl font-bold">
                            {rangeLabel(end)}
                        </p>
                        <p className="text-gm-ink mt-1 font-semibold">{t(`learn.rel.end.${endId(end)}`)}</p>
                        <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed">
                            {t(`learn.rel.example.${endId(end)}`)}
                        </p>
                    </div>
                </div>
            </div>
        </Figure>
    );
}

function EndsTable() {
    const { t } = useI18n();
    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("learn.rel.endsTable")}</span>
                </div>
                <table className="w-full text-sm">
                    <thead className="sr-only sm:not-sr-only">
                        <tr className="bg-gm-deep/50 text-gm-ink-dim border-gm-line border-b-2 text-xs">
                            <th scope="col" className="w-24 px-4 py-2 text-start font-semibold">
                                {t("learn.rel.col.symbol")}
                            </th>
                            <th scope="col" className="border-gm-rule w-20 border-s px-3 py-2 text-start font-semibold">
                                {t("learn.rel.col.range")}
                            </th>
                            <th scope="col" className="border-gm-rule border-s px-3 py-2 text-start font-semibold">
                                {t("learn.rel.col.meaning")}
                            </th>
                            <th
                                scope="col"
                                className="border-gm-rule hidden border-s px-3 py-2 text-start font-semibold md:table-cell">
                                {t("learn.rel.col.example")}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {ALL_ENDS.map(end => (
                            <tr key={endId(end)} className="border-gm-rule border-b last:border-b-0">
                                <td className="bg-gm-gutter px-3 py-2.5" dir="ltr">
                                    <svg viewBox="0 0 64 24" className="h-6 w-16" aria-hidden="true" focusable="false">
                                        <line x1={0} x2={56} y1={12} y2={12} strokeWidth={2} style={{ stroke: LINE }} />
                                        <line
                                            x1={57}
                                            x2={57}
                                            y1={2}
                                            y2={22}
                                            strokeWidth={3}
                                            style={{ stroke: "var(--color-gm-line)" }}
                                        />
                                        <EndMark
                                            at={{ x: 56, y: 12, dx: -1 }}
                                            end={end}
                                            notation="crow"
                                            stroke={LINE}
                                            background="var(--color-gm-gutter)"
                                        />
                                    </svg>
                                </td>
                                <td className="text-gm-cyan border-gm-rule border-s px-3 py-2.5 [font-family:var(--font-code)] font-semibold">
                                    {rangeLabel(end)}
                                </td>
                                <td className="text-gm-ink border-gm-rule border-s px-3 py-2.5">
                                    <span className="font-semibold">{t(`learn.rel.end.${endId(end)}`)}</span>
                                    <span className="text-gm-ink-soft mt-0.5 block text-[0.8125rem] md:hidden">
                                        {t(`learn.rel.example.${endId(end)}`)}
                                    </span>
                                </td>
                                <td className="text-gm-ink-soft border-gm-rule hidden border-s px-3 py-2.5 md:table-cell">
                                    {t(`learn.rel.example.${endId(end)}`)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Figure>
    );
}

// ── The quiz ─────────────────────────────────────────────────────────────────

export function CardinalityQuiz() {
    const { t } = useI18n();
    const base = useId();
    const [answers, setAnswers] = useState<QuizAnswers>({});
    const score = quizScore(answers);

    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">quiz</span>
                    <span className="sheet-title" />
                    <span className="sheet-meta" aria-live="polite">
                        {t("learn.quiz.score", { correct: score.correct, total: score.total })}
                    </span>
                </div>
                <ol>
                    {QUIZ.map((item, index) => {
                        const choice = answers[item.id];
                        const right = isCorrect(item, choice);
                        const pair = t(`learn.quiz.pair.${item.id}`);
                        return (
                            <li
                                key={item.id}
                                className={`border-gm-rule grid grid-cols-[2.5rem_minmax(0,1fr)] border-b last:border-b-0 ${choice ? (right ? "mark-mint" : "mark-coral") : ""}`}>
                                <span className="bg-gm-gutter border-gm-line text-gm-ink-dim flex justify-end border-e px-2.5 pt-4 [font-family:var(--font-code)] text-xs">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                <div className="px-4 py-3.5">
                                    <fieldset className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <legend className="sr-only">{t("learn.quiz.group", { pair })}</legend>
                                        <span className="text-gm-ink font-semibold" aria-hidden="true">
                                            {pair}
                                        </span>
                                        <span className="gm-inset inline-flex w-max gap-0.5 rounded-full p-0.5">
                                            {(["1:1", "1:n", "n:m"] as const).map(option => {
                                                const checked = choice === option;
                                                return (
                                                    <label
                                                        key={option}
                                                        className={`has-[:focus-visible]:outline-gm-cyan flex h-9 min-w-[3.25rem] cursor-pointer items-center justify-center rounded-full px-3 [font-family:var(--font-code)] text-sm font-bold transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                                                            checked
                                                                ? right
                                                                    ? "bg-gm-lime text-gm-void"
                                                                    : "bg-gm-coral text-gm-void"
                                                                : "text-gm-ink-soft hover:text-gm-ink"
                                                        }`}>
                                                        <input
                                                            type="radio"
                                                            name={`${base}-${item.id}`}
                                                            value={option}
                                                            checked={checked}
                                                            onChange={() =>
                                                                setAnswers({ ...answers, [item.id]: option })
                                                            }
                                                            className="sr-only"
                                                        />
                                                        {option}
                                                    </label>
                                                );
                                            })}
                                        </span>
                                    </fieldset>
                                    <p className="mt-2 min-h-[1.5rem] text-sm leading-relaxed" aria-live="polite">
                                        {choice &&
                                            (right ? (
                                                <span className="text-gm-ink flex items-start gap-2">
                                                    <Check
                                                        className="text-gm-lime mt-0.5 h-4 w-4 shrink-0"
                                                        strokeWidth={3}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        <span className="text-gm-lime font-semibold">
                                                            {t("learn.quiz.right")}
                                                        </span>{" "}
                                                        <RichText text={t(`learn.quiz.why.${item.id}`)} />
                                                    </span>
                                                </span>
                                            ) : (
                                                <span className="text-gm-ink flex items-start gap-2">
                                                    <X
                                                        className="text-gm-coral mt-0.5 h-4 w-4 shrink-0"
                                                        strokeWidth={3}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        <span className="text-gm-coral font-semibold">
                                                            {t("learn.quiz.wrong")}
                                                        </span>{" "}
                                                        <RichText text={t(`learn.quiz.hint.${item.id}`)} />
                                                    </span>
                                                </span>
                                            ))}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                <div className="bg-gm-gutter border-gm-line flex flex-wrap items-center gap-3 border-t-2 px-4 py-3">
                    <p
                        className={`text-sm font-semibold ${score.correct === score.total ? "text-gm-lime" : "text-gm-ink-soft"}`}>
                        {score.correct === score.total
                            ? t("learn.quiz.done")
                            : t("learn.quiz.score", { correct: score.correct, total: score.total })}
                    </p>
                    <button
                        type="button"
                        onClick={() => setAnswers({})}
                        disabled={score.answered === 0}
                        className="focus-visible:outline-gm-cyan border-gm-line text-gm-ink hover:border-gm-grape-hi ms-auto flex h-9 items-center gap-1.5 rounded-lg border-2 px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45">
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        {t("learn.quiz.reset")}
                    </button>
                </div>
            </div>
        </Figure>
    );
}

export function RelationshipsChapter() {
    const { t } = useI18n();
    return (
        <LearnShell slug="relationships" lede={t("learn.rel.lede")}>
            <Section title={t("learn.rel.kinds.title")}>
                <KindExplorer />
            </Section>
            <Section title={t("learn.rel.optional.title")}>
                <P text={t("learn.rel.optional.body")} />
            </Section>
            <Section title={t("learn.rel.crow.title")}>
                <P text={t("learn.rel.crow.body")} />
                <EndBuilder />
                <EndsTable />
                <P text={t("learn.rel.shortNote")} className="mt-6" />
            </Section>
            <Section title={t("learn.quiz.title")}>
                <TryHint text={t("learn.quiz.body")} />
                <CardinalityQuiz />
            </Section>
        </LearnShell>
    );
}
