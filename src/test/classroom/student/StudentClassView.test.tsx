import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";

import { StudentClassView } from "~/components/classroom/student/StudentClassView";
import { classHref, getActiveClass, levelHref } from "~/lib/classroom";
import type { StudentClassSummary } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { ProgressManager } from "~/models/ProgressManager";
import { en, levelName, makeSummary, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    leaveClass: vi.fn(),
    search: new URLSearchParams(),
    progress: { completedLevels: {} as Record<string, number[]>, levelStars: {} as Record<string, number> },
    pendingCount: 0,
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: mocks.push, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
    useSearchParams: () => mocks.search,
}));
vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({
        authed: (call: (token: string) => Promise<unknown>) => call("student-token"),
        pendingCount: mocks.pendingCount,
        status: "idle",
        syncNow: vi.fn(),
    }),
}));
// One manager for the whole file, like the game's own: the progress hook re-subscribes whenever
// the manager changes, so a fresh object per render would never settle.
const progressManager = { getProgress: () => ({ ...mocks.progress }) };
vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ progressManager }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    leaveClass: mocks.leaveClass,
}));

const LEVELS = ["intro/1", "intro/2", "intro/3"];

function renderView(summary: StudentClassSummary, preview = false) {
    return renderInLanguage(<StudentClassView summary={summary} preview={preview} />);
}

/** The level buttons, in class order. */
function levelButtons() {
    const list = screen.getByRole("list", { name: en("classroom.class.levelsTitle") });
    return within(list).getAllByRole("button");
}

const continueButton = () =>
    screen.getByRole("button", { name: new RegExp(`^${en("classroom.class.continue", { level: "" })}`) });

beforeEach(() => {
    mocks.push.mockReset();
    mocks.leaveClass.mockReset();
    mocks.search = new URLSearchParams();
    mocks.progress = { completedLevels: {}, levelStars: {} };
    mocks.pendingCount = 0;
    sessionStorage.clear();
});

afterEach(cleanup);

describe("a class played in order", () => {
    const summary = makeSummary({ levels: LEVELS, sequential: true });

    it("opens the done levels and the next one, and locks the rest", () => {
        mocks.progress.completedLevels = { Intro: [1] };
        renderView(summary);

        const [done, next, locked] = levelButtons();
        expect(done).toBeEnabled();
        expect(done).toHaveTextContent(en("classroom.rail.done", { stars: 1 }));
        expect(next).toBeEnabled();
        expect(next).toHaveTextContent("HEAD");
        expect(next).toHaveTextContent(en("classroom.rail.next"));
        expect(locked).toBeDisabled();
        expect(locked).toHaveTextContent(en("classroom.rail.locked"));
    });

    it("marks exactly one level as HEAD", () => {
        mocks.progress.completedLevels = { Intro: [1] };
        renderView(summary);
        expect(levelButtons().filter(button => button.textContent?.includes("HEAD"))).toHaveLength(1);
    });

    it("shows how far the student got", () => {
        mocks.progress.completedLevels = { Intro: [1] };
        renderView(summary);
        const bar = screen.getByRole("progressbar");
        expect(bar).toHaveAttribute("aria-valuenow", "1");
        expect(bar).toHaveAttribute("aria-valuemax", "3");
        expect(screen.getByRole("heading", { name: "1 of 3 levels done" })).toBeInTheDocument();
    });
});

describe("a free class", () => {
    it("locks nothing, but still points at one next level", () => {
        mocks.progress.completedLevels = { Intro: [2] };
        renderView(makeSummary({ levels: LEVELS, sequential: false }));

        const buttons = levelButtons();
        expect(buttons.every(button => !(button as HTMLButtonElement).disabled)).toBe(true);
        expect(buttons[0]).toHaveTextContent("HEAD");
        expect(buttons[2]).toHaveTextContent(en("classroom.rail.open"));
    });
});

describe("continuing", () => {
    it("names the next level, remembers the class for the tab and opens the level", () => {
        mocks.progress.completedLevels = { Intro: [1] };
        const summary = makeSummary({ levels: LEVELS, sequential: true });
        renderView(summary);

        const button = continueButton();
        expect(button).toHaveTextContent(en("classroom.class.continue", { level: levelName("intro/2") }));
        fireEvent.click(button);

        expect(mocks.push).toHaveBeenCalledWith(levelHref("intro/2"));
        expect(getActiveClass()).toEqual({
            id: summary.id,
            name: summary.name,
            levels: LEVELS,
            sequential: true,
            graphVisible: true,
            graphInteractive: true,
            visualMode: true,
            preview: false,
        });
    });

    it("remembers how the class wants the graph, for the level page", () => {
        renderView(makeSummary({ levels: LEVELS, graphVisible: true, graphInteractive: false }));
        fireEvent.click(continueButton());
        expect(getActiveClass()).toMatchObject({ graphVisible: true, graphInteractive: false });
    });

    it("remembers whether the class allows the visual mode", () => {
        renderView(makeSummary({ levels: LEVELS, visualMode: false }));
        fireEvent.click(continueButton());
        expect(getActiveClass()).toMatchObject({ visualMode: false });
    });

    it("starts any open level from the rail", () => {
        renderView(makeSummary({ levels: LEVELS }));
        fireEvent.click(levelButtons()[2]!);
        expect(mocks.push).toHaveBeenCalledWith(levelHref("intro/3"));
        expect(getActiveClass()?.id).toBe(7);
    });

    it("follows a level cleared while the page is open", () => {
        renderView(makeSummary({ levels: LEVELS, sequential: true }));
        expect(levelButtons()[1]).toBeDisabled();

        mocks.progress.completedLevels = { Intro: [1] };
        act(() => {
            window.dispatchEvent(new Event(ProgressManager.CHANGE_EVENT));
        });

        expect(levelButtons()[1]).toBeEnabled();
        expect(levelButtons()[1]).toHaveTextContent("HEAD");
    });
});

