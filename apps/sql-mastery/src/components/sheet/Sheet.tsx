import type { ElementType, ReactNode } from "react";

/**
 * The "Datenblatt" panel, shared by the Basics and the main app: a header row of cells (the amber
 * table-name tab at the start, an optional title, meta cells and actions at the end), then the body.
 * With no title the space between collapses, so the header never shows an empty boxed cell.
 */
interface SheetProps {
    /** The table-name tab, in amber mono. */
    tab: ReactNode;
    title?: ReactNode;
    /** Facts at the end of the header row ("3 tables"). */
    meta?: ReactNode[];
    /** Controls at the very end of the header row, as `sheet-action` cells. */
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    /** Labels the sheet as a region, for sheets that hold a control. */
    label?: string;
    as?: ElementType;
}

export function Sheet({
    tab,
    title,
    meta = [],
    actions,
    children,
    className = "",
    bodyClassName = "",
    label,
    as: Tag = "div",
}: SheetProps) {
    return (
        <Tag className={`sheet ${className}`} role={label && Tag === "div" ? "group" : undefined} aria-label={label}>
            <div className="sheet-head">
                <span className="sheet-tab">{tab}</span>
                <span className="sheet-title">{title}</span>
                {meta.map((cell, index) => (
                    <span key={index} className="sheet-meta">
                        {cell}
                    </span>
                ))}
                {actions}
            </div>
            <div className={bodyClassName}>{children}</div>
        </Tag>
    );
}
