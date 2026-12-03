/**
 * Search for the emergency finder.
 *
 * People arrive here in two very different ways: typing a few words in their own language
 * ("falscher branch") or pasting the error Git just printed at them ("! [rejected] main -> main
 * (fetch first)"). One small ranker has to serve both, in six languages and three scripts,
 * without a stop-word list per language. It does that with three ideas:
 *
 * - Inverse document frequency. A word that appears in almost every entry ("git", "the", "ich")
 *   carries almost no weight, so a pasted error is ranked by its rare words ("rejected",
 *   "upstream", "detached") rather than its common ones.
 * - Forgiving token matches: exact, prefix for the word still being typed ("comm" →
 *   "committed"), a light stem ("branches" → "branch") and one or two typos ("comitted").
 * - A phrase bonus when the whole query appears verbatim in a field, which is what a pasted
 *   error line does. A word found in several fields (the heading, the key command, the error)
 *   also beats one that only turns up once, so single-word queries do not end in a tie.
 *
 * Everything here is pure and synchronous; the corpus is a few dozen entries.
 */

export interface SearchField {
    text: string;
    /** How much a hit in this field counts: the phrase people say outranks a word in a note. */
    weight: number;
}

export interface SearchDoc {
    id: string;
    fields: SearchField[];
}

export interface SearchHit {
    id: string;
    score: number;
}

interface IndexedField {
    weight: number;
    normalized: string;
    tokens: string[];
}

interface IndexedDoc {
    id: string;
    fields: IndexedField[];
}

export interface SearchIndex {
    docs: IndexedDoc[];
}

/** Letters, combining marks (Devanagari and Persian need them) and digits make up a word. */
const NON_WORD = /[^\p{L}\p{M}\p{N}]+/gu;
/** Only the Latin combining accents are folded away; marks in other scripts are letters there. */
const LATIN_ACCENTS = /[\u0300-\u036f]/g;
/**
 * Conflict markers are all punctuation, so they would vanish with the rest of it. They are the
 * one thing a reader with a conflicted file can always paste, so each becomes a word of its own.
 */
const CONFLICT_MARKER = /<{5,}|={5,}|>{5,}/g;

/**
 * Lowercase and fold Latin accents ("committé" → "committe"; Turkish "İŞLEM" and "ışık" → "islem",
 * "isik", so typing without a Turkish keyboard still matches), unify the Arabic and Persian forms
 * of yeh and kaf, and drop the zero-width non-joiner so "می‌خواهم" and "میخواهم" are one word.
 */
export function normalize(text: string): string {
    return text
        .normalize("NFD")
        .replace(LATIN_ACCENTS, "")
        .normalize("NFC")
        .toLowerCase()
        .replace(/\u0131/g, "i")
        .replace(/[\u064a\u0649]/g, "\u06cc")
        .replace(/\u0643/g, "\u06a9")
        .replace(/\u200c/g, "")
        .replace(CONFLICT_MARKER, " conflictmarker ")
        .replace(NON_WORD, " ")
        .trim();
}

export function tokenize(text: string): string[] {
    const normalized = normalize(text);
    return normalized ? normalized.split(" ") : [];
}

/** Edit distance with transpositions, abandoned as soon as it exceeds `max`. */
export function editDistance(a: string, b: string, max: number): number {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const rows = a.length + 1;
    const cols = b.length + 1;
    const d: number[][] = Array.from({ length: rows }, (_, i) => {
        const row = new Array<number>(cols).fill(0);
        row[0] = i;
        return row;
    });
    for (let j = 0; j < cols; j++) d[0]![j] = j;

    for (let i = 1; i < rows; i++) {
        let rowMin = Infinity;
        for (let j = 1; j < cols; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            let value = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                value = Math.min(value, d[i - 2]![j - 2]! + 1);
            }
            d[i]![j] = value;
            rowMin = Math.min(rowMin, value);
        }
        if (rowMin > max) return max + 1;
    }
    return d[a.length]![b.length]!;
}

/** How many typos a word of this length may carry and still count. */
function typoBudget(length: number): number {
    if (length >= 8) return 2;
    if (length >= 4) return 1;
    return 0;
}

/**
 * How well one query word matches one indexed word, from 0 (not at all) to 1 (exactly).
 * The order matters: a word that is still being typed should rank close to the full word.
 * Only that word may match as a prefix: in a pasted error every word is complete, and "app"
 * from `src/app.js` must not turn into "apply".
 */
