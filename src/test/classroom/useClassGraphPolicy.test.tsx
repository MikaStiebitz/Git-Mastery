import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";

import { useClassGraphPolicy } from "~/hooks/useClassGraphPolicy";
import { setActiveClass, type ActiveClass } from "~/lib/classroom";

const mocks = vi.hoisted(() => ({
    game: { currentStage: "Intro", currentLevel: 1 },
}));

vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => mocks.game,
}));

function activeClass(overrides: Partial<ActiveClass> = {}): ActiveClass {
    return {
        id: 7,
        name: "10b Informatik",
        levels: ["intro/1", "intro/2"],
        sequential: false,
        graphVisible: true,
        graphInteractive: false,
        visualMode: true,
        ...overrides,
    };
}

/** Prints the policy, for the server render, which `renderHook` cannot do. */
function Probe() {
    const { visible, interactive } = useClassGraphPolicy();
    return <span>{`${visible ? "visible" : "hidden"} ${interactive ? "interactive" : "view-only"}`}</span>;
}

beforeEach(() => {
    mocks.game = { currentStage: "Intro", currentLevel: 1 };
    sessionStorage.clear();
});

afterEach(cleanup);

describe("useClassGraphPolicy", () => {
    it("is shown and clickable outside a class", () => {
        const { result } = renderHook(() => useClassGraphPolicy());
        expect(result.current).toEqual({ visible: true, interactive: true, visualMode: true });
    });

    it("follows the class on its levels, and the game when it moves to another level", () => {
        setActiveClass(activeClass());
        const { result, rerender } = renderHook(() => useClassGraphPolicy());
        expect(result.current).toEqual({ visible: true, interactive: false, visualMode: true });

        mocks.game = { currentStage: "Merge", currentLevel: 1 };
        rerender();
        expect(result.current).toEqual({ visible: true, interactive: true, visualMode: true });

        mocks.game = { currentStage: "Intro", currentLevel: 2 };
        rerender();
        expect(result.current).toEqual({ visible: true, interactive: false, visualMode: true });
    });

    it("follows the active class as it is set and forgotten", () => {
        const { result } = renderHook(() => useClassGraphPolicy());
        act(() => setActiveClass(activeClass({ graphVisible: false })));
        expect(result.current).toEqual({ visible: false, interactive: false, visualMode: false });

        // Dismissing the class strip forgets the class; the level plays the normal way again.
        act(() => setActiveClass(null));
        expect(result.current).toEqual({ visible: true, interactive: true, visualMode: true });
    });

    it("keeps the same object while nothing changes", () => {
        setActiveClass(activeClass());
        const { result, rerender } = renderHook(() => useClassGraphPolicy());
        const first = result.current;
        rerender();
        expect(result.current).toBe(first);
    });

    it("renders the game's default on the server and the class's setting once hydrated", async () => {
        setActiveClass(activeClass({ graphVisible: false }));
        const html = renderToString(<Probe />);
        expect(html).toContain("visible interactive");

        const container = document.createElement("div");
        container.innerHTML = html;
        document.body.appendChild(container);
        const errors = vi.spyOn(console, "error").mockImplementation(() => {});
        try {
            await act(async () => {
                render(<Probe />, { container, hydrate: true });
            });
            expect(container).toHaveTextContent("hidden view-only");
            // A mismatch between the server's markup and the first client render is logged here.
            expect(errors).not.toHaveBeenCalled();
        } finally {
            errors.mockRestore();
            container.remove();
        }
    });
});
