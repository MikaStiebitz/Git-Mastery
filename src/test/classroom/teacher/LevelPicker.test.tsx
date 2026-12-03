import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";

import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import { stageLevelRefs } from "~/lib/classroom";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { translations } from "~/translations";
import { en, levelName, makeDetail, renderInLanguage, stageName } from "./fixtures";

/** When the dashboard's class counts as read; these tests do not look at its age. */
const LOADED_AT = Date.now();

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    updateClass: vi.fn(),
    getClass: vi.fn(),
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
    getClass: mocks.getClass,
}));

const INTRO = stageLevelRefs("intro");

/** The plan's refs in the order the page shows them. */
function planRefs(): string[] {
    const region = screen.getByRole("region", { name: en("classroom.teacher.plan.title") });
    return Array.from(region.querySelectorAll<HTMLElement>('[data-plan-control="handle"]')).map(
        handle => handle.dataset.planRef!,
    );
}

/** The library pane (the inline one; the dialog version only exists below `lg`). */
function library() {
    return within(screen.getByRole("region", { name: en("classroom.teacher.library.title") }));
}

function expandStage(ref: string) {
    const name = stageName(ref);
    const toggle = library()
        .getAllByRole("button", { name: new RegExp(name) })
        .find(button => button.hasAttribute("aria-expanded"))!;
    // Opens the stage; one that is already open (the first, on an empty plan) stays open.
    if (toggle.getAttribute("aria-expanded") !== "true") fireEvent.click(toggle);
}

function toggleLevel(ref: string) {
    fireEvent.click(
        library().getByRole("button", { name: en("classroom.teacher.library.toggle", { level: levelName(ref) }) }),
    );
}

function renderPicker(detail: TeacherClassDetail = makeDetail()) {
    const onDetailChange = vi.fn();
    const view = renderInLanguage(
        <ClassDashboard detail={detail} loadedAt={LOADED_AT} onDetailChange={onDetailChange} initialTab="levels" />,
    );
    return { ...view, onDetailChange };
}

/** The dashboard as the class page holds it: every answer from the Worker becomes the class shown. */
function LivePicker({ initial, onDetailChange }: { initial: TeacherClassDetail; onDetailChange: () => void }) {
    const [detail, setDetail] = useState(initial);
    return (
        <ClassDashboard
            detail={detail}
            loadedAt={LOADED_AT}
            onDetailChange={next => {
                onDetailChange();
                setDetail(next);
            }}
            initialTab="levels"
        />
    );
}

function renderLivePicker(detail: TeacherClassDetail) {
    const onDetailChange = vi.fn();
    const view = renderInLanguage(<LivePicker initial={detail} onDetailChange={onDetailChange} />);
    return { ...view, onDetailChange };
}

/** Makes updateClass wait until the test answers for the Worker. */
function holdSave() {
    let answer: (result: Awaited<ReturnType<typeof ClassroomApi.updateClass>>) => void = () => {};
    mocks.updateClass.mockImplementation(
        () =>
            new Promise(resolve => {
                answer = resolve;
            }),
    );
    return (result: Awaited<ReturnType<typeof ClassroomApi.updateClass>>) => answer(result);
}

function removeFromPlan(ref: string) {
    fireEvent.click(
        screen.getByRole("button", { name: en("classroom.teacher.plan.remove", { level: levelName(ref) }) }),
    );
}

function saveBar() {
    return screen.queryByRole("region", { name: en("classroom.teacher.savebar.label") });
}

beforeEach(() => {
    mocks.updateClass.mockReset();
    mocks.getClass.mockReset();
    mocks.push.mockReset();
});

afterEach(() => {
    cleanup();
    // The dashboard keeps unsaved drafts in sessionStorage; every test starts from a clean tab.
    sessionStorage.clear();
});

