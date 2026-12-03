import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";

import { TeacherHub } from "~/components/classroom/teacher/TeacherHub";
import { classHref, courseLevelRefs } from "~/lib/classroom";
import { CLASS_LIMITS, type TeacherClassSummary } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, makeDetail, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    createClass: vi.fn(),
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
    createClass: mocks.createClass,
}));

function summary(overrides: Partial<TeacherClassSummary> & { id: number }): TeacherClassSummary {
    return {
        name: `Class ${overrides.id}`,
        code: "ABCDEFGH",
        levelCount: 0,
        memberCount: 0,
        joinOpen: true,
        dueAt: null,
        createdAt: "2026-11-01T09:00:00.000Z",
        ...overrides,
    };
}

function openDialog(classes: TeacherClassSummary[] = [summary({ id: 1 })]) {
    renderInLanguage(<TeacherHub classes={classes} onReload={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.hub.new") }));
    return within(screen.getByRole("dialog", { name: en("classroom.teacher.create.title") }));
}

beforeEach(() => {
    mocks.push.mockReset();
    mocks.createClass.mockReset();
});

afterEach(cleanup);

describe("the new class dialog", () => {
    it("offers an empty plan and every course, with the empty plan picked", () => {
        const dialog = openDialog();
        const radios = dialog.getAllByRole("radio");
        expect(radios.map(radio => (radio as HTMLInputElement).value)).toEqual([
            "empty",
            "beginner",
            "advanced",
            "pro",
        ]);
        expect(dialog.getByRole("radio", { name: new RegExp(en("classroom.teacher.create.empty")) })).toBeChecked();
        expect(
            dialog.getByRole("radio", {
                name: new RegExp(
                    en("classroom.teacher.create.courseLevels.other", { count: courseLevelRefs("advanced").length }),
                ),
            }),
        ).toHaveAttribute("value", "advanced");
    });

    it("refuses an empty or blank name without calling the Worker", async () => {
        const dialog = openDialog();
        fireEvent.change(dialog.getByLabelText(en("classroom.teacher.field.name")), { target: { value: "   " } });
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.create.submit") }));
        });
        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.error.invalid_name"));
        expect(dialog.getByLabelText(en("classroom.teacher.field.name"))).toHaveAttribute("aria-invalid", "true");
        expect(mocks.createClass).not.toHaveBeenCalled();
    });

    it("creates an empty class with a cleaned name and opens its Levels tab", async () => {
        mocks.createClass.mockResolvedValue({ ok: true, class: makeDetail({ id: 77 }) });
        const dialog = openDialog();
        fireEvent.change(dialog.getByLabelText(en("classroom.teacher.field.name")), {
            target: { value: "  10b   Informatik " },
        });
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.create.submit") }));
        });
        expect(mocks.createClass).toHaveBeenCalledWith("teacher-token", { name: "10b Informatik", levels: [] });
        expect(mocks.push).toHaveBeenCalledWith(classHref(77, { tab: "levels" }));
    });

    it.each(["beginner", "advanced", "pro"] as const)("starts from the whole %s course", async course => {
        mocks.createClass.mockResolvedValue({ ok: true, class: makeDetail({ id: 5 }) });
        const dialog = openDialog();
        fireEvent.change(dialog.getByLabelText(en("classroom.teacher.field.name")), { target: { value: "AG Git" } });
        fireEvent.click(dialog.getByRole("radio", { name: new RegExp(`^${en(`difficulty.${course}`)}`) }));
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.create.submit") }));
        });
        expect(mocks.createClass).toHaveBeenCalledWith("teacher-token", {
            name: "AG Git",
            levels: courseLevelRefs(course),
        });
        expect(mocks.createClass.mock.calls[0]![1].levels.length).toBeGreaterThan(0);
        expect(mocks.push).toHaveBeenCalledWith(classHref(5, { tab: "levels" }));
    });

    it("shows the Worker's refusal and stays open", async () => {
        mocks.createClass.mockResolvedValue({ ok: false, code: "too_many_classes", status: 409, retryable: false });
        const dialog = openDialog();
        fireEvent.change(dialog.getByLabelText(en("classroom.teacher.field.name")), { target: { value: "Q2" } });
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.create.submit") }));
        });
        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.error.too_many_classes"));
        expect(mocks.push).not.toHaveBeenCalled();
        expect(dialog.getByRole("button", { name: en("classroom.teacher.create.submit") })).toBeEnabled();
    });
});

