import { describe, expect, it } from "vitest";
import { buildIndex, editDistance, matchQuality, normalize, search, tokenize } from "~/lib/rescue/search";

describe("normalize", () => {
    it("lowercases and turns punctuation into spaces", () => {
        expect(normalize("! [rejected]   main -> main (fetch first)")).toBe("rejected main main fetch first");
    });

    it("folds Latin accents, so a query typed without them still matches", () => {
        expect(normalize("Rama equivocada, ÉXITO")).toBe("rama equivocada exito");
        expect(normalize("İŞLEM")).toBe("islem");
        expect(normalize("ışık")).toBe(normalize("isik"));
        expect(normalize("Änderungen")).toBe("anderungen");
    });

    it("keeps Devanagari vowel signs, which are part of the word", () => {
        expect(tokenize("गलत ब्रांच")).toEqual(["गलत", "ब्रांच"]);
    });

    it("unifies Arabic and Persian yeh and kaf and drops the zero-width non-joiner", () => {
        expect(normalize("مي‌خواهم")).toBe(normalize("میخواهم"));
        expect(normalize("كد")).toBe(normalize("کد"));
    });

    it("keeps conflict markers as a word of their own", () => {
        expect(normalize("<<<<<<< HEAD")).toBe("conflictmarker head");
        expect(tokenize("=======")).toEqual(["conflictmarker"]);
        expect(normalize(">>>>>>> feature/login")).toBe("conflictmarker feature login");
    });

    it("returns nothing for blank input", () => {
        expect(tokenize("   ")).toEqual([]);
        expect(tokenize("--- !!")).toEqual([]);
    });
});

describe("editDistance", () => {
    it("counts a swapped pair of letters as one edit", () => {
        expect(editDistance("comitted", "committed", 2)).toBe(1);
        expect(editDistance("brnach", "branch", 2)).toBe(1);
    });

    it("gives up early once the budget is exceeded", () => {
        expect(editDistance("merge", "rebase", 1)).toBe(2);
        expect(editDistance("a", "abcdef", 2)).toBe(3);
    });
});

describe("matchQuality", () => {
    it("ranks exact over prefix over stem over typo", () => {
        const exact = matchQuality("branch", "branch");
        const prefix = matchQuality("bran", "branch");
        const stem = matchQuality("branches", "branch");
        const typo = matchQuality("brnach", "branch");
        expect(exact).toBe(1);
        expect(prefix).toBeLessThan(exact);
        expect(stem).toBeLessThan(prefix);
        expect(typo).toBeLessThan(stem);
        expect(typo).toBeGreaterThan(0);
    });

    it("does not treat a single letter as a prefix of everything", () => {
        expect(matchQuality("c", "commit")).toBe(0);
    });

    it("does not let short words match by typo", () => {
        expect(matchQuality("tag", "tab")).toBe(0);
    });

    it("matches a prefix only for the word still being typed", () => {
        expect(matchQuality("app", "apply")).toBeGreaterThan(0);
        expect(matchQuality("app", "apply", false)).toBe(0);
        expect(matchQuality("branches", "branch", false)).toBeGreaterThan(0);
    });
});

describe("search", () => {
    const index = buildIndex([
        {
            id: "wrong-branch",
            fields: [
                { text: "committed to the wrong branch", weight: 3 },
                { text: "git switch -c feature git branch -f main HEAD~1", weight: 1.5 },
            ],
        },
        {
            id: "push-rejected",
            fields: [
                { text: "had my push rejected", weight: 3 },
                {
                    text: "! [rejected] main -> main (fetch first) error: failed to push some refs to 'origin'",
                    weight: 2,
                },
            ],
        },
        {
            id: "detached-head",
            fields: [
                { text: "am in detached HEAD state", weight: 3 },
                { text: "You are in 'detached HEAD' state. You can look around", weight: 2 },
            ],
        },
        {
            id: "merge-conflict",
            fields: [
                { text: "got a merge conflict", weight: 3 },
                { text: "CONFLICT (content): Merge conflict in index.html", weight: 2 },
                { text: "git merge --abort", weight: 1.5 },
            ],
        },
    ]);

    const ids = (query: string) => search(index, query).map(hit => hit.id);

    it("finds an entry by the words people use", () => {
        expect(ids("wrong branch")[0]).toBe("wrong-branch");
    });

    it("finds an entry while the word is still being typed", () => {
        expect(ids("detach")[0]).toBe("detached-head");
    });

    it("survives typos", () => {
        expect(ids("comitted wrong brnach")[0]).toBe("wrong-branch");
    });

    it("ranks a pasted error message by its rare words", () => {
        const hits = ids("To github.com:me/app.git\n ! [rejected]        main -> main (fetch first)");
        expect(hits[0]).toBe("push-rejected");
    });

    it("finds an entry by the command it uses", () => {
        expect(ids("merge --abort")[0]).toBe("merge-conflict");
    });

    it("returns nothing for an empty query or a query that matches nothing", () => {
        expect(ids("")).toEqual([]);
        expect(ids("   ")).toEqual([]);
        expect(ids("kubernetes helm chart")).toEqual([]);
    });

    it("drops weak matches far below the best one", () => {
        // "main" appears in two entries, but the error text is only one of them.
        const hits = ids("failed to push some refs");
        expect(hits).toEqual(["push-rejected"]);
    });

    it("is stable for equal scores", () => {
        const a = search(index, "git");
        const b = search(index, "git");
        expect(a).toEqual(b);
    });
});
