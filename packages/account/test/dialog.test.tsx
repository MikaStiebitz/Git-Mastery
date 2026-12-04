import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AuthProvider, useAccount } from "../src/AuthProvider";
import { mergeEntry, type LevelEntry } from "../src/levels";
import { createOutbox } from "../src/outbox";
import { AccountDialogProvider, useAccountDialog } from "../src/ui/AccountDialog";
import { createMemoryProgress, createMockServer, type MockServer } from "./mockServer";

const T1 = "2026-01-01T10:00:00.000Z";

let server: MockServer;
let progress: ReturnType<typeof createMemoryProgress>;
const outbox = createOutbox<LevelEntry>({
    storageKey: "sql-mastery-outbox",
    keyOf: entry => entry.id,
    merge: mergeEntry,
});

function Opener() {
    const { openAccount } = useAccountDialog();
    const account = useAccount();
    return (
        <>
            {account.enabled && (
                <button type="button" onClick={() => openAccount()}>
                    open account
                </button>
            )}
            <button type="button" onClick={() => openAccount({ tab: "register" })}>
                open register
            </button>
            <output data-testid="who">{account.username ?? "nobody"}</output>
            <output data-testid="status">{account.status}</output>
        </>
    );
}

function Harness({ baseUrl = "https://api.test", language = "en" }: { baseUrl?: string; language?: string }) {
    return (
        <AuthProvider
            baseUrl={baseUrl}
            app="sql"
            appName="SQL Mastery"
            progress={progress}
            outbox={outbox}
            language={language}
            fetch={server.fetch}
            debounceMs={10}>
            <AccountDialogProvider>
                <Opener />
            </AccountDialogProvider>
        </AuthProvider>
    );
}

beforeEach(() => {
    server = createMockServer();
    progress = createMemoryProgress();
});

afterEach(() => localStorage.clear());

const dialog = () => screen.getByRole("dialog");

describe("without an account API", () => {
    it("renders no account UI and makes no request", () => {
        render(<Harness baseUrl="" />);
        expect(screen.queryByText("open account")).toBeNull();
        fireEvent.click(screen.getByText("open register"));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(server.log).toEqual([]);
    });
});

describe("signing in", () => {
    it("checks the fields itself before asking the server", async () => {
        render(<Harness />);
        fireEvent.click(screen.getByText("open account"));
        fireEvent.click(within(dialog()).getByRole("button", { name: "Sign in" }));

        expect(await within(dialog()).findByText("Enter a username.")).toBeInTheDocument();
        expect(within(dialog()).getByText("Enter your password.")).toBeInTheDocument();
        expect(within(dialog()).getByLabelText("Username")).toHaveAttribute("aria-invalid", "true");
        expect(within(dialog()).getByLabelText("Username")).toHaveFocus();
        expect(server.log).toEqual([]);
    });

    it("shows the server's answer for a wrong password", async () => {
        server.users.set("mika", { password: "right password", levels: {} });
        render(<Harness />);
        fireEvent.click(screen.getByText("open account"));
        fireEvent.change(within(dialog()).getByLabelText("Username"), { target: { value: "mika" } });
        fireEvent.change(within(dialog()).getByLabelText("Password"), { target: { value: "wrong password" } });
        fireEvent.click(within(dialog()).getByRole("button", { name: "Sign in" }));
        expect(await within(dialog()).findByRole("alert")).toHaveTextContent(
            "That username and password do not match.",
        );
    });

    it("signs in, closes, saves local progress to the account and shows it as saved", async () => {
        server.users.set("mika", { password: "right password", levels: {} });
        progress = createMemoryProgress({ a: { stars: 3, at: T1 } });
        render(<Harness />);
        fireEvent.click(screen.getByText("open account"));
        fireEvent.change(within(dialog()).getByLabelText("Username"), { target: { value: "mika" } });
        fireEvent.change(within(dialog()).getByLabelText("Password"), { target: { value: "right password" } });
        fireEvent.click(within(dialog()).getByRole("button", { name: "Sign in" }));

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(screen.getByTestId("who")).toHaveTextContent("mika");
        await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("synced"));
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 3, at: T1 } });

        fireEvent.click(screen.getByText("open account"));
        expect(within(dialog()).getByRole("heading", { name: "Your account" })).toBeInTheDocument();
        expect(within(dialog()).getByText("Progress saved to your account")).toBeInTheDocument();
    });

    it("switches between the two forms with the arrow keys", () => {
        render(<Harness />);
        fireEvent.click(screen.getByText("open account"));
        const signIn = within(dialog()).getByRole("tab", { name: "Sign in" });
        expect(signIn).toHaveAttribute("aria-selected", "true");
        fireEvent.keyDown(signIn, { key: "ArrowRight" });
        const register = within(dialog()).getByRole("tab", { name: "Create account" });
        expect(register).toHaveAttribute("aria-selected", "true");
        expect(register).toHaveFocus();
        const panel = within(dialog()).getByRole("tabpanel");
        expect(panel).toHaveAttribute("aria-labelledby", register.id);
        // Every aria-controls points at a panel that exists.
        expect(register).toHaveAttribute("aria-controls", panel.id);
        expect(within(dialog()).getByRole("tab", { name: "Sign in" })).not.toHaveAttribute("aria-controls");
    });
});

