"use client";

import { FileIcon, Pencil } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import type { FileStatus } from "~/types";

interface FileListProps {
    files: { name: string; path: string }[];
    statusOf: (path: string) => FileStatus | undefined;
    /** Paths a merge left with conflict markers (relative, like `src/app.ts`). */
    conflicted?: readonly string[];
    onEdit: (path: string) => void;
}

const TONE: Partial<Record<FileStatus, string>> = {
    staged: "border-gm-lime-edge text-gm-lime",
    "staged+modified": "border-gm-lime-edge text-gm-lime",
    modified: "border-gm-coral-edge text-gm-coral",
    deleted: "border-gm-coral-edge text-gm-coral",
    untracked: "border-gm-line text-gm-ink-dim",
};

const CONFLICT_TONE = "border-gm-coral-edge bg-gm-coral text-gm-void";

const LABEL: Partial<Record<FileStatus, string>> = {
    staged: "level.staged",
    "staged+modified": "level.staged",
    modified: "level.modified",
    deleted: "level.deleted",
    untracked: "level.untracked",
};

/**
 * The colleague's files, with where each stands with Git and a way to open it in the editor. The
 * same vocabulary as a level's file tree: a clean file carries no chip, so the ones that need
 * attention are the only ones that speak. A file a merge left in conflict says so first, in coral:
 * that is the one to open.
 */
export function FileList({ files, statusOf, conflicted = [], onEdit }: FileListProps) {
    const { t } = useLanguage();

    if (files.length === 0) return <p className="text-gm-ink-dim p-3 text-sm">{t("sim.files.empty")}</p>;

    return (
        <ul className="gm-inset divide-gm-line divide-y-2 overflow-hidden">
            {files.map(file => {
                const status = statusOf(file.path);
                const inConflict = conflicted.includes(file.path.replace(/^\//, ""));
                const tone = inConflict ? CONFLICT_TONE : status ? TONE[status] : undefined;
                const label = inConflict ? "visual.conflict" : status ? LABEL[status] : undefined;
                return (
                    <li key={file.path} className="flex min-h-11 items-center justify-between gap-2 ps-3 pe-1">
                        <span
                            dir="ltr"
                            className="text-gm-ink-soft flex min-w-0 items-center gap-2 [font-family:var(--font-code)] text-sm"
                            title={file.path}>
                            <FileIcon className="text-gm-ink-dim h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{file.path.replace(/^\//, "")}</span>
                            {tone && label && (
                                <span className={`gm-chip shrink-0 text-[10px] ${tone}`}>{t(label)}</span>
                            )}
                        </span>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(file.path)}
                            title={t("level.editFile")}
                            aria-label={`${t("level.editFile")}: ${file.name}`}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    </li>
                );
            })}
        </ul>
    );
}
