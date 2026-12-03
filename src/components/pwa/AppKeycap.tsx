import { GitBranch } from "lucide-react";
import { cn } from "~/lib/utils";

/**
 * The game's mark as a keycap: the same grape tile and branch as the navbar and footer logo, sized up
 * for the places that talk about the app itself (the install card and the iPhone instructions).
 * Purely decorative; the text next to it carries the meaning. Hence no pressed edge under it: in this
 * system the edge says "press me", and the keycap is not a control (like the sponsor dialog's heart).
 */
export function AppKeycap({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                "border-gm-grape-edge bg-gm-grape text-gm-ink flex h-14 w-14 shrink-0 items-center justify-center rounded-[1rem] border-2",
                className,
            )}
            aria-hidden="true">
            <GitBranch className="h-7 w-7" />
        </span>
    );
}
