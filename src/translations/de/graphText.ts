// Text description of the commit graph for screen readers.
const graphText: Record<string, string> = {
    "graphText.toggle": "Graph als Text",
    "graphText.moreBelow": "Unten geht es weiter",

    "graphText.summary.noRepo": "Noch kein Git-Repository, also gibt es auch noch keinen Graphen.",
    "graphText.summary.empty": "Das Repository hat noch keine Commits; {head} steht auf {branch}.",
    "graphText.summary.onBranch": "{commits} und {branches}; {head} steht auf {branch} bei {commit}.",
    "graphText.summary.unborn": "{commits} und {branches}; {head} steht auf {branch}, der noch keine Commits hat.",
    "graphText.summary.detached": "{commits} und {branches}; {head} ist losgelöst und steht auf {commit}.",

    "graphText.count.commit.one": "1 Commit",
    "graphText.count.commit.other": "{count} Commits",
    "graphText.count.branch.zero": "kein Branch",
    "graphText.count.branch.one": "1 Branch",
    "graphText.count.branch.other": "{count} Branches",
    "graphText.count.staged.one": "1 gestagte Datei",
    "graphText.count.staged.other": "{count} gestagte Dateien",
    "graphText.count.changed.one": "1 geänderte Datei",
    "graphText.count.changed.other": "{count} geänderte Dateien",
    "graphText.count.untracked.one": "1 unverfolgte Datei",
    "graphText.count.untracked.other": "{count} unverfolgte Dateien",
    "graphText.count.conflicted.one": "1 Datei mit Konflikt",
    "graphText.count.conflicted.other": "{count} Dateien mit Konflikten",

    "graphText.detached": "Losgelöst heißt: {head} zeigt direkt auf einen Commit statt auf einen Branch.",

    "graphText.branch.tip": "{branch} zeigt auf {commit}.",
    "graphText.branch.same": "{branch} zeigt auf {commit}, denselben Commit wie {base}.",
    "graphText.branch.merged": "{branch} zeigt auf {commit} und ist in {base} gemergt.",
    "graphText.branch.behind": "{branch} zeigt auf {commit} und liegt {count} hinter {base}.",
    "graphText.branch.forked.one":
        "{branch} zeigt auf {commit}, zweigt bei {fork} von {base} ab und hat 1 eigenen Commit.",
    "graphText.branch.forked.other":
        "{branch} zeigt auf {commit}, zweigt bei {fork} von {base} ab und hat {count} eigene Commits.",
    "graphText.branch.unrelated": "{branch} zeigt auf {commit} und hat keine gemeinsame Historie mit {base}.",

    "graphText.merge": "{commit} ist ein Merge-Commit, der {parents} zusammenführt.",
    "graphText.merge.more.one": "Dazu kommt 1 weiterer Merge-Commit.",
    "graphText.merge.more.other": "Dazu kommen {count} weitere Merge-Commits.",

    "graphText.tag": "Tag {tag} markiert {commit}.",
    "graphText.tag.more.one": "Dazu kommt 1 weiteres Tag.",
    "graphText.tag.more.other": "Dazu kommen {count} weitere Tags.",

    "graphText.remote.tip": "{remote} zeigt auf {commit}.",
    "graphText.remote.same": "{remote} zeigt auf {commit}, denselben Commit wie {branch}.",
    "graphText.remote.ahead": "{remote} zeigt auf {commit}; {branch} ist {count} voraus (noch nicht gepusht).",
    "graphText.remote.behind": "{remote} zeigt auf {commit}; {branch} liegt {count} zurück (noch nicht gepullt).",
    "graphText.remote.diverged": "{remote} zeigt auf {commit}; {branch} ist {ahead} voraus und {behind} zurück.",

    "graphText.worktree": "Noch nicht committet: {files}.",

    "graphText.log": "Commits, neueste zuerst:",
    "graphText.commit": "{commit}: {message} ({hash}).",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash}).",
    "graphText.commit.more.one": "Dazu kommt 1 älterer Commit.",
    "graphText.commit.more.other": "Dazu kommen {count} ältere Commits.",
    "graphText.noMessage": "(keine Nachricht)",

    "graphText.list.and": " und ",
    "graphText.list.comma": ", ",
};

export default graphText;
