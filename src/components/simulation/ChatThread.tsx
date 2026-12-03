"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, CircleCheck, GitCommitHorizontal, Lightbulb, TriangleAlert } from "lucide-react";
import { cn } from "~/lib/utils";
import type { Scenario } from "~/simulation/types";
import { ChatText } from "./ChatText";
import { ColleagueAvatar } from "./ColleagueAvatar";
import type { ChatItem, TypingState } from "./useSimulation";
import { useSimT } from "./useSimT";

interface ChatThreadProps {
    scenario: Scenario;
    items: ChatItem[];
    typing: TypingState | null;
    textOf: (line: ChatItem) => string;
    reducedMotion: boolean;
    /** Whether the chat tab is the one showing. Hidden, it keeps its lines and catches up when shown. */
    active?: boolean;
    className?: string;
}

type Tone = "plain" | "hint" | "alarm" | "thanks";

/** The person behind a line: the colleague, a teammate, or nobody (the player, a system notice). */
function speakerOf(scenario: Scenario, item: { from: string; who?: string }) {
    if (item.from === "colleague") return { person: scenario.colleague, teammate: false };
    if (item.from === "teammate" && item.who) {
        const person = scenario.teammates?.[item.who];
        return person ? { person, teammate: true } : null;
    }
    return null;
}

/** Within this distance of the bottom, the reader is following along and new lines scroll into view. */
const FOLLOW_THRESHOLD = 48;

/**
 * The conversation at the desk. People's lines are bubbles, grouped while the same person keeps
 * talking; what happened in the repository on its own (a teammate's push) is a quiet centred
 * notice, the way chat apps show "X joined". A hint, a disaster and the final thanks keep the Git
 * legend: gold for what costs a star, coral for danger, lime for success.
 *
 * Not a live region itself: the page announces every line once from a region that stays mounted
 * whichever tab is open, so a screen reader hears the colleague even from the graph.
 */
