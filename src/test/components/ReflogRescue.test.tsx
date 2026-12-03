import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ReflogRescue } from "~/components/minigames/ReflogRescue";
import type { MinigameReward } from "~/components/minigames/registry";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { ReflogRescueGraph } from "~/components/minigames/ReflogRescueGraph";
import {
    RESCUE_OPTIONS,
    ROUNDS,
    ROUND_BASE,
    SCENARIOS,
    VISIBLE_ENTRIES,
    WRONG_RESCUE_PENALTY,
    buildRound,
    diffSummary,
    maxScore,
    relativeDate,
    roundScore,
    scenarioKey,
    whyNot,
    type Difficulty,
    type Scenario,
} from "~/lib/reflogRescue";
import en from "~/translations/en/reflogRescue";
import fa from "~/translations/fa/reflogRescue";

/**
 * The game played the way a keyboard user plays it: arrows move through the reflog, focus lands
 * where the next step is, and Enter activates whatever has focus. jsdom has no default actions for
 * keys, so `press` does what a browser does: Enter or Space on a button clicks it.
 */
function press(key: string) {
    const target = document.activeElement;
    if (!(target instanceof HTMLElement)) throw new Error("nothing has focus");
    fireEvent.keyDown(target, { key });
    if ((key === "Enter" || key === " ") && target instanceof HTMLButtonElement && !target.disabled) {
        fireEvent.click(target);
    }
}

/** Tab to a control: it must be enabled and reachable in the tab order. */
function tabTo(element: HTMLElement) {
    expect(element).toBeEnabled();
    expect(element.tabIndex).toBeGreaterThanOrEqual(0);
    element.focus();
}

function currentScenario(): Scenario {
    const title = screen.getByRole("heading", { level: 3 }).textContent;
    const scenario = SCENARIOS.find(s => en[scenarioKey(s, "title")] === title);
    if (!scenario) throw new Error(`no scenario titled ${title}`);
    return scenario;
}

const rows = () => screen.getAllByRole("radio");
const lostRow = (scenario: Scenario) => rows().findIndex(row => row.textContent?.startsWith(scenario.lostHash));
const rightOption = (scenario: Scenario) => {
    const option = scenario.options.find(o => o.correct);
    if (!option) throw new Error(`${scenario.id} has no rescue`);
    return option;
};

function setup(difficulty?: Difficulty, reward?: MinigameReward) {
    const onComplete = vi.fn();
    const onClose = vi.fn();
    render(
        <LanguageProvider>
            <ReflogRescue onComplete={onComplete} onClose={onClose} difficulty={difficulty} reward={reward} />
        </LanguageProvider>,
    );
    return { onComplete, onClose };
}

/** Every round solved straight away with clicks, up to the results screen. */
function playToResults() {
    fireEvent.click(screen.getByRole("button", { name: "Start the rescue" }));
    for (let round = 1; round <= ROUNDS; round++) {
        const scenario = currentScenario();
        fireEvent.click(rows()[lostRow(scenario)]!);
        fireEvent.click(screen.getByRole("button", { name: "That's the lost commit" }));
        fireEvent.click(screen.getByTestId(`option-${rightOption(scenario).id}`));
        fireEvent.click(screen.getByRole("button", { name: round < ROUNDS ? "Next accident" : "See the results" }));
    }
    expect(screen.getByRole("heading", { name: "Rescue report" })).toBeInTheDocument();
}

// The speed bonus reads Date.now(); a clock the test moves keeps every score exact.
let now = 1_700_000_000_000;

beforeEach(() => {
    now = 1_700_000_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    localStorage.setItem("gitgud-language", "en");
    localStorage.setItem("gitgud-language-explicit", "1");
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
});

