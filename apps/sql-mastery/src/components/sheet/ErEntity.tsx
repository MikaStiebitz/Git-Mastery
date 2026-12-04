import { HEAD_HEIGHT, ROW_HEIGHT, type Box, type ErEntity as Entity } from "~/lib/learn/erLayout";

/**
 * One table of an ER diagram, drawn as a small sheet inside an SVG: a deep header with the amber
 * name, a key column (PK amber, FK cobalt), the column names and their types in dim mono.
 * `highlight` holds "table.column" names whose rows light up; `active` frames the whole table in
 * amber, for the table a query is reading.
 */
export function ErEntity({
    box,
    entity,
    highlight,
    active = false,
}: {
    box: Box;
    entity: Entity;
    highlight: ReadonlySet<string>;
    active?: boolean;
}) {
    const frame = active ? "var(--color-gm-cyan)" : "var(--color-gm-line)";
    return (
        <g>
            <rect
                x={box.x}
                y={box.y}
                width={box.width}
                height={box.height}
                rx={8}
                className="diagram-ease"
                style={{ fill: "var(--color-gm-night)", stroke: frame }}
                strokeWidth={2}
            />
            <path
                d={`M${box.x + 1},${box.y + HEAD_HEIGHT}V${box.y + 9}a8,8 0 0 1 8,-8H${box.x + box.width - 9}a8,8 0 0 1 8,8V${box.y + HEAD_HEIGHT}Z`}
                style={{ fill: "var(--color-gm-deep)" }}
            />
            <line
                x1={box.x}
                x2={box.x + box.width}
                y1={box.y + HEAD_HEIGHT}
                y2={box.y + HEAD_HEIGHT}
                className="diagram-ease"
                style={{ stroke: frame }}
                strokeWidth={2}
            />
            <text
                x={box.x + 14}
                y={box.y + 25}
                style={{ fill: "var(--color-gm-cyan)", fontFamily: "var(--font-code)", fontWeight: 600, fontSize: 14 }}>
                {entity.name}
            </text>
            {entity.columns.map((column, index) => {
                const top = box.y + HEAD_HEIGHT + index * ROW_HEIGHT;
                const lit = highlight.has(`${entity.name}.${column.name}`);
                return (
                    <g key={column.name}>
                        <rect
                            x={box.x + 1}
                            y={top + 1}
                            width={box.width - 2}
                            height={ROW_HEIGHT - 1}
                            className="diagram-ease"
                            style={{
                                fill: "color-mix(in oklab, var(--color-gm-cyan) 16%, transparent)",
                                opacity: lit ? 1 : 0,
                            }}
                        />
                        {index > 0 && (
                            <line
                                x1={box.x + 2}
                                x2={box.x + box.width - 2}
                                y1={top}
                                y2={top}
                                style={{ stroke: "var(--color-gm-rule)" }}
                            />
                        )}
                        <line
                            x1={box.x + 30}
                            x2={box.x + 30}
                            y1={top}
                            y2={top + ROW_HEIGHT}
                            style={{ stroke: "var(--color-gm-rule)" }}
                        />
                        {column.key && (
                            <text
                                x={box.x + 15}
                                y={top + 18}
                                textAnchor="middle"
                                style={{
                                    fill: column.key === "pk" ? "var(--color-gm-cyan)" : "var(--color-gm-grape-hi)",
                                    fontFamily: "var(--font-code)",
                                    fontWeight: 700,
                                    fontSize: 10,
                                }}>
                                {column.key.toUpperCase()}
                            </text>
                        )}
                        <text
                            x={box.x + 40}
                            y={top + 18}
                            style={{
                                fill: lit ? "var(--color-gm-ink)" : "var(--color-gm-ink-soft)",
                                fontFamily: "var(--font-code)",
                                fontSize: 13,
                                fontWeight: lit ? 600 : 400,
                            }}>
                            {column.name}
                        </text>
                        <text
                            x={box.x + box.width - 12}
                            y={top + 18}
                            textAnchor="end"
                            style={{ fill: "var(--color-gm-ink-dim)", fontFamily: "var(--font-code)", fontSize: 10.5 }}>
                            {column.type}
                        </text>
                    </g>
                );
            })}
        </g>
    );
}
