import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";

import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import { ProgressMatrix } from "~/components/classroom/teacher/ProgressMatrix";
import { formatDate } from "~/components/classroom/teacher/format";
import type { MemberProgress } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, levelName, makeDetail, makeMember, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    getClass: vi.fn(),
    removeMember: vi.fn(),
}));

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: mocks.push, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
}));
vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ authed: (call: (token: string) => Promise<unknown>) => call("teacher-token") }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    getClass: mocks.getClass,
    removeMember: mocks.removeMember,
}));

const NOW = Date.parse("2026-12-03T12:00:00Z");
const LEVELS = ["intro/1", "intro/2", "intro/3"];
const CLEARED = "2026-11-20T10:00:00.000Z";

const ana = makeMember({
    username: "ana",
    lastActiveAt: new Date(NOW - 5 * 60_000).toISOString(),
    current: "intro/3",
    completed: {
        "intro/1": { at: CLEARED, stars: 3 },
        "intro/2": { at: CLEARED, stars: 0 },
        // Not part of the class: must not count.
        "files/1": { at: CLEARED, stars: 3 },
    },
});
const ben = makeMember({ username: "ben", current: "intro/1" });

function renderMatrix(members: MemberProgress[] = [ana, ben], onOpenMember = vi.fn()) {
    renderInLanguage(<ProgressMatrix levels={LEVELS} members={members} now={NOW} onOpenMember={onOpenMember} />);
    return { onOpenMember, grid: screen.getByRole("grid") };
}

function cellName(username: string, ref: string, state: string, head = false) {
    return `${username} · ${levelName(ref)}: ${state}${head ? ` · ${en("classroom.teacher.matrix.cellHead")}` : ""}`;
}

const cleared = (stars: number) =>
    en("classroom.teacher.matrix.cellDone", {
        date: formatDate(CLEARED, "en"),
        stars: en("stars.count", { count: stars }),
    });

