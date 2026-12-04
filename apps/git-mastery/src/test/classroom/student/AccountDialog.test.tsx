import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";

import { AccountProvider, useAccountDialog, type OpenAccountOptions } from "~/components/account/AccountDialog";
import { en, renderInLanguage } from "./fixtures";

const mocks = vi.hoisted(() => ({
    register: vi.fn(),
    signIn: vi.fn(),
    setRole: vi.fn(),
    /** Merged over the signed-out session below, for the tests of a signed-in account. */
    session: {} as Record<string, unknown>,
}));

vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));
vi.mock("~/contexts/AuthContext", () => ({
    useAuth: () => ({
        enabled: true,
        signedIn: false,
        username: null,
        role: null,
        status: "idle",
        pendingCount: 0,
        pendingMerge: null,
        resolveMerge: vi.fn(),
        register: mocks.register,
        signIn: mocks.signIn,
        setRole: mocks.setRole,
        ...mocks.session,
    }),
}));

/** A button that opens the dialog the way a call to action would. */
function Opener({ options }: { options?: OpenAccountOptions | "event" }) {
    const { openAccount } = useAccountDialog();
    return options === "event" ? (
        <button onClick={openAccount}>open</button>
    ) : (
        <button onClick={() => openAccount(options)}>open</button>
    );
}

function openDialog(options?: OpenAccountOptions | "event") {
    renderInLanguage(
        <AccountProvider>
            <Opener options={options} />
        </AccountProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "open" }));
    return within(screen.getByRole("dialog"));
}

const roleRadio = (dialog: ReturnType<typeof openDialog>, role: "student" | "teacher") =>
    dialog.getByRole("radio", { name: new RegExp(en(`classroom.role.${role}`)) });

function fillCredentials(dialog: ReturnType<typeof openDialog>) {
    fireEvent.change(dialog.getByLabelText(en("account.username")), { target: { value: "ada" } });
    fireEvent.change(dialog.getByLabelText(en("account.password")), { target: { value: "correct horse" } });
}

/**
 * The form's own submit button. The tab that leads to a form carries the same words ("Create
 * account"), and only the open tab's form is rendered, so the submit button is the one to find.
 */
function submitButton(): HTMLButtonElement {
    const button = screen.getByRole("dialog").querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!button) throw new Error("no submit button in the dialog");
    return button;
}

async function submit() {
    await act(async () => {
        fireEvent.click(submitButton());
    });
}

beforeEach(() => {
    mocks.register.mockReset().mockResolvedValue({ ok: true });
    mocks.signIn.mockReset().mockResolvedValue({ ok: true });
    mocks.setRole.mockReset();
    mocks.session = {};
});

afterEach(cleanup);

describe("registering", () => {
    it("asks for a role and does not register without one", async () => {
        const dialog = openDialog({ tab: "register" });
        expect(roleRadio(dialog, "student")).not.toBeChecked();
        expect(roleRadio(dialog, "teacher")).not.toBeChecked();

        fillCredentials(dialog);
        await submit();

        expect(mocks.register).not.toHaveBeenCalled();
        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.role.required"));
        // Focus goes to the one field the browser's own validation cannot point at.
        expect(roleRadio(dialog, "student")).toHaveFocus();
    });

    it("drops the reminder once a role is chosen", async () => {
        const dialog = openDialog({ tab: "register" });
        fillCredentials(dialog);
        await submit();

        fireEvent.click(roleRadio(dialog, "student"));

        expect(dialog.queryByText(en("classroom.role.required"))).not.toBeInTheDocument();
    });

    it("registers with the chosen role", async () => {
        const dialog = openDialog({ tab: "register" });
        fireEvent.click(roleRadio(dialog, "teacher"));
        expect(roleRadio(dialog, "teacher")).toBeChecked();

        fillCredentials(dialog);
        await submit();

        expect(mocks.register).toHaveBeenCalledWith("ada", "correct horse", "teacher");
    });

    it("starts with the role a call to action already chose", async () => {
        const dialog = openDialog({ tab: "register", role: "teacher" });
        expect(roleRadio(dialog, "teacher")).toBeChecked();

        fillCredentials(dialog);
        await submit();

        expect(mocks.register).toHaveBeenCalledWith("ada", "correct horse", "teacher");
    });
});

describe("opening the dialog", () => {
    it("opens on the register form when asked to", () => {
        openDialog({ tab: "register" });
        expect(submitButton()).toHaveTextContent(en("account.registerAction"));
    });

    it("still opens on sign-in when wired straight to a click", () => {
        const dialog = openDialog("event");
        expect(submitButton()).toHaveTextContent(en("account.signInAction"));
        expect(dialog.queryByRole("radio")).not.toBeInTheDocument();
    });

    it("signs in without asking for a role", async () => {
        const dialog = openDialog({ tab: "signIn" });
        expect(dialog.queryByRole("radio")).not.toBeInTheDocument();

        fillCredentials(dialog);
        await submit();

        expect(mocks.signIn).toHaveBeenCalledWith("ada", "correct horse");
        expect(mocks.register).not.toHaveBeenCalled();
    });

    it("forgets a preselected role when opened again without one", () => {
        function TwoOpeners() {
            const { openAccount } = useAccountDialog();
            return (
                <>
                    <button onClick={() => openAccount({ tab: "register", role: "teacher" })}>as teacher</button>
                    <button onClick={() => openAccount({ tab: "register" })}>plain</button>
                </>
            );
        }
        renderInLanguage(
            <AccountProvider>
                <TwoOpeners />
            </AccountProvider>,
        );

        fireEvent.click(screen.getByRole("button", { name: "as teacher" }));
        expect(roleRadio(within(screen.getByRole("dialog")), "teacher")).toBeChecked();

        fireEvent.click(screen.getByRole("button", { name: en("account.continueWithout") }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "plain" }));
        const dialog = within(screen.getByRole("dialog"));
        expect(roleRadio(dialog, "teacher")).not.toBeChecked();
        expect(roleRadio(dialog, "student")).not.toBeChecked();
    });
});

