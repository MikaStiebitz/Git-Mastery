import { buildCommitGraph, type CommitGraph } from "~/lib/buildCommitGraph";
import type { GitRepository } from "~/models/GitRepository";

/**
 * The commit graph, told as text.
 *
 * The graph is the one part of a level a screen reader cannot see: an SVG of circles and lines
 * whose meaning lives entirely in their positions. WCAG asks for a text alternative that carries
 * the same information, so this module reads the repository and says what the picture shows —
 * "main points to C3, feature branches off main at C2" — in the player's language.
 *
 * It is pure on purpose: it takes the repository and a translate function and returns data, so it
 * can be tested over real repositories, rendered as a visible list (GraphTextDescription), and
 * handed to the graph itself as the target of its `aria-describedby`.
 *
 * Three promises the callers rely on:
 *  - every commit is named with the label the graph prints in its node (`C0` is the oldest), so
 *    the text and the picture can be compared side by side;
 *  - every line comes twice, as plain `text` and as `parts` that spell out exactly the same
 *    characters, so a view can draw branch pills without ever drifting from what is read aloud;
 *  - nothing is claimed that the history does not show: a branch is "merged" only when a merge
 *    commit brought it in, and no two branches are ever each told against the other.
 */

/** The translate function of LanguageContext. It takes no parameters; placeholders are filled here. */
export type Translate = (key: string) => string;

/** The data this module reads. A real GitRepository satisfies it; nothing here mutates it. */
export type GraphSource = Pick<
    GitRepository,
    | "isInitialized"
    | "getAllCommits"
    | "getBranchHeads"
    | "getHead"
    | "getTags"
    | "getRemoteTrackingRefs"
    | "getUpstream"
    | "revList"
    | "isAncestor"
    | "mergeBase"
    | "getCommit"
    | "statusEntries"
>;

/**
 * A branch's role in the Git legend: grape `main`, coral fix, cyan feature. Named by role rather
 * than by colour so a view picks the colour and this module stays about Git.
 */
export type BranchRole = "main" | "fix" | "feature";

/** One run of a line: plain text, or a Git object a view may draw as a pill or chip. */
export type GraphTextPart =
    | { type: "text"; text: string }
    /** A local branch. */
    | { type: "branch"; name: string; role: BranchRole }
    /** A remote-tracking branch such as `origin/main`; its role is the role of the branch it mirrors. */
    | { type: "remote"; name: string; role: BranchRole }
    /** A commit, by the label the graph prints in its node (`C3`). */
    | { type: "commit"; label: string; id: string }
    | { type: "tag"; name: string }
    /** The word HEAD. It is Git vocabulary and reads "HEAD" in every language. */
    | { type: "head" }
    /** A commit's subject line, shortened when it is long. */
    | { type: "message"; text: string }
    /** A commit's short id, as the graph shows it. */
    | { type: "hash"; text: string };

/**
 * What a line is about, in the order the lines come: detached HEAD first, then branches, merge
 * commits, tags, remote-tracking branches and uncommitted work, and last the commit list (`log`
 * is its heading, `commit` one row of it; the row of the commit HEAD is on carries a `head` part).
 */
export type GraphLineKind =
    | "summary"
    | "detached"
    | "branch"
    | "merge"
    | "tag"
    | "remote"
    | "worktree"
    | "log"
    | "commit";

export interface GraphLine {
    kind: GraphLineKind;
    /** The sentence, ready to be read aloud. Always ends with punctuation, so lines can be joined. */
    text: string;
    /** The same sentence split into text and Git objects; their characters add up to `text`. */
    parts: GraphTextPart[];
    /** "And 3 more tags." — the line that stands in for what a capped section leaves out. */
    more?: boolean;
}

export interface GraphDescription {
    /** One sentence: how many commits and branches, and where HEAD is (on a branch, or detached). */
    summary: GraphLine;
    /** The details, in reading order (see GraphLineKind). Empty when there is no commit yet. */
    lines: GraphLine[];
    /** The summary and every line as one plain string, for `aria-describedby` or `aria-description`. */
    text: string;
}