describe("creating an account", () => {
    function openRegister() {
        render(<Harness />);
        fireEvent.click(screen.getByText("open register"));
        return {
            name: within(dialog()).getByLabelText("Username"),
            password: within(dialog()).getByLabelText("Password"),
        };
    }

    it("applies the username and password rules", async () => {
        const { name, password } = openRegister();
        fireEvent.change(name, { target: { value: "a!" } });
        fireEvent.blur(name);
        expect(await within(dialog()).findByText("That username is too short (at least 3 characters).")).toBeVisible();
        fireEvent.change(name, { target: { value: "mika!" } });
        expect(within(dialog()).getByText("Use only letters, numbers, hyphens and underscores.")).toBeVisible();

        fireEvent.change(password, { target: { value: "short" } });
        fireEvent.blur(password);
        expect(within(dialog()).getByText("Your password needs at least 8 characters.")).toBeVisible();
        expect(within(dialog()).getByText(/no email and no password reset/)).toBeVisible();
    });

    it("says whether a name is free once typing pauses", async () => {
        server.users.set("taken", { password: "x", levels: {} });
        const { name } = openRegister();

        fireEvent.change(name, { target: { value: "tak" } });
        fireEvent.change(name, { target: { value: "taken" } });
        expect(
            await within(dialog()).findByText("That username is already taken.", {}, { timeout: 2_000 }),
        ).toBeVisible();
        // One request for the pause, not one per keystroke.
        expect(server.log.filter(line => line.includes("check-username"))).toHaveLength(1);

        fireEvent.change(name, { target: { value: "admin" } });
        expect(await within(dialog()).findByText("That username is reserved.", {}, { timeout: 2_000 })).toBeVisible();

        fireEvent.change(name, { target: { value: "fresh_name" } });
        expect(await within(dialog()).findByText("This name is available.", {}, { timeout: 2_000 })).toBeVisible();
    });

    it("refuses to submit a name the server called taken", async () => {
        server.users.set("taken", { password: "x", levels: {} });
        const { name, password } = openRegister();
        fireEvent.change(name, { target: { value: "taken" } });
        fireEvent.change(password, { target: { value: "a long password" } });
        await within(dialog()).findByText("That username is already taken.", {}, { timeout: 2_000 });
        const form = within(dialog()).getByRole("tabpanel");
        fireEvent.submit(form);
        expect(server.log.some(line => line.includes("register"))).toBe(false);
    });

    it("creates the account", async () => {
        const { name, password } = openRegister();
        fireEvent.change(name, { target: { value: "neu" } });
        fireEvent.change(password, { target: { value: "a long password" } });
        fireEvent.click(within(dialog()).getByRole("radio", { name: /I'm learning/ }));
        fireEvent.submit(within(dialog()).getByRole("tabpanel"));
        await waitFor(() => expect(screen.getByTestId("who")).toHaveTextContent("neu"));
        expect(localStorage.getItem("sql-mastery-username")).toBe("neu");
    });

    it("asks learning or teaching, and sends no request until one is chosen", async () => {
        const { name, password } = openRegister();
        fireEvent.change(name, { target: { value: "lehrer" } });
        fireEvent.change(password, { target: { value: "a long password" } });
        fireEvent.submit(within(dialog()).getByRole("tabpanel"));
        expect(await within(dialog()).findByRole("alert")).toHaveTextContent(
            "Choose whether you are learning or teaching.",
        );
        expect(server.log.some(line => line.includes("register"))).toBe(false);

        fireEvent.click(within(dialog()).getByRole("radio", { name: /I'm teaching/ }));
        expect(within(dialog()).queryByText("Choose whether you are learning or teaching.")).toBeNull();
        fireEvent.submit(within(dialog()).getByRole("tabpanel"));
        await waitFor(() => expect(screen.getByTestId("who")).toHaveTextContent("lehrer"));
        expect(localStorage.getItem("sql-mastery-role")).toBe("teacher");
    });
});

describe("managing the account", () => {
    async function signedIn() {
        server.users.set("mika", { password: "right password", levels: {} });
        server.sessions.set("tok", "mika");
        localStorage.setItem("sql-mastery-token", "tok");
        localStorage.setItem("sql-mastery-username", "mika");
        render(<Harness />);
        await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("synced"));
        fireEvent.click(screen.getByText("open account"));
    }

    it("says plainly that deleting removes every Mastery app's progress, and asks for the password", async () => {
        await signedIn();
        expect(within(dialog()).getByText(/together with the progress of every Mastery app/)).toBeVisible();
        fireEvent.click(within(dialog()).getByRole("button", { name: "Delete account" }));
        expect(within(dialog()).getByText("This deletes your progress in every Mastery app.")).toBeVisible();
        expect(within(dialog()).getByText(/Git Mastery, SQL Mastery and every other Mastery app/)).toBeVisible();
        const field = within(dialog()).getByLabelText("Enter your password to confirm");
        expect(field).toHaveFocus();

        fireEvent.click(within(dialog()).getByRole("button", { name: "Delete permanently" }));
        expect(within(dialog()).getByText("Enter your password.")).toBeVisible();
        expect(server.users.has("mika")).toBe(true);

        fireEvent.change(field, { target: { value: "wrong password" } });
        fireEvent.click(within(dialog()).getByRole("button", { name: "Delete permanently" }));
        expect(await within(dialog()).findByText("That username and password do not match.")).toBeVisible();
        expect(server.users.has("mika")).toBe(true);

        fireEvent.change(field, { target: { value: "right password" } });
        fireEvent.click(within(dialog()).getByRole("button", { name: "Delete permanently" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(server.users.has("mika")).toBe(false);
        expect(screen.getByTestId("who")).toHaveTextContent("nobody");
    });

    it("resets only after a confirmation that names the app", async () => {
        progress = createMemoryProgress({ a: { stars: 2, at: T1 } });
        await signedIn();
        await waitFor(() => expect(server.levelsOf("mika")).toEqual({ a: { stars: 2, at: T1 } }));
        fireEvent.click(within(dialog()).getByRole("button", { name: "Reset SQL Mastery progress" }));
        expect(within(dialog()).getByText(/Reset all of your SQL Mastery progress\?/)).toBeVisible();
        fireEvent.click(within(dialog()).getByRole("button", { name: "Cancel" }));
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });

        fireEvent.click(within(dialog()).getByRole("button", { name: "Reset SQL Mastery progress" }));
        fireEvent.click(within(dialog()).getByRole("button", { name: "Yes, reset" }));
        expect(await within(dialog()).findByText("SQL Mastery progress reset.")).toBeVisible();
        expect(progress.read()).toEqual({});
        expect(server.levelsOf("mika")).toEqual({});
    });

    it("validates a new username before sending it", async () => {
        await signedIn();
        fireEvent.change(within(dialog()).getByLabelText("Change username"), { target: { value: "x" } });
        fireEvent.click(within(dialog()).getAllByRole("button", { name: "Save" })[0]!);
        expect(within(dialog()).getByText("That username is too short (at least 3 characters).")).toBeVisible();
        expect(server.log.some(line => line.includes("/account/username"))).toBe(false);
    });

    it("signs out and keeps the local progress", async () => {
        progress = createMemoryProgress({ a: { stars: 2, at: T1 } });
        await signedIn();
        await act(async () => {
            fireEvent.click(within(dialog()).getByRole("button", { name: "Sign out" }));
        });
        await waitFor(() => expect(screen.getByTestId("who")).toHaveTextContent("nobody"));
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
        expect(localStorage.getItem("sql-mastery-token")).toBeNull();
    });
});

describe("languages", () => {
    it("speaks German when the app does, and English for a language it lacks", () => {
        const { unmount } = render(<Harness language="de" />);
        fireEvent.click(screen.getByText("open account"));
        expect(within(dialog()).getByRole("heading", { name: "Speichere deinen Fortschritt" })).toBeVisible();
        expect(within(dialog()).getByRole("button", { name: "Ohne Konto weiterspielen" })).toBeVisible();
        unmount();

        render(<Harness language="fr" />);
        fireEvent.click(screen.getByText("open account"));
        expect(within(dialog()).getByRole("heading", { name: "Save your progress" })).toBeVisible();
    });

    it("follows a language switch while open", () => {
        function Switcher() {
            const [language, setLanguage] = useState("en");
            return (
                <>
                    <button type="button" onClick={() => setLanguage("de")}>
                        deutsch
                    </button>
                    <Harness language={language} />
                </>
            );
        }
        render(<Switcher />);
        fireEvent.click(screen.getByText("deutsch"));
        fireEvent.click(screen.getByText("open account"));
        expect(within(dialog()).getByRole("tab", { name: "Konto erstellen" })).toBeVisible();
    });
});
