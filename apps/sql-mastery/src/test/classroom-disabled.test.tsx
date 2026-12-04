import { act, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AccountRoot } from "~/components/account/AccountRoot";
import { ClassBanner } from "~/components/classroom/ClassBanner";
import { ClassPage } from "~/components/classroom/ClassPage";
import { ClassroomHub } from "~/components/classroom/ClassroomHub";
import { JoinPage } from "~/components/classroom/JoinPage";
import { Navbar } from "~/components/layout/Navbar";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { ACCOUNT_API_URL } from "~/env";
import { rememberClasses } from "~/lib/classroom";

vi.mock("next/navigation", () => ({
    usePathname: () => "/",
    useRouter: () => ({ push: vi.fn() }),
    useSearchParams: () => new URLSearchParams("code=ABCDEFGH&id=5"),
}));

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
});

function renderWithAccount(page: ReactNode) {
    return render(
        <LanguageProvider>
            <AccountRoot>{page}</AccountRoot>
        </LanguageProvider>,
    );
}

/** This file runs without NEXT_PUBLIC_ACCOUNT_API_URL, like a build that has no account Worker. */
describe("the classroom without NEXT_PUBLIC_ACCOUNT_API_URL", () => {
    it("is not configured in this test run", () => {
        expect(ACCOUNT_API_URL).toBe("");
    });

    it("has no Class link in the navigation", async () => {
        renderWithAccount(<Navbar />);
        expect(await screen.findByRole("navigation")).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /class/i })).toBeNull();
        // Without the Class link there is room for Home on a phone, so it stays.
        expect(screen.getByRole("link", { name: "Home" }).closest("li")).not.toHaveClass("hidden");
        // ...and the links keep the padding and spacing they had before the classroom existed.
        expect(screen.getByRole("link", { name: "Home" })).toHaveClass("px-3");
        expect(screen.getByRole("link", { name: "Home" })).not.toHaveClass("px-0");
        expect(screen.getByRole("link", { name: "Home" }).closest("ul")).toHaveClass("gap-1");
    });

    it("renders no class bar, even with a stored session and a cached class", async () => {
        localStorage.setItem("sql-mastery-token", "stored");
        localStorage.setItem("sql-mastery-username", "anna");
        rememberClasses("anna", [
            {
                id: 5,
                name: "SQL 9a",
                teacher: "Frau_Lehmann",
                note: "",
                levels: ["select-all"],
                dueAt: null,
                joinedAt: "2026-03-02T09:00:00.000Z",
            },
        ]);
        const { container } = renderWithAccount(<ClassBanner />);
        await act(async () => {});
        expect(container).toBeEmptyDOMElement();
    });

    it("says on each classroom page that classes are not available, and makes no request", async () => {
        const fetch = vi.fn();
        vi.stubGlobal("fetch", fetch);
        localStorage.setItem("sql-mastery-token", "stored");
        localStorage.setItem("sql-mastery-username", "anna");

        for (const page of [<ClassroomHub key="hub" />, <ClassPage key="class" />, <JoinPage key="join" />]) {
            const { unmount } = renderWithAccount(page);
            expect(await screen.findByText(/accounts are not switched on/)).toBeVisible();
            expect(screen.queryByRole("button", { name: /sign in|join|new class/i })).toBeNull();
            unmount();
        }
        await new Promise(resolve => setTimeout(resolve, 50));
        expect(fetch).not.toHaveBeenCalled();
    });
});
