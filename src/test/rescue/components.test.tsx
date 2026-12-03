import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { translations } from "~/translations";
import { RESCUE_SITUATIONS } from "~/lib/rescue/situations";

const push = vi.fn();
const languageState: { language: keyof typeof translations } = { language: "en" };

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
    usePathname: () => "/rescue",
    useSearchParams: () => new URLSearchParams(window.location.search),
}));

// The page frame pulls in the whole app (game state, accounts, shop). The finder only needs to
// sit inside something.
vi.mock("~/components/layout/PageLayout", () => ({
    PageLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));

vi.mock("~/contexts/LanguageContext", () => ({
    useLanguage: () => {
        const language = languageState.language;
        const dict = translations[language] as Record<string, string>;
        const en = translations.en as Record<string, string>;
        return { language, setLanguage: vi.fn(), t: (key: string) => dict[key] ?? en[key] ?? key };
    },
}));

const { RescueFinder } = await import("~/components/rescue/RescueFinder");
const { RescueDetail } = await import("~/components/rescue/RescueDetail");
const { computeLayout, placeRows } = await import("~/components/rescue/RescueGraph");

const en = translations.en as Record<string, string>;
const phrase = (slug: string) => en[`rescue.${slug}.phrase`]!;

beforeEach(() => {
    languageState.language = "en";
    push.mockReset();
    window.history.replaceState(null, "", "/rescue/");
    vi.stubGlobal(
        "matchMedia",
        (query: string) =>
            ({
                matches: query.includes("reduce"),
                media: query,
                addEventListener: vi.fn(),
                removeEventListener: vi.fn(),
            }) as unknown as MediaQueryList,
    );
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe("RescueFinder", () => {
    it("lists every mishap, grouped by topic, as links to its page", () => {
        render(<RescueFinder />);
        // One pass over the links: getByRole per situation is slow on a page this size.
        const hrefs = new Map(
            Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="/rescue/"]')).map(link => [
                link.getAttribute("href")!.replace(/\/$/, ""),
                link.textContent ?? "",
            ]),
        );
        for (const situation of RESCUE_SITUATIONS) {
            expect(hrefs.get(`/rescue/${situation.slug}`), situation.slug).toContain(phrase(situation.slug));
        }
        expect(hrefs.size).toBe(RESCUE_SITUATIONS.length);
        expect(screen.getByRole("heading", { level: 2, name: en["rescue.category.undo"] })).toBeInTheDocument();
        expect(screen.getByRole("search")).toBeInTheDocument();
    });

    it("ranks results as you type and opens the best one on Enter", () => {
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        fireEvent.change(input, { target: { value: "comitted to the wrong brnach" } });

        const results = screen.getByRole("heading", { level: 2, name: /match/ }).parentElement!;
        const first = within(results).getAllByRole("link")[0]!;
        expect(first).toHaveTextContent(phrase("committed-to-wrong-branch"));
        expect(window.location.search).toBe("?q=comitted+to+the+wrong+brnach");

        fireEvent.submit(input.closest("form")!);
        expect(push).toHaveBeenCalledWith("/rescue/committed-to-wrong-branch");
    });

    it("finds the fix from a pasted error message", () => {
        render(<RescueFinder />);
        fireEvent.change(screen.getByRole("searchbox"), {
            target: { value: "error: failed to push some refs to 'github.com:me/app.git'" },
        });
        const links = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.startsWith("/rescue/"));
        expect(links[0]).toHaveTextContent(phrase("push-rejected"));
    });

    it("says so when nothing matches, and Show all brings the list back", () => {
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        fireEvent.change(input, { target: { value: "qqzzxx" } });
        expect(screen.getByRole("heading", { name: /qqzzxx/ })).toBeInTheDocument();
        expect(screen.getByRole("status", { hidden: true })).toHaveTextContent(en["rescue.noResultsStatus"]!);

        fireEvent.click(screen.getByRole("button", { name: en["rescue.showAll"] }));
        expect(input).toHaveValue("");
        expect(document.querySelectorAll('a[href^="/rescue/"]')).toHaveLength(RESCUE_SITUATIONS.length);
        expect(window.location.search).toBe("");
    });

    it("clears the search with Escape", () => {
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        fireEvent.change(input, { target: { value: "stash" } });
        fireEvent.keyDown(input, { key: "Escape" });
        expect(input).toHaveValue("");
    });

    it("opens a shared link on its results", async () => {
        window.history.replaceState(null, "", "/rescue/?q=detached");
        render(<RescueFinder />);
        await act(async () => {});
        expect(screen.getByRole("searchbox")).toHaveValue("detached");
        const links = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.startsWith("/rescue/"));
        expect(links[0]).toHaveTextContent(phrase("detached-head"));
    });

    it("jumps into the search with /, but only while nothing else has focus", () => {
        render(<RescueFinder />);
        const chip = document.querySelector<HTMLAnchorElement>('a[href="#undo"]')!;
        chip.focus();
        fireEvent.keyDown(chip, { key: "/" });
        expect(chip).toHaveFocus();

        chip.blur();
        fireEvent.keyDown(document.body, { key: "/" });
        expect(screen.getByRole("searchbox")).toHaveFocus();
    });

    it("waits for a second letter before it searches", () => {
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        fireEvent.change(input, { target: { value: "d" } });
        expect(document.querySelectorAll('a[href^="/rescue/"]')).toHaveLength(RESCUE_SITUATIONS.length);
        fireEvent.submit(input.closest("form")!);
        expect(push).not.toHaveBeenCalled();
    });

    it("follows the address bar when it changes without typing", async () => {
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        fireEvent.change(input, { target: { value: "merge" } });
        // Back to the plain page, as a link to /rescue or the Back button does.
        window.history.replaceState(null, "", "/rescue/");
        await act(async () => {
            window.dispatchEvent(new PopStateEvent("popstate"));
        });
        expect(input).toHaveValue("");
        expect(document.querySelectorAll('a[href^="/rescue/"]')).toHaveLength(RESCUE_SITUATIONS.length);
    });

    it("shows a pasted query exactly as typed when nothing matches", () => {
        render(<RescueFinder />);
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzqq $& $`" } });
        expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("zzqq $& $`");
    });

    it("searches in the reader's language and in English", () => {
        languageState.language = "de";
        render(<RescueFinder />);
        const input = screen.getByRole("searchbox");
        const de = translations.de as Record<string, string>;
        fireEvent.change(input, { target: { value: de["rescue.lost-commits-after-reset.phrase"] } });
        let links = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.startsWith("/rescue/"));
        expect(links[0]!.getAttribute("href")).toMatch(/lost-commits-after-reset/);

        fireEvent.change(input, { target: { value: "lost commits after reset" } });
        links = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.startsWith("/rescue/"));
        expect(links[0]!.getAttribute("href")).toMatch(/lost-commits-after-reset/);
    });
});

