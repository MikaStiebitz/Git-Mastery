import { cn } from "~/lib/utils";

/**
 * A chat line's text, with `backticked` commands and names set in code — inline, so a long command
 * wraps with the sentence instead of pushing a phone-width bubble open (the level pages' command
 * chips never wrap). Commands are lime like in the terminal; other code (a branch, a file) stays ink.
 * Code is always left-to-right, also inside a Persian sentence. A command breaks between its words,
 * never inside one (`--force-with-lease` would otherwise break at a hyphen); only a word too long
 * for any line (a long URL) may break anywhere.
 */
/** Longer words may break anywhere, so they never push a phone-width bubble open. */
const LONGEST_UNBROKEN = 24;

export function ChatText({ text, className }: { text: string; className?: string }) {
    const parts = text.split(/(`[^`]+`)/g);
    return (
        <span className={className}>
            {parts.map((part, index) => {
                if (!(part.startsWith("`") && part.endsWith("`") && part.length > 2)) return part;
                const code = part.slice(1, -1);
                const isCommand = /^git\s/i.test(code);
                return (
                    <code
                        key={index}
                        dir="ltr"
                        className={cn(
                            "bg-gm-deep rounded-[0.4rem] [box-decoration-break:clone] px-1 py-px [font-family:var(--font-code)] text-[0.85em] [overflow-wrap:anywhere] [unicode-bidi:isolate]",
                            isCommand ? "text-gm-lime" : "text-gm-ink",
                        )}>
                        {code.split(/(\s+)/).map((word, w) =>
                            /\s/.test(word) || word.length > LONGEST_UNBROKEN ? (
                                word
                            ) : (
                                <span key={w} className="whitespace-nowrap">
                                    {word}
                                </span>
                            ),
                        )}
                    </code>
                );
            })}
        </span>
    );
}
