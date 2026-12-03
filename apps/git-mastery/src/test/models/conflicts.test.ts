import { describe, it, expect } from "vitest";
import { applyResolutions, hasConflictMarkers, parseConflicts, resolvedLines } from "~/models/git/conflicts";
import { mergeFile } from "~/models/git/diff";

const conflicted = [
    "// config",
    "<<<<<<< HEAD",
    "port: 3000,",
    "=======",
    "port: 8080,",
    "host: example.com,",
    ">>>>>>> feature",
    "export default config;",
    "",
].join("\n");

describe("parseConflicts", () => {
    it("splits a file into text and conflict blocks with their labels", () => {
        const file = parseConflicts(conflicted);
        expect(file.conflicts).toHaveLength(1);
        expect(file.eol).toBe(true);
        expect(file.pieces.map(p => p.kind)).toEqual(["text", "conflict", "text"]);

        const block = file.conflicts[0]!;
        expect(block.index).toBe(0);
        expect(block.oursLabel).toBe("HEAD");
        expect(block.theirsLabel).toBe("feature");
        expect(block.ours).toEqual(["port: 3000,"]);
        expect(block.theirs).toEqual(["port: 8080,", "host: example.com,"]);
        expect(block.base).toBeNull();
        expect(block.raw[0]).toBe("<<<<<<< HEAD");
        expect(block.raw[block.raw.length - 1]).toBe(">>>>>>> feature");
    });

    it("reads the ancestor of a diff3-style block", () => {
        const file = parseConflicts(
            ["<<<<<<< HEAD", "a", "||||||| merged common ancestors", "base", "=======", "b", ">>>>>>> topic"].join(
                "\n",
            ),
        );
        const block = file.conflicts[0]!;
        expect(block.ours).toEqual(["a"]);
        expect(block.base).toEqual(["base"]);
        expect(block.baseLabel).toBe("merged common ancestors");
        expect(block.theirs).toEqual(["b"]);
        expect(file.eol).toBe(false);
    });

    it("numbers several conflicts in order", () => {
        const file = parseConflicts(
            [
                "<<<<<<< HEAD",
                "1",
                "=======",
                "2",
                ">>>>>>> x",
                "mid",
                "<<<<<<< HEAD",
                "3",
                "=======",
                "4",
                ">>>>>>> x",
            ].join("\n"),
        );
        expect(file.conflicts.map(c => c.index)).toEqual([0, 1]);
        expect(file.conflicts.map(c => c.ours[0])).toEqual(["1", "3"]);
    });

    it("leaves look-alike lines alone: a Markdown underline, an unclosed marker", () => {
        expect(hasConflictMarkers("Title\n=======\n\ntext\n")).toBe(false);
        expect(hasConflictMarkers("<<<<<<< HEAD\nours\n=======\ntheirs\n")).toBe(false);
        // Eight characters is not a marker either.
        expect(hasConflictMarkers("<<<<<<<< HEAD\na\n=======\nb\n>>>>>>> x\n")).toBe(false);
        expect(hasConflictMarkers(conflicted)).toBe(true);
    });

    it("treats an opening marker that never closes as text and still finds the next block", () => {
        const file = parseConflicts(["<<<<<<< stray", "<<<<<<< HEAD", "a", "=======", "b", ">>>>>>> x"].join("\n"));
        expect(file.conflicts).toHaveLength(1);
        expect(file.pieces[0]).toEqual({ kind: "text", lines: ["<<<<<<< stray"] });
    });

    it("recognises markers in a file with Windows line endings and keeps the endings", () => {
        const crlf = "a\r\n<<<<<<< HEAD\r\nours\r\n=======\r\ntheirs\r\n>>>>>>> b\r\nz\r\n";
        const file = parseConflicts(crlf);
        expect(file.conflicts).toHaveLength(1);
        expect(file.conflicts[0]!.oursLabel).toBe("HEAD");
        expect(file.conflicts[0]!.theirsLabel).toBe("b");
        expect(applyResolutions(file, ["theirs"])).toBe("a\r\ntheirs\r\nz\r\n");
    });
});

describe("applyResolutions", () => {
    const file = parseConflicts(conflicted);

    it("keeps one side, or both, in place of the block", () => {
        expect(applyResolutions(file, ["ours"])).toBe("// config\nport: 3000,\nexport default config;\n");
        expect(applyResolutions(file, ["theirs"])).toBe(
            "// config\nport: 8080,\nhost: example.com,\nexport default config;\n",
        );
        expect(applyResolutions(file, ["both"])).toBe(
            "// config\nport: 3000,\nport: 8080,\nhost: example.com,\nexport default config;\n",
        );
    });

    it("writes an undecided block back exactly as it was", () => {
        expect(applyResolutions(file, [])).toBe(conflicted);
        expect(applyResolutions(file, [null])).toBe(conflicted);
    });

    it("keeps a missing final newline missing", () => {
        const noEol = parseConflicts("<<<<<<< HEAD\na\n=======\nb\n>>>>>>> x");
        expect(applyResolutions(noEol, ["ours"])).toBe("a");
    });

    it("can leave a side that removed everything empty", () => {
        const removed = parseConflicts("keep\n<<<<<<< HEAD\n=======\ngone\n>>>>>>> x\n");
        expect(resolvedLines(removed.conflicts[0]!, "ours")).toEqual([]);
        expect(applyResolutions(removed, ["ours"])).toBe("keep\n");
    });

    it("resolves what a real merge wrote to the same text as either side", () => {
        const base = "a\nb\nc\n";
        const ours = "a\nB-ours\nc\n";
        const theirs = "a\nB-theirs\nc\n";
        const merged = mergeFile(base, ours, theirs, { ours: "HEAD", theirs: "feature" });
        expect(merged.conflicts).toBe(1);
        const file = parseConflicts(merged.content);
        expect(applyResolutions(file, ["ours"])).toBe(ours);
        expect(applyResolutions(file, ["theirs"])).toBe(theirs);
    });
});
