/**
 * Was Ziehen im Commit-Graphen oder Tippen auf einen Commit, einen Branch oder HEAD tun kann
 * (gestures.ts). Jede Aktion führt einen echten Befehl aus, den das Menü unter dem Label zeigt.
 * Das Label sagt, was du willst, der Hinweis, was mit dem Repository passiert. `{Platzhalter}`
 * sind fertig zum Anzeigen: Branch-Namen, Commit-Labels wie `C4`, kurze Hashes.
 */
const graphActions = {
    // HEAD bewegen
    "graph.action.switch.label": "Zu {branch} wechseln",
    "graph.action.switch.hint": "HEAD wandert zu {branch}, dein nächster Commit landet also dort.",
    "graph.action.switch.hintLost":
        "HEAD wandert zu {branch}. Commits, die nur der losgelöste HEAD erreicht, bleiben zurück.",
    "graph.action.switch.hintMerge": "Erster Schritt eines Merges: Auf {branch} mergst du danach {source}.",
    "graph.action.checkout.label": "Zu {branch} wechseln",
    "graph.action.checkout.hint": "HEAD wandert zu {branch}, dein nächster Commit landet also dort.",
    "graph.action.checkout.hintLost":
        "HEAD wandert zu {branch}. Commits, die nur der losgelöste HEAD erreicht, bleiben zurück.",
    "graph.action.checkout.hintMerge": "Erster Schritt eines Merges: Auf {branch} mergst du danach {source}.",
    "graph.action.detach.label": "HEAD auf {commit} loslösen",
    "graph.action.detach.hint": "HEAD zeigt direkt auf {commit}: Neue Commits dort gehören zu keinem Branch.",
    "graph.action.detach.hintLost":
        "HEAD springt auf {commit}. Commits, die nur der losgelöste HEAD erreicht, bleiben zurück.",
    "graph.action.checkout-detach.label": "HEAD auf {commit} loslösen",
    "graph.action.checkout-detach.hint": "HEAD zeigt direkt auf {commit}: Neue Commits dort gehören zu keinem Branch.",
    "graph.action.checkout-detach.hintLost":
        "HEAD springt auf {commit}. Commits, die nur der losgelöste HEAD erreicht, bleiben zurück.",

    // Neue Branches
    "graph.action.switch-create.label": "Branch anlegen und wechseln",
    "graph.action.switch-create.hint": "Legt einen neuen Branch auf {commit} an und setzt HEAD darauf.",
    "graph.action.checkout-create.label": "Branch anlegen und wechseln",
    "graph.action.checkout-create.hint": "Legt einen neuen Branch auf {commit} an und setzt HEAD darauf.",
    "graph.action.branch-create.label": "Hier einen Branch anlegen",
    "graph.action.branch-create.hint": "Setzt einen neuen Branch auf {commit}. HEAD bleibt, wo er ist.",

    // Arbeit zusammenführen
    "graph.action.merge.label": "{source} in {current} mergen",
    "graph.action.merge.hint": "Erzeugt auf {current} einen Merge-Commit mit zwei Eltern.",
    "graph.action.merge.hintFastForward": "{current} hat nichts Eigenes, deshalb rückt er einfach auf {source} vor.",
    "graph.action.merge.hintUpToDate": "{current} enthält {source} schon: Git antwortet mit „Already up to date“.",
    "graph.action.merge-ff.label": "{branch} hierher vorspulen",
    "graph.action.merge-ff.hint":
        "{branch} und deine Dateien rücken auf {commit} vor. Ein Merge-Commit ist nicht nötig.",
    "graph.action.rebase.label": "{current} auf {target} rebasen",
    "graph.action.rebase.hint": "Spielt die Commits, die nur {current} hat, als neue Kopien auf {target} ab.",
    "graph.action.rebase.hintFastForward":
        "{current} hat nichts, was {target} fehlt, deshalb springt er einfach auf {target}.",
    "graph.action.rebase.hintUpToDate": "{current} sitzt schon auf {target}: Es gibt nichts neu abzuspielen.",
    "graph.action.rebase-onto.label": "{branch} auf {target} rebasen",
    "graph.action.rebase-onto.hint": "Wechselt zu {branch} und spielt dann seine eigenen Commits auf {target} ab.",
    "graph.action.rebase-onto.hintFastForward":
        "Wechselt zu {branch}, der nichts hat, was {target} fehlt, und setzt ihn auf {target}.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} sitzt schon auf {target}: Git wechselt nur zu ihm.",
    "graph.action.rebase-onto.hintLost":
        "Wechselt zu {branch} und führt den Rebase auf {target} aus. Commits, die nur der losgelöste HEAD erreicht, bleiben zurück.",
    "graph.action.cherry-pick.label": "{commit} auf {current} cherry-picken",
    "graph.action.cherry-pick.hint": "Kopiert die Änderung von {commit} in einen neuen Commit auf {current}.",

    // Rückgängig machen
    "graph.action.revert.label": "{commit} reverten",
    "graph.action.revert.hint":
        "Fügt auf {current} einen neuen Commit hinzu, der {commit} rückgängig macht. Die History bleibt, wie sie ist.",
    "graph.action.reset-soft.label": "Soft Reset von {branch} hierher",
    "graph.action.reset-soft.hint": "{branch} springt auf {commit}. Deine Änderungen bleiben in der Staging-Area.",
    "graph.action.reset.label": "{branch} hierher resetten",
    "graph.action.reset.hint":
        "{branch} springt auf {commit}. Deine Änderungen bleiben in den Dateien, nur nicht mehr in der Staging-Area.",
    "graph.action.reset-hard.label": "Hard Reset von {branch} hierher",
    "graph.action.reset-hard.hint":
        "{branch} und deine Dateien springen auf {commit}. Nicht committete Änderungen gehen verloren.",
    "graph.action.rebase-interactive.label": "History nach {commit} umschreiben",
    "graph.action.rebase-interactive.hint":
        "Öffnet die Todo-Liste für die Commits nach {commit}: umsortieren, squashen, umbenennen oder droppen.",

    // Branch-Labels
    "graph.action.branch-force.label": "{branch} hierher verschieben",
    "graph.action.branch-force.hint": "Setzt {branch} auf {commit}, ohne zu ihm zu wechseln.",
    "graph.action.branch-force.hintLost":
        "Setzt {branch} auf {commit}. Commits, die nur {branch} erreicht hat, werden unerreichbar.",
    "graph.action.branch-delete.label": "{branch} löschen",
    "graph.action.branch-delete.hint": "Nur das Label verschwindet: {current} enthält schon alle seine Commits.",
    "graph.action.branch-delete.hintUpstream":
        "Nur das Label verschwindet: Sein Upstream {upstream} hat alle seine Commits.",
    "graph.action.branch-force-delete.label": "{branch} erzwungen löschen",
    "graph.action.branch-force-delete.hint":
        "Git hält ihn nicht für gemergt, aber andere Refs erreichen noch alle seine Commits.",
    "graph.action.branch-force-delete.hintLost": "Commits, die nur {branch} erreicht, werden unerreichbar.",
    "graph.action.branch-rename.label": "{branch} umbenennen",
    "graph.action.branch-rename.hint": "Gibt {branch} einen neuen Namen. Seine Commits bleiben genau gleich.",

    // Benennen und lesen
    "graph.action.tag.label": "{commit} taggen",
    "graph.action.tag.hint": "Heftet einen festen Namen an {commit}, der sich nie bewegt.",
    "graph.action.show.label": "{commit} anzeigen",
    "graph.action.show.hint": "Zeigt Nachricht und Änderungen. Am Repository ändert sich nichts.",
};

export default graphActions;
