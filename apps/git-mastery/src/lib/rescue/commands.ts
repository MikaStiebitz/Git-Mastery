/**
 * Commands in the emergency finder mark the values a reader must swap for their own with braces:
 * `git revert {a1b2c3d}`. These helpers split a command into plain and example parts for display
 * and produce the text that goes to the clipboard (braces removed, example values kept, so the
 * pasted command is valid and obviously yours to edit).
 */

export interface CommandPart {
    text: string;
    example: boolean;
}

const EXAMPLE = /\{([^{}]+)\}/g;

export function parseCommand(run: string): CommandPart[] {
    const parts: CommandPart[] = [];
    let last = 0;
    for (const match of run.matchAll(EXAMPLE)) {
        const index = match.index ?? 0;
        if (index > last) parts.push({ text: run.slice(last, index), example: false });
        parts.push({ text: match[1]!, example: true });
        last = index + match[0].length;
    }
    if (last < run.length) parts.push({ text: run.slice(last), example: false });
    return parts;
}

export function plainCommand(run: string): string {
    return run.replace(EXAMPLE, "$1");
}

export function hasExample(run: string): boolean {
    return /\{[^{}]+\}/.test(run);
}

/** Prose split at `backticks`: the odd pieces are inline code. */
export function splitCode(text: string): { text: string; code: boolean }[] {
    return text
        .split(/`([^`]+)`/)
        .map((piece, i) => ({ text: piece, code: i % 2 === 1 }))
        .filter(part => part.text.length > 0);
}

/** The same prose for places that cannot show code: meta descriptions, structured data. */
export function stripCode(text: string): string {
    return text.replace(/`([^`]+)`/g, "$1");
}