export function matchQuality(queryToken: string, docToken: string, typing = true): number {
    if (queryToken === docToken) return 1;
    // Still typing: "comm" → "committed". One letter alone is too weak to mean anything.
    if (typing && queryToken.length >= 2 && docToken.startsWith(queryToken)) return 0.85;
    // A light stem in any language: "branches" → "branch", "Branches" → "Branch".
    if (docToken.length >= 4 && queryToken.startsWith(docToken) && queryToken.length - docToken.length <= 3) {
        return 0.75;
    }
    const budget = typoBudget(queryToken.length);
    if (budget > 0 && editDistance(queryToken, docToken, budget) <= budget) {
        return 0.6;
    }
    return 0;
}

export function buildIndex(docs: SearchDoc[]): SearchIndex {
    return {
        docs: docs.map(doc => ({
            id: doc.id,
            fields: doc.fields
                .filter(field => field.text.trim().length > 0)
                .map(field => {
                    const normalized = normalize(field.text);
                    return {
                        weight: field.weight,
                        normalized,
                        tokens: Array.from(new Set(normalized.split(" ").filter(Boolean))),
                    };
                }),
        })),
    };
}

/** Share of each further field's match that is added on top of the best one. */
const ECHO = 0.2;

/**
 * How well one query word matches a document: its best weighted match, plus a little for every
 * other field it also turns up in. "revert" in the heading, the key command and the steps beats
 * "revert" in a single aside.
 */
function wordMatch(doc: IndexedDoc, queryToken: string, typing: boolean): number {
    let best = 0;
    let sum = 0;
    for (const field of doc.fields) {
        let fieldBest = 0;
        for (const token of field.tokens) {
            const quality = matchQuality(queryToken, token, typing);
            if (quality > fieldBest) fieldBest = quality;
            if (fieldBest === 1) break;
        }
        const value = fieldBest * field.weight;
        sum += value;
        if (value > best) best = value;
    }
    return best + ECHO * (sum - best);
}

/** Only results within this share of the best one are shown, so a pasted error is not padded. */
const RELATIVE_CUTOFF = 0.3;

export function search(index: SearchIndex, query: string): SearchHit[] {
    const queryNormalized = normalize(query);
    const words = queryNormalized.split(" ").filter(Boolean);
    const queryTokens = Array.from(new Set(words));
    if (queryTokens.length === 0 || index.docs.length === 0) return [];
    // The last word is still being typed unless the query ends in a space or punctuation.
    const typed = /[\p{L}\p{M}\p{N}]$/u.test(query) ? words[words.length - 1] : undefined;

    const total = index.docs.length;
    const scores = new Map<string, number>();
    const matched = new Map<string, number>();

    for (const queryToken of queryTokens) {
        const perDoc = index.docs.map(doc => wordMatch(doc, queryToken, queryToken === typed));
        const documentFrequency = perDoc.filter(value => value > 0).length;
        if (documentFrequency === 0) continue;
        const idf = Math.log(1 + total / documentFrequency);
        perDoc.forEach((value, i) => {
            if (value === 0) return;
            const id = index.docs[i]!.id;
            scores.set(id, (scores.get(id) ?? 0) + value * idf);
            matched.set(id, (matched.get(id) ?? 0) + 1);
        });
    }

    // A verbatim run of the query inside a field: what a pasted error line looks like.
    if (queryNormalized.length >= 6) {
        for (const doc of index.docs) {
            const field = doc.fields.find(f => f.normalized.includes(queryNormalized));
            if (field) scores.set(doc.id, (scores.get(doc.id) ?? 0) + 4 * field.weight);
        }
    }

    const hits: SearchHit[] = [];
    for (const [id, raw] of scores) {
        const coverage = (matched.get(id) ?? 0) / queryTokens.length;
        hits.push({ id, score: raw * (0.5 + 0.5 * coverage) });
    }
    // A tie keeps catalogue order, which puts the commoner mishap first.
    const position = new Map(index.docs.map((doc, i) => [doc.id, i]));
    hits.sort((a, b) => b.score - a.score || position.get(a.id)! - position.get(b.id)!);

    const top = hits[0]?.score ?? 0;
    return hits.filter(hit => hit.score >= top * RELATIVE_CUTOFF);
}
