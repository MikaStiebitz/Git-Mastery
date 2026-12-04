import { shortLabel, type End } from "~/lib/learn/cardinality";
import { endGlyph, labelPoint, type Anchor } from "~/lib/learn/erLayout";
import type { Notation } from "~/lib/learn/progress";

/**
 * One end of a relationship line inside an SVG: crow's foot symbols, or the short "1" / "n" label.
 * Colours come from the caller, so a selected line can turn amber as a whole.
 */
export function EndMark({
    at,
    end,
    notation,
    stroke,
    background = "var(--color-gm-void)",
    strokeWidth = 2,
}: {
    at: Anchor;
    end: End;
    notation: Notation;
    stroke: string;
    /** What the circle for "zero" is filled with: the surface behind the diagram. */
    background?: string;
    strokeWidth?: number;
}) {
    if (notation === "label") {
        const point = labelPoint(at);
        return (
            <text
                x={point.x}
                y={point.y}
                textAnchor="middle"
                className="diagram-ease"
                style={{ fill: stroke, fontFamily: "var(--font-code)", fontWeight: 700, fontSize: 13 }}>
                {shortLabel(end)}
            </text>
        );
    }
    const glyph = endGlyph(at, end);
    return (
        <g className="diagram-ease" style={{ stroke }}>
            <path d={glyph.d} fill="none" strokeWidth={strokeWidth} strokeLinecap="round" />
            {glyph.circle && (
                <circle
                    cx={glyph.circle.cx}
                    cy={glyph.circle.cy}
                    r={glyph.circle.r}
                    strokeWidth={strokeWidth}
                    style={{ fill: background }}
                />
            )}
        </g>
    );
}
