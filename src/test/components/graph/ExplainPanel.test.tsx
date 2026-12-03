import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ExplainPanel, chipFocusKey, renderSentence, type ExplainLookup } from "~/components/graph/ExplainPanel";
import type { Explanation } from "~/lib/graph/types";

const lookup: ExplainLookup = { label: id => `C${id}`, role: () => "main" };
const t = (key: string) =>
    ({
        "graph.panel.title": "What happened?",
        "graph.panel.empty": "Nothing yet.",
        "graph.panel.beforeNote": "Before {command}.",
        "graph.panel.before": "Before",
        "graph.panel.after": "After",
        "graph.panel.replay": "Replay",
        "graph.panel.moreChanges": "More",
        "graph.explain.commit.one": "New commit {commit} on {branch}.",
    })[key] ?? key;

const explanation = (chips: Explanation["chips"]): Explanation => ({
    kind: "commit",
    key: "graph.explain.commit.one",
    params: { commit: { type: "commit", id: "2" }, branch: { type: "branch", name: "main" } },
    chips,
    tone: "success",
});

const panel = (props: Partial<Parameters<typeof ExplainPanel>[0]> = {}) =>
    render(
        <ExplainPanel
            explanation={explanation([])}
            command='git commit -m "x"'
            view="after"
            lookup={lookup}
            t={t}
            onView={() => {}}
            onReplay={() => {}}
            onFocus={() => {}}
            canShowBefore
            {...props}
        />,
    );

describe("renderSentence", () => {
    it("replaces placeholders with tokens and keeps the text around them", () => {
        const { container } = render(
            <p>{renderSentence("New commit {commit} on {branch}.", explanation([]).params, lookup)}</p>,
        );
        expect(container.textContent).toBe("New commit C2 on main.");
    });

    it("leaves an unknown placeholder visible instead of dropping it", () => {
        const { container } = render(<p>{renderSentence("Hello {missing}!", {}, lookup)}</p>);
        expect(container.textContent).toBe("Hello {missing}!");
    });
});

describe("chipFocusKey", () => {
    it("points chips at the graph element they describe", () => {
        expect(chipFocusKey({ type: "newCommit", id: "abc" })).toBe("commit:abc");
        expect(chipFocusKey({ type: "branch", move: { name: "main", from: "a", to: "b", kind: "forward" } })).toBe(
            "branch:main",
        );
        expect(chipFocusKey({ type: "renamed", from: "old", to: "new", id: "a" })).toBe("branch:new");
        expect(
            chipFocusKey({ type: "head", from: { kind: "detached", id: "a" }, to: { kind: "detached", id: "b" } }),
        ).toBe("head");
        expect(chipFocusKey({ type: "created", paths: ["a.txt"] })).toBe("commit:draft");
        expect(chipFocusKey({ type: "stash", delta: 1 })).toBeNull();
    });
});

describe("ExplainPanel", () => {
    it("tells the story of the step with its command", () => {
        panel();
        expect(screen.getByText("What happened?")).toBeTruthy();
        expect(screen.getByText('$ git commit -m "x"')).toBeTruthy();
        expect(screen.getByText(/New commit/).textContent).toBe("New commit C2 on main.");
    });

    it("shows the empty hint without a step, and no controls", () => {
        panel({ explanation: null, command: null });
        expect(screen.getByText("Nothing yet.")).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Replay" })).toBeNull();
    });

    it("does not repeat HEAD that rode along with its branch", () => {
        panel({
            explanation: explanation([
                { type: "newCommit", id: "2" },
                {
                    type: "head",
                    from: { kind: "branch", name: "main", id: "1" },
                    to: { kind: "branch", name: "main", id: "2" },
                },
            ]),
        });
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });

    it("keeps a HEAD chip when HEAD changed branches", () => {
        panel({
            explanation: explanation([
                {
                    type: "head",
                    from: { kind: "branch", name: "main", id: "1" },
                    to: { kind: "branch", name: "dev", id: "1" },
                },
            ]),
        });
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });

    it("folds long change lists behind a +N button", () => {
        const chips: Explanation["chips"] = ["a", "b", "c", "d", "e", "f"].map(id => ({ type: "newCommit", id }));
        panel({ explanation: explanation(chips) });
        expect(screen.getByRole("button", { name: "More" }).textContent).toBe("+2");
        fireEvent.click(screen.getByRole("button", { name: "More" }));
        expect(screen.getAllByRole("listitem")).toHaveLength(6);
    });

    it("switches between before and after, and replays", () => {
        const onView = vi.fn();
        const onReplay = vi.fn();
        panel({ onView, onReplay });
        fireEvent.click(screen.getByRole("button", { name: "Before" }));
        expect(onView).toHaveBeenCalledWith("before");
        fireEvent.click(screen.getByRole("button", { name: "Replay" }));
        expect(onReplay).toHaveBeenCalled();
    });

    it("describes the before view in words", () => {
        panel({ view: "before" });
        expect(screen.getByText(/^Before/, { selector: "p" }).textContent).toBe('Before git commit -m "x".');
    });

    it("points the graph at a change while the pointer rests on its chip", () => {
        const onFocus = vi.fn();
        panel({ onFocus, explanation: explanation([{ type: "newCommit", id: "2" }]) });
        fireEvent.pointerEnter(screen.getByRole("listitem"));
        expect(onFocus).toHaveBeenLastCalledWith("commit:2");
        fireEvent.pointerLeave(screen.getByRole("listitem"));
        expect(onFocus).toHaveBeenLastCalledWith(null);
    });
});