describe("the level picker", () => {
    it("opens on the Levels tab with an empty plan and no save bar", () => {
        renderPicker();
        expect(screen.getByRole("tab", { name: /Levels/ })).toHaveAttribute("aria-selected", "true");
        expect(screen.getByText(en("classroom.teacher.plan.emptyTitle"))).toBeInTheDocument();
        expect(planRefs()).toEqual([]);
        expect(screen.queryByRole("region", { name: en("classroom.teacher.savebar.label") })).toBeNull();
    });

    it("opens the first stage of an empty plan, and only that one", () => {
        renderPicker();
        const expanded = library()
            .getAllByRole("button")
            .filter(button => button.getAttribute("aria-expanded") === "true");
        expect(expanded).toHaveLength(1);
        expect(expanded[0]).toHaveAccessibleName(new RegExp(stageName(INTRO[0]!)));
        expect(
            library().getByRole("button", {
                name: en("classroom.teacher.library.toggle", { level: levelName(INTRO[0]!) }),
            }),
        ).toBeInTheDocument();
    });

    it("adds a level with its + key, marks it as added, and announces it", async () => {
        renderPicker();
        expandStage(INTRO[0]!);
        toggleLevel(INTRO[1]!);

        expect(planRefs()).toEqual([INTRO[1]]);
        const toggle = library().getByRole("button", {
            name: en("classroom.teacher.library.toggle", { level: levelName(INTRO[1]!) }),
        });
        expect(toggle).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("region", { name: en("classroom.teacher.savebar.label") })).toBeInTheDocument();
        await waitFor(() =>
            expect(
                screen.getByText(en("classroom.teacher.plan.added", { level: levelName(INTRO[1]!), position: 1 })),
            ).toBeInTheDocument(),
        );
    });

    it("takes a level out again when its + key is pressed a second time", () => {
        renderPicker();
        expandStage(INTRO[0]!);
        toggleLevel(INTRO[0]!);
        toggleLevel(INTRO[0]!);
        expect(planRefs()).toEqual([]);
        // Back to the saved state: nothing to save.
        expect(screen.queryByRole("region", { name: en("classroom.teacher.savebar.label") })).toBeNull();
    });

    it("adds a whole stage in teaching order, skipping levels already in the plan", () => {
        renderPicker(makeDetail({ levels: ["merge/1", INTRO[2]!] }));
        fireEvent.click(
            library().getByRole("button", {
                name: en("classroom.teacher.library.addStageLabel", { stage: stageName(INTRO[0]!) }),
            }),
        );
        const added = INTRO.filter(ref => ref !== INTRO[2]);
        expect(planRefs()).toEqual(["merge/1", INTRO[2], ...added]);

        // The stage now reports that it is complete, and adding it again does nothing.
        const allIn = library().getByRole("button", {
            name: en("classroom.teacher.library.stageAllIn", { stage: stageName(INTRO[0]!) }),
        });
        expect(allIn).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(allIn);
        expect(planRefs()).toHaveLength(INTRO.length + 1);
    });

    it("removes a level from the plan and moves focus to its neighbour", () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] }));
        const remove = screen.getByRole("button", {
            name: en("classroom.teacher.plan.remove", { level: levelName("intro/2") }),
        });
        remove.focus();
        fireEvent.click(remove);
        expect(planRefs()).toEqual(["intro/1", "intro/3"]);
        expect(document.activeElement).toBe(
            screen.getByRole("button", { name: en("classroom.teacher.plan.remove", { level: levelName("intro/3") }) }),
        );
    });

    it("keeps focus on the library's toggle when it takes a level out, so pressing it again puts the level back", () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] }));
        expandStage("intro/2");
        const toggle = library().getByRole("button", {
            name: en("classroom.teacher.library.toggle", { level: levelName("intro/2") }),
        });
        expect(toggle).toHaveAttribute("aria-pressed", "true");

        toggle.focus();
        fireEvent.click(toggle);
        expect(planRefs()).toEqual(["intro/1", "intro/3"]);
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        expect(document.activeElement).toBe(toggle);

        // The next Enter goes to whatever has focus: it must bring intro/2 back, not remove intro/3.
        fireEvent.click(document.activeElement!);
        expect(planRefs()).toEqual(["intro/1", "intro/3", "intro/2"]);
        expect(document.activeElement).toBe(toggle);
    });

    it("moves levels with the up and down keys, which stop at the ends", () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] }));
        const down = (ref: string) =>
            screen.getByRole("button", { name: en("classroom.teacher.plan.moveDown", { level: levelName(ref) }) });
        const up = (ref: string) =>
            screen.getByRole("button", { name: en("classroom.teacher.plan.moveUp", { level: levelName(ref) }) });

        fireEvent.click(down("intro/1"));
        expect(planRefs()).toEqual(["intro/2", "intro/1", "intro/3"]);
        fireEvent.click(up("intro/3"));
        expect(planRefs()).toEqual(["intro/2", "intro/3", "intro/1"]);

        // The ends are marked and do nothing, without dropping keyboard focus.
        expect(up("intro/2")).toHaveAttribute("aria-disabled", "true");
        expect(down("intro/1")).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(up("intro/2"));
        fireEvent.click(down("intro/1"));
        expect(planRefs()).toEqual(["intro/2", "intro/3", "intro/1"]);
    });

    it("tells screen readers each plan item's grip is a drag handle", () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2"] }));
        const handle = screen.getByRole("button", {
            name: en("classroom.teacher.plan.handle", { level: levelName("intro/2"), position: 2, total: 2 }),
        });
        expect(handle).toHaveAttribute("aria-roledescription", en("classroom.teacher.plan.handleRole"));
    });

    it("renumbers the stations with the plan", () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2"] }));
        const region = screen.getByRole("region", { name: en("classroom.teacher.plan.title") });
        expect(within(region).getByText("01")).toBeInTheDocument();
        expect(within(region).getByText("02")).toBeInTheDocument();
    });

    it("summarises the changes and saves the new order with updateClass", async () => {
        const detail = makeDetail({ levels: ["intro/1", "intro/2", "merge/1"] });
        const saved = { ...detail, levels: ["intro/2", "intro/1", "files/1"], updatedAt: "2026-12-03T12:00:00.000Z" };
        mocks.updateClass.mockResolvedValue({ ok: true, class: saved });
        const { onDetailChange } = renderPicker(detail);

        fireEvent.click(
            screen.getByRole("button", {
                name: en("classroom.teacher.plan.moveDown", { level: levelName("intro/1") }),
            }),
        );
        fireEvent.click(
            screen.getByRole("button", { name: en("classroom.teacher.plan.remove", { level: levelName("merge/1") }) }),
        );
        expandStage("files/1");
        toggleLevel("files/1");
        expect(planRefs()).toEqual(["intro/2", "intro/1", "files/1"]);

        const bar = within(screen.getByRole("region", { name: en("classroom.teacher.savebar.label") }));
        expect(
            bar.getByText(
                [
                    en("classroom.teacher.savebar.added", { count: 1 }),
                    en("classroom.teacher.savebar.removed", { count: 1 }),
                    en("classroom.teacher.savebar.reordered"),
                ].join(", "),
            ),
        ).toBeInTheDocument();

        await act(async () => {
            fireEvent.click(bar.getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });

        expect(mocks.updateClass).toHaveBeenCalledTimes(1);
        expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, {
            levels: ["intro/2", "intro/1", "files/1"],
        });
        expect(onDetailChange).toHaveBeenCalledWith(saved);
    });

    it("keeps edits made while a save is on its way, as unsaved changes against the saved plan", async () => {
        const detail = makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] });
        const answer = holdSave();
        const { onDetailChange } = renderLivePicker(detail);

        removeFromPlan("intro/1");
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });
        expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { levels: ["intro/2", "intro/3"] });

        // Still saving: the teacher takes out another level.
        removeFromPlan("intro/2");
        expect(planRefs()).toEqual(["intro/3"]);

        await act(async () => {
            answer({ ok: true, class: { ...detail, levels: ["intro/2", "intro/3"] } });
        });

        expect(onDetailChange).toHaveBeenCalledTimes(1);
        expect(planRefs()).toEqual(["intro/3"]);
        const bar = within(saveBar()!);
        expect(bar.getByText(en("classroom.teacher.savebar.removed", { count: 1 }))).toBeInTheDocument();
        expect(bar.getByRole("button", { name: en("classroom.teacher.savebar.save") })).toBeEnabled();
    });

    it("closes the save bar when the save comes back and nothing changed in the meantime", async () => {
        const detail = makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] });
        const answer = holdSave();
        renderLivePicker(detail);

        removeFromPlan("intro/1");
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });
        // While the Worker answers, the bar stays and cannot be pressed twice.
        expect(within(saveBar()!).getByRole("button", { name: en("classroom.teacher.savebar.save") })).toBeDisabled();

        await act(async () => {
            answer({ ok: true, class: { ...detail, levels: ["intro/2", "intro/3"] } });
        });

        expect(planRefs()).toEqual(["intro/2", "intro/3"]);
        expect(saveBar()).toBeNull();
    });

    it("keeps the draft and shows the Worker's error when saving fails", async () => {
        mocks.updateClass.mockResolvedValue({ ok: false, code: "too_many_levels", status: 400, retryable: false });
        const { onDetailChange } = renderPicker();
        expandStage("intro/1");
        toggleLevel("intro/1");

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });

        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.too_many_levels"));
        expect(planRefs()).toEqual(["intro/1"]);
        expect(onDetailChange).not.toHaveBeenCalled();
    });

    it("discards the draft and restores the saved plan", async () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2"] }));
        fireEvent.click(
            screen.getByRole("button", { name: en("classroom.teacher.plan.remove", { level: levelName("intro/1") }) }),
        );
        expect(planRefs()).toEqual(["intro/2"]);

        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.savebar.discard") }));
        expect(planRefs()).toEqual(["intro/1", "intro/2"]);
        expect(screen.queryByRole("region", { name: en("classroom.teacher.savebar.label") })).toBeNull();
        expect(mocks.updateClass).not.toHaveBeenCalled();
    });

    it("clears the plan only after confirming", async () => {
        renderPicker(makeDetail({ levels: ["intro/1", "intro/2"] }));
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.plan.clear") }));
        const dialog = within(screen.getByRole("dialog"));
        expect(dialog.getByText(en("classroom.teacher.plan.clearBody.other", { count: 2 }))).toBeInTheDocument();
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.plan.clearConfirm") }));
        });
        expect(planRefs()).toEqual([]);
    });

    it("keeps unsaved edits when switching tabs and back", () => {
        renderPicker(makeDetail({ levels: ["intro/1"] }));
        expandStage("intro/2");
        toggleLevel("intro/2");

        fireEvent.click(screen.getByRole("tab", { name: /Settings/ }));
        expect(screen.queryByRole("region", { name: en("classroom.teacher.plan.title") })).toBeNull();
        // The Levels tab says it has unsaved changes while hidden.
        expect(screen.getByRole("tab", { name: /Levels/ })).toHaveTextContent(en("classroom.teacher.tab.unsaved"));

        fireEvent.click(screen.getByRole("tab", { name: /Levels/ }));
        expect(planRefs()).toEqual(["intro/1", "intro/2"]);
    });

    it("warns before the page is closed while the plan has unsaved changes", () => {
        renderPicker();
        const quiet = new Event("beforeunload", { cancelable: true });
        window.dispatchEvent(quiet);
        expect(quiet.defaultPrevented).toBe(false);

        expandStage("intro/1");
        toggleLevel("intro/1");
        const warned = new Event("beforeunload", { cancelable: true });
        window.dispatchEvent(warned);
        expect(warned.defaultPrevented).toBe(true);
    });

    it("filters the library by level name, stage name and ref", () => {
        renderPicker();
        const search = library().getByRole("searchbox", { name: en("classroom.teacher.library.search") });

        fireEvent.change(search, { target: { value: "intro/3" } });
        expect(library().getAllByRole("button", { name: /^Include/ })).toHaveLength(1);
        expect(
            library().getByRole("button", {
                name: en("classroom.teacher.library.toggle", { level: levelName("intro/3") }),
            }),
        ).toBeInTheDocument();

        fireEvent.change(search, { target: { value: stageName("merge/1") } });
        expect(library().getAllByRole("button", { name: /^Include/ })).toHaveLength(stageLevelRefs("merge").length);

        fireEvent.change(search, { target: { value: "zzzz-nothing" } });
        expect(
            library().getByText(en("classroom.teacher.library.noMatch", { query: "zzzz-nothing" })),
        ).toBeInTheDocument();
    });

    it("hands focus back to the Add levels button when the library dialog closes", async () => {
        // jsdom has no matchMedia, so the tab lays out as it does below `lg`: the library is a dialog.
        renderPicker();
        const addLevels = screen.getByRole("button", { name: en("classroom.teacher.plan.addLevels") });
        addLevels.focus();
        fireEvent.click(addLevels);

        const dialog = within(screen.getByRole("dialog", { name: en("classroom.teacher.plan.addLevels") }));
        fireEvent.click(
            dialog.getByRole("button", {
                name: en("classroom.teacher.library.toggle", { level: levelName(INTRO[0]!) }),
            }),
        );
        fireEvent.click(dialog.getByRole("button", { name: en("classroom.teacher.library.done") }));

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(planRefs()).toEqual([INTRO[0]]);
        await waitFor(() => expect(document.activeElement).toBe(addLevels));
    });
});

