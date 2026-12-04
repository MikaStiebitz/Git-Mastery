import { cn } from "~/lib/utils";

interface ColleagueAvatarProps {
    initials: string;
    size?: "sm" | "md" | "lg";
    /** The person at your desk is the case's lead; teammates who chime in from afar read quieter. */
    tone?: "colleague" | "teammate";
    className?: string;
}

const SIZES = {
    sm: "h-8 w-8 rounded-[0.6rem] text-xs font-bold",
    md: "h-11 w-11 rounded-[0.8rem] text-sm font-bold",
    // Only at this size are the initials big enough to be set in the display face, like a level numeral.
    lg: "h-14 w-14 rounded-[1rem] font-display text-[1.3rem]",
} as const;

const TONES = {
    colleague: "border-gm-grape-edge bg-gm-grape text-gm-ink",
    teammate: "border-gm-line bg-gm-deep text-gm-ink-soft",
} as const;

/**
 * A person on the team, as a flat keycap with their initials (flat: it cannot be pressed).
 *
 * People are not Git, so an avatar takes no colour from the Git legend and nobody gets a colour of
 * their own: the colleague wears the brand grape, teammates a quiet neutral, and the initials and
 * the printed name are what tell them apart. Decorative: the name is always printed next to it.
 */
export function ColleagueAvatar({ initials, size = "md", tone = "colleague", className }: ColleagueAvatarProps) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex shrink-0 items-center justify-center border-2 leading-none tracking-[0.02em] select-none",
                TONES[tone],
                SIZES[size],
                className,
            )}>
            {initials}
        </span>
    );
}
