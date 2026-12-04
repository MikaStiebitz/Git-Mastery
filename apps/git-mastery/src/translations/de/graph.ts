// Der lebendige Commit-Graph: Erklärkarte, Beschriftungen, Aktionsmenü und Drag and Drop.
// Die Sätze, die einen Befehl erklären, stehen in graphExplain.ts, die Aktionen in graphActions.ts.
const graph = {
    // Erklärkarte
    "graph.panel.title": "Was ist passiert?",
    "graph.panel.empty":
        "Führ einen Befehl aus oder zieh HEAD oder ein Branch-Label auf einen Commit. Der Graph zeigt dir, was sich geändert hat und warum.",
    "graph.panel.beforeNote": "So sah dein Repository vor {command} aus.",
    "graph.panel.before": "Vorher",
    "graph.panel.after": "Nachher",
    "graph.panel.viewLabel": "Graph vor oder nach dem Befehl zeigen",
    "graph.panel.replay": "Änderung nochmal abspielen",
    "graph.panel.changes": "Was sich geändert hat",
    "graph.panel.moreChanges": "Alle Änderungen zeigen",
    "graph.panel.toggle": "Erklär-Modus",

    // Änderungs-Chips
    "graph.chip.copyOf": "Kopie von",
    "graph.chip.unreachable": "nicht erreichbar",
    "graph.chip.staged": "gestaged",
    "graph.chip.unstaged": "aus der Staging-Area",
    "graph.chip.worktree": "geändert",
    "graph.chip.created": "neu",
    "graph.chip.stash": "Stash",
    "graph.chip.conflict": "Konflikt",

    // Graph (Namen für Screenreader)
    "graph.canvas.label": "Commit-Graph",
    "graph.canvas.commit": "Commit {label}, {sha}: {message}",
    "graph.canvas.ghostCommit": "Nicht erreichbarer Commit {label}, {sha}: {message}",
    "graph.canvas.headOn": "HEAD, auf Branch {branch}",
    "graph.canvas.headAt": "HEAD, losgelöst bei {commit}",
    "graph.canvas.branch": "Branch {name}, bei {commit}",
    "graph.canvas.branchUnborn": "Branch {name}, noch ohne Commits",
    "graph.canvas.tag": "Tag {name}, bei {commit}",
    "graph.canvas.remote": "Remote-Branch {name}, bei {commit}",
    "graph.canvas.wasHere": "Hier war vorher {name}",
    "graph.canvas.copyOf": "Kopie von {label}",
    "graph.canvas.new": "neu",

    // Das Arbeitsverzeichnis über HEAD: der nächste Commit, sobald etwas gestaged ist
    "graph.draft.title": "Nächster Commit",
    "graph.draft.detail.one": "1 Datei gestaged",
    "graph.draft.detail.other": "{count} Dateien gestaged",
    "graph.work.title": "Arbeitsverzeichnis",
    "graph.work.detail.one": "1 Datei geändert, noch nicht gestaged",
    "graph.work.detail.other": "{count} Dateien geändert, noch nicht gestaged",
    "graph.work.detailNew.one": "1 neue Datei, noch nicht gestaged",
    "graph.work.detailNew.other": "{count} neue Dateien, noch nicht gestaged",
    "graph.work.alsoChanged.one": "+1 weitere geändert",
    "graph.work.alsoChanged.other": "+{count} weitere geändert",
    "graph.work.conflicted.one": "1 Datei mit Konflikt",
    "graph.work.conflicted.other": "{count} Dateien mit Konflikt",
    "graph.work.state.staged": "gestaged",
    "graph.work.state.changed": "geändert",
    "graph.work.state.new": "neu",
    "graph.work.state.conflict": "Konflikt",
    "graph.work.state.removed": "Löschung gestaged",

    // Was Arbeitsverzeichnis, HEAD und der leere Graph anbieten (workActions.ts)
    "graph.work.init.label": "Hier ein Repository anlegen",
    "graph.work.init.hint":
        "Macht diesen Ordner zu einem Git-Repository. Die History ist noch leer und wartet auf den ersten Commit.",
    "graph.work.clone.label": "Repository klonen",
    "graph.work.clone.hint": "Kopiert das ganze Projekt samt History in einen neuen Ordner, {name}.",
    "graph.work.cd.label": "In {name} wechseln",
    "graph.work.cd.hint": "Git-Befehle wirken im Repository: Geh in den Ordner, den du geklont hast.",
    "graph.work.status.label": "Status prüfen",
    "graph.work.status.hint": "Zeigt deinen Branch und welche Dateien gestaged, geändert oder neu sind. Ändert nichts.",
    "graph.work.log.label": "History anzeigen",
    "graph.work.log.hint": "Listet die Commits, die HEAD erreicht, die neuesten zuerst, je eine Zeile.",
    "graph.work.touch.label": "Neue Datei anlegen",
    "graph.work.touch.hint":
        "Eine leere Datei erscheint in deinem Arbeitsverzeichnis. Bis du sie stagest, ist sie für Git untracked.",
    "graph.work.add.label": "{file} stagen",
    "graph.work.add.hint": "Legt {file} im jetzigen Stand in die Staging-Area: So kommt sie in den nächsten Commit.",
    "graph.work.addAll.label": "Alle Änderungen stagen",
    "graph.work.addAll.hint": "Legt alle {count} geänderten Dateien auf einmal in die Staging-Area.",
    "graph.work.commit.label": "Gestagte Änderungen committen",
    "graph.work.commit.labelMerge": "Merge abschließen",
    "graph.work.commit.hint":
        "Öffnet das Nachrichtenfeld und speichert dann einen neuen Commit auf {branch}. Der Branch rückt zu ihm vor.",
    "graph.work.commit.hintFirst":
        "Öffnet das Nachrichtenfeld und speichert dann deinen allerersten Commit. Dort beginnt der Branch {branch}.",
    "graph.work.commit.hintDetached":
        "Öffnet das Nachrichtenfeld und speichert dann einen neuen Commit nach HEAD. Kein Branch rückt mit: HEAD ist losgelöst.",
    "graph.work.commit.hintMerge":
        "Öffnet das Nachrichtenfeld und schließt den Merge ab: Ein Merge-Commit mit zwei Eltern landet auf {branch}.",
    "graph.work.addPatch.label": "Teile einer Datei stagen",
    "graph.work.addPatch.hint":
        "Öffnet die Hunk-Auswahl: Du wählst Stück für Stück, welche Änderungen in den nächsten Commit kommen.",
    "graph.work.mergetool.label": "Konflikte lösen",
    "graph.work.mergetool.hint":
        "Öffnet den Konflikt-Editor für jede Datei mit Konflikt. Speicherst du eine Datei, gilt sie als gelöst und wird gestaged.",
    "graph.work.continueRebase.label": "Rebase fortsetzen",
    "graph.work.continueRebase.hint":
        "Speichert den gelösten Commit und spielt den nächsten ab. Git hält wieder an, wenn noch ein Konflikt kommt.",
    "graph.work.continueRebase.hintNothing":
        "Nichts ist gestaged, also entsteht hier kein neuer Commit. Git macht mit dem Rest des Rebase weiter.",
    "graph.work.continueCherryPick.label": "Cherry-Pick abschließen",
    "graph.work.continueCherryPick.hint": "Speichert den kopierten Commit mit deiner Lösung auf {branch}.",
    "graph.work.continueRevert.label": "Revert abschließen",
    "graph.work.continueRevert.hint": "Speichert den rückgängig machenden Commit mit deiner Lösung auf {branch}.",
    "graph.work.skipCherryPick.label": "Cherry-Pick überspringen",
    "graph.work.skipCherryPick.hint":
        "Es bleibt nichts zu kopieren, also überspringt Git diesen Commit und macht mit dem nächsten weiter, falls es einen gibt.",
    "graph.work.skipRevert.label": "Revert überspringen",
    "graph.work.skipRevert.hint":
        "Es bleibt nichts rückgängig zu machen, also überspringt Git diesen Commit und macht mit dem nächsten weiter, falls es einen gibt.",
    "graph.work.abortMerge.label": "Merge abbrechen",
    "graph.work.abortMerge.hint": "Stoppt den Merge und stellt Branch, Staging-Area und Dateien wieder her wie vorher.",
    "graph.work.abortRebase.label": "Rebase abbrechen",
    "graph.work.abortRebase.hint": "Stoppt den Rebase: Der Branch springt zurück, wo er vor dem Start war.",
    "graph.work.abortCherryPick.label": "Cherry-Pick abbrechen",
    "graph.work.abortCherryPick.hint": "Hört auf, den Commit zu kopieren, und stellt alles wieder her wie vorher.",
    "graph.work.abortRevert.label": "Revert abbrechen",
    "graph.work.abortRevert.hint": "Stoppt den Revert und stellt alles wieder her wie vorher.",
    "graph.work.diff.label": "Zeigen, was sich geändert hat",
    "graph.work.diff.hint": "Listet die noch nicht gestagten Änderungen Zeile für Zeile.",
    "graph.work.diffStaged.label": "Zeigen, was gestaged ist",
    "graph.work.diffStaged.hint": "Listet die Änderungen, die im nächsten Commit landen.",
    "graph.work.unstage.label": "{file} aus dem Staging nehmen",
    "graph.work.unstage.hint": "Nimmt {file} aus dem nächsten Commit. Deine Änderungen bleiben in der Datei.",
    "graph.work.unstage.hintRemoved":
        "Der nächste Commit löscht {file} nicht mehr. Auf der Festplatte bleibt die Datei gelöscht.",
    "graph.work.unstage.hintTracked":
        "Der nächste Commit behält {file}, statt die Datei zu löschen. Auf der Festplatte bleibt sie, wie sie ist.",
    "graph.work.discard.label": "Änderungen in {file} verwerfen",
    "graph.work.discard.hint":
        "Holt den letzten gespeicherten Stand von {file} zurück. Nicht gestagte Änderungen sind dann endgültig weg.",
    "graph.start.title": "Gleich hier ausprobieren",

    // Aktionsmenü
    "graph.menu.close": "Schließen",
    "graph.menu.empty": "Hier gibt es gerade nichts zu tun.",
    "graph.menu.confirm": "Nochmal drücken zum Ausführen",
    "graph.menu.danger": "Verändert die History",
    "graph.menu.dangerEdits": "Verwirft nicht gestagte Änderungen",
    "graph.menu.armed": "{action}: Nochmal drücken zum Ausführen.",
    "graph.menu.disarmed": "{action} wurde nicht ausgeführt.",
    "graph.menu.run": "Los",
    "graph.menu.branchName": "Branch-Name",
    "graph.menu.tagName": "Tag-Name",
    "graph.menu.branchNamePlaceholder": "z. B. feature-login",
    "graph.menu.tagNamePlaceholder": "z. B. v1.0",
    "graph.menu.fileName": "Dateiname",
    "graph.menu.fileNamePlaceholder": "z. B. notizen.txt",
    "graph.menu.name.invalid": "Diesen Namen erlaubt Git nicht.",
    "graph.menu.name.taken": "Den Namen gibt es schon.",
    "graph.menu.name.invalidFile": "Nutze Buchstaben, Zahlen, Punkte und Bindestriche, und / für Ordner.",
    "graph.menu.name.takenFile": "Eine Datei mit diesem Namen gibt es schon.",
    "graph.menu.locked": "Aktionen im Graph sind in dieser Sitzung ausgeschaltet. Tippe die Befehle im Terminal.",
    "graph.menu.mergeCommit": "Merge",
    "graph.menu.branchAt": "Zeigt auf {commit}.",
    "graph.menu.branchCurrent": "Zeigt auf {commit}. Du bist auf diesem Branch.",
    "graph.menu.headOn": "Du bist auf {branch}.",
    "graph.menu.headDetached": "Losgelöst bei {commit}: Beim Committen bewegt sich kein Branch mit.",
    "graph.menu.dropHint": "Was soll beim Ablegen passieren?",

    // Drag and Drop
    "graph.drag.hint": "Leg es auf einem Commit oder Branch ab",
    "graph.drag.notHere": "Hier gibt es nichts zu tun",
    "graph.drag.choices.one": "1 Möglichkeit: loslassen zum Auswählen",
    "graph.drag.choices.other": "{count} Möglichkeiten: loslassen zum Auswählen",

    // Rund um den Graph
    "graph.toolbar.commits.one": "1 Commit",
    "graph.toolbar.commits.other": "{count} Commits",
    "graph.hint":
        "Tipp auf einen Commit, ein Label oder deine Änderungen für Aktionen. Zieh HEAD oder einen Branch auf einen Commit, um ihn zu bewegen.",
    "graph.hintLocked":
        "Tipp auf einen Commit oder ein Label, um zu sehen, was es ist. Aktionen im Graph sind in dieser Sitzung ausgeschaltet.",
    "graph.tabNews": "Im Graph gibt es eine neue Änderung",
    "graph.emptyCommitHint": "Leg eine Datei an und stage sie mit git add: Dein nächster Commit erscheint dann hier.",
};

export default graph;