describe("dragging a level from the library", () => {
    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.removeItem("gitgud-language");
        localStorage.removeItem("gitgud-language-explicit");
    });

    function box(left: number, top: number, width: number, height: number): DOMRect {
        return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON() {} };
    }

    it("reads out where it would land in the page's own digits", async () => {
        localStorage.setItem("gitgud-language", "fa");
        localStorage.setItem("gitgud-language-explicit", "1");
        renderPicker();
        const fa = translations.fa as Record<string, string>;
        await screen.findByRole("region", { name: fa["classroom.teacher.plan.title"] });

        // jsdom has no layout: give the empty plan and the first library row a place on screen.
        const plan = document.querySelector<HTMLElement>("section.lg\\:min-h-\\[28rem\\]")!;
        const grip = document.querySelector<HTMLElement>("span.cursor-grab")!;
        const row = grip.closest("li")!;
        vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
            if (this === plan) return box(500, 0, 400, 600);
            if (this === row || row.contains(this)) return box(0, 100, 300, 40);
            return box(0, 0, 0, 0);
        });

        fireEvent.mouseDown(grip, { button: 0, clientX: 10, clientY: 110 });
        await act(async () => {
            fireEvent.mouseMove(document, { clientX: 30, clientY: 110 });
        });
        await act(async () => {
            fireEvent.mouseMove(document, { clientX: 600, clientY: 300 });
        });
        await act(async () => {
            fireEvent.mouseMove(document, { clientX: 610, clientY: 310 });
        });

        // Over an empty plan it would become the first station: "۱", not "1".
        const spoken = Array.from(document.querySelectorAll("[id^=DndLiveRegion]"))
            .map(region => region.textContent)
            .join(" ");
        expect(spoken).toContain((1).toLocaleString("fa"));
        expect(spoken).not.toMatch(/[0-9]/);
        fireEvent.mouseUp(document);
    });
});