describe("switching roles", () => {
    function openSignedIn(role: "student" | "teacher") {
        mocks.session = { signedIn: true, username: "ada", role };
        return openDialog();
    }

    async function switchRole(dialog: ReturnType<typeof openDialog>, to: "student" | "teacher") {
        fireEvent.click(
            dialog.getByRole("button", {
                name: en(to === "teacher" ? "classroom.role.switchToTeacher" : "classroom.role.switchToStudent"),
            }),
        );
        await act(async () => {
            fireEvent.click(dialog.getByRole("button", { name: en("classroom.role.confirmAction") }));
        });
    }

    it("switches after confirming", async () => {
        mocks.setRole.mockResolvedValue({ ok: true, role: "teacher" });
        const dialog = openSignedIn("student");
        await switchRole(dialog, "teacher");

        expect(mocks.setRole).toHaveBeenCalledWith("teacher");
        expect(dialog.getByRole("status")).toHaveTextContent(
            en("classroom.role.switched", { role: en("classroom.role.nameTeacher") }),
        );
    });

    it("explains that a learner has to leave their classes first, and leads to them", async () => {
        mocks.setRole.mockResolvedValue({ ok: false, code: "member_of_classes", status: 409, retryable: false });
        const dialog = openSignedIn("student");
        await switchRole(dialog, "teacher");

        const alert = dialog.getByRole("alert");
        expect(alert).toHaveTextContent(en("classroom.error.member_of_classes"));
        expect(within(alert).getByRole("link", { name: en("classroom.role.openClasses") })).toHaveAttribute(
            "href",
            "/classroom",
        );
    });

    it("explains that a teacher has to delete their classes first, and leads to them", async () => {
        mocks.setRole.mockResolvedValue({ ok: false, code: "owns_classes", status: 409, retryable: false });
        const dialog = openSignedIn("teacher");
        await switchRole(dialog, "student");

        const alert = dialog.getByRole("alert");
        expect(alert).toHaveTextContent(en("classroom.error.owns_classes"));
        expect(within(alert).getByRole("link", { name: en("classroom.role.openClasses") })).toHaveAttribute(
            "href",
            "/classroom",
        );
    });

    /**
     * Confirms the switch and keeps the request open until `answer` is called, so the buttons are
     * disabled while it runs, as they are for a real request.
     */
    function startSwitch(dialog: ReturnType<typeof openDialog>, to: "student" | "teacher") {
        let answer!: (result: unknown) => void;
        mocks.setRole.mockImplementation(
            (role: "student" | "teacher") =>
                new Promise(resolve => {
                    answer = result => {
                        // The provider remembers the new role before the dialog hears back.
                        if ((result as { ok: boolean }).ok) mocks.session = { ...mocks.session, role };
                        resolve(result);
                    };
                }),
        );
        fireEvent.click(
            dialog.getByRole("button", {
                name: en(to === "teacher" ? "classroom.role.switchToTeacher" : "classroom.role.switchToStudent"),
            }),
        );
        fireEvent.click(dialog.getByRole("button", { name: en("classroom.role.confirmAction") }));
        return async (result: unknown) => {
            await act(async () => {
                answer(result);
            });
        };
    }

    it("puts focus on the switch button once the switch went through", async () => {
        const dialog = openSignedIn("student");
        const answer = startSwitch(dialog, "teacher");
        expect(dialog.getByRole("button", { name: en("classroom.role.switchToTeacher") })).toBeDisabled();

        await answer({ ok: true, role: "teacher" });

        expect(dialog.getByRole("status")).toHaveTextContent(
            en("classroom.role.switched", { role: en("classroom.role.nameTeacher") }),
        );
        expect(dialog.getByRole("button", { name: en("classroom.role.switchToStudent") })).toHaveFocus();
    });

    it("puts focus on the switch button when the switch is refused", async () => {
        const dialog = openSignedIn("student");
        const answer = startSwitch(dialog, "teacher");

        await answer({ ok: false, code: "member_of_classes", status: 409, retryable: false });

        expect(dialog.getByRole("alert")).toHaveTextContent(en("classroom.error.member_of_classes"));
        expect(dialog.getByRole("button", { name: en("classroom.role.switchToTeacher") })).toHaveFocus();
    });

    it("offers no detour for a failure the classes have nothing to do with", async () => {
        mocks.setRole.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
        const dialog = openSignedIn("student");
        await switchRole(dialog, "teacher");

        const alert = dialog.getByRole("alert");
        expect(alert).toHaveTextContent(en("classroom.error.network_error"));
        expect(within(alert).queryByRole("link")).not.toBeInTheDocument();
    });
});
