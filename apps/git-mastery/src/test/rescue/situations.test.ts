import { describe, expect, it } from "vitest";
import { translations } from "~/translations";
import rescueEn from "~/translations/en/rescue";
import { keysForSituation, rescueKeys } from "~/lib/rescue/keys";
import { hasExample, plainCommand } from "~/lib/rescue/commands";
import { practiceHref, rescueHref, resolvePractice } from "~/lib/rescue/links";
import { buildIndex, normalize, search } from "~/lib/rescue/search";
import {
    buildSearchDocs,
    getSituation,
    HERO_EXAMPLES,
    RESCUE_SITUATIONS,
    situationsByCategory,
} from "~/lib/rescue/situations";
import { RESCUE_CATEGORIES, type GraphChange, type GraphSnapshot, type RescueSituation } from "~/lib/rescue/types";

const LANGUAGES = Object.keys(translations) as (keyof typeof translations)[];
const dictionary = (language: keyof typeof translations) => translations[language] as Record<string, string>;

function allGraphs(situation: RescueSituation): { label: string; graph: GraphChange }[] {
    const graphs: { label: string; graph: GraphChange }[] = [];
    if (situation.graph) graphs.push({ label: situation.slug, graph: situation.graph });
    for (const variant of situation.variants) {
        if (variant.graph) graphs.push({ label: `${situation.slug}/${variant.id}`, graph: variant.graph });
    }
    return graphs;
}

function allCommands(situation: RescueSituation): string[] {
    return situation.variants.flatMap(variant =>
        variant.steps.flatMap(step => (step.kind === "command" ? [step.run] : [])),
    );
}

/** Everything that makes a snapshot impossible to draw or misleading to read. */
function snapshotProblems(snapshot: GraphSnapshot): string[] {
    const problems: string[] = [];
    const ids = snapshot.commits.map(commit => commit.id);
    const idSet = new Set(ids);
    if (idSet.size !== ids.length) problems.push(`duplicate commit ids: ${ids.join(",")}`);

    const slots = new Set<string>();
    for (const commit of snapshot.commits) {
        const slot = `${commit.lane}:${commit.col}`;
        if (slots.has(slot)) problems.push(`two commits at lane ${commit.lane}, column ${commit.col}`);
        slots.add(slot);
        for (const parent of commit.parents ?? []) {
            const target = snapshot.commits.find(other => other.id === parent);
            if (!target) problems.push(`${commit.id} has missing parent ${parent}`);
            else if (target.col >= commit.col)
                problems.push(`${commit.id} is not to the right of its parent ${parent}`);
        }
    }

    const names = new Set<string>();
    for (const ref of snapshot.refs) {
        if (!idSet.has(ref.at)) problems.push(`ref ${ref.name} points at missing commit ${ref.at}`);
        if (names.has(ref.name)) problems.push(`ref ${ref.name} appears twice`);
        names.add(ref.name);
        const target = snapshot.commits.find(commit => commit.id === ref.at);
        if (target?.state === "gone") problems.push(`ref ${ref.name} points at a gone commit`);
    }

    const headBranch = snapshot.refs.find(ref => ref.name === snapshot.head);
    if (headBranch) {
        if ((headBranch.kind ?? "branch") !== "branch") problems.push(`HEAD is attached to a ${headBranch.kind}`);
    } else if (!idSet.has(snapshot.head)) {
        problems.push(`HEAD points at nothing: ${snapshot.head}`);
    }
    return problems;
}

