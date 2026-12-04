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
        "graph.chip.staged": "staged",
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

    it("keeps a long branch name whole up to the line, with the full name on hover", () => {
        const { container } = render(
            <p>{renderSentence("On {branch}.", { branch: { type: "branch", name: "feature-login-form" } }, lookup)}</p>,
        );
        const token = container.querySelector("[title]")!;
        expect(token.getAttribute("title")).toBe("feature-login-form");
        expect(token.className).toContain("max-w-full");
        expect(token.textContent).toBe("feature-login-form");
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
        // The accessible name starts with what the button shows (WCAG 2.5.3, label in name).
        const more = screen.getByRole("button", { name: "+2 More" });
        expect(more.textContent).toBe("+2");
        fireEvent.click(more);
        expect(screen.getAllByRole("listitem")).toHaveLength(6);
    });

    it("keeps the count of unnamed files outside the part a long path cuts", () => {
        panel({
            explanation: explanation([
                { type: "staged", paths: ["README.md", "src/a-very-long-file-name.js", "c.txt"] },
            ]),
        });
        const count = screen.getByText("+1");
        expect(count.className).toContain("shrink-0");
        expect(count.previousElementSibling?.className).toContain("truncate");
    });

    it("lets a chip with a long branch name shrink to the card, cutting the name and keeping the move", () => {
        const name = "feature-login-with-a-really-long-name";
        panel({ explanation: explanation([{ type: "branch", move: { name, from: null, to: "1", kind: "created" } }]) });
        const chip = screen.getByRole("listitem");
        // jsdom has no layout: what lets the chip fit is that it, and the name inside it, may shrink.
        expect(chip.className).toMatch(/\bmax-w-full\b.*\bmin-w-0\b/);
        const token = chip.querySelector(`[title="${name}"]`)!;
        expect(token.className).toContain("min-w-0");
        expect(token.querySelector(".truncate")?.textContent).toBe(name);
        expect(chip.textContent).toContain("C1");
    });

    it("waits out of sight in an empty graph, with its live region already in place", () => {
        const view = panel({ explanation: null, command: null, quiet: true });
        const live = view.container.querySelector("[aria-live=polite]")!;
        expect(live.textContent).toBe("");
        expect(screen.queryByRole("heading")).toBeNull();
        expect(screen.getByTestId("graph-explain").className).toBe("sr-only");
        view.rerender(
            <ExplainPanel
                explanation={explanation([])}
                command="git init"
                view="after"
                lookup={lookup}
                t={t}
                onView={() => {}}
                onReplay={() => {}}
                onFocus={() => {}}
                canShowBefore={false}
            />,
        );
        // The same node gets the text, so a screen reader reads it out.
        expect(view.container.querySelector("[aria-live=polite]")).toBe(live);
        expect(live.textContent).toBe("New commit C2 on main.");
        expect(screen.getByRole("heading", { name: "What happened?" })).toBeTruthy();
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
