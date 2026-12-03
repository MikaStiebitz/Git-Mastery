import { beforeAll, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { GitBranch } from "lucide-react";
import { ActionPanel, type ActionMenu } from "~/components/graph/ActionPanel";
import type { GraphAction } from "~/lib/graph/types";

const t = (key: string) =>
    ({
        "graph.menu.close": "Close",
        "graph.menu.confirm": "Press again to run it",
        "graph.menu.danger": "Changes history",
        "graph.menu.dangerEdits": "Loses unstaged edits",
        "graph.menu.armed": "{action}: press again to run it.",
        "graph.menu.disarmed": "{action} was not run.",
        "graph.menu.run": "Run",
        "graph.menu.branchName": "branch name",
        "graph.menu.branchNamePlaceholder": "e.g. feature",
        "graph.menu.name.invalid": "Not allowed",
        "graph.menu.name.taken": "Exists",
        "graph.menu.empty": "Nothing here",
        "a.switch": "Switch to {branch}",
        "a.switch.hint": "Moves HEAD.",
        "a.reset": "Reset {branch} here",
        "a.reset.hint": "Throws work away.",
        "a.create": "New branch here",
        "a.create.hint": "Just a label.",
        "a.discard": "Discard the edits in {file}",
        "a.discard.hint": "Brings back the last saved version.",
    })[key] ?? key;

beforeAll(() => {
    // jsdom does no layout and has no scrollIntoView.
    Element.prototype.scrollIntoView ??= () => {};
});

const switchAction: GraphAction = {
    id: "switch",
    command: "git switch dev",
    labelKey: "a.switch",
    hintKey: "a.switch.hint",
    params: { branch: "dev" },
    tone: "cyan",
    danger: false,
};
const resetAction: GraphAction = {
    id: "reset-hard",
    command: "git reset --hard abc1234",
    labelKey: "a.reset",
    hintKey: "a.reset.hint",
    params: { branch: "main" },
    tone: "coral",
    danger: true,
};
const createAction: GraphAction = {
    id: "branch-create",
    command: "git branch {name} abc1234",
    labelKey: "a.create",
    hintKey: "a.create.hint",
    params: {},
    tone: "cyan",
    danger: false,
    needs: "branchName",
};

const discardAction: GraphAction = {
    id: "discard:a.txt",
    command: "git restore a.txt",
    labelKey: "a.discard",
    hintKey: "a.discard.hint",
    params: { file: "a.txt" },
    tone: "coral",
    danger: true,
};

const menu = (actions: GraphAction[]): ActionMenu => ({
    key: "commit:abc",
    icon: GitBranch,
    tone: "grape",
    title: "C1",
    actions,
});

function setup(actions: GraphAction[]) {
    const onRun = vi.fn();
    const onClose = vi.fn();
    render(
        <ActionPanel
            menu={menu(actions)}
            t={t}
            onRun={onRun}
            onClose={onClose}
            checkName={(_, name) => (name === "main" ? "taken" : /^[a-z-]+$/.test(name) ? null : "invalid")}
            suggestions={() => ["feature", "fix-login"]}
            fillName={(action, name) => action.command.replace("{name}", name)}
        />,
    );
    return { onRun, onClose };
}

describe("ActionPanel", () => {
    it("shows each action with its label, consequence and real command, and runs it", () => {
        const { onRun } = setup([switchAction]);
        const button = screen.getByRole("button", { name: /Switch to dev/ });
        expect(button.textContent).toContain("Moves HEAD.");
        expect(button.textContent).toContain("$ git switch dev");
        fireEvent.click(button);
        expect(onRun).toHaveBeenCalledWith(switchAction, "git switch dev");
    });

    it("puts the focus on the first action when it opens", () => {
        setup([switchAction, resetAction]);
        expect(document.activeElement).toBe(screen.getByRole("button", { name: /Switch to dev/ }));
    });

    it("asks for a second press before a destructive action, and forgets it after a while", () => {
        vi.useFakeTimers();
        try {
            const { onRun } = setup([resetAction]);
            const button = screen.getByRole("button", { name: /Reset main here/ });
            fireEvent.click(button);
            expect(onRun).not.toHaveBeenCalled();
            expect(button.textContent).toContain("Press again to run it");
            act(() => {
                vi.advanceTimersByTime(5000);
            });
            expect(button.textContent).not.toContain("Press again to run it");
            fireEvent.click(button);
            act(() => {
                vi.advanceTimersByTime(600);
            });
            fireEvent.click(button);
            expect(onRun).toHaveBeenCalledWith(resetAction, "git reset --hard abc1234");
        } finally {
            vi.useRealTimers();
        }
    });

    it("does not take a double-click as the confirming second press", () => {
        vi.useFakeTimers();
        try {
            const { onRun } = setup([resetAction]);
            const button = screen.getByRole("button", { name: /Reset main here/ });
            fireEvent.click(button);
            act(() => {
                vi.advanceTimersByTime(80);
            });
            fireEvent.click(button);
            expect(onRun).not.toHaveBeenCalled();
            expect(button.textContent).toContain("Press again to run it");
        } finally {
            vi.useRealTimers();
        }
    });

    it("tells screen readers that a destructive row is armed, and that it let go", () => {
        vi.useFakeTimers();
        try {
            setup([resetAction]);
            const status = document.querySelector("[aria-live=polite]")!;
            expect(status.textContent).toBe("");
            fireEvent.click(screen.getByRole("button", { name: /Reset main here/ }));
            expect(status.textContent).toBe("Reset main here: press again to run it.");
            act(() => {
                vi.advanceTimersByTime(5000);
            });
            expect(status.textContent).toBe("Reset main here was not run.");
        } finally {
            vi.useRealTimers();
        }
    });

    it("says what a destructive row puts at risk: history, or unstaged edits", () => {
        setup([resetAction, discardAction]);
        expect(screen.getAllByLabelText("Changes history")).toHaveLength(1);
        expect(screen.getAllByLabelText("Loses unstaged edits")).toHaveLength(1);
    });

    it("asks for a name, checks it, previews the command and runs it", () => {
        const { onRun } = setup([createAction]);
        fireEvent.click(screen.getByRole("button", { name: /New branch here/ }));
        const input = screen.getByRole("textbox", { name: "branch name" });
        const run = screen.getByRole("button", { name: "Run" });
        expect((run as HTMLButtonElement).disabled).toBe(true);

        fireEvent.change(input, { target: { value: "main" } });
        expect(screen.getByRole("alert").textContent).toBe("Exists");
        fireEvent.change(input, { target: { value: "Bad!" } });
        expect(screen.getByRole("alert").textContent).toBe("Not allowed");

        fireEvent.change(input, { target: { value: "my topic" } });
        expect((input as HTMLInputElement).value).toBe("my-topic");
        expect(screen.getByRole("button", { name: /New branch here/ }).textContent).toContain(
            "$ git branch my-topic abc1234",
        );
        fireEvent.click(run);
        expect(onRun).toHaveBeenCalledWith(createAction, "git branch my-topic abc1234");
    });

    it("brings the name field into view when it opens", () => {
        const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
        setup([createAction]);
        fireEvent.click(screen.getByRole("button", { name: /New branch here/ }));
        expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
        expect(scroll.mock.contexts[0]).toBe(screen.getByRole("textbox").closest("form"));
        scroll.mockRestore();
    });

    it("hands the focus back to the row when Escape closes the name field, and a second Escape closes", () => {
        const { onClose } = setup([createAction]);
        const row = screen.getByRole("button", { name: /New branch here/ });
        fireEvent.click(row);
        const input = screen.getByRole("textbox", { name: "branch name" });
        expect(document.activeElement).toBe(input);
        fireEvent.keyDown(input, { key: "Escape" });
        expect(screen.queryByRole("textbox")).toBeNull();
        expect(document.activeElement).toBe(row);
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.keyDown(row, { key: "Escape" });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("offers name suggestions", () => {
        const { onRun } = setup([createAction]);
        fireEvent.click(screen.getByRole("button", { name: /New branch here/ }));
        fireEvent.click(screen.getByRole("button", { name: "fix-login" }));
        fireEvent.submit(screen.getByRole("textbox").closest("form")!);
        expect(onRun).toHaveBeenCalledWith(createAction, "git branch fix-login abc1234");
    });

    it("closes with Escape and with the close button", () => {
        const { onClose } = setup([switchAction]);
        fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it("says so when there is nothing to do", () => {
        setup([]);
        expect(screen.getByText("Nothing here")).toBeTruthy();
    });
});