export interface DescribeGraphOptions {
    /** How many commits the commit list shows, newest first, before "And N older commits." */
    maxCommits?: number;
    /** How many merge commits get a line of their own, newest first. */
    maxMerges?: number;
    /** How many tags get a line of their own, newest commit first. */
    maxTags?: number;
}

const DEFAULT_MAX_COMMITS = 8;
const DEFAULT_MAX_MERGES = 3;
const DEFAULT_MAX_TAGS = 5;

/** A subject longer than this is cut at a word boundary: the full text is one `git log` away. */
const MAX_MESSAGE_LENGTH = 60;

// The same reading of branch names as the terminal's `git log --graph` (GitGraph.tsx), so a
// branch has one colour everywhere: trunk names are `main`, fix-like names are fixes.
const MAIN_BRANCH = /^(main|master|trunk)$/i;
const FIX_BRANCH = /(^|[/_-])(fix|hotfix|bugfix|bug|patch|revert)/i;

/** Which colour of the Git legend a branch wears. */
export function branchRole(name: string): BranchRole {
    if (MAIN_BRANCH.test(name)) return "main";
    if (FIX_BRANCH.test(name)) return "fix";
    return "feature";
}

/**
 * The role of the branch each commit's lane belongs to, so the picture wears the same legend as
 * the text: a lane is coloured by the branch at its tip, not by its column, which is only where
 * the layout happened to put it (column 0 is whatever HEAD is on).
 *
 * Walking newest to oldest, a commit a branch points at takes that branch's role (`main` wins when
 * several point at it: a branch with nothing of its own yet is still `main`'s line), and passes it
 * down its first parent while that parent stays in the same column. A commit no branch reaches
 * that way, such as the tip of a deleted, merged branch, is a second line of history: feature.
 */
export function laneRoles(graph: CommitGraph): Map<string, BranchRole> {
    const roles = new Map<string, BranchRole>();
    const byId = new Map(graph.nodes.map(node => [node.id, node]));
    for (const node of [...graph.nodes].sort((a, b) => a.row - b.row)) {
        if (node.branches.length > 0) {
            const tipRoles = node.branches.map(branchRole);
            roles.set(node.id, tipRoles.includes("main") ? "main" : tipRoles[0]!);
        } else if (!roles.has(node.id)) {
            roles.set(node.id, "feature");
        }
        const firstParent = node.parents[0] ? byId.get(node.parents[0]) : undefined;
        if (firstParent && firstParent.col === node.col && !roles.has(firstParent.id)) {
            roles.set(firstParent.id, roles.get(node.id)!);
        }
    }
    return roles;
}

/**
 * The label the graph prints in each commit's node: `C0` for the oldest, counting up in the
 * graph's own order. It mirrors `commitLabel` in LevelVisualizer, which numbers rows of the same
 * `buildCommitGraph` result bottom-up; if the graph ever labels commits differently, this is the
 * one place to change so the text keeps naming what the picture shows.
 */
export function commitLabels(graph: CommitGraph): Map<string, string> {
    const maxRow = graph.nodes.length - 1;
    return new Map(graph.nodes.map(node => [node.id, `C${maxRow - node.row}`]));
}

/** What a placeholder in a template is filled with. */
type Slot = GraphTextPart | GraphTextPart[];

const partText = (part: GraphTextPart): string => {
    switch (part.type) {
        case "text":
        case "message":
        case "hash":
            return part.text;
        case "branch":
        case "remote":
        case "tag":
            return part.name;
        case "commit":
            return part.label;
        case "head":
            return "HEAD";
    }
};

const text = (value: string): GraphTextPart => ({ type: "text", text: value });

/**
 * Fill a translated template. This is the codebase's usual `.replace("{name}", value)`, done
 * token by token so the filled-in values stay objects (a branch, a commit) instead of melting
 * into the string. A placeholder the template does not know is left as written.
 */
