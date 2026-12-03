import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";

import { ProgressTab } from "~/components/classroom/teacher/ProgressTab";
import { AUTO_REFRESH_MS } from "~/components/classroom/teacher/autoRefresh";
import type { MemberSort } from "~/components/classroom/teacher/progress";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, levelName, makeDetail, makeMember, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    getClass: vi.fn(),
    removeMember: vi.fn(),
}));

vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ authed: (call: (token: string) => Promise<unknown>) => call("teacher-token") }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    getClass: mocks.getClass,
    removeMember: mocks.removeMember,
}));

const MINUTE = 60_000;
const NOW = Date.parse("2026-12-03T12:00:00Z");
const LEVELS = ["intro/1", "intro/2", "intro/3"];

const ana = makeMember({ username: "ana", current: "intro/3" });
const ben = makeMember({ username: "ben", current: "intro/1" });
const CLASS = makeDetail({ levels: LEVELS, members: [ana, ben] });

/**
 * The tab as the dashboard shows it: the class held in state, and every class the tab hands up
 * counted as loaded at that moment.
 */
function Dashboard({
    initial,
    loadedAt,
    onDetailChange,
}: {
    initial: TeacherClassDetail;
    loadedAt: number;
    onDetailChange: (detail: TeacherClassDetail) => void;
}) {
    const [shown, setShown] = useState({ detail: initial, loadedAt });
    const [sort, setSort] = useState<MemberSort>("name");
    return (
        <ProgressTab
            detail={shown.detail}
            loadedAt={shown.loadedAt}
            onDetailChange={detail => {
                onDetailChange(detail);
                setShown({ detail, loadedAt: Date.now() });
            }}
            sort={sort}
            onSortChange={setSort}
            onGoTo={vi.fn()}
        />
    );
}

function renderTab({ loadedAt = Date.now(), detail = CLASS }: { loadedAt?: number; detail?: TeacherClassDetail } = {}) {
    const onDetailChange = vi.fn();
    renderInLanguage(<Dashboard initial={detail} loadedAt={loadedAt} onDetailChange={onDetailChange} />);
    return { onDetailChange };
}

const open = en("classroom.teacher.matrix.cellOpen");
const cellName = (username: string, ref: string, head = false) =>
    `${username} · ${levelName(ref)}: ${open}${head ? ` · ${en("classroom.teacher.matrix.cellHead")}` : ""}`;

const updated = (time: string) => en("classroom.teacher.progress.updated", { time });

beforeEach(() => {
    mocks.getClass.mockReset();
    mocks.removeMember.mockReset();
});

afterEach(() => {
    cleanup();
    sessionStorage.clear();
    vi.useRealTimers();
});

