/**
 * Conflict markers, read and resolved.
 *
 * A file Git could not merge holds both versions of each clash between markers:
 *
 *     <<<<<<< HEAD
 *     our lines
 *     ||||||| base        (only with merge.conflictStyle=diff3)
 *     the common ancestor
 *     =======
 *     their lines
 *     >>>>>>> feature
 *
 * The conflict editor shows each block with buttons to keep ours, theirs or both, and writes the
 * file back with every other byte untouched — line endings included — so what the player saves
 * is exactly what they would get by deleting the markers by hand.
 */

/** Git writes markers of seven characters, followed by a space and a label or by nothing. */
const OURS_MARKER = /^<{7}(?: ([^\r]*))?\r?$/;
const BASE_MARKER = /^\|{7}(?: ([^\r]*))?\r?$/;
const SEPARATOR = /^={7}\r?$/;
const THEIRS_MARKER = /^>{7}(?: ([^\r]*))?\r?$/;

export type ConflictBlock = {
    /** Position among the file's conflicts, from 0. */
    index: number;
    oursLabel: string;
    theirsLabel: string;
    /** The ancestor's lines, when the markers carry them (diff3 style); otherwise null. */
    base: string[] | null;
    baseLabel: string;
    ours: string[];
    theirs: string[];
    /** The block exactly as it stands in the file, markers included. */
    raw: string[];
};

export type ConflictPiece = { kind: "text"; lines: string[] } | { kind: "conflict"; block: ConflictBlock };

export type ConflictFile = {
    pieces: ConflictPiece[];
    conflicts: ConflictBlock[];
    /** Whether the file ends with a newline; kept as it is when the file is written back. */
    eol: boolean;
};

/** "ours" and "theirs" keep one side; "both" keeps ours, then theirs. */
export type ConflictResolution = "ours" | "theirs" | "both";

export function splitLines(content: string): { lines: string[]; eol: boolean } {
    if (content === "") return { lines: [], eol: false };
    const eol = content.endsWith("\n");
    return { lines: (eol ? content.slice(0, -1) : content).split("\n"), eol };
}

function joinLines(lines: readonly string[], eol: boolean): string {
    return lines.length === 0 ? "" : lines.join("\n") + (eol ? "\n" : "");
}

/**
 * Read a file's conflict blocks. Lines that only look like markers — a `=======` underline in a
 * README, a lone `<<<<<<<` without its other half — are ordinary text, as they are for Git.
 */
export function parseConflicts(content: string): ConflictFile {
    const { lines, eol } = splitLines(content);
    const pieces: ConflictPiece[] = [];
    const conflicts: ConflictBlock[] = [];
    let text: string[] = [];

    const flushText = () => {
        if (text.length > 0) pieces.push({ kind: "text", lines: text });
        text = [];
    };

    let i = 0;
    while (i < lines.length) {
        const open = OURS_MARKER.exec(lines[i]!);
        if (!open) {
            text.push(lines[i]!);
            i++;
            continue;
        }

        // Walk the block: ours, an optional base, the separator, theirs, the closing marker.
        const ours: string[] = [];
        const theirs: string[] = [];
        let base: string[] | null = null;
        let baseLabel = "";
        let section: "ours" | "base" | "theirs" = "ours";
        let close: RegExpExecArray | null = null;
        let j = i + 1;
        for (; j < lines.length; j++) {
            const line = lines[j]!;
            if (OURS_MARKER.test(line)) break; // a new block starts before this one closed
            if (section === "ours" && BASE_MARKER.test(line)) {
                section = "base";
                base = [];
                baseLabel = BASE_MARKER.exec(line)![1] ?? "";
            } else if (section !== "theirs" && SEPARATOR.test(line)) {
                section = "theirs";
            } else if (section === "theirs" && THEIRS_MARKER.test(line)) {
                close = THEIRS_MARKER.exec(line);
                break;
            } else if (section === "ours") {
                ours.push(line);
            } else if (section === "base") {
                base!.push(line);
            } else {
                theirs.push(line);
            }
        }

        if (!close) {
            // Never closed: the opening marker was just a line of text.
            text.push(lines[i]!);
            i++;
            continue;
        }

        flushText();
        const block: ConflictBlock = {
            index: conflicts.length,
            oursLabel: open[1] ?? "",
            theirsLabel: close[1] ?? "",
            base,
            baseLabel,
            ours,
            theirs,
            raw: lines.slice(i, j + 1),
        };
        conflicts.push(block);
        pieces.push({ kind: "conflict", block });
        i = j + 1;
    }
    flushText();

    return { pieces, conflicts, eol };
}

/** Whether a file still holds at least one complete conflict block. */
export function hasConflictMarkers(content: string): boolean {
    return parseConflicts(content).conflicts.length > 0;
}

/** The lines a resolution leaves in place of the block. */
export function resolvedLines(block: ConflictBlock, resolution: ConflictResolution): string[] {
    switch (resolution) {
        case "ours":
            return block.ours;
        case "theirs":
            return block.theirs;
        case "both":
            return [...block.ours, ...block.theirs];
    }
}

/**
 * The file with the chosen resolutions applied. A block without one keeps its markers, so a
 * half-resolved file saves as exactly that.
 */
export function applyResolutions(
    file: ConflictFile,
    resolutions: ReadonlyArray<ConflictResolution | null | undefined>,
): string {
    const lines: string[] = [];
    for (const piece of file.pieces) {
        if (piece.kind === "text") {
            lines.push(...piece.lines);
            continue;
        }
        const resolution = resolutions[piece.block.index];
        lines.push(...(resolution ? resolvedLines(piece.block, resolution) : piece.block.raw));
    }
    return joinLines(lines, file.eol);
}
