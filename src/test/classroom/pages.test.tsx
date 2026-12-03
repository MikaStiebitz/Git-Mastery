import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";

import ClassPage from "~/app/classroom/class/page";
import ClassroomPage from "~/app/classroom/page";
import { LanguageProvider } from "~/contexts/LanguageContext";
import type * as AccountApi from "~/lib/accountApi";
import { getActiveClass, setActiveClass, type ActiveClass } from "~/lib/classroom";
import type { ClassList, Role, TeacherClassSummary } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, renderInLanguage } from "./student/fixtures";
import { makeDetail, makeMember } from "./teacher/fixtures";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    listClasses: vi.fn(),
    getClass: vi.fn(),
    search: new URLSearchParams(),
    auth: { signedIn: true, username: "ada" as string | null, role: "student" as Role | null },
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
// The site's frame (top bar, footer) has nothing to do with the classroom; the page inside it does.
vi.mock("~/components/layout/PageLayout", () => ({
    PageLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main>,
}));
// Stable, like the real provider's: the pages' loading effects depend on them.
const authed = (call: (token: string) => Promise<unknown>) => call("session-token");
/** Like the provider: the role the Worker reports becomes the session's role. */
const adoptRole = (role: Role) => {
    mocks.auth.role = role;
};
const syncNow = vi.fn();
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ ...mocks.auth, authed, adoptRole, syncNow, pendingCount: 0, status: "idle" }),
}));
const progressManager = { getProgress: () => ({ completedLevels: {}, levelStars: {} }) };
vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ progressManager }),
}));
vi.mock("~/lib/accountApi", async importOriginal => ({
    ...(await importOriginal<typeof AccountApi>()),
    accountsEnabled: () => true,
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    listClasses: mocks.listClasses,
    getClass: mocks.getClass,
}));

function teacherSummary(overrides: Partial<TeacherClassSummary> = {}): TeacherClassSummary {
    return {
        id: 42,
        name: "10b Informatik",
        code: "ABCDEFGH",
        levelCount: 3,
        memberCount: 2,
        joinOpen: true,
        dueAt: null,
        createdAt: "2026-11-01T09:00:00.000Z",
        ...overrides,
    };
}

function classList(role: Role): { ok: true } & ClassList {
    return { ok: true, role, teaching: role === "teacher" ? [teacherSummary()] : [], joined: [] };
}

function activeClass(overrides: Partial<ActiveClass> = {}): ActiveClass {
    return {
        id: 42,
        name: "10b Informatik",
        levels: ["intro/1", "intro/2"],
        sequential: false,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        ...overrides,
    };
}

/** Lets the page's request land. */
async function settle() {
    await act(async () => {});
}

const teacherHubHeading = () =>
    screen.queryByRole("heading", { name: new RegExp(`^${en("classroom.teacher.hub.title")}`) });
const studentHubHeading = () => screen.queryByRole("heading", { name: en("classroom.student.firstTitle") });

beforeEach(() => {
    mocks.push.mockReset();
    mocks.listClasses.mockReset();
    mocks.getClass.mockReset();
    mocks.search = new URLSearchParams();
    mocks.auth = { signedIn: true, username: "ada", role: "student" };
    sessionStorage.clear();
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    sessionStorage.clear();
});

describe("the classroom hub", () => {
    it("loads the classes again when the account switches role while the page is open", async () => {
        mocks.listClasses.mockResolvedValueOnce(classList("student")).mockResolvedValueOnce(classList("teacher"));
        const view = renderInLanguage(<ClassroomPage />);
        await settle();
        expect(studentHubHeading()).toBeInTheDocument();

        // Switched to teacher in the account dialog: the provider renders the page again.
        mocks.auth = { ...mocks.auth, role: "teacher" };
        view.rerender(
            <LanguageProvider>
                <ClassroomPage />
            </LanguageProvider>,
        );
        await settle();

        expect(mocks.listClasses).toHaveBeenCalledTimes(2);
        expect(teacherHubHeading()).toBeInTheDocument();
        expect(studentHubHeading()).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: /10b Informatik/ })).toBeInTheDocument();
    });

    it("ends a teacher's student preview", async () => {
        mocks.auth = { signedIn: true, username: "frau_berg", role: "teacher" };
        setActiveClass(activeClass({ preview: true }));
        mocks.listClasses.mockResolvedValue(classList("teacher"));

        renderInLanguage(<ClassroomPage />);
        await settle();

        expect(teacherHubHeading()).toBeInTheDocument();
        expect(getActiveClass()).toBeNull();
    });
});

