"use client";

import { Check, TriangleAlert, Undo2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { resolvedLines, type ConflictBlock, type ConflictFile, type ConflictResolution } from "~/models/git/conflicts";
import { cn } from "~/lib/utils";

/**
 * A conflicted file, block by block. Text Git merged on its own reads quietly between the
 * conflicts; each conflict shows both sides next to each other — ours in grape (the branch you are
 * on), theirs in cyan (the line of history coming in), as everywhere else in the app — with a
 * button for each way out. A resolved block shows what it became and can be changed again.
 */
export function ConflictResolver({
    file,
    resolutions,
    onResolve,
}: {
    file: ConflictFile;
    resolutions: ReadonlyArray<ConflictResolution | null | undefined>;
    onResolve: (index: number, resolution: ConflictResolution | null) => void;
}) {
    return (
        <div className="gm-inset gm-scroll min-h-0 flex-1 overflow-auto py-2">
            {file.pieces.map((piece, i) =>
                piece.kind === "text" ? (
                    <CodeLines key={i} lines={piece.lines} className="text-gm-ink-dim px-3.5" />
                ) : (
                    <ConflictView
                        key={i}
                        block={piece.block}
                        total={file.conflicts.length}
                        resolution={resolutions[piece.block.index] ?? null}
                        onResolve={resolution => onResolve(piece.block.index, resolution)}
                    />
                ),
            )}
        </div>
    );
}

function CodeLines({ lines, className }: { lines: readonly string[]; className?: string }) {
    return (
        // Code reads left to right in every language, Persian included.
        <div className={cn("font-code text-xs leading-[1.65] sm:text-[0.8125rem]", className)} dir="ltr">
            {lines.map((line, i) => (
                <div key={i} className="min-w-max whitespace-pre">
                    {line === "" ? " " : line}
                </div>
            ))}
        </div>
    );
}

function ConflictView({
    block,
    total,
    resolution,
    onResolve,
}: {
    block: ConflictBlock;
    total: number;
    resolution: ConflictResolution | null;
    onResolve: (resolution: ConflictResolution | null) => void;
}) {
    const { t } = useLanguage();
    const label = t("conflict.label")
        .replace("{n}", String(block.index + 1))
        .replace("{total}", String(total));

    if (resolution) {
        const lines = resolvedLines(block, resolution);
        return (
            <div
                role="group"
                aria-label={label}
                className="border-gm-lime-edge motion-safe:animate-in motion-safe:fade-in-0 mx-2 my-2 overflow-hidden rounded-[0.9rem] border-2 bg-[color-mix(in_oklab,var(--color-gm-lime)_6%,var(--color-gm-void))] duration-200">
                <div className="flex flex-wrap items-center gap-2 px-3 py-1.5">
                    <span className="gm-chip border-gm-lime-edge text-gm-lime">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {t(`conflict.resolved.${resolution}`)}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => onResolve(null)} className="ms-auto h-8 px-2.5">
                        <Undo2 className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
                        {t("conflict.change")}
                    </Button>
                </div>
                {lines.length > 0 ? (
                    <CodeLines lines={lines} className="text-gm-ink gm-scroll overflow-x-auto px-3.5 pb-2" />
                ) : (
                    <p className="text-gm-ink-dim px-3.5 pb-2 text-xs italic">{t("conflict.removed")}</p>
                )}
            </div>
        );
    }

    return (
        <div
            role="group"
            aria-label={label}
            className="border-gm-coral-edge mx-2 my-2 overflow-hidden rounded-[0.9rem] border-2 bg-[color-mix(in_oklab,var(--color-gm-coral)_7%,var(--color-gm-void))]">
            <div className="flex flex-wrap items-center gap-2 px-3 pt-2.5">
                <span className="gm-chip border-gm-coral-edge text-gm-coral">
                    <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                    {label}
                </span>
            </div>
            <div className="grid gap-2 p-2 sm:grid-cols-2">
                <Side side="ours" label={block.oursLabel} lines={block.ours} />
                <Side side="theirs" label={block.theirsLabel} lines={block.theirs} />
            </div>
            {block.base && (
                <details className="group mx-2 mb-1">
                    <summary className="text-gm-ink-dim hover:text-gm-ink-soft focus-visible:outline-gm-cyan cursor-pointer rounded-md px-1 py-1 text-xs font-semibold focus-visible:outline-3">
                        {t("conflict.base")}
                        {block.baseLabel && <span className="font-code ms-1.5 font-normal">{block.baseLabel}</span>}
                    </summary>
                    <div className="border-gm-line bg-gm-void mt-1 overflow-hidden rounded-[0.7rem] border-2 py-1.5">
                        <SideLines lines={block.base} />
                    </div>
                </details>
            )}
            <div className="flex flex-wrap gap-2 px-2 pt-1 pb-3">
                <Button variant="secondary" size="sm" onClick={() => onResolve("ours")}>
                    {t("conflict.useOurs")}
                </Button>
                <Button variant="feature" size="sm" onClick={() => onResolve("theirs")}>
                    {t("conflict.useTheirs")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => onResolve("both")}>
                    {t("conflict.useBoth")}
                </Button>
            </div>
        </div>
    );
}

function Side({ side, label, lines }: { side: "ours" | "theirs"; label: string; lines: readonly string[] }) {
    const { t } = useLanguage();
    const ours = side === "ours";
    return (
        <div
            className={cn(
                "bg-gm-void flex min-w-0 flex-col overflow-hidden rounded-[0.7rem] border-2",
                ours ? "border-gm-grape-edge" : "border-gm-cyan-edge",
            )}>
            <div
                className={cn(
                    "flex min-w-0 items-center gap-2 px-2.5 py-1 text-xs font-semibold",
                    ours ? "bg-gm-grape text-gm-ink" : "bg-gm-cyan text-gm-void",
                )}>
                <span>{t(ours ? "conflict.ours" : "conflict.theirs")}</span>
                {label && (
                    <span className="font-code min-w-0 truncate font-normal" dir="ltr" title={label}>
                        {label}
                    </span>
                )}
            </div>
            <div className="flex-1 py-1.5">
                {lines.length > 0 ? (
                    <SideLines lines={lines} />
                ) : (
                    <p className="text-gm-ink-dim px-2.5 text-xs italic">{t("conflict.emptySide")}</p>
                )}
            </div>
        </div>
    );
}

function SideLines({ lines }: { lines: readonly string[] }) {
    return <CodeLines lines={lines} className="text-gm-ink gm-scroll overflow-x-auto px-2.5" />;
}