function fill(template: string, slots: Record<string, Slot>): GraphTextPart[] {
    const parts: GraphTextPart[] = [];
    let last = 0;
    for (const match of template.matchAll(/\{(\w+)\}/g)) {
        const slot = slots[match[1]!];
        if (slot === undefined) continue;
        if (match.index > last) parts.push(text(template.substring(last, match.index)));
        parts.push(...(Array.isArray(slot) ? slot : [slot]));
        last = match.index + match[0].length;
    }
    if (last < template.length) parts.push(text(template.substring(last)));

    // Neighbouring text runs are merged, so a view never splits a word across two nodes.
    return parts.reduce<GraphTextPart[]>((merged, part) => {
        const previous = merged[merged.length - 1];
        if (part.type === "text" && previous?.type === "text") {
            merged[merged.length - 1] = text(previous.text + part.text);
        } else if (part.type !== "text" || part.text !== "") {
            merged.push(part);
        }
        return merged;
    }, []);
}

const line = (kind: GraphLineKind, parts: GraphTextPart[], more?: boolean): GraphLine => ({
    kind,
    text: parts.map(partText).join(""),
    parts,
    ...(more ? { more } : {}),
});

/** The subject line of a commit message, shortened at a word boundary when it is long. */
function subjectOf(message: string, t: Translate): string {
    const subject = (message.split("\n")[0] ?? "").trim();
    if (subject === "") return t("graphText.noMessage");
    if (subject.length <= MAX_MESSAGE_LENGTH) return subject;
    const cut = subject.substring(0, MAX_MESSAGE_LENGTH);
    const space = cut.lastIndexOf(" ");
    return `${(space > MAX_MESSAGE_LENGTH / 2 ? cut.substring(0, space) : cut).trimEnd()}…`;
}

/**
 * Describe the repository's commit graph in the player's language.
 *
 * Cheap enough to run after every command: one `buildCommitGraph` (the same call the graph makes)
 * plus a few ancestry walks per branch over histories that are a handful of commits long.
 */
