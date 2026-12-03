import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { GitBranch } from "lucide-react";
import { ActionPanel, type ActionMenu } from "~/components/graph/ActionPanel";
import type { GraphAction } from "~/lib/graph/types";

const t = (key: string) =>
    ({
        "graph.menu.close": "Close",
        "graph.menu.confirm": "Press again to run it",
        "graph.menu.danger": "Changes history",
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
    })[key] ?? key;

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
            fireEvent.click(button);
            expect(onRun).toHaveBeenCalledWith(resetAction, "git reset --hard abc1234");
        } finally {
            vi.useRealTimers();
        }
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