export function ChatThread({
    scenario,
    items,
    typing,
    textOf,
    reducedMotion,
    active = true,
    className,
}: ChatThreadProps) {
    const t = useSimT();
    const scrollRef = useRef<HTMLDivElement>(null);
    const following = useRef(true);
    const [missed, setMissed] = useState(false);

    const tones = useMemo(() => {
        const map = new Map<string, Tone>();
        for (const hint of scenario.hints) map.set(hint.key, "hint");
        for (const failure of scenario.failures) for (const line of failure.lines) map.set(line.key, "alarm");
        for (const line of scenario.outro) map.set(line.key, "thanks");
        return map;
    }, [scenario]);

    const onScroll = () => {
        const box = scrollRef.current;
        if (!box) return;
        following.current = box.scrollHeight - box.scrollTop - box.clientHeight < FOLLOW_THRESHOLD;
        if (following.current) setMissed(false);
    };

    const scrollToEnd = (smooth: boolean) => {
        const box = scrollRef.current;
        if (!box) return;
        box.scrollTo({ top: box.scrollHeight, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
        following.current = true;
        setMissed(false);
    };

    // Follow new lines, but only while the reader is at the bottom: someone scrolled up to reread
    // the briefing gets a "new message" button instead of being yanked away from it.
    useLayoutEffect(() => {
        if (following.current) scrollToEnd(false);
        else if (items.length > 0) setMissed(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [items.length, typing]);

    // Lines that arrived while another tab was open: someone following along lands on the newest.
    useLayoutEffect(() => {
        if (active && following.current) scrollToEnd(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [active]);

    // The box changes size too (the goals fold open, the quick replies run out, the window turns),
    // and so does what is in it (a long line wraps anew): someone following stays on the newest.
    useEffect(() => {
        const box = scrollRef.current;
        if (!box || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(() => {
            if (following.current) box.scrollTop = box.scrollHeight;
        });
        observer.observe(box);
        if (box.firstElementChild) observer.observe(box.firstElementChild);
        return () => observer.disconnect();
    }, []);

    // A fresh conversation (restart) starts at the top of the thread, following again.
    useEffect(() => {
        if (items.length === 0) {
            following.current = true;
            setMissed(false);
        }
    }, [items.length]);

    const typingSpeaker = typing ? speakerOf(scenario, typing) : null;

    return (
        <div className={cn("relative flex min-h-0 flex-col", className)}>
            <div
                ref={scrollRef}
                onScroll={onScroll}
                className="gm-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <ol
                    aria-label={t("sim.chatWith").replace("{name}", scenario.colleague.name)}
                    className="flex flex-col gap-1 px-1 pt-1 pb-2">
                    {items.map((item, index) => {
                        const previous = items[index - 1];
                        const next = items[index + 1];
                        const sameAs = (other?: ChatItem) =>
                            !!other && other.from === item.from && (other.who ?? "") === (item.who ?? "");
                        const firstOfGroup = !sameAs(previous);
                        const lastOfGroup = !sameAs(next);
                        const text = textOf(item);

                        if (item.from === "system") {
                            return (
                                <li key={item.id} className="sim-line-in my-2 flex items-center gap-2 px-2">
                                    <span aria-hidden="true" className="bg-gm-line h-0.5 min-w-4 flex-1 rounded-full" />
                                    <span className="text-gm-ink-dim flex max-w-[85%] items-center gap-1.5 text-center [font-family:var(--font-code)] text-xs leading-snug">
                                        <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        <ChatText text={text} />
                                    </span>
                                    <span aria-hidden="true" className="bg-gm-line h-0.5 min-w-4 flex-1 rounded-full" />
                                </li>
                            );
                        }

                        if (item.from === "player") {
                            return (
                                <li
                                    key={item.id}
                                    className={cn("sim-line-in flex flex-col items-end", firstOfGroup && "mt-2")}>
                                    {firstOfGroup && (
                                        <span
                                            className="text-gm-ink-dim mb-1 px-1 text-xs font-semibold"
                                            aria-hidden="true">
                                            {t("sim.you")}
                                        </span>
                                    )}
                                    <p className="border-gm-deep bg-gm-deep text-gm-ink-soft max-w-[min(85%,34rem)] rounded-[1rem] rounded-ee-[0.35rem] border-2 px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]">
                                        <span className="sr-only">{t("sim.you")}: </span>
                                        <ChatText text={text} />
                                    </p>
                                </li>
                            );
                        }

                        const speaker = speakerOf(scenario, item);
                        const tone = tones.get(item.key) ?? "plain";
                        return (
                            <li
                                key={item.id}
                                className={cn("sim-line-in flex items-end gap-2", firstOfGroup && "mt-2")}>
                                <span className="w-8 shrink-0">
                                    {/* The avatar sits on the last bubble of a run, like every chat app. */}
                                    {speaker && lastOfGroup && (
                                        <ColleagueAvatar
                                            initials={speaker.person.initials}
                                            size="sm"
                                            tone={speaker.teammate ? "teammate" : "colleague"}
                                        />
                                    )}
                                </span>
                                <div className="flex min-w-0 flex-1 flex-col items-start">
                                    {firstOfGroup && speaker && (
                                        <span
                                            className="text-gm-ink-dim mb-1 px-1 text-xs font-semibold"
                                            aria-hidden="true">
                                            {speaker.person.name}
                                        </span>
                                    )}
                                    <p
                                        className={cn(
                                            "bg-gm-void text-gm-ink max-w-[min(85%,34rem)] rounded-[1rem] rounded-es-[0.35rem] border-2 px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]",
                                            tone === "alarm"
                                                ? "border-gm-coral-edge"
                                                : tone === "thanks"
                                                  ? "border-gm-lime-edge"
                                                  : tone === "hint"
                                                    ? "border-gm-gold-edge"
                                                    : "border-gm-line",
                                        )}>
                                        {speaker && <span className="sr-only">{speaker.person.name}: </span>}
                                        {tone === "hint" && (
                                            <span className="text-gm-gold mb-1 flex items-center gap-1.5 text-xs font-semibold">
                                                <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                                                {t("sim.hint")}
                                            </span>
                                        )}
                                        {tone === "alarm" && (
                                            <TriangleAlert
                                                className="text-gm-coral me-1.5 inline h-4 w-4 align-[-0.2em]"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {tone === "thanks" && (
                                            <CircleCheck
                                                className="text-gm-lime me-1.5 inline h-4 w-4 align-[-0.2em]"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <ChatText text={text} />
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ol>

                {typing && (
                    <div className="mt-1 flex items-end gap-2 px-1 pb-2" aria-hidden="true">
                        <span className="w-8 shrink-0">
                            {typingSpeaker && (
                                <ColleagueAvatar
                                    initials={typingSpeaker.person.initials}
                                    size="sm"
                                    tone={typingSpeaker.teammate ? "teammate" : "colleague"}
                                />
                            )}
                        </span>
                        {reducedMotion ? (
                            // Dots that cannot move read as frozen; without motion, say it in words.
                            <span className="text-gm-ink-dim pb-1 text-xs">
                                {t("sim.typing").replace("{name}", typingSpeaker?.person.name ?? "")}
                            </span>
                        ) : (
                            <span className="border-gm-line bg-gm-void inline-flex h-9 items-center gap-1 rounded-[1rem] rounded-es-[0.35rem] border-2 px-3.5">
                                <span className="sim-typing-dot bg-gm-ink-dim h-1.5 w-1.5 rounded-full" />
                                <span className="sim-typing-dot bg-gm-ink-dim h-1.5 w-1.5 rounded-full [animation-delay:160ms]" />
                                <span className="sim-typing-dot bg-gm-ink-dim h-1.5 w-1.5 rounded-full [animation-delay:320ms]" />
                            </span>
                        )}
                    </div>
                )}
            </div>

            {missed && (
                <button
                    type="button"
                    onClick={() => scrollToEnd(true)}
                    className="border-gm-line bg-gm-ink text-gm-void focus-visible:outline-gm-cyan absolute bottom-2 left-1/2 z-(--z-sticky) inline-flex min-h-9 -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-2">
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("sim.newMessage")}
                </button>
            )}
        </div>
    );
}
