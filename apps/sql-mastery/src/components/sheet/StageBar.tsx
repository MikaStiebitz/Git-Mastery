/**
 * A progress bar split the way the course is: one cell per level, grouped by stage with a gap
 * between stages. Done cells are mint, the current level amber, the rest empty. It is a picture of
 * a number the caller also writes out, so it carries the progressbar role and hides its cells.
 */
export type CellState = "done" | "current" | "todo";

const CELL: Record<CellState, string> = {
    done: "bg-gm-lime",
    current: "bg-gm-cyan",
    todo: "bg-gm-deep shadow-[inset_0_0_0_1px_var(--color-gm-line)]",
};

export function StageBar({
    stages,
    label,
    done,
    className = "",
    size = "md",
}: {
    /** Per stage, the state of each of its levels. */
    stages: CellState[][];
    /** What the bar says, for screen readers ("16 of 18 levels"). */
    label: string;
    done: number;
    className?: string;
    size?: "sm" | "md";
}) {
    const total = stages.reduce((sum, stage) => sum + stage.length, 0);
    return (
        <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-label={label}
            className={`flex w-full items-stretch ${size === "sm" ? "gap-1" : "gap-1.5 sm:gap-2"} ${className}`}>
            {stages.map((cells, index) => (
                <div
                    key={index}
                    className="flex min-w-0 gap-0.5"
                    style={{ flexGrow: cells.length, flexBasis: 0 }}
                    aria-hidden="true">
                    {cells.map((state, cell) => (
                        <span
                            key={cell}
                            className={`${size === "sm" ? "h-1.5" : "h-2.5"} min-w-0 flex-1 rounded-[2px] transition-colors duration-300 motion-reduce:transition-none ${CELL[state]}`}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}
