import { Fragment } from "react";

/**
 * Level text with `backtick` code. Code is shown as a chip in the console's type, so a keyword in a
 * sentence looks like what you will type.
 */
export function RichText({ text }: { text: string }) {
    return (
        <>
            {text.split(/(`[^`]+`)/g).map((part, index) =>
                part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
                    <code
                        key={index}
                        className="bg-gm-deep text-gm-ink rounded-[0.5rem] [box-decoration-break:clone] px-1.5 py-0.5 [font-family:var(--font-code)] text-[0.875em] [overflow-wrap:anywhere]">
                        {part.slice(1, -1)}
                    </code>
                ) : (
                    <Fragment key={index}>{part}</Fragment>
                ),
            )}
        </>
    );
}
