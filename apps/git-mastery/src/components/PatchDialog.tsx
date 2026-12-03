"use client";

import { useCallback, useId, useMemo, useRef, useState } from "react";
import { Check, FileMinus, FilePlus, FileText, Scissors, Undo2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { hunkHeader } from "~/models/git/diff";
import {
    answersFor,
    splitHunk,
    splittableInto,
    type DialogHunk,
    type FilePatch,
    type HunkDecision,
    type PatchAnswer,
    type PatchHunk,
    type PatchModeId,
} from "~/models/git/patch";
import type { PatchSession } from "~/models/GitRepository";
import { cn } from "~/lib/utils";

/**
 * The hunk picker: `git add -p` (and `git reset -p`, `git restore -p`) as a dialog.
 *
 * In a terminal Git shows one hunk at a time and waits for a key. Here every hunk is on screen at
 * once and can be decided in any order, with the same keys (y, n, s) for anyone who wants to learn
 * them. Confirming turns the decisions into the keystrokes a terminal session would have taken, and
 * the terminal prints that session — so what the player sees afterwards is real `git add -p` output.
 */

/** One hunk of a file as the dialog holds it: decided as a whole, or split into its parts. */
type HunkState = { decision: HunkDecision; parts: HunkDecision[] | null };

/** A hunk on screen: a whole hunk, or one part of a split one. */
type Leaf = {
    id: string;
    file: number;
    hunk: number;
    part: number | null;
    patch: PatchHunk | null;
    decision: HunkDecision;
};

function initialState(files: FilePatch[]): HunkState[][] {
    // An empty file being added or removed has no hunk; Git asks about the file as a whole.
    return files.map(file =>
        (file.hunks.length === 0 ? [null] : file.hunks).map(() => ({ decision: "undecided", parts: null })),
    );
}

/** Each session gets a fresh picker, so nothing decided in one leaks into the next. */
const sessionKeys = new WeakMap<PatchSession, number>();
let nextSessionKey = 0;
function keyOf(session: PatchSession): number {
    let key = sessionKeys.get(session);
    if (key === undefined) {
        key = nextSessionKey++;
        sessionKeys.set(session, key);
    }
    return key;
}

/** Which session the picker answers. The game's by default; the exam passes its own task's. */
export interface PatchDialogController {
    session: PatchSession | null;
    finish: (answers: PatchAnswer[]) => void;
}

export function PatchDialog({ controller }: { controller?: PatchDialogController }) {
    const game = useGameContext();
    const patchSession = controller ? controller.session : game.patchSession;
    const finishPatchSession = controller?.finish ?? game.finishPatchSession;

    // Keep showing the last session while the dialog animates out.
    const lastSession = useRef<PatchSession | null>(null);
    if (patchSession) lastSession.current = patchSession;
    const session = patchSession ?? lastSession.current;

    return (
        <Dialog
            open={patchSession !== null}
            onOpenChange={open => {
                // Closing without confirming is pressing q at the first prompt: nothing changes.
                if (!open) finishPatchSession(["q"]);
            }}>
            {session && <HunkPicker key={keyOf(session)} session={session} onConfirm={finishPatchSession} />}
        </Dialog>
    );
}

function HunkPicker({
    session,
    onConfirm,
}: {
    session: PatchSession;
    onConfirm: (answers: ReturnType<typeof answersFor>) => void;
}) {
    const { t } = useLanguage();
    const mode = session.mode;
    const [state, setState] = useState<HunkState[][]>(() => initialState(session.files));
    const cards = useRef(new Map<string, HTMLDivElement>());

    // Every hunk on screen, in the order Git would ask about them.
    const leaves = useMemo(() => {
        const out: Leaf[] = [];
        session.files.forEach((file, f) => {
            state[f]!.forEach((hunk, h) => {
                const patch = file.hunks[h] ?? null;
                if (hunk.parts && patch) {
                    splitHunk(patch).forEach((part, p) =>
                        out.push({
                            id: `${f}:${h}:${p}`,
                            file: f,
                            hunk: h,
                            part: p,
                            patch: part,
                            decision: hunk.parts![p]!,
                        }),
                    );
                } else {
                    out.push({ id: `${f}:${h}`, file: f, hunk: h, part: null, patch, decision: hunk.decision });
                }
            });
        });
        return out;
    }, [session.files, state]);

    const chosen = leaves.filter(leaf => leaf.decision === "use").length;

    const focusLeaf = useCallback((id: string | undefined) => {
        if (!id) return;
        // After the state update has rendered the card (a split creates new ones).
        requestAnimationFrame(() => cards.current.get(id)?.focus());
    }, []);

    const decide = (leaf: Leaf, decision: HunkDecision, advance: boolean) => {
        setState(prev =>
            prev.map((file, f) =>
                f !== leaf.file
                    ? file
                    : file.map((hunk, h) => {
                          if (h !== leaf.hunk) return hunk;
                          if (leaf.part === null || !hunk.parts) return { ...hunk, decision };
                          return { ...hunk, parts: hunk.parts.map((d, p) => (p === leaf.part ? decision : d)) };
                      }),
            ),
        );
        if (advance) focusLeaf(leaves[leaves.findIndex(l => l.id === leaf.id) + 1]?.id);
    };

    const split = (leaf: Leaf) => {
        if (!leaf.patch || leaf.part !== null || splittableInto(leaf.patch) < 2) return;
        const parts = splitHunk(leaf.patch).map(() => leaf.decision);
        setState(prev =>
            prev.map((file, f) =>
                f !== leaf.file ? file : file.map((hunk, h) => (h === leaf.hunk ? { ...hunk, parts } : hunk)),
            ),
        );
        focusLeaf(`${leaf.file}:${leaf.hunk}:0`);
    };

    const join = (leaf: Leaf) => {
        setState(prev =>
            prev.map((file, f) =>
                f !== leaf.file
                    ? file
                    : file.map((hunk, h) => {
                          if (h !== leaf.hunk || !hunk.parts) return hunk;
                          // The parts agree: keep that. Otherwise the whole hunk is undecided again.
                          const same = hunk.parts.every(d => d === hunk.parts![0]);
                          return { decision: same ? hunk.parts[0]! : "undecided", parts: null };
                      }),
            ),
        );
        focusLeaf(`${leaf.file}:${leaf.hunk}`);
    };

    const decideFile = (file: number, decision: HunkDecision) => {
        setState(prev =>
            prev.map((hunks, f) =>
                f !== file
                    ? hunks
                    : hunks.map(h => ({ decision, parts: h.parts ? h.parts.map(() => decision) : null })),
            ),
        );
    };

    const confirm = () => {
        const decisions: DialogHunk[][] = state.map(file =>
            file.map(hunk => (hunk.parts ? [...hunk.parts] : hunk.decision)),
        );
        onConfirm(answersFor(decisions));
    };

    const onCardKey = (event: React.KeyboardEvent, leaf: Leaf) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const index = leaves.findIndex(l => l.id === leaf.id);
        const key = event.key;
        if (key === "y") decide(leaf, "use", true);
        else if (key === "n") decide(leaf, "skip", true);
        else if (key === "s") split(leaf);
        else if (key === "j" || key === "ArrowDown") focusLeaf(leaves[index + 1]?.id);
        else if (key === "k" || key === "ArrowUp") focusLeaf(leaves[index - 1]?.id);
        else return;
        event.preventDefault();
    };

    const useLabel = t(`patch.use.${mode}`);
    const discard = mode === "restore";

    return (
        <DialogContent
            className="gap-0 sm:max-w-3xl"
            // Decisions are easy to lose to a stray click beside the dialog; Esc and × still close it.
            onPointerDownOutside={event => event.preventDefault()}
            onOpenAutoFocus={event => {
                event.preventDefault();
                focusLeaf(leaves[0]?.id);
            }}>
            <DialogHeader className="shrink-0">
                <DialogTitle className="text-balance">{t(`patch.title.${mode}`)}</DialogTitle>
                <DialogDescription className="text-pretty">
                    <code className="font-code bg-gm-deep text-gm-ink me-2 rounded-[0.4rem] px-1.5 py-0.5 text-[0.8125rem]">
                        {session.command}
                    </code>
                    {t(`patch.intro.${mode}`)}
                </DialogDescription>
            </DialogHeader>

            {/* Padded so the focus ring of the first and last hunk is never cut off by the scroll edge. */}
            <div className="gm-scroll -mx-2 mt-3 min-h-0 flex-1 scroll-py-3 overflow-y-auto px-2 py-2">
                <div className="flex flex-col gap-6">
                    {session.files.map((file, f) => (
                        <FileSection
                            key={file.path}
                            file={file}
                            leaves={leaves.filter(leaf => leaf.file === f)}
                            onAll={() => decideFile(f, "use")}
                            onNone={() => decideFile(f, "skip")}
                            renderLeaf={(leaf, position, total) => (
                                <HunkCard
                                    key={leaf.id}
                                    leaf={leaf}
                                    position={position}
                                    total={total}
                                    path={file.path}
                                    kind={file.kind}
                                    mode={mode}
                                    useLabel={useLabel}
                                    registerCard={element => {
                                        if (element) cards.current.set(leaf.id, element);
                                        else cards.current.delete(leaf.id);
                                    }}
                                    onKeyDown={event => onCardKey(event, leaf)}
                                    onDecide={decision => decide(leaf, decision, false)}
                                    onSplit={() => split(leaf)}
                                    onJoin={() => join(leaf)}
                                    partsTotal={
                                        leaf.part === null
                                            ? 0
                                            : leaves.filter(l => l.file === leaf.file && l.hunk === leaf.hunk).length
                                    }
                                />
                            )}
                        />
                    ))}
                </div>
            </div>

            <DialogFooter className="mt-5 shrink-0 gap-3 sm:justify-between">
                {/* On a phone the footer stacks bottom-up; the count still reads first, above the buttons. */}
                <div className="order-last flex min-w-0 flex-col gap-1 sm:order-none">
                    <p className="text-gm-ink-soft text-sm font-semibold" aria-live="polite">
                        {t("patch.summary")
                            .replace("{selected}", String(chosen))
                            .replace("{total}", String(leaves.length))}
                    </p>
                    <p className="text-gm-ink-dim hidden items-center gap-1.5 text-xs md:flex">
                        {t("patch.keyboard")}
                        <Kbd>y</Kbd> {useLabel}
                        <Kbd>n</Kbd> {t("patch.skip")}
                        <Kbd>s</Kbd> {t("patch.split")}
                    </p>
                </div>
                <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                    <Button variant="outline" onClick={() => onConfirm(["q"])} className="w-full sm:w-auto">
                        {t("patch.cancel")}
                    </Button>
                    <Button
                        variant={discard ? "destructive" : "default"}
                        onClick={confirm}
                        disabled={chosen === 0}
                        className="w-full sm:w-auto">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {t(`patch.apply.${mode}`)}
                    </Button>
                </div>
            </DialogFooter>
        </DialogContent>
    );
}

