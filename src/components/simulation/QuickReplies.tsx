"use client";

import type { ReactNode } from "react";
import { ScrollRow } from "~/components/ui/ScrollRow";

/**
 * The questions you can ask, as chat apps offer quick replies: one row that scrolls sideways, so
 * they never squeeze the conversation. Only a tall tablet, where the card spans the full width,
 * has room to show them all, and there they wrap. (Side by side the card's height is capped, so a
 * tall desktop screen would gain nothing and the chat would lose lines.)
 */
export function QuickReplies({ label, children }: { label: string; children: ReactNode }) {
    return (
        <ScrollRow
            role="group"
            aria-label={label}
            className="-m-1.5 min-w-0 flex-1 items-center gap-2 p-1.5 sm:max-lg:[@media(min-height:56rem)]:flex-wrap sm:max-lg:[@media(min-height:56rem)]:overflow-visible">
            {children}
        </ScrollRow>
    );
}

/** A quick reply: grape, because it is how you act in the conversation. One line in the scrolling row. */
export const QUICK_REPLY_CLASS =
    "border-gm-grape bg-gm-void text-gm-ink hover:bg-gm-grape focus-visible:outline-gm-cyan inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-[1rem] rounded-ee-[0.35rem] border-2 px-3.5 py-1.5 text-start text-sm leading-snug font-semibold whitespace-nowrap transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:max-lg:[@media(min-height:56rem)]:max-w-full sm:max-lg:[@media(min-height:56rem)]:shrink sm:max-lg:[@media(min-height:56rem)]:whitespace-normal";