describe("the commit graph", () => {
    it("says nothing while the class leaves the graph as it is", () => {
        renderView(makeSummary({ levels: LEVELS }));
        expect(screen.queryByText(en("classroom.class.graphViewOnly"))).not.toBeInTheDocument();
        expect(screen.queryByText(en("classroom.class.graphHidden"))).not.toBeInTheDocument();
    });

    it("says once when the teacher made the graph view-only", () => {
        renderView(makeSummary({ levels: LEVELS, graphInteractive: false }));
        expect(screen.getByText(en("classroom.class.graphViewOnly"))).toBeInTheDocument();
        expect(screen.queryByText(en("classroom.class.graphHidden"))).not.toBeInTheDocument();
    });

    it("says so when the teacher turned the graph off, whatever interaction is set to", () => {
        for (const graphInteractive of [true, false]) {
            renderView(makeSummary({ levels: LEVELS, graphVisible: false, graphInteractive }));
            expect(screen.getByText(en("classroom.class.graphHidden"))).toBeInTheDocument();
            expect(screen.queryByText(en("classroom.class.graphViewOnly"))).not.toBeInTheDocument();
            cleanup();
        }
    });

    it("says once when the teacher turned the visual mode off, next to a view-only graph if that is set too", () => {
        renderView(makeSummary({ levels: LEVELS, visualMode: false }));
        expect(screen.getByText(en("classroom.class.visualOff"))).toBeInTheDocument();
        expect(screen.queryByText(en("classroom.class.graphViewOnly"))).not.toBeInTheDocument();
        cleanup();

        renderView(makeSummary({ levels: LEVELS, visualMode: false, graphInteractive: false }));
        expect(screen.getByText(en("classroom.class.visualOff"))).toBeInTheDocument();
        expect(screen.getByText(en("classroom.class.graphViewOnly"))).toBeInTheDocument();
    });

    it("leaves the visual mode out when the graph is hidden, since that already says terminal only", () => {
        renderView(makeSummary({ levels: LEVELS, graphVisible: false, visualMode: false }));
        expect(screen.getByText(en("classroom.class.graphHidden"))).toBeInTheDocument();
        expect(screen.queryByText(en("classroom.class.visualOff"))).not.toBeInTheDocument();
    });

    it("shows the teacher's preview the same line", () => {
        renderView(makeSummary({ levels: LEVELS, graphInteractive: false }), true);
        expect(screen.getByText(en("classroom.class.graphViewOnly"))).toBeInTheDocument();
    });
});

describe("leaving", () => {
    it("asks once before leaving, then leaves and goes back to the classes", async () => {
        mocks.leaveClass.mockResolvedValue({ ok: true });
        renderView(makeSummary({ levels: LEVELS }));

        fireEvent.click(screen.getByRole("button", { name: en("classroom.leave.action") }));
        expect(mocks.leaveClass).not.toHaveBeenCalled();
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.leave.confirm") }));
        });

        expect(mocks.leaveClass).toHaveBeenCalledWith("student-token", 7);
        expect(mocks.push).toHaveBeenCalledWith("/classroom");
    });
});

describe("the teacher's preview", () => {
    it("says it is a preview, leads back to the dashboard and cannot leave the class", () => {
        renderView(makeSummary({ levels: LEVELS }), true);

        expect(screen.getByText(en("classroom.preview.banner"))).toBeInTheDocument();
        expect(screen.getByRole("link", { name: en("classroom.preview.back") })).toHaveAttribute("href", classHref(7));
        expect(screen.queryByRole("button", { name: en("classroom.leave.action") })).not.toBeInTheDocument();
    });

    it("remembers the class as a preview, so `next` finishes in the preview", () => {
        renderView(makeSummary({ levels: LEVELS }), true);
        fireEvent.click(continueButton());
        expect(getActiveClass()?.preview).toBe(true);
    });
});

describe("a finished class", () => {
    it("celebrates instead of offering to continue", () => {
        mocks.progress.completedLevels = { Intro: [1, 2, 3] };
        mocks.search = new URLSearchParams("id=7&done=1");
        renderView(makeSummary({ levels: LEVELS, sequential: true }));

        expect(screen.getByRole("heading", { name: en("classroom.complete.title") })).toBeInTheDocument();
        expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
        expect(levelButtons().every(button => !(button as HTMLButtonElement).disabled)).toBe(true);
        expect(
            screen.queryByRole("button", { name: new RegExp(`^${en("classroom.class.continue", { level: "" })}`) }),
        ).not.toBeInTheDocument();
    });
});

describe("a class without levels", () => {
    it("says the teacher has not added any yet", () => {
        renderView(makeSummary());
        expect(screen.getByRole("heading", { name: en("classroom.class.emptyTitle") })).toBeInTheDocument();
        expect(screen.queryByRole("list", { name: en("classroom.class.levelsTitle") })).not.toBeInTheDocument();
    });
});

describe("progress not yet synced", () => {
    it("tells the student the teacher will see it after the sync", () => {
        mocks.pendingCount = 2;
        renderView(makeSummary({ levels: LEVELS }));
        expect(screen.getByText(en("classroom.class.pending"))).toBeInTheDocument();
    });
});