describe("the class page", () => {
    it("ends the student preview when the teacher goes back to the dashboard", async () => {
        mocks.auth = { signedIn: true, username: "frau_berg", role: "teacher" };
        mocks.getClass.mockResolvedValue({ ok: true, view: "teacher", class: makeDetail({ levels: ["intro/1"] }) });
        mocks.search = new URLSearchParams({ id: "42", preview: "1" });
        const view = renderInLanguage(<ClassPage />);
        await settle();

        // The preview plays the class the way a student would, and stays a preview meanwhile.
        expect(screen.getByText(en("classroom.preview.banner"))).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole("button", { name: new RegExp(`^${en("classroom.class.continue", { level: "" })}`) }),
        );
        expect(getActiveClass()).toMatchObject({ id: 42, preview: true });

        // "Back to the teacher view".
        mocks.search = new URLSearchParams({ id: "42" });
        view.rerender(
            <LanguageProvider>
                <ClassPage />
            </LanguageProvider>,
        );
        await settle();

        expect(screen.getByRole("heading", { level: 1, name: "10b Informatik" })).toBeInTheDocument();
        expect(screen.queryByText(en("classroom.preview.banner"))).not.toBeInTheDocument();
        expect(getActiveClass()).toBeNull();
    });

    it("still knows how old the progress is after the student preview, and reads it again", async () => {
        vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "Date"] });
        vi.setSystemTime(Date.parse("2026-12-03T12:00:00Z"));
        mocks.auth = { signedIn: true, username: "frau_berg", role: "teacher" };
        const detail = makeDetail({ levels: ["intro/1", "intro/2"], members: [makeMember({ username: "ana" })] });
        // The first read lands; the one after the preview is held open, so the label shows the old age.
        mocks.getClass
            .mockResolvedValueOnce({ ok: true, view: "teacher", class: detail })
            .mockReturnValue(new Promise(() => {}));
        const updated = (time: string) => en("classroom.teacher.progress.updated", { time });
        const goTo = async (search: Record<string, string>) => {
            mocks.search = new URLSearchParams(search);
            view.rerender(
                <LanguageProvider>
                    <ClassPage />
                </LanguageProvider>,
            );
            await settle();
        };

        mocks.search = new URLSearchParams({ id: "42" });
        const view = renderInLanguage(<ClassPage />);
        await settle();
        expect(screen.getByText(updated("now"))).toBeInTheDocument();

        // Half an hour in the preview. The page stays mounted, so nothing loads the class again.
        await goTo({ id: "42", preview: "1" });
        expect(screen.getByText(en("classroom.preview.banner"))).toBeInTheDocument();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(30 * 60_000);
        });
        await goTo({ id: "42" });

        // Back on the dashboard, the progress is not passed off as new: it says its age and is read again.
        expect(screen.getByText(updated("30 minutes ago"))).toBeInTheDocument();
        expect(mocks.getClass).toHaveBeenCalledTimes(2);
    });

    it("forgets a class that is gone, and only that one", async () => {
        setActiveClass(activeClass({ id: 9, name: "11a Informatik" }));
        mocks.getClass.mockResolvedValue({ ok: false, code: "class_not_found", status: 404, retryable: false });

        mocks.search = new URLSearchParams({ id: "42" });
        const view = renderInLanguage(<ClassPage />);
        await settle();
        expect(screen.getByRole("heading", { name: en("classroom.missing.title") })).toBeInTheDocument();
        expect(getActiveClass()?.id).toBe(9);

        mocks.search = new URLSearchParams({ id: "9" });
        view.rerender(
            <LanguageProvider>
                <ClassPage />
            </LanguageProvider>,
        );
        await settle();

        expect(mocks.getClass).toHaveBeenLastCalledWith("session-token", 9);
        expect(screen.getByRole("heading", { name: en("classroom.missing.title") })).toBeInTheDocument();
        expect(getActiveClass()).toBeNull();
    });
});