function Kbd({ children }: { children: React.ReactNode }) {
    return (
        <kbd className="font-code border-gm-line bg-gm-void text-gm-ink-soft inline-flex h-5 min-w-5 items-center justify-center rounded-[0.35rem] border-2 px-1 text-[0.6875rem] leading-none">
            {children}
        </kbd>
    );
}

function FileSection({
    file,
    leaves,
    onAll,
    onNone,
    renderLeaf,
}: {
    file: FilePatch;
    leaves: Leaf[];
    onAll: () => void;
    onNone: () => void;
    renderLeaf: (leaf: Leaf, position: number, total: number) => React.ReactNode;
}) {
    const { t } = useLanguage();
    const chosen = leaves.filter(leaf => leaf.decision === "use").length;
    const Icon = file.kind === "added" ? FilePlus : file.kind === "deleted" ? FileMinus : FileText;
    const headingId = useId();

    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3 id={headingId} className="flex min-w-0 items-center gap-2">
                    <Icon className="text-gm-ink-dim h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="font-code text-gm-ink truncate text-sm font-semibold" dir="ltr">
                        {file.path}
                    </span>
                </h3>
                {file.kind !== "modified" && (
                    <span
                        className={cn(
                            "gm-chip",
                            file.kind === "added"
                                ? "border-gm-lime-edge text-gm-lime"
                                : "border-gm-coral-edge text-gm-coral",
                        )}>
                        {t(file.kind === "added" ? "patch.newFile" : "patch.deletedFile")}
                    </span>
                )}
                <span className="text-gm-ink-dim font-code text-xs tabular-nums">
                    {chosen}/{leaves.length}
                </span>
                {leaves.length > 1 && (
                    <div className="ms-auto flex gap-1">
                        <Button variant="ghost" size="sm" onClick={onAll} className="h-8 px-2.5">
                            {t("patch.all")}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={onNone} className="h-8 px-2.5">
                            {t("patch.none")}
                        </Button>
                    </div>
                )}
            </div>
            <ol className="flex flex-col gap-3">
                {leaves.map((leaf, i) => (
                    <li key={leaf.id}>{renderLeaf(leaf, i + 1, leaves.length)}</li>
                ))}
            </ol>
        </section>
    );
}

