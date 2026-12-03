import { Fragment } from "react";
import { splitCode } from "~/lib/rescue/commands";

/**
 * Prose with `inline code`: commands, flags and file names inside a sentence are marked with
 * backticks in the translations and drawn like the commands above them. Left-to-right on their
 * own, so a flag keeps its dashes in front inside a Persian sentence.
 */
export function RichText({ text }: { text: string }) {
    return (
        <>
            {splitCode(text).map((part, i) =>
                part.code ? (
                    <code
                        key={i}
                        dir="ltr"
                        className="bg-gm-deep text-gm-ink rounded-[0.35rem] px-[0.3em] py-[0.05em] [font-family:var(--font-code)] text-[0.88em] [overflow-wrap:anywhere]">
                        {part.text}
                    </code>
                ) : (
                    <Fragment key={i}>{part.text}</Fragment>
                ),
            )}
        </>
    );
}
