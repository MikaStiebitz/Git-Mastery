import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";

import { LeaveClass } from "~/components/classroom/student/LeaveClass";
import { getActiveClass, setActiveClass, type ActiveClass } from "~/lib/classroom";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    leaveClass: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: mocks.push, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
}));
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ authed: (call: (token: string) => Promise<unknown>) => call("student-token") }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    leaveClass: mocks.leaveClass,
}));

function activeClass(overrides: Partial<ActiveClass> = {}): ActiveClass {
    return {
        id: 7,
        name: "10b Informatik",
        levels: ["intro/1", "intro/2"],
        sequential: false,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        ...overrides,
    };
}

/** A request the test answers itself, so the page can be looked at while it runs. */
function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>(done => {
        resolve = done;
    });
    return { promise, resolve };
}

/**
 * What a browser does when the focused button becomes disabled: focus falls back to the page.
 * jsdom keeps it on the disabled button (and will not blur() it either), which would hide whether
 * the component gives focus back. So focus passes through a throwaway element that is removed.
 */
function dropFocusFromDisabledButton() {
    const active = document.activeElement;
    if (!(active instanceof HTMLButtonElement && active.disabled)) return;
    const stopover = document.createElement("span");
    stopover.tabIndex = -1;
    document.body.append(stopover);
    stopover.focus();
    stopover.remove();
    expect(document.activeElement).toBe(document.body);
}

const confirmButton = () => screen.getByRole("button", { name: en("classroom.leave.confirm") });

/** Opens the question and presses "Leave"; the request stays open until `answer` is called. */
function startLeaving() {
    const request = deferred<unknown>();
    mocks.leaveClass.mockReturnValue(request.promise);
    renderInLanguage(<LeaveClass classId={7} name="10b Informatik" />);

    fireEvent.click(screen.getByRole("button", { name: en("classroom.leave.action") }));
    expect(confirmButton()).toHaveFocus();
    fireEvent.click(confirmButton());

    return {
        answer: async (result: unknown) => {
            await act(async () => {
                request.resolve(result);
            });
        },
    };
}

beforeEach(() => {
    mocks.push.mockReset();
    mocks.leaveClass.mockReset();
    sessionStorage.clear();
});

afterEach(() => {
    cleanup();
    sessionStorage.clear();
});

describe("leaving a class", () => {
    it("shows why leaving failed and puts focus back on the leave button", async () => {
        setActiveClass(activeClass());
        const { answer } = startLeaving();

        expect(confirmButton()).toBeDisabled();
        dropFocusFromDisabledButton();

        await answer({ ok: false, code: "rate_limited", status: 429, retryable: true });

        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.rate_limited"));
        expect(confirmButton()).toBeEnabled();
        expect(confirmButton()).toHaveFocus();
        expect(mocks.push).not.toHaveBeenCalled();
        // Still a member, so the tab still plays the class.
        expect(getActiveClass()?.id).toBe(7);
    });

    it("forgets the class this tab is playing and goes back to the classes", async () => {
        setActiveClass(activeClass());
        const { answer } = startLeaving();

        await answer({ ok: true });

        expect(mocks.leaveClass).toHaveBeenCalledWith("student-token", 7);
        expect(getActiveClass()).toBeNull();
        expect(mocks.push).toHaveBeenCalledWith("/classroom");
    });

    it("keeps another class the tab is playing", async () => {
        setActiveClass(activeClass({ id: 9, name: "11a Informatik" }));
        const { answer } = startLeaving();

        await answer({ ok: true });

        expect(getActiveClass()?.id).toBe(9);
        expect(mocks.push).toHaveBeenCalledWith("/classroom");
    });
});
