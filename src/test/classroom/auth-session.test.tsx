import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";

import { ClassBanner } from "~/components/classroom/ClassBanner";
import { readPendingJoin, rememberPendingJoin } from "~/components/classroom/student/pendingJoin";
import { AuthProvider, useAuth } from "~/contexts/AuthContext";
import type * as AccountApi from "~/lib/accountApi";
import { getActiveClass, setActiveClass } from "~/lib/classroom";
import { ProgressManager } from "~/models/ProgressManager";
import { en, renderInLanguage } from "./student/fixtures";

const mocks = vi.hoisted(() => ({
    logout: vi.fn(),
    deleteAccount: vi.fn(),
    sync: vi.fn(),
    /** Any classroom request made with the session's token. */
    classRequest: vi.fn(),
}));

vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));
// The real provider, talking to a fake Worker: only the calls these tests make are replaced.
vi.mock("~/lib/accountApi", async importOriginal => ({
    ...(await importOriginal<typeof AccountApi>()),
    accountsEnabled: () => true,
    logout: mocks.logout,
    deleteAccount: mocks.deleteAccount,
    sync: mocks.sync,
}));
// One manager for the whole file, like the game's own.
const progressManager = new ProgressManager();
vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => ({ currentStage: "Intro", currentLevel: 2, progressManager }),
}));

const CODE = "ABCDEFGH";

/** What a page would offer a signed-in player, as plain buttons. */
function SessionControls() {
    const auth = useAuth();
    return (
        <>
            <p>{auth.signedIn ? `Signed in as ${auth.username}` : "Signed out"}</p>
            <button onClick={() => void auth.signOut()}>Sign out</button>
            <button onClick={() => void auth.deleteAccount("correct horse")}>Delete account</button>
            <button onClick={() => void auth.authed(token => mocks.classRequest(token))}>Open the class</button>
            <button onClick={() => void auth.syncNow()}>Sync now</button>
        </>
    );
}

/**
 * A tab where "ada" is signed in from an earlier visit, is playing her class (its strip shows
 * above the level), and has an invite code waiting for a session.
 */
function renderSignedInTab() {
    localStorage.setItem("git-game-token", "ada-token");
    localStorage.setItem("git-game-username", "ada");
    localStorage.setItem("git-game-role", "student");
    setActiveClass({
        id: 7,
        name: "10b Informatik",
        levels: ["intro/1", "intro/2", "intro/3"],
        sequential: false,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
    });
    rememberPendingJoin(CODE);

    renderInLanguage(
        <AuthProvider>
            <SessionControls />
            <ClassBanner />
        </AuthProvider>,
    );

    expect(screen.getByText("Signed in as ada")).toBeInTheDocument();
    expect(strip()).toHaveTextContent("10b Informatik");
}

const strip = () => screen.queryByRole("navigation", { name: en("classroom.banner.label") });

async function press(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole("button", { name }));
    });
}

/** Nothing of ada's class is left for whoever uses the tab next. */
function expectClassForgotten() {
    expect(getActiveClass()).toBeNull();
    expect(readPendingJoin()).toBeNull();
    expect(strip()).not.toBeInTheDocument();
}

/** Still ada's tab: her class and her invite are where they were. */
function expectClassKept() {
    expect(getActiveClass()?.id).toBe(7);
    expect(readPendingJoin()).toBe(CODE);
    expect(strip()).toHaveTextContent("10b Informatik");
}

beforeEach(() => {
    mocks.logout.mockReset().mockResolvedValue({ ok: true });
    mocks.deleteAccount.mockReset();
    mocks.sync.mockReset();
    mocks.classRequest.mockReset();
    localStorage.clear();
    sessionStorage.clear();
});

afterEach(() => {
    cleanup();
    localStorage.clear();
    sessionStorage.clear();
});

describe("ending a session forgets the class the tab was playing", () => {
    it("forgets the class and a waiting invite when signing out", async () => {
        renderSignedInTab();

        await press("Sign out");

        expect(screen.getByText("Signed out")).toBeInTheDocument();
        expect(mocks.logout).toHaveBeenCalledWith("ada-token");
        expectClassForgotten();
    });

    it("forgets them when the account is deleted, and not when deleting is refused", async () => {
        renderSignedInTab();

        mocks.deleteAccount.mockResolvedValue({
            ok: false,
            code: "invalid_credentials",
            status: 403,
            retryable: false,
        });
        await press("Delete account");
        expect(screen.getByText("Signed in as ada")).toBeInTheDocument();
        expectClassKept();

        mocks.deleteAccount.mockResolvedValue({ ok: true });
        await press("Delete account");
        expect(mocks.deleteAccount).toHaveBeenLastCalledWith("ada-token", "correct horse");
        expect(screen.getByText("Signed out")).toBeInTheDocument();
        expectClassForgotten();
    });

    it("forgets them when the server no longer accepts the session, and not for any other failure", async () => {
        renderSignedInTab();

        mocks.classRequest.mockResolvedValue({ ok: false, code: "network_error", status: 0, retryable: true });
        await press("Open the class");
        expect(screen.getByText("Signed in as ada")).toBeInTheDocument();
        expectClassKept();

        mocks.classRequest.mockResolvedValue({ ok: false, code: "unauthorized", status: 401, retryable: false });
        await press("Open the class");
        expect(mocks.classRequest).toHaveBeenLastCalledWith("ada-token");
        expect(screen.getByText("Signed out")).toBeInTheDocument();
        expectClassForgotten();
    });

    it("forgets them when an upload finds the session expired", async () => {
        renderSignedInTab();

        mocks.sync.mockResolvedValue({ ok: false, code: "unauthorized", status: 401, retryable: false });
        await press("Sync now");

        expect(mocks.sync).toHaveBeenCalledWith("ada-token", expect.anything());
        expect(screen.getByText("Signed out")).toBeInTheDocument();
        expectClassForgotten();
    });
});
