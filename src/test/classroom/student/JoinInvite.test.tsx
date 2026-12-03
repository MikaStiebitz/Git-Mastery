import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";

import { JoinInvite } from "~/components/classroom/student/JoinInvite";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { classHref } from "~/lib/classroom";
import type { Role } from "~/lib/classroomApi";
import type * as ClassroomApi from "~/lib/classroomApi";
import { en, makeSummary, renderInLanguage } from "./fixtures";

const CODE = "ABCDEFGH";

const mocks = vi.hoisted(() => ({
    push: vi.fn(),
    openAccount: vi.fn(),
    previewClass: vi.fn(),
    joinClass: vi.fn(),
    auth: { signedIn: false, role: null as Role | null, username: null as string | null },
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
// A stable `authed`, like the real provider's: the join effect depends on it.
const authed = (call: (token: string) => Promise<unknown>) => call("student-token");
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({ ...mocks.auth, authed }),
}));
vi.mock("~/components/account/AccountDialog", () => ({
    useAccountDialog: () => ({ openAccount: mocks.openAccount }),
}));
vi.mock("~/lib/classroomApi", async importOriginal => ({
    ...(await importOriginal<typeof ClassroomApi>()),
    previewClass: mocks.previewClass,
    joinClass: mocks.joinClass,
}));

function preview(overrides: { joinOpen?: boolean } = {}) {
    return { ok: true, name: "10b Informatik", teacher: "frau_berg", levelCount: 3, joinOpen: true, ...overrides };
}

async function renderInvite() {
    const view = renderInLanguage(<JoinInvite code={CODE} />);
    // Let the preview request land.
    await act(async () => {});
    return {
        ...view,
        /** Render again after the session changed, the way the auth provider would. */
        rerenderInvite: async () => {
            view.rerender(
                <LanguageProvider>
                    <JoinInvite code={CODE} />
                </LanguageProvider>,
            );
            await act(async () => {});
        },
    };
}

beforeEach(() => {
    mocks.push.mockReset();
    mocks.openAccount.mockReset();
    mocks.previewClass.mockReset().mockResolvedValue(preview());
    mocks.joinClass.mockReset().mockResolvedValue({ ok: true, class: makeSummary({ id: 12 }) });
    mocks.auth = { signedIn: false, role: null, username: null };
    sessionStorage.clear();
});

afterEach(cleanup);

describe("the invite, signed out", () => {
    it("names the class and says what the teacher will see, before anything else", async () => {
        await renderInvite();
        expect(mocks.previewClass).toHaveBeenCalledWith(CODE);
        expect(screen.getByRole("heading", { name: "10b Informatik" })).toBeInTheDocument();
        expect(screen.getByText(en("classroom.join.privacy"))).toBeInTheDocument();
        expect(mocks.joinClass).not.toHaveBeenCalled();
    });

    it("opens the register tab as a learner and keeps the code for the tab", async () => {
        await renderInvite();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.join.register") }));
        expect(mocks.openAccount).toHaveBeenCalledWith({ tab: "register", role: "student" });
        expect(sessionStorage.getItem("gm-pending-join")).toBe(CODE);
    });

    it("joins once, the moment the dialog produces a session, and opens the class", async () => {
        const { rerenderInvite } = await renderInvite();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.join.signIn") }));
        expect(mocks.openAccount).toHaveBeenCalledWith({ tab: "signIn" });

        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await rerenderInvite();
        await rerenderInvite();

        expect(mocks.joinClass).toHaveBeenCalledTimes(1);
        expect(mocks.joinClass).toHaveBeenCalledWith("student-token", CODE);
        expect(mocks.push).toHaveBeenCalledWith(classHref(12));
        expect(sessionStorage.getItem("gm-pending-join")).toBeNull();
    });

    it("explains a failed join and offers the button again", async () => {
        mocks.joinClass.mockResolvedValue({ ok: false, code: "class_full", status: 409, retryable: false });
        const { rerenderInvite } = await renderInvite();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.join.register") }));

        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await rerenderInvite();

        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.error.class_full"));
        expect(screen.getByRole("button", { name: en("classroom.join.joinClass") })).toBeEnabled();
        expect(mocks.push).not.toHaveBeenCalled();
    });

    it("does not join when the new account turns out to be a teacher", async () => {
        const { rerenderInvite } = await renderInvite();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.join.signIn") }));

        mocks.auth = { signedIn: true, role: "teacher", username: "frau_berg" };
        await rerenderInvite();

        expect(mocks.joinClass).not.toHaveBeenCalled();
        expect(screen.getByRole("heading", { name: en("classroom.join.teacherTitle") })).toBeInTheDocument();
    });
});