describe("rescue catalogue", () => {
    it("has unique, URL-safe slugs", () => {
        const slugs = RESCUE_SITUATIONS.map(situation => situation.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("puts every situation in a known category and leaves no category empty", () => {
        const grouped = situationsByCategory();
        for (const category of RESCUE_CATEGORIES) {
            expect(grouped[category].length, category).toBeGreaterThan(0);
        }
        const counted = RESCUE_CATEGORIES.reduce((sum, category) => sum + grouped[category].length, 0);
        expect(counted).toBe(RESCUE_SITUATIONS.length);
    });

    it("finds every situation by slug", () => {
        for (const situation of RESCUE_SITUATIONS) expect(getSituation(situation.slug)).toBe(situation);
        expect(getSituation("not-a-real-mishap")).toBeUndefined();
    });

    it("only relates to situations that exist, never to itself, without repeats", () => {
        for (const situation of RESCUE_SITUATIONS) {
            expect(situation.related.length, situation.slug).toBeGreaterThan(0);
            expect(new Set(situation.related).size, situation.slug).toBe(situation.related.length);
            for (const slug of situation.related) {
                expect(getSituation(slug), `${situation.slug} -> ${slug}`).toBeDefined();
                expect(slug).not.toBe(situation.slug);
            }
        }
    });

    it("uses existing situations as hero examples", () => {
        for (const slug of HERO_EXAMPLES) expect(getSituation(slug), slug).toBeDefined();
    });

    it("gives every variant at least one step and a unique id", () => {
        for (const situation of RESCUE_SITUATIONS) {
            expect(situation.variants.length, situation.slug).toBeGreaterThan(0);
            const ids = situation.variants.map(variant => variant.id);
            expect(new Set(ids).size, situation.slug).toBe(ids.length);
            for (const variant of situation.variants) {
                expect(variant.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
                expect(variant.steps.length, `${situation.slug}/${variant.id}`).toBeGreaterThan(0);
            }
        }
    });

    it("shows the command that printed the Git message", () => {
        for (const situation of RESCUE_SITUATIONS) {
            if (situation.gitSays) {
                expect(situation.gitSaysCommand, situation.slug).toBeTruthy();
                expect(situation.gitSays.trimEnd(), situation.slug).toBe(situation.gitSays);
            }
        }
    });

    it("writes commands with balanced example braces", () => {
        for (const situation of RESCUE_SITUATIONS) {
            for (const run of allCommands(situation)) {
                expect(run.trim(), run).toBe(run);
                expect(plainCommand(run), run).not.toMatch(/[{}]/);
                if (run.includes("{")) expect(hasExample(run), run).toBe(true);
            }
        }
    });

    it("warns on every command that loses work or rewrites shared history", () => {
        for (const situation of RESCUE_SITUATIONS) {
            for (const variant of situation.variants) {
                for (const step of variant.steps) {
                    if (step.kind !== "command") continue;
                    const run = plainCommand(step.run);
                    // A bare restore overwrites edits; with --staged, --worktree or --source the steps
                    // around it decide, so those are left to the situation's own warning.
                    if (/git reset --hard\b/.test(run) || /^git restore (?!-)/.test(run)) {
                        expect(step.danger, `${situation.slug}/${variant.id}: ${run}`).toBe("discards");
                    }
                    if (/git push\b.*--force/.test(run)) {
                        expect(step.danger, `${situation.slug}/${variant.id}: ${run}`).toBe("rewrites");
                    }
                }
            }
        }
    });

    it("draws only graphs that make sense", () => {
        for (const situation of RESCUE_SITUATIONS) {
            for (const { label, graph } of allGraphs(situation)) {
                expect(snapshotProblems(graph.before), `${label} before`).toEqual([]);
                expect(snapshotProblems(graph.after), `${label} after`).toEqual([]);
            }
        }
    });

    it("links every practice level to a level that exists", () => {
        for (const situation of RESCUE_SITUATIONS) {
            const practice = situation.practice;
            if (!practice || practice === "playground") continue;
            expect(
                resolvePractice(practice),
                `${situation.slug} -> ${practice.stage} ${practice.level}`,
            ).not.toBeNull();
            // The stage key, not the lowercase id: progress is stored under the key.
            expect(practiceHref(practice)).toBe(
                `/${practice.stage.toLowerCase()}?stage=${practice.stage}&level=${practice.level}`,
            );
        }
        expect(resolvePractice({ stage: "Reset", level: 99 })).toBeNull();
        expect(resolvePractice({ stage: "reset", level: 1 })).toBeNull();
    });

    it("builds the finder's URLs", () => {
        expect(rescueHref()).toBe("/rescue");
        expect(rescueHref("detached-head")).toBe("/rescue/detached-head");
    });
});

describe("rescue translations", () => {
    const situationKeys = RESCUE_SITUATIONS.flatMap(keysForSituation);
    const englishKeys = Object.keys(rescueEn);

    it("has English text for every key a situation needs", () => {
        const missing = situationKeys.filter(key => !(key in rescueEn));
        expect(missing).toEqual([]);
    });

    it("has no leftover English keys for situations or steps that no longer exist", () => {
        const needed = new Set(situationKeys);
        const perSituation = englishKeys.filter(key => {
            const slug = key.split(".")[1] ?? "";
            return getSituation(slug) !== undefined;
        });
        expect(perSituation.filter(key => !needed.has(key))).toEqual([]);
    });

    it.each(LANGUAGES)("has every rescue key in %s, none of them empty", language => {
        const dict = dictionary(language);
        const missing = englishKeys.filter(key => !dict[key]?.trim());
        expect(missing).toEqual([]);
    });

    it.each(LANGUAGES)("keeps every placeholder in %s", language => {
        const dict = dictionary(language);
        for (const key of englishKeys) {
            const placeholders = (rescueEn as Record<string, string>)[key]!.match(/\{[a-z]+\}/g) ?? [];
            for (const placeholder of placeholders) expect(dict[key], `${language} ${key}`).toContain(placeholder);
        }
    });

    it.each(LANGUAGES)("closes every inline code mark in %s", language => {
        const dict = dictionary(language);
        for (const key of englishKeys) {
            const value = dict[key] ?? "";
            expect((value.match(/`/g) ?? []).length % 2, `${language} ${key}: ${value}`).toBe(0);
            expect(value, `${language} ${key}`).not.toMatch(/``/);
        }
        // Headings and labels are plain text.
        for (const situation of RESCUE_SITUATIONS) {
            expect(dict[rescueKeys.phrase(situation.slug)], `${language} ${situation.slug}`).not.toContain("`");
        }
    });

    it.each(LANGUAGES)("keeps the step count and search terms usable in %s", language => {
        const dict = dictionary(language);
        for (const situation of RESCUE_SITUATIONS) {
            const terms = dict[rescueKeys.terms(situation.slug)]!.split(",").map(term => term.trim());
            expect(terms.filter(Boolean).length, `${language} ${situation.slug}`).toBeGreaterThanOrEqual(3);
        }
    });
});

describe("rescue search over the real catalogue", () => {
    it.each(LANGUAGES)("finds every situation by its own heading in %s", language => {
        const dict = dictionary(language);
        const en = dictionary("en");
        const read = (d: Record<string, string>) => (key: string) => d[key] ?? en[key] ?? "";
        const index = buildIndex(buildSearchDocs(read(dict), language === "en" ? null : read(en)));
        for (const situation of RESCUE_SITUATIONS) {
            const phrase = dict[rescueKeys.phrase(situation.slug)]!;
            const hits = search(index, phrase).map(hit => hit.id);
            expect(hits[0], `${language}: "${phrase}"`).toBe(situation.slug);
        }
    });

    it("finds a situation from the first line Git printed", () => {
        const en = dictionary("en");
        const index = buildIndex(buildSearchDocs(key => en[key] ?? "", null));
        for (const situation of RESCUE_SITUATIONS) {
            if (!situation.gitSays) continue;
            const firstLine = situation.gitSays.split("\n").find(line => /[a-z]{3}/i.test(line))!;
            const hits = search(index, firstLine).map(hit => hit.id);
            expect(hits.slice(0, 3), `"${firstLine}"`).toContain(situation.slug);
        }
    });

    it("answers the questions people actually type", () => {
        const en = dictionary("en");
        const index = buildIndex(buildSearchDocs(key => en[key] ?? "", null));
        const top = (query: string) => search(index, query)[0]?.id;
        expect(top("undo last commit")).toBe("undo-last-commit");
        expect(top("exit vim")).toBe("stuck-in-editor");
        expect(top("how to unstage a file")).toBe("staged-wrong-file");
        expect(top("rename branch")).toBe("wrong-branch-name");
        expect(top("recover deleted branch")).toBe("deleted-a-branch");
        expect(top("leaked api key")).toBe("committed-a-secret");
        expect(top("git blame")).toBe("who-changed-this-line");
    });

    it("sends a single command word to the fix built on it", () => {
        const en = dictionary("en");
        const index = buildIndex(buildSearchDocs(key => en[key] ?? "", null));
        const top = (query: string) => search(index, query)[0]?.id;
        expect(top("revert")).toBe("undo-pushed-commit");
        expect(top("git revert")).toBe("undo-pushed-commit");
        expect(top("bisect")).toBe("find-breaking-commit");
        expect(top("stash")).toBe("local-changes-would-be-overwritten");
        expect(["deleted-a-file", "discard-local-changes", "staged-wrong-file"]).toContain(top("git restore"));
    });

    it("reads pasted output word for word, without guessing at file names", () => {
        const en = dictionary("en");
        const index = buildIndex(buildSearchDocs(key => en[key] ?? "", null));
        const top = (query: string) => search(index, query)[0]?.id;
        // "app" is a whole word here, not the start of "apply" (from rebase-conflict's output).
        expect(top("CONFLICT (content): Merge conflict in src/app.js")).toBe("merge-conflict");
        expect(top("CONFLICT (content): Merge conflict in app/models/user.rb")).toBe("merge-conflict");
        // A conflict marker is all punctuation, and still the clearest thing to paste.
        expect(top("<<<<<<<")).toBe("merge-conflict");
        expect(top("<<<<<<< HEAD")).toBe("merge-conflict");
        expect(top(">>>>>>> feature/login")).toBe("merge-conflict");
    });

    it("keeps every search term searchable", () => {
        for (const situation of RESCUE_SITUATIONS) {
            for (const term of situation.terms ?? [])
                expect(normalize(term), `${situation.slug}: ${term}`).not.toBe("");
        }
    });
});
