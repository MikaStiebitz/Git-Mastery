import { useLanguage } from "~/contexts/LanguageContext";
import { formatMultiplier } from "~/lib/seasonalEvents";
import { cn } from "~/lib/utils";

interface CoinMultiplierMarkProps {
    multiplier: number;
    /** What the mark means, in words: read by screen readers and shown on hover. */
    label: string;
    /**
     * `inline` (the default) is an outlined keycap that sits in a line of text next to a coin
     * amount. `corner` is a solid sticker for the top-end corner of a control: the caller positions
     * it absolutely, so it can appear after hydration without pushing anything sideways.
     */
    variant?: "inline" | "corner";
    className?: string;
}

/**
 * The little "2×" keycap that sits next to a coin amount while coins pay double.
 *
 * Gold, because it is about coins and only about coins — XP is never doubled by an event. Small and
 * static on purpose: it repeats on every coin readout during an event, and a mark that blinked in
 * five places at once would be noise, not news. The number is the visible signal; the label carries
 * the meaning for anyone who cannot see it.
 */
export function CoinMultiplierMark({ multiplier, label, variant = "inline", className }: CoinMultiplierMarkProps) {
    const { language } = useLanguage();

    return (
        <span
            title={label}
            className={cn(
                "inline-flex shrink-0 items-center font-bold tabular-nums",
                // The inline keycap is taller than a line of small text, so it takes no height from
                // the line (-my-1): the reward line it joins after hydration must not grow, or every
                // tile below it would jump.
                variant === "inline"
                    ? "border-gm-gold-edge text-gm-gold -my-1 rounded-md border-2 px-1 text-[0.6875rem] leading-[1.1rem]"
                    : // A void ring cuts it out of whatever border it overlaps, like a sticker on a keycap.
                      "border-gm-void bg-gm-gold text-gm-void rounded-full border-2 px-1.5 text-[0.625rem] leading-[0.875rem]",
                className,
            )}>
            <span aria-hidden="true">{formatMultiplier(multiplier, language)}</span>
            <span className="sr-only">{label}</span>
        </span>
    );
}