describe("Reflog Rescue, played from the keyboard", () => {
    it("plays a perfect game without a mouse and pays out the maximum score once", () => {
        const { onComplete } = setup();

        // The intro hands focus straight to the start button.
        expect(document.activeElement).toHaveTextContent("Start the rescue");
        press("Enter");

        for (let round = 1; round <= ROUNDS; round++) {
            // Each accident starts with focus on its title, so a screen reader reads it first.
            expect(document.activeElement).toBe(screen.getByRole("heading", { level: 3 }));
            const scenario = currentScenario();

            // Roving tab stop: exactly one reflog row is in the tab order.
            expect(rows().filter(row => row.tabIndex === 0)).toHaveLength(1);
            tabTo(rows()[0]!);

            const target = lostRow(scenario);
            expect(target).toBeGreaterThan(0);
            for (let i = 0; i < target; i++) press("ArrowDown");
            expect(document.activeElement).toBe(rows()[target]);
            expect(rows()[target]).toHaveAttribute("aria-checked", "true");
            expect(rows().filter(row => row.getAttribute("aria-checked") === "true")).toHaveLength(1);

            tabTo(screen.getByRole("button", { name: "That's the lost commit" }));
            press("Enter");

            // Found: the graph shows the hash, focus moves to the question.
            expect(screen.getByTestId("rescue-commit")).toHaveAttribute("data-state", "found");
            expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Which command brings it back?" }));
            expect(screen.getByText(en["minigame.reflogRescue.found.perfect"]!)).toBeInTheDocument();

            tabTo(screen.getByTestId(`option-${rightOption(scenario).id}`));
            press("Enter");

            expect(screen.getByText("Rescued!")).toBeInTheDocument();
            expect(screen.getByTestId("round-points")).toHaveTextContent("+40 points");
            expect(screen.getByTestId("round-points")).toHaveClass("bg-gm-gold");
            expect(screen.getByTestId("round-breakdown")).toHaveTextContent("+30 base · +10 speed bonus");
            expect(screen.getByTestId("rescue-commit")).toHaveAttribute("data-state", "rescued");
            expect(screen.getByTestId("score")).toHaveTextContent(String(40 * round));

            // Focus is already on the way out of the round.
            expect(document.activeElement).toHaveTextContent(round < ROUNDS ? "Next accident" : "See the results");
            press("Enter");
        }

        expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Rescue report" }));
        expect(screen.getByTestId("final-score")).toHaveTextContent(String(maxScore()));
        expect(screen.getByText(en["minigame.reflogRescue.verdict.flawless"]!)).toBeInTheDocument();
        expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(ROUNDS);

        tabTo(screen.getByRole("button", { name: "Claim Reward" }));
        press("Enter");
        expect(onComplete).toHaveBeenCalledTimes(1);
        expect(onComplete).toHaveBeenCalledWith(maxScore());
    });

    it("charges a move for inspecting and for a wrong pick, and explains both", () => {
        const { onClose } = setup();
        press("Enter");
        const scenario = currentScenario();

        // Select HEAD@{0}: down and back up again, the way arrow keys select in a radio group.
        tabTo(rows()[0]!);
        press("ArrowDown");
        press("Home");
        expect(rows()[0]).toHaveAttribute("aria-checked", "true");
        expect(screen.getByTestId("moves")).toHaveTextContent("0");

        const inspect = screen.getByRole("button", { name: /git show HEAD@\{0\}/ });
        tabTo(inspect);
        press("Enter");
        expect(screen.getByTestId("moves")).toHaveTextContent("1");
        expect(screen.getByTestId("console")).toHaveTextContent("git show --stat --date=relative HEAD@{0}");
        expect(screen.getByTestId("console")).toHaveTextContent(`commit ${scenario.reflog[0]!.hash}`);
        // The console changes with every arrow key, so it is not live. The inspection is announced
        // once, through the round's status region, as one sentence.
        expect(screen.getByTestId("console")).not.toHaveAttribute("aria-live");
        const head = scenario.commits[scenario.reflog[0]!.hash]!;
        expect(screen.getByRole("status")).toHaveTextContent(
            `HEAD@{0} inspected: “${head.subject}”, ${relativeDate(head.minutesAgo)}, ${diffSummary(head.files)}.`,
        );
        // Back on the row it inspected, and a second look is free (and so not offered).
        expect(document.activeElement).toBe(rows()[0]);
        expect(screen.getByRole("button", { name: /git show HEAD@\{0\}/ })).toBeDisabled();

        tabTo(screen.getByRole("button", { name: "That's the lost commit" }));
        press("Enter");
        expect(screen.getByTestId("moves")).toHaveTextContent("2");
        const status = screen.getByRole("status");
        expect(status).not.toHaveTextContent("inspected:");
        expect(status).toHaveTextContent("HEAD@{0} isn't it.");
        // The explanation is the scenario's own reason why HEAD@{0} is not lost, filled in.
        const reason = whyNot(buildRound(scenario, "beginner"), 0);
        if (!reason) throw new Error("HEAD@{0} is never the lost commit");
        const explained = Object.entries(reason.params).reduce(
            (text, [name, value]) => text.replaceAll(`{${name}}`, value),
            en[reason.key] ?? reason.key,
        );
        expect(status).toHaveTextContent(explained);
        expect(document.activeElement).toBe(rows()[0]);
        // The same wrong guess cannot be charged twice.
        expect(screen.getByRole("button", { name: "That's the lost commit" })).toBeDisabled();

        const target = lostRow(scenario);
        press("End");
        press("Home");
        for (let i = 0; i < target; i++) press("ArrowDown");
        tabTo(screen.getByRole("button", { name: "That's the lost commit" }));
        press("Enter");
        expect(screen.getByText("Found in 3 moves.")).toBeInTheDocument();
        // The find lands in the same live region that has been on the page all round, so it is
        // announced rather than inserted already filled. The verdict's region is waiting, empty.
        expect(status).toBeInTheDocument();
        expect(status).toHaveTextContent("Found it: HEAD@{");
        const regions = screen.getAllByRole("status");
        expect(regions).toHaveLength(2);
        expect(regions[1]).toBeEmptyDOMElement();

        // A minute later, and the wrong command: no speed bonus, and the wrong-rescue penalty.
        now += 60_000;
        const wrong = scenario.options.find(option => !option.correct && option.from === "beginner");
        if (!wrong) throw new Error(`${scenario.id} has no wrong beginner option`);
        tabTo(screen.getByTestId(`option-${wrong.id}`));
        press("Enter");

        const points = roundScore({ moves: 3, rescuedCorrectly: false, elapsedMs: 60_000 });
        expect(points).toBe(ROUND_BASE - 10 - WRONG_RESCUE_PENALTY);
        expect(regions[1]).toHaveTextContent("That won't rescue it.");
        expect(screen.getByTestId("round-points")).toHaveTextContent(`+${points} points`);
        // A miss still scores, but not in reward gold, and the breakdown says what it cost.
        expect(screen.getByTestId("round-points")).not.toHaveClass("bg-gm-gold");
        expect(screen.getByTestId("round-breakdown")).toHaveTextContent(
            "+30 base · \u221210 extra moves · \u221210 wrong command",
        );
        expect(screen.getByText("The rescue:").parentElement).toHaveTextContent(rightOption(scenario).command);
        expect(screen.getByTestId("rescue-commit")).toHaveAttribute("data-state", "missed");
        expect(screen.getByTestId("score")).toHaveTextContent(String(points));

        // The answer is final: every option is locked.
        for (const option of screen.getAllByTestId(/^option-/)) expect(option).toBeDisabled();

        tabTo(screen.getByRole("button", { name: "Close" }));
        press("Enter");
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it.each<Difficulty>(["beginner", "advanced", "pro"])("deals a %s reflog and its rescue options", difficulty => {
        setup(difficulty);
        expect(screen.getByText(`5 rounds · up to ${maxScore()} points`)).toBeInTheDocument();
        press("Enter");
        expect(rows()).toHaveLength(VISIBLE_ENTRIES[difficulty]);

        const scenario = currentScenario();
        tabTo(rows()[0]!);
        for (let i = 0; i < lostRow(scenario); i++) press("ArrowDown");
        tabTo(screen.getByRole("button", { name: "That's the lost commit" }));
        press("Enter");
        expect(screen.getAllByTestId(/^option-/)).toHaveLength(RESCUE_OPTIONS[difficulty]);
    });
});

describe("where the view goes after a move", () => {
    /**
     * jsdom has no layout, so the test lays out the two things a move prints: the `git show`
     * output and the round's status, both starting low on a 768px screen. Everything else sits
     * at the top. The game should scroll just far enough to show them, and focus the reflog row
     * without letting the browser scroll back up to it.
     */
    it("keeps the git show output and a wrong guess's reason on screen", () => {
        setup();
        press("Enter");
        const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
        const focus = vi.spyOn(HTMLElement.prototype, "focus");
        const { innerHeight } = window;
        vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
            if (this.dataset.testid === "console") return new DOMRect(0, innerHeight - 100, 300, 250);
            if (this === screen.getAllByRole("status")[0]) return new DOMRect(0, innerHeight - 40, 300, 120);
            return new DOMRect(0, 0, 0, 0);
        });

        tabTo(rows()[0]!);
        press("ArrowDown");
        press("Home");
        tabTo(screen.getByRole("button", { name: /git show HEAD@\{0\}/ }));
        press("Enter");
        // 150px of output hangs below the screen; 150px down shows all of it.
        expect(scrollBy).toHaveBeenLastCalledWith({ top: 150, behavior: "smooth" });
        expect(document.activeElement).toBe(rows()[0]);
        expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });

        tabTo(screen.getByRole("button", { name: "That's the lost commit" }));
        press("Enter");
        expect(screen.getByRole("status")).toHaveTextContent("HEAD@{0} isn't it.");
        expect(scrollBy).toHaveBeenLastCalledWith({ top: 80, behavior: "smooth" });
        expect(document.activeElement).toBe(rows()[0]);
        expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
    });
});

