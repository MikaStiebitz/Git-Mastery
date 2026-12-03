import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";

import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import { endOfLocalDay } from "~/components/classroom/teacher/format";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, makeDetail, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    updateClass: vi.fn(),
    regenerateCode: vi.fn(),
    deleteClass: vi.fn(),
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
    updateClass: mocks.updateClass,
    regenerateCode: mocks.regenerateCode,
    deleteClass: mocks.deleteClass,
}));

function renderSettings(detail: TeacherClassDetail = makeDetail()) {
    const onDetailChange = vi.fn();
    renderInLanguage(<ClassDashboard detail={detail} onDetailChange={onDetailChange} initialTab="settings" />);
    return { onDetailChange };
}

const save = () => screen.getByRole("button", { name: en("classroom.teacher.settings.save") });

beforeEach(() => {
    mocks.push.mockReset();
    mocks.updateClass.mockReset();
    mocks.regenerateCode.mockReset();
    mocks.deleteClass.mockReset();
});

afterEach(() => {
    cleanup();
    // The dashboard keeps unsaved drafts in sessionStorage; every test starts from a clean tab.
    sessionStorage.clear();
});

describe("the settings tab", () => {
    it("sends only the changed fields, with the deadline at the end of the picked day", async () => {
        const saved = makeDetail({ name: "10c Informatik" });
        mocks.updateClass.mockResolvedValue({ ok: true, class: saved });
        const { onDetailChange } = renderSettings();

        expect(save()).toBeDisabled();
        fireEvent.change(screen.getByLabelText(en("classroom.teacher.field.name")), {
            target: { value: " 10c  Informatik " },
        });
        fireEvent.change(screen.getByLabelText(en("classroom.teacher.field.due")), { target: { value: "2027-01-15" } });
        fireEvent.click(screen.getByRole("switch", { name: en("classroom.teacher.field.sequential") }));
        expect(save()).toBeEnabled();

        await act(async () => {
            fireEvent.click(save());
        });
        expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, {
            name: "10c Informatik",
            dueAt: endOfLocalDay("2027-01-15"),
            sequential: true,
        });
        expect(onDetailChange).toHaveBeenCalledWith(saved);
        expect(screen.getByText(en("classroom.teacher.settings.saved"))).toBeInTheDocument();
    });

    describe("the commit graph", () => {
        const graphSwitch = () => screen.getByRole("switch", { name: en("classroom.teacher.settings.graphVisible") });
        const interactionSwitch = () =>
            screen.getByRole("switch", { name: en("classroom.teacher.settings.graphInteractive") });

        it("is shown and clickable for a new class", () => {
            renderSettings();
            expect(
                screen.getByRole("group", { name: en("classroom.teacher.settings.graphTitle") }),
            ).toBeInTheDocument();
            expect(graphSwitch()).toHaveAttribute("aria-checked", "true");
            expect(interactionSwitch()).toHaveAttribute("aria-checked", "true");
            expect(interactionSwitch()).toBeEnabled();
        });

        it("saves view-only on its own", async () => {
            mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail({ graphInteractive: false }) });
            renderSettings();
            fireEvent.click(interactionSwitch());
            expect(interactionSwitch()).toHaveAttribute("aria-checked", "false");
            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { graphInteractive: false });
        });

        it("turns interaction off and explains why while the graph is hidden, and saves only the graph", async () => {
            mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail({ graphVisible: false }) });
            renderSettings();
            fireEvent.click(graphSwitch());

            expect(graphSwitch()).toHaveAttribute("aria-checked", "false");
            expect(interactionSwitch()).toBeDisabled();
            expect(interactionSwitch()).toHaveAttribute("aria-checked", "false");
            expect(interactionSwitch()).toHaveAccessibleDescription(
                en("classroom.teacher.settings.graphInteractiveNeedsGraph"),
            );

            await act(async () => {
                fireEvent.click(save());
            });
            // The stored choice for interaction is left alone, for when the graph is shown again.
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { graphVisible: false });
        });

        it("brings the saved interaction back when the graph is shown again", async () => {
            mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail() });
            renderSettings(makeDetail({ graphVisible: false, graphInteractive: false }));
            expect(interactionSwitch()).toBeDisabled();

            fireEvent.click(graphSwitch());
            expect(interactionSwitch()).toBeEnabled();
            expect(interactionSwitch()).toHaveAttribute("aria-checked", "false");
            expect(interactionSwitch()).toHaveAccessibleDescription(
                en("classroom.teacher.settings.graphInteractiveHint"),
            );

            fireEvent.click(interactionSwitch());
            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, {
                graphVisible: true,
                graphInteractive: true,
            });
        });
    });

    it("clears a deadline as null", async () => {
        mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail() });
        renderSettings(makeDetail({ dueAt: endOfLocalDay("2026-12-20") }));
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.field.dueClear") }));
        await act(async () => {
            fireEvent.click(save());
        });
        expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { dueAt: null });
    });

    it("refuses a blank name before asking the Worker", async () => {
        renderSettings();
        const name = screen.getByLabelText(en("classroom.teacher.field.name"));
        fireEvent.change(name, { target: { value: "   " } });
        await act(async () => {
            fireEvent.click(save());
        });
        expect(mocks.updateClass).not.toHaveBeenCalled();
        expect(screen.getByText(en("classroom.error.invalid_name"))).toBeInTheDocument();
        expect(name).toHaveAttribute("aria-invalid", "true");
        expect(document.activeElement).toBe(name);
    });

    it("makes a new code only after confirming", async () => {
        mocks.regenerateCode.mockResolvedValue({ ok: true, code: "ZYXWVUTS" });
        const { onDetailChange } = renderSettings();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.danger.codeAction") }));
        expect(mocks.regenerateCode).not.toHaveBeenCalled();

        const dialog = within(screen.getByRole("dialog"));
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.danger.codeConfirm") }));
        });
        expect(mocks.regenerateCode).toHaveBeenCalledWith("teacher-token", 42);
        expect(onDetailChange).toHaveBeenCalledWith(expect.objectContaining({ code: "ZYXWVUTS" }));
    });

    it("deletes the class only once its name is typed, then leaves for the hub", async () => {
        mocks.deleteClass.mockResolvedValue({ ok: true });
        renderSettings();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.danger.deleteAction") }));

        const dialog = within(screen.getByRole("dialog"));
        const confirm = dialog.getByRole("button", { name: en("classroom.teacher.danger.deleteConfirm") });
        expect(confirm).toBeDisabled();

        const typed = dialog.getByLabelText(en("classroom.teacher.danger.deleteType", { name: "10b Informatik" }));
        fireEvent.change(typed, { target: { value: "10b" } });
        expect(confirm).toBeDisabled();
        fireEvent.change(typed, { target: { value: " 10b  Informatik" } });
        expect(confirm).toBeEnabled();

        await act(async () => {
            fireEvent.click(confirm);
        });
        expect(mocks.deleteClass).toHaveBeenCalledWith("teacher-token", 42);
        expect(mocks.push).toHaveBeenCalledWith("/classroom");
    });

    it("keeps the dialog open and explains a failed delete", async () => {
        mocks.deleteClass.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
        renderSettings();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.danger.deleteAction") }));
        const dialog = within(screen.getByRole("dialog"));
        fireEvent.change(dialog.getByRole("textbox"), { target: { value: "10b Informatik" } });
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.danger.deleteConfirm") }));
        });
        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.error.network_error"));
        expect(mocks.push).not.toHaveBeenCalled();
    });
});
