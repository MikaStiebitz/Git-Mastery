import { Star } from "lucide-react";

interface StarRowProps {
    stars: number;
    /** Read out instead of the icons, e.g. "2 of 3 stars". */
    label: string;
    /** Gold on the dark surfaces; ink on the lime success banner, where gold would vanish. */
    tone?: "default" | "onLime";
    className?: string;
}

export function StarRow({ stars, label, tone = "default", className = "" }: StarRowProps) {
    const filled = tone === "onLime" ? "fill-gm-void text-gm-void" : "fill-gm-gold text-gm-gold";
    const empty = tone === "onLime" ? "text-gm-void/40" : "text-gm-ink-dim";
    return (
        <span role="img" aria-label={label} className={`inline-flex items-center gap-0.5 ${className}`}>
            {[1, 2, 3].map(n => (
                <Star key={n} className={`h-4 w-4 ${n <= stars ? filled : empty}`} aria-hidden="true" />
            ))}
        </span>
    );
}
