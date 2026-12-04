import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";

import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import { endOfLocalDay } from "~/components/classroom/teacher/format";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, makeDetail, renderInLanguage } from "./fixtures";

/** When the dashboard's class counts as read; these tests do not look at its age. */
const LOADED_AT = Date.now();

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
    renderInLanguage(
        <ClassDashboard detail={detail} loadedAt={LOADED_AT} onDetailChange={onDetailChange} initialTab="settings" />,
    );
    return { onDetailChange };
}

/** The dashboard with its class held in state, as the class page holds it, so a save shows what came back. */
function SettingsPage({ initial }: { initial: TeacherClassDetail }) {
    const [detail, setDetail] = useState(initial);
    return <ClassDashboard detail={detail} loadedAt={LOADED_AT} onDetailChange={setDetail} initialTab="settings" />;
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

    describe("while a save is on its way", () => {
        /** The next save answers only when the test says so. */
        function holdSave() {
            let answer!: (value: unknown) => void;
            mocks.updateClass.mockReturnValueOnce(
                new Promise(resolve => {
                    answer = resolve;
                }),
            );
            return (value: unknown) => act(async () => answer(value));
        }

        const nameField = () => screen.getByLabelText(en("classroom.teacher.field.name"));
        const noteField = () => screen.getByLabelText(en("classroom.teacher.field.note"));

        it("keeps what was typed meanwhile as unsaved changes", async () => {
            const answer = holdSave();
            renderInLanguage(<SettingsPage initial={makeDetail()} />);

            fireEvent.change(nameField(), { target: { value: "10c Informatik" } });
            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { name: "10c Informatik" });
            expect(save()).toBeDisabled();

            fireEvent.change(noteField(), { target: { value: "Bring headphones" } });
            await answer({ ok: true, class: makeDetail({ name: "10c Informatik" }) });

            expect(screen.getByText(en("classroom.teacher.settings.saved"))).toBeInTheDocument();
            expect(nameField()).toHaveValue("10c Informatik");
            expect(noteField()).toHaveValue("Bring headphones");
            expect(save()).toBeEnabled();
            expect(screen.getByRole("tab", { name: /Settings/ })).toHaveTextContent(
                en("classroom.teacher.tab.unsaved"),
            );

            // The next save sends only the note: the name is saved already.
            mocks.updateClass.mockResolvedValueOnce({
                ok: true,
                class: makeDetail({ name: "10c Informatik", note: "Bring headphones" }),
            });
            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenLastCalledWith("teacher-token", 42, { note: "Bring headphones" });
            expect(save()).toBeDisabled();
        });

        it("settles when nothing was typed meanwhile", async () => {
            const answer = holdSave();
            renderInLanguage(<SettingsPage initial={makeDetail()} />);

            fireEvent.change(nameField(), { target: { value: " 10c  Informatik " } });
            await act(async () => {
                fireEvent.click(save());
            });
            await answer({ ok: true, class: makeDetail({ name: "10c Informatik" }) });

            expect(nameField()).toHaveValue("10c Informatik");
            expect(save()).toBeDisabled();
            expect(screen.queryByRole("button", { name: en("classroom.teacher.savebar.discard") })).toBeNull();
            expect(screen.getByRole("tab", { name: /Settings/ })).not.toHaveTextContent(
                en("classroom.teacher.tab.unsaved"),
            );
        });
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

    describe("the visual mode", () => {
        const visualSwitch = () => screen.getByRole("switch", { name: en("classroom.teacher.settings.visualMode") });
        const graphSwitch = () => screen.getByRole("switch", { name: en("classroom.teacher.settings.graphVisible") });

        it("is allowed for a new class, in a group of its own", () => {
            renderSettings();
            expect(
                screen.getByRole("group", { name: en("classroom.teacher.settings.visualTitle") }),
            ).toBeInTheDocument();
            expect(visualSwitch()).toHaveAttribute("aria-checked", "true");
            expect(visualSwitch()).toBeEnabled();
            expect(visualSwitch()).toHaveAccessibleDescription(en("classroom.teacher.settings.visualModeHint"));
        });

        it("saves turning it off on its own, leaving the graph settings alone", async () => {
            mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail({ visualMode: false }) });
            renderSettings();
            fireEvent.click(visualSwitch());
            expect(visualSwitch()).toHaveAttribute("aria-checked", "false");
            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { visualMode: false });
        });

        it("does not depend on whether the graph can be clicked", () => {
            renderSettings(makeDetail({ graphInteractive: false }));
            expect(visualSwitch()).toBeEnabled();
            expect(visualSwitch()).toHaveAttribute("aria-checked", "true");
        });

        it("shows off and says why while the graph is hidden, and keeps the saved choice", async () => {
            mocks.updateClass.mockResolvedValue({ ok: true, class: makeDetail({ graphVisible: false }) });
            renderSettings();
            fireEvent.click(graphSwitch());

            expect(visualSwitch()).toBeDisabled();
            expect(visualSwitch()).toHaveAttribute("aria-checked", "false");
            expect(visualSwitch()).toHaveAccessibleDescription(en("classroom.teacher.settings.visualModeNeedsGraph"));

            await act(async () => {
                fireEvent.click(save());
            });
            expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { graphVisible: false });
        });

        it("brings the saved choice back when the graph is shown again", () => {
            renderSettings(makeDetail({ graphVisible: false, visualMode: false }));
            expect(visualSwitch()).toBeDisabled();

            fireEvent.click(graphSwitch());
            expect(visualSwitch()).toBeEnabled();
            expect(visualSwitch()).toHaveAttribute("aria-checked", "false");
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
        // A local patch: the progress shown was not reloaded with it.
        expect(onDetailChange).toHaveBeenCalledWith(expect.objectContaining({ code: "ZYXWVUTS" }), { patch: true });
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