describe("the payout on the results screen", () => {
    it("names the coins the claim pays, with the 2× sticker while they are doubled", () => {
        const { onComplete } = setup(undefined, { coins: 60, base: 30, claimed: false });
        playToResults();

        const claim = screen.getByRole("button", { name: /Claim \+60 coins/ });
        expect(within(claim).getByText("2×")).toBeInTheDocument();
        fireEvent.click(claim);
        expect(onComplete).toHaveBeenCalledWith(maxScore());
    });

    it("promises nothing on a replay, whose coins were paid the first time", () => {
        const { onComplete } = setup(undefined, { coins: 60, base: 30, claimed: true });
        playToResults();

        expect(screen.queryByRole("button", { name: /Claim/ })).toBeNull();
        expect(screen.getByText("Reward claimed")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Done" }));
        expect(onComplete).toHaveBeenCalledWith(maxScore());
    });
});

describe("Reflog Rescue in a right-to-left language", () => {
    it("reads right to left in Persian while the reflog and graph stay as Git prints them", async () => {
        localStorage.setItem("gitgud-language", "fa");
        setup();
        // The provider settles on the stored language after mounting.
        expect(await screen.findByText(fa["minigame.reflogRescue.start"]!)).toBeInTheDocument();
        press("Enter");

        const heading = screen.getByRole("heading", { level: 3 });
        expect(heading.closest("[dir]")).toHaveAttribute("dir", "rtl");
        // Told it is Persian, so a screen reader pronounces it as Persian; Git's own words stay English.
        expect(heading.closest("[lang]")).toHaveAttribute("lang", "fa");
        expect(screen.getByTestId("reflog-0").querySelector("[lang]")).toHaveAttribute("lang", "en");
        expect(screen.getByRole("radiogroup").closest("[dir]")).toHaveAttribute("dir", "ltr");
        expect(screen.getByTestId("rescue-commit").closest("[dir]")).toHaveAttribute("dir", "ltr");
        // Git commands inside translated prose are isolated left to right, so HEAD@{n} never mirrors.
        for (const code of document.querySelectorAll("p code")) expect(code).toHaveAttribute("dir", "ltr");
    });
});

describe("the rescue graph", () => {
    function draw(scenario: Scenario, state: "lost" | "found" | "rescued") {
        render(
            <ReflogRescueGraph graph={scenario.graph} lostHash={scenario.lostHash} state={state} description="graph" />,
        );
    }

    it.each(SCENARIOS.map(scenario => [scenario.id, scenario] as const))(
        "%s: hides the hash until the commit is found, then names it",
        (_, scenario) => {
            draw(scenario, "lost");
            expect(screen.getByTestId("rescue-commit")).not.toHaveTextContent(scenario.lostHash);
            expect(screen.getByTestId("rescue-commit")).toHaveTextContent("?");
            cleanup();
            draw(scenario, "found");
            expect(screen.getByTestId("rescue-commit")).toHaveTextContent(scenario.lostHash);
        },
    );

    it("draws a cherry-pick as a new commit with its own hash, and leaves the original behind", () => {
        const scenario = SCENARIOS.find(s => s.graph.rescue.kind === "copy")!;
        const rescue = scenario.graph.rescue;
        if (rescue.kind !== "copy") throw new Error("not a copy");
        draw(scenario, "rescued");
        expect(screen.getByTestId("rescue-copy")).toHaveTextContent(rescue.copy);
        expect(screen.getByTestId("rescue-copy")).not.toHaveTextContent(scenario.lostHash);
        // The original never moves: cherry-pick copies it.
        expect(screen.getByTestId("rescue-commit")).toHaveTextContent(scenario.lostHash);
    });
});
