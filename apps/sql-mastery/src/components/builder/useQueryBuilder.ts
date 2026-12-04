"use client";

import { useCallback, useEffect, useState } from "react";

import { applyPick, emptyModel, type BuilderModel, type Pick, type PickSlot } from "~/lib/queryBuilder";

/**
 * The builder's state for a page: the statement being built and the slot, if any, that waits for a
 * click in the table view. It lives with the page, not the builder, because the table view sits in
 * another column and fills the slot from there.
 */
export function useQueryBuilder(start: BuilderModel | undefined) {
    const [model, setModel] = useState<BuilderModel>(() => start ?? emptyModel("select"));
    const [armed, setArmed] = useState<PickSlot>();

    // Escape lets go of a waiting slot, wherever the focus is: in the builder or in the table view.
    useEffect(() => {
        if (!armed) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setArmed(undefined);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [armed]);

    const pick = useCallback(
        (target: Pick) => {
            if (!armed) return;
            setModel(current => applyPick(current, armed, target));
            setArmed(undefined);
        },
        [armed],
    );

    const startOver = useCallback(() => {
        setModel(current => start ?? emptyModel(current.kind, current.table));
        setArmed(undefined);
    }, [start]);

    return { model, setModel, armed, arm: setArmed, pick, startOver };
}

export type QueryBuilderState = ReturnType<typeof useQueryBuilder>;