export function describeGraph(repo: GraphSource, t: Translate, options: DescribeGraphOptions = {}): GraphDescription {
    const maxCommits = options.maxCommits ?? DEFAULT_MAX_COMMITS;
    const maxMerges = options.maxMerges ?? DEFAULT_MAX_MERGES;
    const maxTags = options.maxTags ?? DEFAULT_MAX_TAGS;

    // Plurals: "1 commit" / "3 commits". Every language keeps both keys, even where they read the
    // same (Turkish and Persian do not inflect a noun after a number), so the lookup never fails.
    const count = (key: string, n: number): GraphTextPart =>
        text(t(`${key}.${n === 1 ? "one" : "other"}`).replace("{count}", String(n)));
    const list = (items: GraphTextPart[][]): GraphTextPart[] =>
        items.flatMap((item, i) => {
            if (i === 0) return item;
            const separator = i === items.length - 1 ? t("graphText.list.and") : t("graphText.list.comma");
            return [text(separator), ...item];
        });
    const finish = (summary: GraphLine, lines: GraphLine[]): GraphDescription => ({
        summary,
        lines,
        text: [summary, ...lines].map(l => l.text).join(" "),
    });

    if (!repo.isInitialized()) {
        return finish(line("summary", [text(t("graphText.summary.noRepo"))]), []);
    }

    const commits = repo.getAllCommits();
    const heads = repo.getBranchHeads();
    const head = repo.getHead();
    const headId = head.kind === "detached" ? head.id : (heads[head.name] ?? null);

    const branchPart = (name: string): GraphTextPart => ({ type: "branch", name, role: branchRole(name) });
    const headPart: GraphTextPart = { type: "head" };

    // ── What is not committed yet ───────────────────────────────────────────────────────────────
    // The graph only shows commits, but "you have staged a file" is the state a player is most
    // often in between two commands, and it costs one status read to say so.
    const worktreeLine = (): GraphLine | null => {
        const entries = repo.statusEntries();
        const conflicted = entries.filter(e => e.index === "U").length;
        const staged = entries.filter(e => e.index !== " " && e.index !== "U").length;
        const changed = entries.filter(e => (e.worktree === "M" || e.worktree === "D") && e.index !== "U").length;
        const untracked = entries.filter(e => e.worktree === "?").length;
        const counts: GraphTextPart[][] = [];
        if (staged > 0) counts.push([count("graphText.count.staged", staged)]);
        if (changed > 0) counts.push([count("graphText.count.changed", changed)]);
        if (untracked > 0) counts.push([count("graphText.count.untracked", untracked)]);
        if (conflicted > 0) counts.push([count("graphText.count.conflicted", conflicted)]);
        if (counts.length === 0) return null;
        return line("worktree", fill(t("graphText.worktree"), { files: list(counts) }));
    };

    if (Object.keys(commits).length === 0) {
        // Only a branch can be unborn: a detached HEAD always points at a commit.
        const branch = head.kind === "branch" ? head.name : "";
        const worktree = worktreeLine();
        return finish(
            line("summary", fill(t("graphText.summary.empty"), { head: headPart, branch: branchPart(branch) })),
            worktree ? [worktree] : [],
        );
    }

    // The same graph LevelVisualizer draws, so the labels below are the labels in its nodes.
    const graph = buildCommitGraph(commits, heads, head.kind === "branch" ? head.name : "HEAD");
    const labels = commitLabels(graph);
    const commitPart = (id: string): GraphTextPart => ({
        type: "commit",
        label: labels.get(id) ?? id.substring(0, 7),
        id,
    });
    const seq = (id: string): number => repo.getCommit(id)?.seq ?? 0;
    // Newest first by when each commit was made, the way `git log` prints them. The graph's rows
    // are a topological order that can draw a newer commit on main below older feature commits,
    // so its labels are kept, but its order is not what "newest first" promises.
    const rowOf = new Map(graph.nodes.map(node => [node.id, node.row]));
    const newestFirst = [...graph.nodes].sort((a, b) => seq(b.id) - seq(a.id) || a.row - b.row);
    const merges = newestFirst.filter(node => node.parents.length > 1);

    // ── Summary ─────────────────────────────────────────────────────────────────────────────────
    const branchNames = Object.keys(heads);
    const counts = {
        commits: count("graphText.count.commit", graph.nodes.length),
        branches:
            branchNames.length === 0
                ? text(t("graphText.count.branch.zero"))
                : count("graphText.count.branch", branchNames.length),
    };
    const summary =
        head.kind === "detached"
            ? fill(t("graphText.summary.detached"), { ...counts, head: headPart, commit: commitPart(head.id) })
            : headId
              ? fill(t("graphText.summary.onBranch"), {
                    ...counts,
                    head: headPart,
                    branch: branchPart(head.name),
                    commit: commitPart(headId),
                })
              : fill(t("graphText.summary.unborn"), { ...counts, head: headPart, branch: branchPart(head.name) });

    const lines: GraphLine[] = [];
    if (head.kind === "detached") lines.push(line("detached", fill(t("graphText.detached"), { head: headPart })));

    // ── Branches ────────────────────────────────────────────────────────────────────────────────
    // The trunk is described first and plainly; every other branch is told against the branch it
    // grew out of. The trunk is main (or master/trunk), else the branch HEAD is on, else the first.
    const trunk =
        ["main", "master", "trunk"].find(name => name in heads) ??
        (head.kind === "branch" && head.name in heads ? head.name : [...branchNames].sort()[0]);
    const trunkTip = trunk ? heads[trunk] : undefined;

    // How far each branch stands from the trunk: the commits it has that the trunk does not.
    // Branches are told nearest first, and a branch is only ever told against the trunk or a
    // branch told before it. That is what keeps the text free of "A branches off B" next to "B
    // branches off A": Git does not record which of two diverged branches was cut from the
    // other, so the one nearer the trunk (then the first by name) is the base, never both.
    const distance = new Map(
        branchNames.map(name => [name, trunkTip ? repo.revList([heads[name]!], [trunkTip]).length : 0]),
    );
    const ordered = trunk
        ? [
              trunk,
              ...branchNames
                  .filter(name => name !== trunk)
                  .sort((a, b) => distance.get(a)! - distance.get(b)! || (a < b ? -1 : a > b ? 1 : 0)),
          ]
        : [];

    // "Merged" is a claim about history, not about reachability: a branch main simply grew past
    // was never merged, and telling a beginner it was teaches the wrong thing. So it takes a merge
    // commit in `into`'s history that brought the tip in through a side parent (not through the
    // line `into` was already on). A fast-forward leaves no such trace; that branch is "behind".
    const mergedInto = (tip: string, into: string): boolean =>
        merges.some(
            merge =>
                repo.isAncestor(merge.id, into) &&
                !repo.isAncestor(tip, merge.parents[0]!) &&
                merge.parents.slice(1).some(parent => repo.isAncestor(tip, parent)),
        );

    ordered.forEach((name, index) => {
        const tip = heads[name]!;
        const slots = { branch: branchPart(name), commit: commitPart(tip) };
        // `ordered` is only filled when there is a trunk; the check says so to the type checker.
        if (trunk === undefined || trunkTip === undefined || name === trunk) {
            lines.push(line("branch", fill(t("graphText.branch.tip"), slots)));
            return;
        }

        // Two names on one commit: tell the second one as "the same commit as" the first.
        const twin = ordered.slice(0, index).find(other => heads[other] === tip);
        if (twin) {
            lines.push(line("branch", fill(t("graphText.branch.same"), { ...slots, base: branchPart(twin) })));
            return;
        }

        // Everything on the branch is in the trunk already: merged, or simply left behind.
        if (repo.isAncestor(tip, trunkTip)) {
            const base = branchPart(trunk);
            if (mergedInto(tip, trunkTip)) {
                lines.push(line("branch", fill(t("graphText.branch.merged"), { ...slots, base })));
            } else {
                const behind = count("graphText.count.commit", repo.revList([trunkTip], [tip]).length);
                lines.push(line("branch", fill(t("graphText.branch.behind"), { ...slots, base, count: behind })));
            }
            return;
        }

        // Merged into another branch (a feature merged into develop): say so, rather than turn
        // the branch that took it in into a branch "cut from" it.
        const into = ordered.find(other => other !== name && mergedInto(tip, heads[other]!));
        if (into) {
            lines.push(line("branch", fill(t("graphText.branch.merged"), { ...slots, base: branchPart(into) })));
            return;
        }

        // The base is the branch this one shares the newest history with — `feature-ui` cut from
        // `feature` forks off `feature`, not off `main` — chosen among the branches told above.
        // A branch merged into this one is never its base: it is part of this one now.
        let base = trunk;
        let fork = repo.mergeBase(tip, trunkTip);
        for (const other of ordered.slice(1, index)) {
            const otherTip = heads[other]!;
            if (repo.isAncestor(tip, otherTip) || mergedInto(otherTip, tip)) continue;
            const candidate = repo.mergeBase(tip, otherTip);
            if (candidate && (!fork || seq(candidate) > seq(fork))) {
                base = other;
                fork = candidate;
            }
        }

        if (!fork) {
            lines.push(line("branch", fill(t("graphText.branch.unrelated"), { ...slots, base: branchPart(base) })));
            return;
        }
        const own = repo.revList([tip], [heads[base]!]).length;
        lines.push(
            line(
                "branch",
                fill(t(`graphText.branch.forked.${own === 1 ? "one" : "other"}`), {
                    ...slots,
                    base: branchPart(base),
                    fork: commitPart(fork),
                    count: text(String(own)),
                }),
            ),
        );
    });

    // ── Merge commits ───────────────────────────────────────────────────────────────────────────
    for (const node of merges.slice(0, maxMerges)) {
        const parents = list(node.parents.map(id => [commitPart(id)]));
        lines.push(line("merge", fill(t("graphText.merge"), { commit: commitPart(node.id), parents })));
    }
    if (merges.length > maxMerges) {
        const rest = merges.length - maxMerges;
        lines.push(line("merge", [count("graphText.merge.more", rest)], true));
    }

    // ── Tags ────────────────────────────────────────────────────────────────────────────────────
    const tags = [...repo.getTags()]
        .filter(([, id]) => rowOf.has(id))
        .sort(([a, aId], [b, bId]) => seq(bId) - seq(aId) || (a < b ? -1 : a > b ? 1 : 0));
    for (const [name, id] of tags.slice(0, maxTags)) {
        lines.push(line("tag", fill(t("graphText.tag"), { tag: { type: "tag", name }, commit: commitPart(id) })));
    }
    if (tags.length > maxTags) lines.push(line("tag", [count("graphText.tag.more", tags.length - maxTags)], true));

    // ── Remote-tracking branches ────────────────────────────────────────────────────────────────
    // Each one is compared with the local branch that tracks it (or, without an upstream, the
    // local branch of the same name), the way `git status` says "ahead 1, behind 2".
    const tracking = repo.getRemoteTrackingRefs();
    for (const ref of Object.keys(tracking).sort()) {
        const id = tracking[ref]!;
        if (!rowOf.has(id) || ref.endsWith("/HEAD")) continue;
        const mirrored = ref.substring(ref.indexOf("/") + 1);
        const remote: GraphTextPart = { type: "remote", name: ref, role: branchRole(mirrored) };
        const local =
            ordered.find(name => {
                const upstream = repo.getUpstream(name);
                return upstream !== null && `${upstream.remote}/${upstream.branch}` === ref;
            }) ?? (mirrored in heads ? mirrored : undefined);
        const slots = { remote, commit: commitPart(id) };
        if (!local) {
            lines.push(line("remote", fill(t("graphText.remote.tip"), slots)));
            continue;
        }
        const localTip = heads[local]!;
        const ahead = repo.revList([localTip], [id]).length;
        const behind = repo.revList([id], [localTip]).length;
        const withBranch = { ...slots, branch: branchPart(local) };
        if (ahead === 0 && behind === 0) {
            lines.push(line("remote", fill(t("graphText.remote.same"), withBranch)));
        } else if (behind === 0) {
            lines.push(
                line(
                    "remote",
                    fill(t("graphText.remote.ahead"), { ...withBranch, count: count("graphText.count.commit", ahead) }),
                ),
            );
        } else if (ahead === 0) {
            lines.push(
                line(
                    "remote",
                    fill(t("graphText.remote.behind"), {
                        ...withBranch,
                        count: count("graphText.count.commit", behind),
                    }),
                ),
            );
        } else {
            lines.push(
                line(
                    "remote",
                    fill(t("graphText.remote.diverged"), {
                        ...withBranch,
                        ahead: count("graphText.count.commit", ahead),
                        behind: count("graphText.count.commit", behind),
                    }),
                ),
            );
        }
    }

    const worktree = worktreeLine();
    if (worktree) lines.push(worktree);

    // ── The commit list ─────────────────────────────────────────────────────────────────────────
    // The only place a commit label meets its message and id, so a player who hears "C3" can find
    // out what C3 is, and type its id into a command. The commit HEAD is on says so in its own
    // sentence, the way `git log --decorate` marks it, so the row a view draws with a HEAD badge
    // and the sentence a screen reader hears carry the same facts.
    lines.push(line("log", [text(t("graphText.log"))]));
    for (const node of newestFirst.slice(0, maxCommits)) {
        lines.push(
            line(
                "commit",
                fill(t(node.id === headId ? "graphText.commitHead" : "graphText.commit"), {
                    commit: commitPart(node.id),
                    head: headPart,
                    message: { type: "message", text: subjectOf(node.message, t) },
                    hash: { type: "hash", text: node.shortId },
                }),
            ),
        );
    }
    if (newestFirst.length > maxCommits) {
        lines.push(line("commit", [count("graphText.commit.more", newestFirst.length - maxCommits)], true));
    }

    return finish(line("summary", summary), lines);
}
