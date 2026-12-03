import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { GRAPH_TEXT_DESCRIPTION_ID, GraphTextDescription } from "~/components/GraphTextDescription";

/**
 * The component reads the repository and the "a command ran" signal from GameContext. The real
 * provider needs the Next router, so the test stands in for it with the three values the
 * component uses, driven by a real repository and real commands.
 */
const game = vi.hoisted(() => ({
    state: {
        gitRepository: null as unknown,
        terminalOutput: [] as string[],
        currentStage: "intro",
        currentLevel: 1,
    },
}));

vi.mock("~/contexts/GameContext", () => ({
    useGameContext: () => game.state,
}));

let fs: FileSystem;
let git: GitRepository;
let cp: CommandProcessor;

/** Run a command the way GameContext does: process it, then append to the terminal output. */
const run = (command: string) => {
    vi.setSystemTime(Date.now() + 1000);
    const output = cp.processCommand(command);
    game.state.terminalOutput = [...game.state.terminalOutput, `$ ${command}`, ...output];
};

const commit = (file: string, message: string) => {
    fs.writeFile(`/${file}`, message);
    run(`git add ${file}`);
    run(`git commit -m "${message}"`);
};

const renderWithLanguage = (ui: ReactElement) => render(<LanguageProvider>{ui}</LanguageProvider>);

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-02T09:00:00Z"));
    localStorage.clear();
    fs = new FileSystem();
    git = new GitRepository(fs);
    cp = new CommandProcessor(fs, git, new ProgressManager());
    game.state.gitRepository = git;
    game.state.terminalOutput = [];
    run("git init");
    commit("a.txt", "Initial commit");
});

afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe("GraphTextDescription", () => {
    it("renders a collapsed disclosure button that controls the panel", () => {
        renderWithLanguage(<GraphTextDescription />);

        const toggle = screen.getByRole("button", { name: "Graph as text" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(toggle).toHaveAttribute("aria-controls", `${GRAPH_TEXT_DESCRIPTION_ID}-panel`);

        // Collapsed means collapsed for everyone: the button says so, and the panel is hidden.
        const panel = document.getElementById(`${GRAPH_TEXT_DESCRIPTION_ID}-panel`);
        expect(panel).toHaveAttribute("hidden");
        expect(panel).not.toBeVisible();
        expect(screen.queryByRole("region")).toBeNull();

        // The description a graph points at is there all the same, whole, as one plain text.
        const description = document.getElementById(GRAPH_TEXT_DESCRIPTION_ID);
        expect(description).toHaveAttribute("hidden");
        expect(description?.childNodes).toHaveLength(1);
        expect(description).toHaveTextContent("1 commit and 1 branch; HEAD is on main at C0.");
    });

    it("expands the same description as a visible list and collapses it again", () => {
        renderWithLanguage(<GraphTextDescription />);
        const toggle = screen.getByRole("button", { name: "Graph as text" });
        const panel = document.getElementById(`${GRAPH_TEXT_DESCRIPTION_ID}-panel`)!;

        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(panel).not.toHaveAttribute("hidden");
        expect(panel).toBeVisible();
        expect(screen.getByRole("region", { name: "Graph as text" })).toBe(panel);
        expect(screen.getAllByRole("listitem").map(item => item.textContent)).toEqual(
            expect.arrayContaining(["main points to C0."]),
        );
        // The visible list and the plain text say the same thing.
        expect(document.getElementById(GRAPH_TEXT_DESCRIPTION_ID)).toHaveTextContent("main points to C0.");

        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(panel).toHaveAttribute("hidden");
        expect(screen.queryByRole("region")).toBeNull();
    });

    it("is a tab stop with a 'more below' line only where the open panel actually scrolls", () => {
        renderWithLanguage(<GraphTextDescription />);
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));

        // Everything fits (jsdom lays nothing out): no extra tab stop, no scroll cue.
        const region = screen.getByRole("region", { name: "Graph as text" });
        expect(region).not.toHaveAttribute("tabindex");
        expect(document.querySelector("[data-more-below]")).toBeNull();

        // Now the host's height cuts the list off: 400px of text in a 200px panel.
        Object.defineProperty(region, "scrollHeight", { configurable: true, value: 400 });
        Object.defineProperty(region, "clientHeight", { configurable: true, value: 200 });
        fireEvent.scroll(region);
        expect(region).toHaveAttribute("tabindex", "0");
        const cue = document.querySelector("[data-more-below]");
        expect(cue).toHaveTextContent("More below");
        expect(cue).toHaveAttribute("aria-hidden", "true");

        // Scrolled to the end, the cue has nothing left to point at; the panel stays scrollable.
        region.scrollTop = 200;
        fireEvent.scroll(region);
        expect(document.querySelector("[data-more-below]")).toBeNull();
        expect(region).toHaveAttribute("tabindex", "0");
    });

    it("gives a graph that points at it a complete accessible description, open or closed", () => {
        renderWithLanguage(
            <>
                <div role="img" aria-label="Commit graph" aria-describedby={GRAPH_TEXT_DESCRIPTION_ID} />
                <GraphTextDescription />
            </>,
        );

        const graph = screen.getByRole("img", { name: "Commit graph" });
        const expected = [
            "1 commit and 1 branch; HEAD is on main at C0.",
            "main points to C0.",
            "Commits, newest first:",
            `C0 (HEAD): Initial commit (${git.resolveCommit("HEAD")!.substring(0, 7)}).`,
        ].join(" ");

        // Closed: a hidden element that aria-describedby names directly still describes.
        expect(graph).toHaveAccessibleDescription(expected);

        // Open: the panel's region name never stands in for the text.
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));
        expect(graph).toHaveAccessibleDescription(expected);
    });

    it("updates after a command ran", () => {
        const { rerender } = renderWithLanguage(<GraphTextDescription />);
        const description = document.getElementById(GRAPH_TEXT_DESCRIPTION_ID)!;
        expect(description).toHaveTextContent("1 commit and 1 branch; HEAD is on main at C0.");

        run("git switch -c feature");
        commit("login.txt", "Add login form");
        rerender(
            <LanguageProvider>
                <GraphTextDescription />
            </LanguageProvider>,
        );

        expect(description).toHaveTextContent("2 commits and 2 branches; HEAD is on feature at C1.");
        expect(description).toHaveTextContent(
            "feature points to C1, branches off main at C0 and has 1 commit of its own.",
        );
        // The visible list follows too.
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));
        expect(screen.getByRole("region", { name: "Graph as text" })).toHaveTextContent(
            "2 commits and 2 branches; HEAD is on feature at C1.",
        );
    });

    it("keeps two descriptions on one page apart by id, sharing the one open preference", () => {
        renderWithLanguage(
            <>
                <GraphTextDescription />
                <GraphTextDescription id="board-graph-text" />
            </>,
        );

        const [first, second] = screen.getAllByRole("button", { name: "Graph as text" });
        expect(first).toHaveAttribute("aria-controls", `${GRAPH_TEXT_DESCRIPTION_ID}-panel`);
        expect(second).toHaveAttribute("aria-controls", "board-graph-text-panel");
        expect(first).toHaveAttribute("id", `${GRAPH_TEXT_DESCRIPTION_ID}-toggle`);
        expect(second).toHaveAttribute("id", "board-graph-text-toggle");
        expect(document.querySelectorAll(`#${GRAPH_TEXT_DESCRIPTION_ID}`)).toHaveLength(1);
        expect(document.querySelectorAll("#board-graph-text")).toHaveLength(1);
        expect(document.querySelectorAll("#board-graph-text-panel")).toHaveLength(1);

        fireEvent.click(first!);
        expect(second).toHaveAttribute("aria-expanded", "true");
        expect(screen.getAllByRole("region", { name: "Graph as text" })).toHaveLength(2);
    });

    it("lays the graph out with its toggle, and from the fixed-height breakpoint puts the text in its place", () => {
        renderWithLanguage(
            <GraphTextDescription
                swapFrom="lg"
                graphClassName="min-h-[320px]"
                graph={<div data-testid="graph">graph</div>}
            />,
        );
        const graphBox = screen.getByTestId("graph").parentElement!;
        expect(graphBox).toHaveClass("row-start-1", "min-h-[320px]");
        // Closed, the panel's box takes no place under the toggle.
        expect(screen.getByTestId("graph").closest(".grid")?.querySelector("[data-more-below]")).toBeNull();
        expect(graphBox).not.toHaveClass("lg:invisible");

        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));

        // The graph stays mounted (its zoom and selection survive) but gives way from lg up; below
        // lg the text simply follows it.
        expect(screen.getByTestId("graph")).toBeInTheDocument();
        expect(graphBox).toHaveClass("lg:invisible");
        const textBox = screen.getByRole("region", { name: "Graph as text" }).parentElement!;
        expect(textBox).toHaveClass("row-start-3", "lg:row-start-1", "col-start-1");
    });

    it("keeps the graph in view and the text closed while the graph itself is needed", () => {
        localStorage.setItem("gitgud-graph-text-open", "1");
        const { rerender } = renderWithLanguage(
            <GraphTextDescription swapFrom="md" holdGraph graph={<div data-testid="graph">graph</div>} />,
        );

        const toggle = screen.getByRole("button", { name: "Graph as text" });
        expect(toggle).toBeDisabled();
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(screen.getByTestId("graph").parentElement).not.toHaveClass("md:invisible");
        expect(document.getElementById(`${GRAPH_TEXT_DESCRIPTION_ID}-panel`)).toHaveAttribute("hidden");

        // The pick is done: the player's choice comes back.
        rerender(
            <LanguageProvider>
                <GraphTextDescription swapFrom="md" graph={<div data-testid="graph">graph</div>} />
            </LanguageProvider>,
        );
        expect(screen.getByRole("button", { name: "Graph as text" })).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByTestId("graph").parentElement).toHaveClass("md:invisible");
    });

    it("never announces itself: the terminal is the feedback, the description is on demand", () => {
        const { container } = renderWithLanguage(<GraphTextDescription />);
        expect(container.querySelector("[aria-live]")).toBeNull();
        expect(container.querySelector("[role=status], [role=alert], [role=log]")).toBeNull();
    });

    it("draws branch names as legend-coloured pills and marks HEAD in the commit list", () => {
        renderWithLanguage(<GraphTextDescription />);
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));

        // The pill's colour comes from the Git legend role, which the name itself already says,
        // so colour is never the only signal.
        const pill = document.querySelector('[data-branch="main"]');
        expect(pill).not.toBeNull();
        expect(pill).toHaveTextContent("main");
        expect(pill).toHaveAttribute("data-role", "main");
        // HEAD's commit is marked in the log for the eye, and its sentence says the same.
        const headBadge = screen.getAllByText("HEAD").find(el => el.closest("[aria-hidden=true]"));
        expect(headBadge).toBeDefined();
        const sentence = `C0 (HEAD): Initial commit (${git.resolveCommit("HEAD")!.substring(0, 7)}).`;
        expect(screen.getByText(sentence)).toHaveClass("sr-only");
    });

    it("lines the commit subjects up in one column, whatever the width of the labels", () => {
        for (let i = 1; i <= 11; i++) commit(`file-${i}.txt`, `Step ${i}`);
        renderWithLanguage(<GraphTextDescription />);
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));

        // One grid for the whole list, every row a subgrid of it: the label column is as wide as
        // the widest label for every row.
        const list = document.querySelector("ol")!;
        expect(list).toHaveClass("grid", "grid-cols-[auto_minmax(0,1fr)_auto]");
        for (const row of list.querySelectorAll(":scope > li:not(:last-child)")) {
            expect(row).toHaveClass("col-span-full", "grid-cols-subgrid");
        }
    });

    it("remembers that the player opened it", () => {
        const { unmount } = renderWithLanguage(<GraphTextDescription />);
        fireEvent.click(screen.getByRole("button", { name: "Graph as text" }));
        unmount();

        renderWithLanguage(<GraphTextDescription />);
        expect(screen.getByRole("button", { name: "Graph as text" })).toHaveAttribute("aria-expanded", "true");
    });

    it("speaks the player's language", async () => {
        localStorage.setItem("gitgud-language", "de");
        localStorage.setItem("gitgud-language-explicit", "1");

        renderWithLanguage(<GraphTextDescription />);
        await act(async () => {});

        expect(screen.getByRole("button", { name: "Graph als Text" })).toBeInTheDocument();
        expect(document.getElementById(GRAPH_TEXT_DESCRIPTION_ID)).toHaveTextContent(
            "1 Commit und 1 Branch; HEAD steht auf main bei C0.",
        );
    });

    it("reads right to left in Persian while the toggle and Git names stay left to right", async () => {
        localStorage.setItem("gitgud-language", "fa");
        localStorage.setItem("gitgud-language-explicit", "1");

        const { container } = renderWithLanguage(<GraphTextDescription />);
        await act(async () => {});

        const panel = document.getElementById(`${GRAPH_TEXT_DESCRIPTION_ID}-panel`)!;
        expect(panel.closest("[dir]")).toHaveAttribute("dir", "rtl");
        expect(panel.querySelector('[data-branch="main"]')).toHaveAttribute("dir", "ltr");
        expect(document.getElementById(GRAPH_TEXT_DESCRIPTION_ID)).toHaveAttribute("dir", "rtl");
        // The toggle lines up with the card's other controls, which do not flip yet.
        expect(screen.getByRole("button").closest("[dir]")).toBeNull();
        // A screen reader that switches voices by language reads it in Persian, not English.
        expect(container.firstElementChild).toHaveAttribute("lang", "fa");
    });
});
