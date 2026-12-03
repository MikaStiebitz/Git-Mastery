const terminal = {
    // Terminal
    "terminal.welcome": "Willkommen im Git Terminal Simulator!",
    "terminal.levelStarted": "Level {level} von {stage} gestartet. Gib 'help' ein für Hilfe.",
    "terminal.playgroundMode":
        "Playground-Modus aktiviert. Experimentiere frei mit Git-Befehlen. Gib 'help' ein für Hilfe.",
    "terminal.levelCompleted":
        "Level abgeschlossen! 🎉 Tippe 'next' ein oder klicke auf 'Nächstes Level', um fortzufahren.",
    "terminal.enterCommand": "Gib einen Befehl ein...",
    "terminal.help": "Hilfe",
    "terminal.typeNext": "Tippe 'next' ein oder klicke auf 'Nächstes Level', um fortzufahren.",
    "terminal.fileSaved": "Datei gespeichert: {path}",
    "terminal.fileRemoved": "Datei gelöscht: {path}",
    "terminal.levelReset": "Level zurückgesetzt.",
    "terminal.progressReset": "Fortschritt zurückgesetzt.",
    "terminal.allLevelsCompleted": "Gratulation! Du hast alle verfügbaren Level abgeschlossen!",
    "terminal.difficultyCompleted": "🎉 Gratulation! Du hast alle Level dieser Schwierigkeit abgeschlossen!",
    "terminal.githubStar": "Falls dir das Projekt gefällt, lass gerne einen Star auf GitHub da:",
    "terminal.githubLink": "https://github.com/MikaStiebitz/Git-Mastery",
    "terminal.redirectingHome": "Leite zur Startseite weiter...",

    // File Editor
    "editor.fileContent": "Dateiinhalt",
    "editor.unsaved": "Ungespeichert",
    "editor.cancel": "Abbrechen",
    "editor.save": "Speichern",
    "editor.escToCancel": "Drücke ESC zum Abbrechen, CTRL+Enter zum Speichern",
    "editor.unsavedChanges": "Du hast ungespeicherte Änderungen. Möchtest du wirklich abbrechen?",

    // Hunk picker (git add -p, git reset -p, git restore -p)
    "patch.title.add": "Hunks stagen",
    "patch.title.reset": "Hunks unstagen",
    "patch.title.restore": "Hunks verwerfen",
    "patch.intro.add":
        "Wähle die Änderungen, die in deinen nächsten Commit kommen. Was du überspringst, bleibt ungestaged in deinem Arbeitsverzeichnis.",
    "patch.intro.reset":
        "Wähle die gestagten Änderungen, die wieder aus dem Staging-Bereich sollen. Deine Dateien bleiben genau, wie sie sind.",
    "patch.intro.restore":
        "Wähle die Änderungen, die du wegwirfst. Verworfene Änderungen sind endgültig weg: Git hat sie nie gespeichert.",
    "patch.use.add": "Stagen",
    "patch.use.reset": "Unstagen",
    "patch.use.restore": "Verwerfen",
    "patch.apply.add": "Auswahl stagen",
    "patch.apply.reset": "Auswahl unstagen",
    "patch.apply.restore": "Auswahl verwerfen",
    "patch.skip": "Überspringen",
    "patch.split": "Teilen",
    "patch.join": "Zusammenfügen",
    "patch.part": "Teil {n} von {total}",
    "patch.all": "Alle",
    "patch.none": "Keine",
    "patch.newFile": "neue Datei",
    "patch.deletedFile": "gelöscht",
    "patch.emptyAdded": "Leere neue Datei",
    "patch.emptyDeleted": "Leere Datei, gelöscht",
    "patch.summary": "Ausgewählte Hunks: {selected} von {total}",
    "patch.cancel": "Abbrechen",
    "patch.keyboard": "Tasten wie in Gits Prompt:",
    "patch.hunkLabel": "Hunk {n} von {total} in {file}",
    "patch.decision": "Entscheidung",

    // Conflict editor (conflicted files, git mergetool)
    "conflict.label": "Konflikt {n} von {total}",
    "conflict.ours": "Unsere (ours)",
    "conflict.theirs": "Ihre (theirs)",
    "conflict.base": "Gemeinsamer Vorfahre",
    "conflict.useOurs": "Unsere nehmen",
    "conflict.useTheirs": "Ihre nehmen",
    "conflict.useBoth": "Beide nehmen",
    "conflict.resolved.ours": "Unsere genommen",
    "conflict.resolved.theirs": "Ihre genommen",
    "conflict.resolved.both": "Beide genommen",
    "conflict.change": "Ändern",
    "conflict.removed": "Hier bleibt nichts: Diese Zeilen werden entfernt.",
    "conflict.emptySide": "Nichts: Diese Seite hat die Zeilen entfernt.",
    "conflict.open": "{count} offen",
    "conflict.allResolved": "Alles gelöst",
    "conflict.intro":
        "Git konnte diese Änderungen nicht allein zusammenführen. Entscheide bei jedem Konflikt, welche Version bleibt: unsere (ours) ist der Stand von HEAD, ihre (theirs) die Änderung, die hereinkommt.",
    "conflict.introMergetool":
        "Löse jeden Konflikt. Beim Speichern wird die Datei als gelöst markiert, genau wie mit git add.",
    "conflict.views": "Ansicht",
    "conflict.viewResolve": "Konflikte",
    "conflict.viewText": "Text",
    "conflict.noneLeft": "In dieser Datei sind keine Konfliktmarker mehr.",
    "conflict.resolveToContinue": "Löse jeden Konflikt, um weiterzumachen ({resolved} von {total} erledigt).",
    "conflict.progress": "Gelöste Konflikte: {resolved} von {total}",
    "conflict.mergetoolStages": "Alles gelöst. Beim Speichern wird die Datei für dich gestaged.",
    "conflict.nextStep": "Alles gelöst. Speichere und markiere die Datei dann als gelöst:",
    "conflict.saveResolved": "Speichern und als gelöst markieren",

    // Commit Dialog
    "commit.title": "Änderungen committen",
    "commit.placeholder": "Gib eine Commit-Nachricht ein, die deine Änderungen beschreibt...",
    "commit.tip":
        "Die erste Zeile sollte eine kurze Zusammenfassung sein. Füge eine Leerzeile ein und dann Details, falls nötig.",
    "commit.button": "Änderungen committen",
    "terminal.showHelp": "Hilfe anzeigen",
    "terminal.status.staged": "gestaged",
    "terminal.status.modified": "geändert",
    "terminal.status.untracked": "unverfolgt",
    "terminal.status.ahead": "Commits zum Pushen",
    "terminal.status.behind": "Commits zum Pullen",
    "terminal.status.clean": "sauber",
    "terminal.status.noRepo": "kein Repository",
};

export default terminal;