describe("the teacher hub", () => {
    it("walks a new teacher through the three steps and opens the dialog", () => {
        renderInLanguage(<TeacherHub classes={[]} onReload={vi.fn()} />);
        expect(screen.getByRole("heading", { name: en("classroom.teacher.first.title") })).toBeInTheDocument();
        const steps = within(screen.getByRole("list")).getAllByRole("listitem");
        expect(steps).toHaveLength(3);
        expect(steps[0]).toHaveTextContent(en("classroom.teacher.first.step.create"));
        expect(steps[1]).toHaveTextContent(en("classroom.teacher.first.step.levels"));
        expect(steps[2]).toHaveTextContent(en("classroom.teacher.first.step.share"));
        // Nothing about limits for a teacher with no classes.
        expect(screen.queryByText(/classes used/)).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.first.cta") }));
        expect(screen.getByRole("dialog", { name: en("classroom.teacher.create.title") })).toBeInTheDocument();
    });

    it("links every class to its page and sums it up", () => {
        const onReload = vi.fn();
        renderInLanguage(
            <TeacherHub
                classes={[
                    summary({ id: 3, name: "7a", memberCount: 1, levelCount: 18 }),
                    summary({ id: 9, name: "Info-AG", memberCount: 24, levelCount: 1, joinOpen: false }),
                ]}
                onReload={onReload}
            />,
        );
        const links = screen.getAllByRole("link");
        expect(links.map(link => link.getAttribute("href"))).toEqual([classHref(3), classHref(9)]);
        expect(links[0]).toHaveTextContent("7a");
        expect(links[0]).toHaveTextContent(en("classroom.teacher.students.one", { count: 1 }));
        expect(links[0]).toHaveTextContent(en("classroom.teacher.levels.other", { count: 18 }));
        expect(links[0]).toHaveTextContent(en("classroom.teacher.joinOpen"));
        expect(links[1]).toHaveTextContent(en("classroom.teacher.students.other", { count: 24 }));
        expect(links[1]).toHaveTextContent(en("classroom.teacher.levels.one", { count: 1 }));
        expect(links[1]).toHaveTextContent(en("classroom.teacher.joinClosed"));
        expect(links[1]).toHaveTextContent("ABCD-EFGH");
        expect(screen.queryByText(/classes used/)).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.hub.refresh") }));
        expect(onReload).toHaveBeenCalledTimes(1);
    });

    it("mentions the class limit only near it, and blocks new classes at it", () => {
        const many = (count: number) => Array.from({ length: count }, (_, i) => summary({ id: i + 1 }));
        const { unmount } = renderInLanguage(
            <TeacherHub classes={many(CLASS_LIMITS.classesPerTeacher - 1)} onReload={vi.fn()} />,
        );
        expect(
            screen.getByText(
                en("classroom.teacher.hub.limit", {
                    count: CLASS_LIMITS.classesPerTeacher - 1,
                    max: CLASS_LIMITS.classesPerTeacher,
                }),
            ),
        ).toBeInTheDocument();
        expect(screen.getByRole("button", { name: en("classroom.teacher.hub.new") })).toBeEnabled();
        unmount();

        renderInLanguage(<TeacherHub classes={many(CLASS_LIMITS.classesPerTeacher)} onReload={vi.fn()} />);
        expect(screen.getByRole("button", { name: en("classroom.teacher.hub.new") })).toBeDisabled();
    });
});
