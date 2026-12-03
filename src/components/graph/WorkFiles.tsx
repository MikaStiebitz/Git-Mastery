"use client";

import type { RepoSnapshot } from "~/lib/graph/types";

/**
 * The files in the working directory's menu, each tagged with where it stands: staged for the
 * next commit, changed since then, new to Git, or in conflict. The same words `git status` uses,
 * so the menu and the terminal agree.
 */

type FileState = "staged" | "changed" | "new" | "conflict";

const STATE_STYLE: Record<FileState, string> = {
    staged: "border-gm-lime-edge text-gm-lime",
    changed: "border-gm-grape-hi text-gm-ink-soft",
    new: "border-gm-cyan-edge text-gm-cyan",
    conflict: "border-gm-coral-edge text-gm-coral",
};

const LIMIT = 6;

export function workFileRows(snapshot: RepoSnapshot): { path: string; states: FileState[] }[] {
    const { staged, modified, untracked, conflicted } = snapshot.work;
    const states = new Map<string, FileState[]>();
    const tag = (path: string, state: FileState) => states.set(path, [...(states.get(path) ?? []), state]);
    conflicted.forEach(path => tag(path, "conflict"));
    staged.forEach(path => tag(path, "staged"));
    modified.forEach(path => tag(path, "changed"));
    untracked.forEach(path => tag(path, "new"));
    return [...states.entries()]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([path, list]) => ({ path, states: list }));
}

export function WorkFiles({ snapshot, t }: { snapshot: RepoSnapshot; t: (key: string) => string }) {
    const rows = workFileRows(snapshot);
    if (rows.length === 0) return null;
    return (
        <ul className="mt-1.5 flex flex-col gap-1">
            {rows.slice(0, LIMIT).map(({ path, states }) => (
                <li key={path} className="flex min-w-0 items-center gap-1.5">
                    <span className="text-gm-ink min-w-0 truncate [font-family:var(--font-code)] text-[11px]">
                        {path}
                    </span>
                    {states.map(state => (
                        <span
                            key={state}
                            className={`shrink-0 rounded-full border px-1.5 text-[10px] leading-4 font-semibold ${STATE_STYLE[state]}`}>
                            {t(`graph.work.state.${state}`)}
                        </span>
                    ))}
                </li>
            ))}
            {rows.length > LIMIT && (
                <li className="text-gm-ink-dim [font-family:var(--font-code)] text-[11px]">+{rows.length - LIMIT}</li>
            )}
        </ul>
    );
}
