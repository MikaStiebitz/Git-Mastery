import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, createEvent, fireEvent, screen, within } from "@testing-library/react";

import { ClassDashboard } from "~/components/classroom/teacher/ClassDashboard";
import type { TeacherClassDetail } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, levelName, makeDetail, makeMember, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    updateClass: vi.fn(),
    getClass: vi.fn(),
    regenerateCode: vi.fn(),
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
    regenerateCode: mocks.regenerateCode,
}));

/** The dashboard as the class page holds it: every answer from the Worker becomes the class shown. */
function LiveDashboard({
    initial,
    initialTab = "levels",
}: {
    initial: TeacherClassDetail;
    initialTab?: "progress" | "levels" | "settings";
}) {
    // Like the class page: every class from the Worker counts as read now, a change made on the
    // page (a new code, a removed student) keeps the time of the last read.
    const [shown, setShown] = useState(() => ({ detail: initial, loadedAt: Date.now() }));
    return (
        <ClassDashboard
            detail={shown.detail}
            loadedAt={shown.loadedAt}
            onDetailChange={(detail, options) =>
                setShown(current => ({ detail, loadedAt: options?.patch ? current.loadedAt : Date.now() }))
            }
            initialTab={initialTab}
        />
    );
}

function renderDashboard(detail: TeacherClassDetail, initialTab?: "progress" | "levels" | "settings") {
    return renderInLanguage(<LiveDashboard initial={detail} initialTab={initialTab} />);
}

/** The plan's refs in the order the page shows them. */
function planRefs(): string[] {
    const region = screen.getByRole("region", { name: en("classroom.teacher.plan.title") });
    return Array.from(region.querySelectorAll<HTMLElement>('[data-plan-control="handle"]')).map(
        handle => handle.dataset.planRef!,
    );
}

function removeFromPlan(ref: string) {
    fireEvent.click(
        screen.getByRole("button", { name: en("classroom.teacher.plan.remove", { level: levelName(ref) }) }),
    );
}

function saveBar() {
    return screen.queryByRole("region", { name: en("classroom.teacher.savebar.label") });
}

function leaveDialog() {
    return screen.queryByRole("dialog", { name: en("classroom.teacher.leave.title") });
}

const outsideLinks: HTMLAnchorElement[] = [];

/**
 * A link elsewhere on the page, outside the dashboard, like the site's top bar or footer. It
 * notes, for every click that reaches it, whether that click would still follow the link.
 */
function siteLink(href: string, attributes: Record<string, string> = {}) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = "Arcade";
    for (const [name, value] of Object.entries(attributes)) anchor.setAttribute(name, value);
    const followed: boolean[] = [];
    anchor.addEventListener("click", event => {
        followed.push(!event.defaultPrevented);
        // jsdom cannot navigate, and says so loudly; the note above is all the test needs.
        event.preventDefault();
    });
    document.body.append(anchor);
    outsideLinks.push(anchor);
    return { anchor, followed };
}

/** Clicks like a mouse would and hands back the event, to see whether the page held it back. */
function click(target: Element, init: MouseEventInit = {}) {
    const event = createEvent.click(target, { button: 0, ...init });
    fireEvent(target, event);
    return event;
}

const KEY = "gm-class-drafts:42";

beforeEach(() => {
    mocks.updateClass.mockReset();
    mocks.getClass.mockReset();
    mocks.regenerateCode.mockReset();
    mocks.push.mockReset();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    for (const anchor of outsideLinks.splice(0)) anchor.remove();
    // The dashboard keeps unsaved drafts in sessionStorage; every test starts from a clean tab.
    sessionStorage.clear();
});

