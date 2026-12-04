import { useId } from "react";

import { vennRegions, type JoinType } from "~/lib/learn/joins";

/**
 * The usual two-circle sketch of a join type: the overlap (pairs that match) in mint, a circle's own
 * part (rows kept with NULL) in coral. CROSS JOIN has no such sketch, so it gets a grid of pairs.
 * Decorative: the join's name always stands next to it.
 */
export function VennIcon({ type, className = "" }: { type: JoinType; className?: string }) {
    const raw = useId();
    const id = raw.replace(/[^a-zA-Z0-9_-]/g, "");
    const regions = vennRegions(type);

    if (!regions) {
        return (
            <svg viewBox="0 0 44 28" className={className} aria-hidden="true" focusable="false">
                {[0, 1, 2, 3].map(row =>
                    [0, 1, 2, 3, 4].map(column => (
                        <circle
                            key={`${row}-${column}`}
                            cx={8 + column * 7}
                            cy={4.5 + row * 6.3}
                            r={1.9}
                            style={{ fill: "var(--color-gm-grape-hi)" }}
                        />
                    )),
                )}
            </svg>
        );
    }

    const left = { cx: 16, cy: 14, r: 10.5 };
    const right = { cx: 28, cy: 14, r: 10.5 };
    const mint = "var(--color-gm-lime)";
    const coral = "var(--color-gm-coral)";

    return (
        <svg viewBox="0 0 44 28" className={className} aria-hidden="true" focusable="false">
            <defs>
                <clipPath id={`${id}-l`}>
                    <circle {...left} />
                </clipPath>
                <mask id={`${id}-notr`}>
                    <rect width="44" height="28" fill="white" />
                    <circle {...right} fill="black" />
                </mask>
                <mask id={`${id}-notl`}>
                    <rect width="44" height="28" fill="white" />
                    <circle {...left} fill="black" />
                </mask>
            </defs>
            {regions.left && <circle {...left} mask={`url(#${id}-notr)`} style={{ fill: coral, opacity: 0.85 }} />}
            {regions.right && <circle {...right} mask={`url(#${id}-notl)`} style={{ fill: coral, opacity: 0.85 }} />}
            {regions.both && <circle {...right} clipPath={`url(#${id}-l)`} style={{ fill: mint }} />}
            <circle {...left} fill="none" strokeWidth={1.5} style={{ stroke: "var(--color-gm-ink-soft)" }} />
            <circle {...right} fill="none" strokeWidth={1.5} style={{ stroke: "var(--color-gm-ink-soft)" }} />
        </svg>
    );
}