function HunkCard({
    leaf,
    position,
    total,
    path,
    kind,
    mode,
    useLabel,
    partsTotal,
    registerCard,
    onKeyDown,
    onDecide,
    onSplit,
    onJoin,
}: {
    leaf: Leaf;
    position: number;
    total: number;
    path: string;
    kind: FilePatch["kind"];
    mode: PatchModeId;
    useLabel: string;
    partsTotal: number;
    registerCard: (element: HTMLDivElement | null) => void;
    onKeyDown: (event: React.KeyboardEvent) => void;
    onDecide: (decision: HunkDecision) => void;
    onSplit: () => void;
    onJoin: () => void;
}) {
    const { t } = useLanguage();
    const used = leaf.decision === "use";
    const skipped = leaf.decision === "skip";
    const discard = mode === "restore";
    const canSplit = leaf.part === null && leaf.patch !== null && splittableInto(leaf.patch) > 1;

    return (
        <div
            ref={registerCard}
            tabIndex={0}
            role="group"
            aria-label={t("patch.hunkLabel")
                .replace("{n}", String(position))
                .replace("{total}", String(total))
                .replace("{file}", path)}
            onKeyDown={onKeyDown}
            className={cn(
                "gm-inset focus-visible:outline-gm-cyan overflow-hidden transition-[border-color,opacity] duration-200 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                used && (discard ? "border-gm-coral-edge" : "border-gm-lime-edge"),
            )}>
            <div
                className={cn(
                    "border-gm-line flex flex-wrap items-center gap-x-3 gap-y-2 border-b-2 px-3 py-2 transition-colors duration-200",
                    used
                        ? discard
                            ? "bg-[color-mix(in_oklab,var(--color-gm-coral)_12%,var(--color-gm-void))]"
                            : "bg-[color-mix(in_oklab,var(--color-gm-lime)_10%,var(--color-gm-void))]"
                        : "bg-gm-night",
                )}>
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {leaf.patch ? (
                        <code className="font-code text-gm-ink-soft truncate text-xs font-semibold" dir="ltr">
                            {hunkHeader(leaf.patch)}
                        </code>
                    ) : (
                        <span className="text-gm-ink-soft text-xs font-semibold">
                            {t(kind === "deleted" ? "patch.emptyDeleted" : "patch.emptyAdded")}
                        </span>
                    )}
                    {leaf.part !== null && (
                        <span className="gm-chip border-gm-line text-gm-ink-soft">
                            <Scissors className="h-3 w-3" aria-hidden="true" />
                            {t("patch.part")
                                .replace("{n}", String(leaf.part + 1))
                                .replace("{total}", String(partsTotal))}
                        </span>
                    )}
                </div>

                <div className="ms-auto flex flex-wrap items-center gap-2">
                    {canSplit && (
                        <Button variant="ghost" size="sm" onClick={onSplit} className="h-8 px-2.5">
                            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("patch.split")}
                            <Kbd>s</Kbd>
                        </Button>
                    )}
                    {leaf.part === 0 && (
                        <Button variant="ghost" size="sm" onClick={onJoin} className="h-8 px-2.5">
                            <Undo2 className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
                            {t("patch.join")}
                        </Button>
                    )}
                    <div
                        className="border-gm-line bg-gm-void flex rounded-[0.8rem] border-2 p-0.5"
                        role="group"
                        aria-label={t("patch.decision")}>
                        <Segment
                            pressed={used}
                            onClick={() => onDecide(used ? "undecided" : "use")}
                            tone={discard ? "danger" : "success"}>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {useLabel}
                            <span className="hidden sm:inline">
                                <Kbd>y</Kbd>
                            </span>
                        </Segment>
                        <Segment
                            pressed={skipped}
                            onClick={() => onDecide(skipped ? "undecided" : "skip")}
                            tone="neutral">
                            {t("patch.skip")}
                            <span className="hidden sm:inline">
                                <Kbd>n</Kbd>
                            </span>
                        </Segment>
                    </div>
                </div>
            </div>

            {leaf.patch && (
                <div
                    className={cn(
                        "gm-scroll font-code overflow-x-auto py-2 text-xs leading-[1.65] transition-opacity duration-200 sm:text-[0.8125rem]",
                        skipped && "opacity-55",
                    )}
                    dir="ltr">
                    {leaf.patch.lines.map((line, i) => (
                        <div key={i}>
                            <div
                                className={cn(
                                    "flex min-w-max px-3 whitespace-pre",
                                    line.type === "+" &&
                                        "text-gm-lime bg-[color-mix(in_oklab,var(--color-gm-lime)_11%,transparent)]",
                                    line.type === "-" &&
                                        "text-gm-coral bg-[color-mix(in_oklab,var(--color-gm-coral)_13%,transparent)]",
                                    line.type === " " && "text-gm-ink-dim",
                                )}>
                                <span className="w-5 shrink-0 select-none" aria-hidden={line.type === " "}>
                                    {line.type}
                                </span>
                                <span>{line.text === "" ? " " : line.text}</span>
                            </div>
                            {line.noNewline && (
                                <div className="text-gm-ink-dim px-3 opacity-70">\ No newline at end of file</div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function Segment({
    pressed,
    onClick,
    tone,
    children,
}: {
    pressed: boolean;
    onClick: () => void;
    tone: "success" | "danger" | "neutral";
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={cn(
                "focus-visible:outline-gm-cyan inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[0.6rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                !pressed && "text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink",
                pressed && tone === "success" && "bg-gm-lime text-gm-void",
                pressed && tone === "danger" && "bg-gm-coral text-gm-void",
                pressed && tone === "neutral" && "bg-gm-deep text-gm-ink",
            )}>
            {children}
        </button>
    );
}
