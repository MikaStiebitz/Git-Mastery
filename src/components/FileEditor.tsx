"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { useGameContext } from "~/contexts/GameContext";
import type { GitRepository } from "~/models/GitRepository";
import { useLanguage } from "~/contexts/LanguageContext";
import { Check, Save, TriangleAlert } from "lucide-react";
import { CodeField } from "./editor/CodeField";
import { ConflictResolver } from "./editor/ConflictResolver";
import { applyResolutions, parseConflicts, type ConflictResolution } from "~/models/git/conflicts";
import { cn } from "~/lib/utils";

/**
 * Where the editor's saves go and which repository it shows paths for. The game's current level
 * by default; the exam hands in its own task, which no save may leak out of.
 */
export interface FileEditorTarget {
    save: (fileName: string, content: string) => void;
    resolveMergetool: (fileName: string, content: string) => void;
    abortMergetool: (fileName: string) => void;
    repository: GitRepository;
}

interface FileEditorProps {
    isOpen: boolean;
    onClose: () => void;
    fileName: string;
    initialContent?: string;
    /** Opened by `git mergetool`: saving marks the file resolved, so it needs every conflict gone. */
    mergetool?: boolean;
    target?: FileEditorTarget;
}

type View = "resolve" | "text";

export function FileEditor({
    isOpen,
    onClose,
    fileName,
    initialContent = "",
    mergetool = false,
    target,
}: FileEditorProps) {
    const game = useGameContext();
    const handleFileEdit = target?.save ?? game.handleFileEdit;
    const resolveMergetoolFile = target?.resolveMergetool ?? game.resolveMergetoolFile;
    const abortMergetool = target?.abortMergetool ?? game.abortMergetool;
    const gitRepository = target?.repository ?? game.gitRepository;
    const { t } = useLanguage();
    const [content, setContent] = useState(initialContent);
    const [isDirty, setIsDirty] = useState(false);

    // A file with conflict markers opens on its conflicts; the plain text stays one tab away.
    const startsConflicted = useMemo(() => parseConflicts(initialContent).conflicts.length > 0, [initialContent]);
    const [view, setView] = useState<View>(startsConflicted ? "resolve" : "text");
    // The conflicts as they were when the conflict view last read the text, and what was picked
    // for each; the text is always those picks applied, so both views show the same file.
    const [conflictBase, setConflictBase] = useState(() => parseConflicts(initialContent));
    const [resolutions, setResolutions] = useState<(ConflictResolution | null)[]>([]);
    const [editedAsText, setEditedAsText] = useState(false);

    // Start fresh every time the editor opens, even on the same file with the same text: what was
    // picked or typed before and then cancelled is gone.
    useEffect(() => {
        if (!isOpen) return;
        setContent(initialContent);
        setIsDirty(false);
        const parsed = parseConflicts(initialContent);
        setConflictBase(parsed);
        setResolutions([]);
        setEditedAsText(false);
        setView(parsed.conflicts.length > 0 ? "resolve" : "text");
    }, [isOpen, initialContent, fileName]);

    const openConflicts = useMemo(() => parseConflicts(content).conflicts.length, [content]);
    const blocked = mergetool && openConflicts > 0;

    // Saving always counts, even unchanged: closing a file Git opened (the `git rebase -i` todo
    // list) is what lets Git carry on.
    const handleSave = useCallback(() => {
        if (mergetool) {
            if (openConflicts > 0) return;
            onClose();
            resolveMergetoolFile(fileName, content);
            return;
        }
        handleFileEdit(fileName, content);
        onClose();
    }, [mergetool, openConflicts, onClose, resolveMergetoolFile, content, handleFileEdit, fileName]);

    const handleContentChange = useCallback((next: string) => {
        setContent(next);
        setIsDirty(true);
        setEditedAsText(true);
    }, []);

    const handleResolve = useCallback(
        (index: number, resolution: ConflictResolution | null) => {
            const next = [...resolutions];
            next[index] = resolution;
            setResolutions(next);
            setContent(applyResolutions(conflictBase, next));
            setIsDirty(true);
        },
        [resolutions, conflictBase],
    );

    const showView = useCallback(
        (next: View) => {
            // Text edited by hand is the new truth: read its conflicts afresh.
            if (next === "resolve" && editedAsText) {
                setConflictBase(parseConflicts(content));
                setResolutions([]);
                setEditedAsText(false);
            }
            setView(next);
        },
        [editedAsText, content],
    );

    const handleCancel = useCallback(() => {
        if (isDirty && !window.confirm(t("editor.unsavedChanges"))) {
            return;
        }
        onClose();
        // Closing the merge tool without saving: mergetool reports the merge as failed.
        if (mergetool) abortMergetool(fileName);
    }, [isDirty, onClose, t, mergetool, abortMergetool, fileName]);

    // Check if device is likely mobile - memoized for performance
    const isMobileDevice = useCallback(() => {
        if (typeof window !== "undefined") {
            return (
                /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                window.innerWidth <= 768
            );
        }
        return false;
    }, []);

    // Ctrl+Enter or Cmd+Enter saves, from anywhere in the dialog. Escape needs nothing here: the
    // dialog itself turns it into a cancel (onOpenChange), and handling it twice asked twice.
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleSave();
            }
        },
        [handleSave],
    );

    const conflicted = startsConflicted || conflictBase.conflicts.length > 0;
    // Counted from the text as it is now, so edits made by hand count as much as the buttons do.
    const conflictTotal = Math.max(conflictBase.conflicts.length, openConflicts);
    const repoPath = gitRepository.toRepoPath(fileName) ?? fileName;

    return (
        <Dialog open={isOpen} onOpenChange={handleCancel}>
            <DialogContent
                // The dialog only takes focus as a starting point for Tab; it is not a control, so it
                // draws no ring of its own.
                className="h-[88svh] focus-visible:outline-none sm:max-w-4xl"
                onKeyDown={handleKeyDown}
                // Only a conflict has a description; without one, say so, or Radix warns about it.
                {...(conflicted ? {} : { "aria-describedby": undefined })}
                onOpenAutoFocus={event => {
                    // The conflict view starts on the dialog itself rather than lighting up its first
                    // tab; Tab goes on from there. The text view focuses its editor (CodeField).
                    if (startsConflicted) {
                        event.preventDefault();
                        (event.currentTarget as HTMLElement | null)?.focus();
                    }
                }}>
                <DialogHeader className="shrink-0">
                    <DialogTitle className="flex flex-wrap items-center gap-2 text-base sm:text-lg">
                        <span className="font-code min-w-0 truncate" title={fileName}>
                            {fileName}
                        </span>
                        {conflicted &&
                            (openConflicts > 0 ? (
                                <span className="gm-chip border-gm-coral-edge text-gm-coral font-sans">
                                    <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                                    {t("conflict.open").replace("{count}", String(openConflicts))}
                                </span>
                            ) : (
                                <span className="gm-chip border-gm-lime-edge text-gm-lime font-sans">
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    {t("conflict.allResolved")}
                                </span>
                            ))}
                        {isDirty && (
                            <span className="gm-chip border-gm-coral-edge text-gm-coral font-sans">
                                {t("editor.unsaved")}
                            </span>
                        )}
                    </DialogTitle>
                    {conflicted && (
                        <DialogDescription className="text-pretty">
                            {mergetool && (
                                <code className="font-code bg-gm-deep text-gm-ink me-2 rounded-[0.4rem] px-1.5 py-0.5 text-[0.8125rem]">
                                    git mergetool
                                </code>
                            )}
                            {t(mergetool ? "conflict.introMergetool" : "conflict.intro")}
                        </DialogDescription>
                    )}
                </DialogHeader>

                <div className="mt-4 flex min-h-0 flex-1 flex-col gap-2">
                    {conflicted ? (
                        <div
                            role="tablist"
                            aria-label={t("conflict.views")}
                            className="border-gm-line bg-gm-void flex self-start rounded-[0.8rem] border-2 p-0.5">
                            <ViewTab selected={view === "resolve"} onSelect={() => showView("resolve")}>
                                {t("conflict.viewResolve")}
                            </ViewTab>
                            <ViewTab selected={view === "text"} onSelect={() => showView("text")}>
                                {t("conflict.viewText")}
                            </ViewTab>
                        </div>
                    ) : (
                        <p className="text-gm-ink-dim text-xs font-semibold">{t("editor.fileContent")}</p>
                    )}
                    {conflicted && view === "resolve" ? (
                        conflictBase.conflicts.length > 0 ? (
                            <ConflictResolver file={conflictBase} resolutions={resolutions} onResolve={handleResolve} />
                        ) : (
                            <div className="gm-inset text-gm-ink-soft flex min-h-0 flex-1 items-center justify-center p-6 text-center text-sm">
                                {t("conflict.noneLeft")}
                            </div>
                        )
                    ) : (
                        <CodeField
                            value={content}
                            onValueChange={handleContentChange}
                            fileName={fileName}
                            autoFocus={!isMobileDevice()}
                        />
                    )}
                </div>

                <DialogFooter className="shrink-0 sm:justify-between">
                    {conflicted ? (
                        <p
                            className={cn(
                                // Above the stacked buttons on a phone, beside them from sm up.
                                "order-last text-xs font-semibold text-pretty sm:order-none",
                                openConflicts > 0 ? "text-gm-ink-dim" : "text-gm-lime",
                            )}
                            aria-live="polite">
                            {openConflicts > 0 ? (
                                t(mergetool ? "conflict.resolveToContinue" : "conflict.progress")
                                    .replace("{resolved}", String(conflictTotal - openConflicts))
                                    .replace("{total}", String(conflictTotal))
                            ) : mergetool ? (
                                t("conflict.mergetoolStages")
                            ) : (
                                <>
                                    {t("conflict.nextStep")}{" "}
                                    <code className="font-code bg-gm-deep text-gm-ink rounded-[0.4rem] px-1.5 py-0.5 whitespace-nowrap">
                                        git add {repoPath}
                                    </code>
                                </>
                            )}
                        </p>
                    ) : (
                        <p className="font-code text-gm-ink-dim hidden text-xs md:block">{t("editor.escToCancel")}</p>
                    )}
                    <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                        <Button variant="outline" onClick={handleCancel} className="w-full sm:w-auto">
                            {t("editor.cancel")}
                        </Button>
                        <Button onClick={handleSave} disabled={blocked} className="w-full sm:w-auto">
                            {mergetool ? (
                                <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                                <Save className="h-4 w-4" aria-hidden="true" />
                            )}
                            {t(mergetool ? "conflict.saveResolved" : "editor.save")}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ViewTab({
    selected,
    onSelect,
    children,
}: {
    selected: boolean;
    onSelect: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={onSelect}
            className={cn(
                "focus-visible:outline-gm-cyan inline-flex h-8 cursor-pointer items-center rounded-[0.6rem] px-3 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                selected ? "bg-gm-deep text-gm-ink" : "text-gm-ink-soft hover:text-gm-ink",
            )}>
            {children}
        </button>
    );
}
