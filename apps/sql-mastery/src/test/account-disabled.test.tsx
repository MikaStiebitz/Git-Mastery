import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountRoot } from "~/components/account/AccountRoot";
import { Navbar } from "~/components/layout/Navbar";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { ACCOUNT_API_URL } from "~/env";
import { OUTBOX_KEY } from "~/lib/accountSync";
import { completeLevel } from "~/lib/progress";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
});

/** This file runs without NEXT_PUBLIC_ACCOUNT_API_URL, like a build that has no account Worker. */
describe("without NEXT_PUBLIC_ACCOUNT_API_URL", () => {
    it("is not configured in this test run", () => {
        expect(ACCOUNT_API_URL).toBe("");
    });

    it("renders no account UI, makes no request and queues nothing, even with a stored session", async () => {
        const fetch = vi.fn();
        vi.stubGlobal("fetch", fetch);
        localStorage.setItem("sql-mastery-token", "stored");
        localStorage.setItem("sql-mastery-username", "mika");

        render(
            <LanguageProvider>
                <AccountRoot>
                    <Navbar />
                </AccountRoot>
            </LanguageProvider>,
        );

        expect(await screen.findByRole("navigation")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /sign in|account/i })).toBeNull();
        expect(screen.queryByRole("dialog")).toBeNull();

        completeLevel("select-all", 3);
        expect(localStorage.getItem(OUTBOX_KEY)).toBeNull();
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(fetch).not.toHaveBeenCalled();
    });

    it("renders the navbar as before when there is no account root at all", () => {
        render(
            <LanguageProvider>
                <Navbar />
            </LanguageProvider>,
        );
        expect(screen.getByRole("navigation")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /sign in|account/i })).toBeNull();
    });
});
