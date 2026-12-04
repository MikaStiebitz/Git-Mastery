import type { Command } from "../base/Command";
import { readSupporter } from "~/lib/supporter/store";

/** The lines the machine mutters, one per cup. */
const MUTTERINGS = [
    "git commit -m 'fix: coffee' (the only fix that has never been reverted)",
    "There are two hard things: naming, cache invalidation, and the first coffee.",
    "Merge conflicts are easier before the second cup.",
    "git blame says: the previous you needed this more.",
    "Rebasing on an empty stomach is not recommended.",
    "It works on my machine. It works on my coffee, too.",
];

/** Steam rises on one of three frames; the cup itself never changes. */
const CUP = ["      ( (", "       ) )", "    ........", "    |      |]", "    \\      /", "     `----'"];

const EMPTY_CUP = ["", "    ........", "    |      |]", "    \\      /", "     `----'"];

let poured = 0;

/**
 * A thank-you for supporters, and nothing else: it teaches nothing, grades nothing and changes no
 * progress. Anyone else gets an empty cup and a pointer to where the beans come from, once, politely.
 */
export class CoffeeCommand implements Command {
    name = "coffee";
    description = "Pour yourself a coffee (a thank-you for supporters)";
    usage = "coffee";
    examples = ["coffee"];
    // A perk to find, not a command to suggest: it is listed in the sponsor dialog instead.
    includeInTabCompletion = false;
    supportsFileCompletion = false;

    execute(): string[] {
        const supporter = readSupporter();
        if (!supporter) {
            return [
                "",
                ...EMPTY_CUP,
                "",
                "The machine is empty. Supporters keep it stocked: press the heart in the top bar.",
                "",
            ];
        }
        const line = MUTTERINGS[poured++ % MUTTERINGS.length]!;
        return [
            "",
            ...CUP,
            "",
            supporter.name
                ? `One fresh coffee for ${supporter.name}. Thank you for keeping this free.`
                : "One fresh coffee, on the house. Thank you for keeping this free.",
            line,
            "",
        ];
    }
}
