import { beforeEach, describe, expect, it } from "vitest";
import { CoffeeCommand } from "~/commands/helpers/CoffeeCommand";
import registry from "~/commands";
import { SUPPORTER_KEY } from "~/lib/supporter/store";

describe("coffee", () => {
    beforeEach(() => localStorage.clear());

    it("is a command of its own that tab completion does not give away", () => {
        const command = registry.get("coffee");
        expect(command).toBeInstanceOf(CoffeeCommand);
        expect(command?.includeInTabCompletion).toBe(false);
    });

    it("pours for a supporter and thanks them by name", () => {
        localStorage.setItem(SUPPORTER_KEY, JSON.stringify({ name: "Ada", since: "2026-12-04T00:00:00.000Z" }));
        const output = new CoffeeCommand().execute().join("\n");
        expect(output).toContain("One fresh coffee for Ada");
        expect(output).toContain("`----'");
    });

    it("pours for an anonymous supporter too", () => {
        localStorage.setItem(SUPPORTER_KEY, JSON.stringify({ since: "2026-12-04T00:00:00.000Z" }));
        expect(new CoffeeCommand().execute().join("\n")).toContain("on the house");
    });

    it("hands everyone else an empty cup and says where the beans come from", () => {
        const output = new CoffeeCommand().execute().join("\n");
        expect(output).toContain("The machine is empty");
        expect(output).not.toContain("fresh coffee");
    });
});