describe("leaving the class dashboard with unsaved changes", () => {
    it("holds back a click on any in-site link on the page and asks first", () => {
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2"] }));
        removeFromPlan("intro/1");
        const arcade = siteLink("/arcade/");

        const held = click(arcade.anchor);

        expect(held.defaultPrevented).toBe(true);
        expect(arcade.followed).toEqual([]);
        const dialog = leaveDialog()!;
        expect(dialog).toBeInTheDocument();
        expect(within(dialog).getByText(en("classroom.teacher.leave.body"))).toBeInTheDocument();
    });

    it("follows the same link once leaving is confirmed", async () => {
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2"] }));
        removeFromPlan("intro/1");
        const arcade = siteLink("/arcade/");
        click(arcade.anchor);

        await act(async () => {
            fireEvent.click(
                within(leaveDialog()!).getByRole("button", { name: en("classroom.teacher.leave.confirm") }),
            );
        });

        expect(arcade.followed).toEqual([true]);
        expect(leaveDialog()).toBeNull();
    });

    it("stays on the page with the edits when the teacher cancels", () => {
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2"] }));
        removeFromPlan("intro/1");
        const arcade = siteLink("/arcade/");
        click(arcade.anchor);

        fireEvent.click(within(leaveDialog()!).getByRole("button", { name: en("classroom.teacher.cancel") }));

        expect(leaveDialog()).toBeNull();
        expect(arcade.followed).toEqual([]);
        expect(planRefs()).toEqual(["intro/2"]);
        expect(saveBar()).toBeInTheDocument();
    });

    it("lets ctrl- and cmd-clicks, new-tab links and other sites through", () => {
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2"] }));
        removeFromPlan("intro/1");
        const arcade = siteLink("/arcade/");
        const newTab = siteLink("/arcade/", { target: "_blank" });
        const elsewhere = siteLink("https://example.com/");

        click(arcade.anchor, { ctrlKey: true });
        click(arcade.anchor, { metaKey: true });
        click(newTab.anchor);
        click(elsewhere.anchor);

        expect(arcade.followed).toEqual([true, true]);
        expect(newTab.followed).toEqual([true]);
        expect(elsewhere.followed).toEqual([true]);
        expect(leaveDialog()).toBeNull();

        // The guard was armed all along: a plain click on the same link still asks.
        expect(click(arcade.anchor).defaultPrevented).toBe(true);
        expect(leaveDialog()).toBeInTheDocument();
    });

    it("only asks while something is unsaved", () => {
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2"] }));
        const arcade = siteLink("/arcade/");

        click(arcade.anchor);
        expect(arcade.followed).toEqual([true]);
        expect(leaveDialog()).toBeNull();

        removeFromPlan("intro/1");
        click(arcade.anchor);
        expect(arcade.followed).toEqual([true]);
        expect(leaveDialog()).toBeInTheDocument();
        fireEvent.click(within(leaveDialog()!).getByRole("button", { name: en("classroom.teacher.cancel") }));

        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.savebar.discard") }));
        click(arcade.anchor);
        expect(arcade.followed).toEqual([true, true]);
        expect(leaveDialog()).toBeNull();
    });
});

describe("unsaved drafts across visits", () => {
    it("brings unsaved plan edits back when the teacher leaves the class and comes back", () => {
        const detail = makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] });
        const first = renderDashboard(detail);
        removeFromPlan("intro/2");
        first.unmount();

        // Another class in between starts from its own saved plan.
        const other = renderDashboard(makeDetail({ id: 43, levels: ["merge/1"] }));
        expect(planRefs()).toEqual(["merge/1"]);
        expect(saveBar()).toBeNull();
        other.unmount();

        renderDashboard(detail);
        expect(planRefs()).toEqual(["intro/1", "intro/3"]);
        const bar = within(saveBar()!);
        expect(bar.getByText(en("classroom.teacher.savebar.removed", { count: 1 }))).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: /Levels/ })).toHaveTextContent(en("classroom.teacher.tab.unsaved"));
    });

    it("forgets the stored draft once the plan is saved", async () => {
        const detail = makeDetail({ levels: ["intro/1", "intro/2"] });
        mocks.updateClass.mockResolvedValue({ ok: true, class: { ...detail, levels: ["intro/2"] } });
        renderDashboard(detail);
        removeFromPlan("intro/1");
        expect(JSON.parse(sessionStorage.getItem(KEY)!)).toEqual({ plan: ["intro/2"], settings: null });

        await act(async () => {
            fireEvent.click(within(saveBar()!).getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });

        expect(saveBar()).toBeNull();
        expect(sessionStorage.getItem(KEY)).toBeNull();
    });
});

describe("unsaved settings across visits", () => {
    const noteField = () => screen.getByLabelText(en("classroom.teacher.field.note"));
    const joinSwitch = () => screen.getByRole("switch", { name: en("classroom.teacher.field.joinOpen") });

    it("keeps only the fields the teacher changed, and lays them over the class as it is now", async () => {
        const first = renderDashboard(makeDetail({ joinOpen: true }), "settings");
        fireEvent.change(noteField(), { target: { value: "Bring headphones" } });
        first.unmount();
        // Only the edit is stored, not a snapshot of every field the form showed.
        expect(JSON.parse(sessionStorage.getItem(KEY)!)).toEqual({
            plan: null,
            settings: { note: "Bring headphones" },
        });

        // Meanwhile joins were closed on another device. The teacher comes back to the class.
        mocks.updateClass.mockResolvedValue({
            ok: true,
            class: makeDetail({ joinOpen: false, note: "Bring headphones" }),
        });
        renderDashboard(makeDetail({ joinOpen: false }), "settings");

        expect(noteField()).toHaveValue("Bring headphones");
        expect(joinSwitch()).toHaveAttribute("aria-checked", "false");
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.settings.save") }));
        });
        // The save sends the note alone and cannot open joins again.
        expect(mocks.updateClass).toHaveBeenCalledWith("teacher-token", 42, { note: "Bring headphones" });
    });

    it("drops a stored edit the class has caught up with", () => {
        const first = renderDashboard(makeDetail(), "settings");
        fireEvent.change(noteField(), { target: { value: "Bring headphones" } });
        first.unmount();

        // The same note was saved elsewhere: nothing is left to save here.
        renderDashboard(makeDetail({ note: "Bring headphones" }), "settings");
        expect(noteField()).toHaveValue("Bring headphones");
        expect(screen.getByRole("tab", { name: /Settings/ })).not.toHaveTextContent(
            en("classroom.teacher.tab.unsaved"),
        );
        expect(sessionStorage.getItem(KEY)).toBeNull();
    });

    it("ignores a stored draft it cannot read", () => {
        sessionStorage.setItem(KEY, JSON.stringify({ settings: { joinOpen: "yes", note: 7, colour: "red" } }));
        renderDashboard(makeDetail({ joinOpen: false }), "settings");
        expect(joinSwitch()).toHaveAttribute("aria-checked", "false");
        expect(noteField()).toHaveValue("");
    });
});

