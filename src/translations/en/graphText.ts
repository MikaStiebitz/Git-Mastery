// Text description of the commit graph for screen readers.
//
// The sentences are read aloud, so they stay short and end with a full stop. Placeholders are
// filled by src/lib/describeGraph.ts: {branch}, {base} and {remote} are branch names, {commit} and
// {fork} are the labels the graph prints in its nodes (C1, C2, …), {head} is the word HEAD.
const graphText: Record<string, string> = {
    "graphText.toggle": "Graph as text",
    "graphText.moreBelow": "More below",

    "graphText.summary.noRepo": "No Git repository yet, so there is no graph to describe.",
    "graphText.summary.empty": "The repository has no commits yet; {head} is on {branch}.",
    "graphText.summary.onBranch": "{commits} and {branches}; {head} is on {branch} at {commit}.",
    "graphText.summary.unborn": "{commits} and {branches}; {head} is on {branch}, which has no commits yet.",
    "graphText.summary.detached": "{commits} and {branches}; {head} is detached at {commit}.",

    "graphText.count.commit.one": "1 commit",
    "graphText.count.commit.other": "{count} commits",
    "graphText.count.branch.zero": "no branches",
    "graphText.count.branch.one": "1 branch",
    "graphText.count.branch.other": "{count} branches",
    "graphText.count.staged.one": "1 staged file",
    "graphText.count.staged.other": "{count} staged files",
    "graphText.count.changed.one": "1 changed file",
    "graphText.count.changed.other": "{count} changed files",
    "graphText.count.untracked.one": "1 untracked file",
    "graphText.count.untracked.other": "{count} untracked files",
    "graphText.count.conflicted.one": "1 file with conflicts",
    "graphText.count.conflicted.other": "{count} files with conflicts",

    "graphText.detached": "Detached means {head} points at a commit, not at a branch.",

    "graphText.branch.tip": "{branch} points to {commit}.",
    "graphText.branch.same": "{branch} points to {commit}, the same commit as {base}.",
    "graphText.branch.merged": "{branch} points to {commit} and is merged into {base}.",
    "graphText.branch.behind": "{branch} points to {commit} and is {count} behind {base}.",
    "graphText.branch.forked.one":
        "{branch} points to {commit}, branches off {base} at {fork} and has 1 commit of its own.",
    "graphText.branch.forked.other":
        "{branch} points to {commit}, branches off {base} at {fork} and has {count} commits of its own.",
    "graphText.branch.unrelated": "{branch} points to {commit} and shares no history with {base}.",

    "graphText.merge": "{commit} is a merge commit joining {parents}.",
    "graphText.merge.more.one": "And 1 more merge commit.",
    "graphText.merge.more.other": "And {count} more merge commits.",

    "graphText.tag": "Tag {tag} marks {commit}.",
    "graphText.tag.more.one": "And 1 more tag.",
    "graphText.tag.more.other": "And {count} more tags.",

    "graphText.remote.tip": "{remote} points to {commit}.",
    "graphText.remote.same": "{remote} points to {commit}, the same commit as {branch}.",
    "graphText.remote.ahead": "{remote} points to {commit}; {branch} is {count} ahead (not pushed yet).",
    "graphText.remote.behind": "{remote} points to {commit}; {branch} is {count} behind (not pulled yet).",
    "graphText.remote.diverged": "{remote} points to {commit}; {branch} is {ahead} ahead and {behind} behind.",

    "graphText.worktree": "Not committed yet: {files}.",

    "graphText.log": "Commits, newest first:",
    "graphText.commit": "{commit}: {message} ({hash}).",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash}).",
    "graphText.commit.more.one": "And 1 older commit.",
    "graphText.commit.more.other": "And {count} older commits.",
    "graphText.noMessage": "(no message)",

    "graphText.list.and": " and ",
    "graphText.list.comma": ", ",
};

export default graphText;
