"use client";

import { MousePointerClick } from "lucide-react";
import { Fragment, useId, type ReactNode } from "react";

import { RichText } from "~/components/RichText";

/**
 * The building blocks of the Basics pages, in the "Datenblatt" language: sheets with a header row,
 * chapter sections, prose, and SQL shown the way the console shows it.
 */

interface SheetProps {
    /** The table-name tab, in amber mono. */
    tab: ReactNode;
    title?: ReactNode;
    /** Cells at the end of the header row. */
    meta?: ReactNode[];
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    /** Labels the sheet as a region, for sheets that hold a control. */
    label?: string;
}

export function Sheet({ tab, title, meta = [], children, className = "", bodyClassName = "", label }: SheetProps) {
    return (
        <div className={`sheet ${className}`} role={label ? "group" : undefined} aria-label={label}>
            <div className="sheet-head">
                <span className="sheet-tab">{tab}</span>
                <span className="sheet-title">{title}</span>
                {meta.map((cell, index) => (
                    <span key={index} className="sheet-meta">
                        {cell}
                    </span>
                ))}
            </div>
            <div className={bodyClassName}>{children}</div>
        </div>
    );
}

/** A chapter section with its heading. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
    const id = useId();
    return (
        <section aria-labelledby={id} className="mt-14 first:mt-0">
            <h2
                id={id}
                className="font-display text-gm-ink text-[clamp(1.3rem,3.2vw,1.7rem)] leading-[1.08] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                {title}
            </h2>
            <div className="mt-4">{children}</div>
        </section>
    );
}

export function SubHeading({ children }: { children: ReactNode }) {
    return <h3 className="text-gm-ink mt-8 text-lg font-semibold">{children}</h3>;
}

/** A paragraph of chapter text; `backticks` become code. */
export function P({ text, className = "" }: { text: string; className?: string }) {
    return (
        <p
            className={`text-gm-ink-soft mt-3 max-w-[62ch] text-base leading-relaxed text-pretty first:mt-0 sm:text-[1.0625rem] ${className}`}>
            <RichText text={text} />
        </p>
    );
}

export function Bullets({ items }: { items: string[] }) {
    return (
        <ul className="text-gm-ink-soft mt-3 max-w-[62ch] space-y-2 text-base leading-relaxed sm:text-[1.0625rem]">
            {items.map(item => (
                <li key={item} className="flex gap-3">
                    <span className="bg-gm-cyan mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-[2px]" aria-hidden="true" />
                    <span>
                        <RichText text={item} />
                    </span>
                </li>
            ))}
        </ul>
    );
}

/** What to do with the piece below: one line with a pointer. */
export function TryHint({ text }: { text: string }) {
    return (
        <p className="text-gm-ink mt-5 flex max-w-[62ch] items-start gap-2.5 text-sm leading-relaxed font-medium">
            <MousePointerClick className="text-gm-cyan mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
                <RichText text={text} />
            </span>
        </p>
    );
}

/** An interactive piece with its caption. The caption also carries the text alternative. */
export function Figure({
    children,
    caption,
    className = "",
}: {
    children: ReactNode;
    caption?: ReactNode;
    className?: string;
}) {
    return (
        <figure className={`mt-4 min-w-0 ${className}`}>
            {children}
            {caption && (
                <figcaption className="text-gm-ink-dim mt-2.5 max-w-[68ch] text-[0.8125rem] leading-relaxed">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}

const KEYWORDS = new Set([
    "SELECT",
    "FROM",
    "WHERE",
    "JOIN",
    "INNER",
    "LEFT",
    "RIGHT",
    "FULL",
    "OUTER",
    "CROSS",
    "ON",
    "AS",
    "AND",
    "INSERT",
    "INTO",
    "VALUES",
    "INTEGER",
    "TEXT",
    "NOT",
    "NULL",
    "REFERENCES",
]);

/** SQL in the console's colours: keywords amber, strings and numbers gold. */
export function Sql({ code }: { code: string }) {
    return (
        <>
            {code.split(/('[^']*'|\b\w+\b)/g).map((part, index) => {
                if (KEYWORDS.has(part)) {
                    return (
                        <span key={index} className="text-gm-cyan">
                            {part}
                        </span>
                    );
                }
                if (/^'.*'$/.test(part) || /^\d+$/.test(part)) {
                    return (
                        <span key={index} className="text-gm-gold">
                            {part}
                        </span>
                    );
                }
                return <Fragment key={index}>{part}</Fragment>;
            })}
        </>
    );
}

export function SqlBlock({ code, className = "" }: { code: string; className?: string }) {
    return (
        <pre
            className={`bg-gm-void text-gm-ink gm-scroll overflow-x-auto px-4 py-3 [font-family:var(--font-code)] text-[0.8125rem] leading-relaxed ${className}`}>
            <code>
                <Sql code={code} />
            </code>
        </pre>
    );
}