describe("edits made while a save is on its way", () => {
    /** Holds the next save open until the test answers it. */
    function holdSave() {
        let answer!: (value: unknown) => void;
        mocks.updateClass.mockReturnValueOnce(
            new Promise(resolve => {
                answer = resolve;
            }),
        );
        return (value: unknown) => act(async () => answer(value));
    }

    function switchTab(name: string) {
        const tab = screen.getByRole("tab", { name: new RegExp(name) });
        fireEvent.mouseDown(tab);
        fireEvent.click(tab);
    }

    it("keeps plan edits made after switching tabs and back", async () => {
        mocks.getClass.mockReturnValue(new Promise(() => {}));
        const answer = holdSave();
        renderDashboard(makeDetail({ levels: ["intro/1", "intro/2", "intro/3"] }));
        removeFromPlan("intro/1");
        await act(async () => {
            fireEvent.click(within(saveBar()!).getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });

        switchTab("Progress");
        switchTab("Levels");
        removeFromPlan("intro/2");
        await answer({ ok: true, class: makeDetail({ levels: ["intro/2", "intro/3"] }) });

        // The first save landed; the edit made after it is still there and still unsaved.
        expect(planRefs()).toEqual(["intro/3"]);
        expect(saveBar()).not.toBeNull();
    });

    it("keeps a settings edit made after switching tabs and back", async () => {
        mocks.getClass.mockReturnValue(new Promise(() => {}));
        const answer = holdSave();
        renderDashboard(makeDetail(), "settings");
        fireEvent.change(screen.getByLabelText(en("classroom.teacher.field.name")), {
            target: { value: "10c Informatik" },
        });
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.settings.save") }));
        });

        switchTab("Progress");
        switchTab("Settings");
        fireEvent.change(screen.getByLabelText(en("classroom.teacher.field.note")), {
            target: { value: "Bring headphones" },
        });
        await answer({ ok: true, class: makeDetail({ name: "10c Informatik" }) });

        expect(screen.getByLabelText(en("classroom.teacher.field.name"))).toHaveValue("10c Informatik");
        expect(screen.getByLabelText(en("classroom.teacher.field.note"))).toHaveValue("Bring headphones");
        expect(screen.getByRole("tab", { name: /Settings/ })).toHaveTextContent(en("classroom.teacher.tab.unsaved"));
    });
});

describe("how old the progress is", () => {
    const MINUTE = 60_000;

    it("still counts it as old after a new join code, and reloads it on coming back", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
        vi.setSystemTime(Date.parse("2026-12-03T12:00:00Z"));
        // Held open: the label must still show the old data's age while the reload runs.
        mocks.getClass.mockReturnValue(new Promise(() => {}));
        mocks.regenerateCode.mockResolvedValue({ ok: true, code: "NEWCODE2" });
        renderDashboard(
            makeDetail({ levels: ["intro/1", "intro/2"], members: [makeMember({ username: "ana" })] }),
            "settings",
        );

        await act(async () => {
            await vi.advanceTimersByTimeAsync(20 * MINUTE);
        });
        fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.danger.codeAction") }));
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.teacher.danger.codeConfirm") }));
        });
        // The new code only changes the code: the students' progress was read 20 minutes ago.
        fireEvent.mouseDown(screen.getByRole("tab", { name: en("classroom.teacher.tab.progress") }));
        fireEvent.click(screen.getByRole("tab", { name: en("classroom.teacher.tab.progress") }));

        expect(
            screen.getByText(en("classroom.teacher.progress.updated", { time: "20 minutes ago" })),
        ).toBeInTheDocument();
        expect(mocks.getClass).toHaveBeenCalledTimes(1);
    });
});
