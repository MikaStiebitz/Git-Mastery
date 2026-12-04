import { useId, type ReactNode } from "react";

/**
 * One row of a record, the way `\G` prints a row in a database shell: a mono label column, then the
 * value. On a phone the label sits above its value. The label is a heading, so the task card can be
 * walked row by row with a screen reader.
 */
export function RecordRow({
    label,
    icon,
    children,
    className = "",
}: {
    label: string;
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    const id = useId();
    return (
        <section
            aria-labelledby={id}
            className={`border-gm-rule grid gap-x-5 gap-y-2 border-t px-4 py-4 first:border-t-0 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:px-5 ${className}`}>
            <h2
                id={id}
                className="text-gm-ink-dim flex items-start gap-1.5 [font-family:var(--font-code)] text-xs leading-5 font-semibold sm:pt-0.5">
                {icon && <span className="text-gm-cyan mt-0.5 shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">{icon}</span>}
                {label}
            </h2>
            <div className="min-w-0">{children}</div>
        </section>
    );
}