describe("the progress tab", () => {
    describe("data loaded a while ago", () => {
        // Date too: the tab decides by the age of the data it was given, not by when it mounted.
        const fakeClock = () => {
            vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
            vi.setSystemTime(NOW);
        };
        const wait = (ms: number) =>
            act(async () => {
                await vi.advanceTimersByTimeAsync(ms);
            });

        it("reloads at once when it opens on data older than the refresh interval", async () => {
            fakeClock();
            const fresh = makeDetail({ levels: LEVELS, members: [ana] });
            mocks.getClass.mockResolvedValue({ ok: true, view: "teacher", class: fresh });
            const { onDetailChange } = renderTab({ loadedAt: NOW - AUTO_REFRESH_MS - MINUTE });

            expect(mocks.getClass).toHaveBeenCalledTimes(1);
            expect(mocks.getClass).toHaveBeenCalledWith("teacher-token", 42);
            await wait(0);
            expect(onDetailChange).toHaveBeenCalledWith(fresh);
            // A quiet reload: nothing to announce, nothing to report.
            expect(screen.queryByRole("alert")).toBeNull();

            // From here the reload is the new last load.
            await wait(AUTO_REFRESH_MS - MINUTE);
            expect(mocks.getClass).toHaveBeenCalledTimes(1);
        });

        it("does not reload at once on fresh data, and counts the interval from when it was loaded", async () => {
            fakeClock();
            mocks.getClass.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
            renderTab({ loadedAt: NOW - MINUTE });

            expect(mocks.getClass).not.toHaveBeenCalled();
            await wait(AUTO_REFRESH_MS - 2 * MINUTE);
            expect(mocks.getClass).not.toHaveBeenCalled();
            await wait(MINUTE);
            expect(mocks.getClass).toHaveBeenCalledTimes(1);
        });

        it("says how old the shown data is instead of calling it new", async () => {
            fakeClock();
            let answer!: (value: unknown) => void;
            mocks.getClass.mockReturnValue(
                new Promise(resolve => {
                    answer = resolve;
                }),
            );
            renderTab({ loadedAt: NOW - 20 * MINUTE });

            expect(screen.getByText(updated("20 minutes ago"))).toBeInTheDocument();
            expect(screen.queryByText(updated("now"))).toBeNull();

            // Once the reload it started arrives, the data is new.
            await act(async () => answer({ ok: true, view: "teacher", class: CLASS }));
            expect(screen.getByText(updated("now"))).toBeInTheDocument();
        });
    });

    describe("focus around the student dialog", () => {
        it("goes back to the cell that opened a student once the dialog closes", async () => {
            renderTab();
            const cell = screen.getByRole("gridcell", { name: cellName("ben", "intro/2") });

            act(() => cell.focus());
            fireEvent.keyDown(cell, { key: "Enter" });
            const dialog = await screen.findByRole("dialog", { name: "ben" });
            await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));

            fireEvent.keyDown(document.activeElement!, { key: "Escape" });
            await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
            await waitFor(() => expect(cell).toHaveFocus());
        });

        it("lands on the grid's Tab stop after the student who opened it was removed", async () => {
            mocks.removeMember.mockResolvedValue({ ok: true });
            const { onDetailChange } = renderTab();
            const grid = screen.getByRole("grid");
            const cell = screen.getByRole("gridcell", { name: cellName("ana", "intro/3", true) });

            act(() => cell.focus());
            fireEvent.keyDown(cell, { key: "Enter" });
            const dialog = within(await screen.findByRole("dialog", { name: "ana" }));
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.remove") }));
            await act(async () => {
                fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.removeConfirm") }));
            });
            expect(mocks.removeMember).toHaveBeenCalledWith("teacher-token", 42, "ana");
            expect(onDetailChange).toHaveBeenCalledWith(expect.objectContaining({ members: [ben] }));
            await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
            expect(cell).not.toBeInTheDocument();

            // ben moved up into ana's row, so the stop is his cell in the same column.
            const stops = grid.querySelectorAll<HTMLElement>('[data-cell][tabindex="0"]');
            expect(stops).toHaveLength(1);
            expect(stops[0]).toHaveAccessibleName(cellName("ben", "intro/3"));
            await waitFor(() => expect(stops[0]).toHaveFocus());
        });

        it("says who left and lands on the empty class's title once the last student is removed", async () => {
            mocks.removeMember.mockResolvedValue({ ok: true });
            renderTab({ detail: makeDetail({ levels: LEVELS, members: [ana] }) });
            const cell = screen.getByRole("gridcell", { name: cellName("ana", "intro/3", true) });

            act(() => cell.focus());
            fireEvent.keyDown(cell, { key: "Enter" });
            const dialog = within(await screen.findByRole("dialog", { name: "ana" }));
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.remove") }));
            await act(async () => {
                fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.removeConfirm") }));
            });
            await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

            // The grid is gone, so focus goes to the heading that replaced it, not to the page body.
            const title = screen.getByRole("heading", { name: en("classroom.teacher.progress.emptyTitle") });
            await waitFor(() => expect(title).toHaveFocus());
            // The same live region stays on the page across the switch, so the change is read out.
            expect(screen.getByText(en("classroom.teacher.student.removed", { name: "ana" }))).toHaveAttribute(
                "role",
                "status",
            );
        });

        it("keeps focus on the remove button when removing fails", async () => {
            mocks.removeMember.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
            const { onDetailChange } = renderTab();
            const cell = screen.getByRole("gridcell", { name: cellName("ben", "intro/1", true) });

            act(() => cell.focus());
            fireEvent.keyDown(cell, { key: "Enter" });
            const dialog = within(await screen.findByRole("dialog", { name: "ben" }));
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.student.remove") }));
            const confirm = dialog.getByRole("button", { name: en("classroom.teacher.student.removeConfirm") });
            await act(async () => {
                fireEvent.click(confirm);
            });

            // Still in the dialog, with the error shown and focus where the teacher can try again.
            expect(onDetailChange).not.toHaveBeenCalled();
            expect(screen.getByRole("dialog", { name: "ben" })).toBeInTheDocument();
            expect(confirm).toBeEnabled();
            expect(confirm).toHaveFocus();
        });
    });
});