beforeEach(() => {
    mocks.getClass.mockReset();
    mocks.removeMember.mockReset();
    mocks.push.mockReset();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("the progress matrix", () => {
    it("draws one row per student and one column per level, plus the name column", () => {
        const { grid } = renderMatrix();
        expect(grid).toHaveAttribute("aria-rowcount", "3");
        expect(grid).toHaveAttribute("aria-colcount", "4");
        expect(within(grid).getAllByRole("gridcell")).toHaveLength(2 * LEVELS.length);
        expect(within(grid).getAllByRole("columnheader")).toHaveLength(LEVELS.length + 1);
    });

    it("names cleared cells with the date and stars, open cells as not cleared, and marks HEAD", () => {
        renderMatrix();
        expect(screen.getByRole("gridcell", { name: cellName("ana", "intro/1", cleared(3)) })).toBeInTheDocument();
        // A level saved with 0 stars still shows as cleared with the minimum of one.
        expect(screen.getByRole("gridcell", { name: cellName("ana", "intro/2", cleared(1)) })).toBeInTheDocument();

        const head = screen.getByRole("gridcell", {
            name: cellName("ana", "intro/3", en("classroom.teacher.matrix.cellOpen"), true),
        });
        expect(head).toHaveTextContent("HEAD");

        const benHead = screen.getByRole("gridcell", {
            name: cellName("ben", "intro/1", en("classroom.teacher.matrix.cellOpen"), true),
        });
        expect(benHead).toHaveTextContent("HEAD");
        const open = screen.getByRole("gridcell", {
            name: cellName("ben", "intro/2", en("classroom.teacher.matrix.cellOpen")),
        });
        expect(open).not.toHaveTextContent("HEAD");
    });

    it("counts only the class's levels for each student and each column", () => {
        renderMatrix();
        const anaRow = screen.getByRole("button", {
            name: en("classroom.teacher.matrix.studentLabel", {
                name: "ana",
                done: 2,
                total: 3,
                active: en("classroom.teacher.matrix.active", { time: "5 minutes ago" }),
            }),
        });
        expect(anaRow).toHaveTextContent("2/3");

        const benRow = screen.getByRole("button", {
            name: en("classroom.teacher.matrix.studentLabel", {
                name: "ben",
                done: 0,
                total: 3,
                active: en("classroom.teacher.matrix.neverActive"),
            }),
        });
        expect(benRow).toHaveTextContent("0/3");

        for (const [ref, done] of [
            ["intro/1", 1],
            ["intro/2", 1],
            ["intro/3", 0],
        ] as const) {
            expect(
                screen.getByRole("columnheader", {
                    name: en("classroom.teacher.matrix.column", { level: levelName(ref), ref, done, total: 2 }),
                }),
            ).toBeInTheDocument();
        }
    });

    it("is a single Tab stop that the arrow keys move around", () => {
        const { grid } = renderMatrix();
        const tabbable = grid.querySelectorAll('[tabindex="0"]');
        expect(tabbable).toHaveLength(1);
        expect(tabbable[0]).toHaveAttribute("data-cell", "0:0");

        const at = (cell: string) => grid.querySelector<HTMLElement>(`[data-cell="${cell}"]`)!;
        at("0:0").focus();

        fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
        expect(document.activeElement).toBe(at("0:1"));
        fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        expect(document.activeElement).toBe(at("1:1"));
        // The edges hold.
        fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        expect(document.activeElement).toBe(at("1:1"));
        fireEvent.keyDown(document.activeElement!, { key: "End" });
        expect(document.activeElement).toBe(at("1:3"));
        fireEvent.keyDown(document.activeElement!, { key: "Home" });
        expect(document.activeElement).toBe(at("1:0"));
        fireEvent.keyDown(document.activeElement!, { key: "End", ctrlKey: true });
        expect(document.activeElement).toBe(at("1:3"));
        fireEvent.keyDown(document.activeElement!, { key: "Home", ctrlKey: true });
        expect(document.activeElement).toBe(at("0:0"));

        // The roving stop follows focus.
        fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
        expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
        expect(at("0:1")).toHaveAttribute("tabindex", "0");
    });

    it("opens a student from their name, a click on a cell, or Enter and Space on a cell", () => {
        const { onOpenMember, grid } = renderMatrix();
        fireEvent.click(screen.getByRole("button", { name: /^ben:/ }));
        expect(onOpenMember).toHaveBeenLastCalledWith("ben");

        fireEvent.click(screen.getByRole("gridcell", { name: cellName("ana", "intro/1", cleared(3)) }));
        expect(onOpenMember).toHaveBeenLastCalledWith("ana");

        const cell = grid.querySelector<HTMLElement>('[data-cell="1:2"]')!;
        cell.focus();
        fireEvent.keyDown(cell, { key: "Enter" });
        expect(onOpenMember).toHaveBeenLastCalledWith("ben");
        fireEvent.keyDown(cell, { key: " " });
        expect(onOpenMember).toHaveBeenCalledTimes(4);
    });
});

describe("the progress tab", () => {
    function renderProgress(detail = makeDetail({ levels: LEVELS, members: [ben, ana] })) {
        const onDetailChange = vi.fn();
        renderInLanguage(<ClassDashboard detail={detail} onDetailChange={onDetailChange} initialTab="progress" />);
        return { onDetailChange, detail };
    }

    const rowOrder = () =>
        Array.from(screen.getByRole("grid").querySelectorAll("tbody th button")).map(
            button => button.querySelector("span")!.textContent,
        );

    it("invites the first students when the class is empty", () => {
        renderProgress(makeDetail({ levels: LEVELS, joinOpen: false }));
        expect(screen.getByText(en("classroom.teacher.progress.emptyTitle"))).toBeInTheDocument();
        expect(screen.getByText(en("classroom.teacher.progress.closedHint"))).toBeInTheDocument();
        expect(screen.queryByRole("grid")).toBeNull();
    });

    it("asks for levels when students joined a class without any", () => {
        renderProgress(makeDetail({ members: [ana] }));
        expect(screen.getByText(en("classroom.teacher.progress.noLevelsTitle"))).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.progress.pickLevels") }));
        expect(screen.getByRole("tab", { name: /Levels/ })).toHaveAttribute("aria-selected", "true");
    });

    it("sorts by name or by progress", () => {
        renderProgress(makeDetail({ levels: LEVELS, members: [ana, ben, makeMember({ username: "Cleo" })] }));
        expect(rowOrder()).toEqual(["ana", "ben", "Cleo"]);

        const byProgress = screen.getByRole("button", { name: en("classroom.teacher.progress.sort.progress") });
        fireEvent.click(byProgress);
        expect(byProgress).toHaveAttribute("aria-pressed", "true");
        expect(rowOrder()[0]).toBe("ana");
    });

    it("refreshes on request and reports a failure", async () => {
        const { detail, onDetailChange } = renderProgress();
        const fresh = { ...detail, members: [ana] };
        mocks.getClass.mockResolvedValueOnce({ ok: true, view: "teacher", class: fresh });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.progress.refresh") }));
        });
        expect(mocks.getClass).toHaveBeenCalledWith("teacher-token", 42);
        expect(onDetailChange).toHaveBeenCalledWith(fresh);
        expect(screen.getByText(en("classroom.teacher.progress.refreshed"))).toBeInTheDocument();

        mocks.getClass.mockResolvedValueOnce({ ok: false, code: "network_error", status: 0, retryable: true });
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.progress.refresh") }));
        });
        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.network_error"));
    });

    it("refreshes quietly every minute while the page is visible", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
        mocks.getClass.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
        renderProgress();

        await act(async () => {
            vi.advanceTimersByTime(60_000);
        });
        expect(mocks.getClass).toHaveBeenCalledTimes(1);
        // A failed automatic refresh stays silent.
        expect(screen.queryByRole("alert")).toBeNull();

        const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
        await act(async () => {
            vi.advanceTimersByTime(60_000);
        });
        expect(mocks.getClass).toHaveBeenCalledTimes(1);
        visibility.mockRestore();
    });

    it("removes a student only after confirming", async () => {
        const { onDetailChange } = renderProgress();
        mocks.removeMember.mockResolvedValue({ ok: true });

        fireEvent.click(screen.getByRole("button", { name: /^ana:/ }));
        const dialog = within(await screen.findByRole("dialog"));
        expect(dialog.getByText(en("classroom.teacher.student.done", { done: 2, total: 3 }))).toBeInTheDocument();

        fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.remove") }));
        expect(
            dialog.getByText(en("classroom.teacher.student.removeQuestion", { name: "ana", class: "10b Informatik" })),
        ).toBeInTheDocument();
        expect(mocks.removeMember).not.toHaveBeenCalled();

        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.removeConfirm") }));
        });
        expect(mocks.removeMember).toHaveBeenCalledWith("teacher-token", 42, "ana");
        expect(onDetailChange).toHaveBeenCalledWith(expect.objectContaining({ members: [ben] }));
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });
});