describe("the invite, signed in", () => {
    it("never joins on its own, even with a code left over from earlier", async () => {
        sessionStorage.setItem("gm-pending-join", CODE);
        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await renderInvite();
        expect(mocks.joinClass).not.toHaveBeenCalled();
    });

    it("joins on the button and opens the class", async () => {
        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await renderInvite();
        expect(screen.getByText(en("classroom.join.asUser", { name: "ada" }))).toBeInTheDocument();

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.join.joinClass") }));
        });

        expect(mocks.joinClass).toHaveBeenCalledWith("student-token", CODE);
        expect(mocks.push).toHaveBeenCalledWith(classHref(12));
    });

    it("explains to a teacher why there is nothing to join", async () => {
        mocks.auth = { signedIn: true, role: "teacher", username: "frau_berg" };
        await renderInvite();
        expect(screen.getByRole("heading", { name: en("classroom.join.teacherTitle") })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: en("classroom.join.joinClass") })).not.toBeInTheDocument();
    });

});

describe("a class that is closed to new students", () => {
    beforeEach(() => {
        mocks.previewClass.mockResolvedValue(preview({ joinOpen: false }));
    });

    it("says so, and still lets a member open it", async () => {
        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await renderInvite();
        expect(screen.getByRole("status")).toHaveTextContent(en("classroom.join.closedNotice"));
        expect(screen.queryByRole("button", { name: en("classroom.join.joinClass") })).not.toBeInTheDocument();
        expect(screen.getByText(en("classroom.join.signedInAs", { name: "ada" }))).toBeInTheDocument();

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.join.openClass") }));
        });

        expect(mocks.joinClass).toHaveBeenCalledWith("student-token", CODE);
        expect(mocks.push).toHaveBeenCalledWith(classHref(12));
    });

    it("tells someone who is not in it that this account is not a member", async () => {
        mocks.joinClass.mockResolvedValue({ ok: false, code: "class_closed", status: 403, retryable: false });
        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await renderInvite();

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.join.openClass") }));
        });

        expect(screen.getByRole("alert")).toHaveTextContent(en("classroom.join.notMember"));
        expect(mocks.push).not.toHaveBeenCalled();
    });

    it("offers no new account, only signing in, and opens the class once signed in", async () => {
        const { rerenderInvite } = await renderInvite();
        expect(screen.queryByRole("button", { name: en("classroom.join.register") })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: en("classroom.join.signInOpen") }));
        expect(mocks.openAccount).toHaveBeenCalledWith({ tab: "signIn" });

        mocks.auth = { signedIn: true, role: "student", username: "ada" };
        await rerenderInvite();

        expect(mocks.joinClass).toHaveBeenCalledTimes(1);
        expect(mocks.push).toHaveBeenCalledWith(classHref(12));
    });

    it("shows a teacher only why they cannot join", async () => {
        mocks.auth = { signedIn: true, role: "teacher", username: "frau_berg" };
        await renderInvite();
        expect(screen.queryByText(en("classroom.join.closedNotice"))).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: en("classroom.join.openClass") })).not.toBeInTheDocument();
    });
});

describe("a code that opens nothing", () => {
    it("says so and keeps the code in the field to correct it", async () => {
        mocks.previewClass.mockResolvedValue({ ok: false, code: "class_not_found", status: 404, retryable: false });
        await renderInvite();
        expect(screen.getByRole("heading", { name: en("classroom.join.unknownTitle") })).toBeInTheDocument();
        expect(screen.getByLabelText(en("classroom.join.codeLabel"))).toHaveValue("ABCD-EFGH");
    });

    it("asks again when the same code is sent once more", async () => {
        mocks.previewClass.mockResolvedValueOnce({ ok: false, code: "class_not_found", status: 404, retryable: false });
        await renderInvite();

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: en("classroom.join.findClass") }));
        });

        expect(mocks.previewClass).toHaveBeenCalledTimes(2);
        expect(screen.getByRole("heading", { name: "10b Informatik" })).toBeInTheDocument();
    });
});