describe("RescueDetail", () => {
    it("shows the heading, what Git said, the fix and the practice level", () => {
        render(<RescueDetail slug="lost-commits-after-reset" />);
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
            `${en["rescue.prefix"]} ${phrase("lost-commits-after-reset")}`,
        );
        expect(screen.getByText("HEAD is now at c4fc956 Initial commit")).toBeInTheDocument();
        expect(screen.getByText(en["rescue.lost-commits-after-reset.default.1"]!)).toBeInTheDocument();
        const practice = screen.getByRole("link", { name: new RegExp(en["rescue.practiceButton"]!) });
        expect(practice.getAttribute("href")).toMatch(/^\/archaeology\/?\?stage=Archaeology&level=3$/);
        expect(screen.getAllByRole("img").length).toBe(2);
    });

    it("switches between fixes with the tabs and the arrow keys", () => {
        render(<RescueDetail slug="undo-last-commit" />);
        const tabs = screen.getAllByRole("tab");
        expect(tabs.map(tab => tab.textContent)).toEqual([en["rescue.variant.local"], en["rescue.variant.pushed"]]);
        expect(tabs[0]).toHaveAttribute("aria-selected", "true");

        const panels = screen.getAllByRole("tabpanel", { hidden: true });
        expect(panels[0]).toBeVisible();
        expect(panels[1]).not.toBeVisible();
        // Both fixes are in the page for search engines, whichever is showing.
        expect(panels[1]).toHaveTextContent("git revert --no-edit HEAD");

        tabs[0]!.focus();
        fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
        expect(tabs[1]).toHaveAttribute("aria-selected", "true");
        expect(tabs[1]).toHaveFocus();
        expect(panels[1]).toBeVisible();

        fireEvent.keyDown(tabs[1]!, { key: "Home" });
        expect(tabs[0]).toHaveFocus();
        fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" });
        expect(tabs[1]).toHaveFocus();
    });

    it("says which command each copy button copies", () => {
        render(<RescueDetail slug="branch-behind-main" />);
        for (const button of screen.getAllByRole("button", { name: en["rescue.copy"] })) {
            expect(button).toHaveAccessibleDescription(/^git /);
        }
    });

    it("keeps focus on the copy button when the clipboard API is missing", async () => {
        Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
        document.execCommand = vi.fn().mockReturnValue(true);
        render(<RescueDetail slug="committed-a-secret" />);
        const button = screen.getAllByRole("button", { name: en["rescue.copy"] })[0]!;
        button.focus();
        await act(async () => {
            fireEvent.click(button);
        });
        expect(document.execCommand).toHaveBeenCalledWith("copy");
        expect(document.activeElement?.tagName).toBe("BUTTON");
    });

    it("copies the command without the example braces", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
        Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });

        render(<RescueDetail slug="deleted-a-branch" />);
        const buttons = screen.getAllByRole("button", { name: en["rescue.copy"] });
        await act(async () => {
            fireEvent.click(buttons[1]!);
        });
        expect(writeText).toHaveBeenCalledWith("git branch feature/login cdc3c7a");
        expect(screen.getByRole("button", { name: en["rescue.copied"] })).toBeInTheDocument();
    });

    it("marks commands that lose work", () => {
        render(<RescueDetail slug="discard-local-changes" />);
        expect(screen.getByText(en["rescue.danger.discards"]!)).toBeInTheDocument();
    });

    it("offers the playground when no level fits, and nothing when the simulator cannot help", () => {
        render(<RescueDetail slug="detached-head" />);
        expect(screen.getByRole("link", { name: new RegExp(en["rescue.playgroundButton"]!) })).toHaveAttribute(
            "href",
            expect.stringMatching(/^\/playground\/?$/),
        );
        cleanup();
        render(<RescueDetail slug="author-identity-unknown" />);
        expect(screen.queryByText(en["rescue.practiceTitle"]!)).toBeNull();
        expect(screen.queryByText(en["rescue.playgroundTitle"]!)).toBeNull();
    });

    it("renders nothing for an unknown slug", () => {
        const { container } = render(<RescueDetail slug="nope" />);
        expect(container).toBeEmptyDOMElement();
    });
});

describe("RescueGraph", () => {
    it("never lets the pills of neighbouring commits run into each other or off the graph", () => {
        for (const situation of RESCUE_SITUATIONS) {
            for (const variant of situation.variants) {
                const change = variant.graph ?? situation.graph;
                if (!change) continue;
                const layout = computeLayout(change);
                for (const snapshot of [change.before, change.after]) {
                    const rows = placeRows(snapshot, layout.x);
                    const lane = new Map(snapshot.commits.map(commit => [commit.id, commit.lane]));
                    for (const row of rows) {
                        const where = `${situation.slug}/${variant.id} ${row.commit}`;
                        expect(row.start, where).toBeGreaterThanOrEqual(0);
                        expect(row.start + row.width, where).toBeLessThanOrEqual(layout.width);
                        for (const other of rows) {
                            if (other === row || other.level !== row.level) continue;
                            if (lane.get(other.commit) !== lane.get(row.commit)) continue;
                            const apart =
                                other.start >= row.start + row.width || row.start >= other.start + other.width;
                            expect(apart, `${where} meets ${other.commit}`).toBe(true);
                        }
                    }
                }
            }
        }
    });
});
