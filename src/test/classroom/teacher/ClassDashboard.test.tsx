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
    const [detail, setDetail] = useState(initial);
    return <ClassDashboard detail={detail} onDetailChange={setDetail} initialTab={initialTab} />;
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
        expect(JSON.parse(sessionStorage.getItem(KEY)!)).toMatchObject({ plan: ["intro/2"] });

        await act(async () => {
            fireEvent.click(within(saveBar()!).getByRole("button", { name: en("classroom.teacher.savebar.save") }));
        });

        expect(saveBar()).toBeNull();
        expect(sessionStorage.getItem(KEY)).toBeNull();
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
