const levels = {
    // Level Page

    "level.gitTerminal": "Git Terminal",
    "level.currentChallenge": "Aktuelle Herausforderung",
    "level.objectives": "Ziele:",
    "level.showHints": "Hinweise anzeigen",
    "level.hideHints": "Hinweise ausblenden",
    "level.nextLevel": "Nächstes Level",
    "level.filesToEdit": "Dateien zum Bearbeiten:",
    "level.workingTreeClean": "Working tree clean",
    "level.staged": "staged",
    "level.modified": "modified",
    "level.untracked": "untracked",
    "level.deleted": "gelöscht",
    "level.gitNotInitialized": "Git ist noch nicht initialisiert",
    "level.branch": "Branch",
    "level.gitStatus": "Git Status",
    "level.advancedOptions": "Erweiterte Optionen anzeigen",
    "level.hideAdvancedOptions": "Erweiterte Optionen ausblenden",
    "level.resetLevel": "Level zurücksetzen",
    "level.resetAllProgress": "Gesamten Fortschritt zurücksetzen",
    "level.resetConfirm": "Möchtest du wirklich deinen gesamten Fortschritt zurücksetzen?",
    "level.resetOptions": "Reset-Optionen",
    "level.resetDescription": "Wähle aus, was du zurücksetzen möchtest:",
    "level.resetAllConfirm":
        "Möchtest du wirklich ALL deinen Fortschritt zurücksetzen? Das kann nicht rückgängig gemacht werden!",
    "level.level": "Level",
    "level.levelCompleted": "Level abgeschlossen!",
    "level.realWorldContext": "Kontext in der echten Welt",
    "level.task": "Deine Aufgabe",
    "level.startCoding": "Mit dem Coding beginnen",
    "level.storyButton": "Story anzeigen",
    "level.advancedModeOn": "Fortgeschrittenen-Modus (An)",
    "level.advancedModeOff": "Fortgeschrittenen-Modus (Aus)",
    "level.notFound": "Level nicht gefunden",
    "level.techModeOn": "Fokus auf Befehle (Tech-Modus)",
    "level.storyModeOn": "Story-Kontext anzeigen (Story-Modus)",
    "level.techModeDescription":
        "Der technische Modus konzentriert sich auf Git-Befehle ohne Geschichten oder Kontext für ein schnelleres, direkteres Erlebnis.",
    "level.storyModeDescription":
        "Der Story-Modus bietet Kontext aus der realen Welt und Erklärungen, um zu verstehen, warum und wie Git-Befehle verwendet werden.",
    "level.editFile": "Datei bearbeiten",
    "level.deleteFile": "Datei löschen",
    "level.confirmDelete": "Möchten Sie {file} wirklich löschen?",
    "level.hints": "Hinweise",
    "level.tab.challenge": "Aufgabe",
    "level.tab.graph": "Git-Graph",
    "level.tab.log": "Protokoll",

    // Level Visualizer (interaktiver Commit-Graph)
    "visualizer.emptyTitle": "Deine Git-Geschichte beginnt hier",
    "visualizer.emptyInitHint": "Initialisiere ein Repository mit `git init` und dein Commit-Graph wächst genau hier.",
    "visualizer.emptyCommitHint": "Erstelle deinen ersten Commit und sieh zu, wie dein visueller Pfad hier erscheint.",
    "visualizer.branchFilterHint": "Klicke, um die Historie dieses Branches hervorzuheben",
    "visualizer.zoomIn": "Hineinzoomen",
    "visualizer.zoomOut": "Herauszoomen",
    "visualizer.fit": "Einpassen",
    "visualizer.mergeCommit": "Merge",
    "visualizer.close": "Schließen",
    "visualizer.interactHint":
        "Tippe auf einen Commit für Details · tippe auf einen Branch, um seinen Pfad hervorzuheben",

    // Visual mode: Git commands as playable cards on a board (Oh My Git! style)
    "visual.modeLabel": "Spielen mit",
    "visual.modeTerminal": "Terminal",
    "visual.modeVisual": "Visuell",
    "visual.modeHint": "Befehlskarten auf einem visuellen Spielbrett spielen statt tippen",
    "visual.boardLabel": "Visuelles Spielbrett",
    "visual.idleHint": "Tippe eine Karte an – oder zieh sie auf eine Datei, einen Branch oder einen Commit.",
    "visual.cancel": "Karte zurücklegen",
    "visual.play": "Spielen",
    "visual.pickThis": "Karte hier ausspielen",
    "visual.allFiles": "Alle Dateien (.)",
    "visual.workingDir": "Arbeitsverzeichnis",
    "visual.staging": "Staging-Bereich",
    "visual.nothingStaged": "Noch nichts gestaged",
    "visual.noFiles": "Keine Dateien",
    "visual.handTitle": "Deine Karten",
    "visual.deckTitle": "Alle Karten",
    "visual.showDeck": "Alle Karten zeigen",
    "visual.showHand": "Nur Level-Karten",
    "visual.lastCommand": "Letzter Befehl",
    "visual.logEmpty": "Jede gespielte Karte zeigt hier ihren echten Git-Befehl.",
    "visual.suggestions": "Vorschläge:",
    "visual.slot.file": "Wähle eine Datei",
    "visual.slot.files": "Wähle eine Datei – oder alle",
    "visual.slot.branch": "Wähle einen Branch im Graphen",
    "visual.slot.commit": "Wähle einen Commit im Graphen",
    "visual.slot.ref": "Wähle einen Branch oder Commit im Graphen",
    "visual.slot.dir": "Welcher Ordner?",
    "visual.slot.name": "Name des neuen Branches",
    "visual.slot.message": "Schreib die Nachricht",
    "visual.slot.tag": "Name des Tags",
    "visual.slot.url": "Repository-URL",
    "visual.slot.remote": "Name des Remotes",
    "visual.slot.path": "Neuer Name oder Pfad",
    "visual.slot.pattern": "Gesuchter Text",
    "visual.slot.author": "Gesuchte Person",
    "visual.group.basics": "Grundlagen",
    "visual.group.branches": "Branches",
    "visual.group.undo": "Rückgängig & Stash",
    "visual.group.history": "Historie & Tags",
    "visual.group.remote": "Remotes",

    // Visual mode card descriptions, one per card in src/lib/visualCards.ts
    "visual.card.init": "Macht diesen Ordner zum Repository",
    "visual.card.status": "Zeigt Änderungen und Gestagtes",
    "visual.card.add": "Datei für den nächsten Commit vormerken",
    "visual.card.commit": "Gestagte Änderungen als Commit sichern",
    "visual.card.commit-all": "Getrackte Änderungen stagen und committen",
    "visual.card.commit-amend": "Änderungen in den letzten Commit einbauen",
    "visual.card.diff": "Ungestagte Änderungen, Zeile für Zeile",
    "visual.card.diff-staged": "Was der nächste Commit enthalten wird",
    "visual.card.mv": "Getrackte Datei umbenennen oder verschieben",
    "visual.card.rm": "Datei löschen und Löschung stagen",
    "visual.card.restore": "Ungestagte Änderungen einer Datei verwerfen",
    "visual.card.restore-staged": "Datei aus dem Staging-Bereich nehmen",
    "visual.card.branch-list": "Alle Branches auflisten",
    "visual.card.branch-create": "Branch an der aktuellen Stelle anlegen",
    "visual.card.branch-at": "Branch an einem beliebigen Commit anlegen",
    "visual.card.branch-delete": "Gemergten Branch löschen",
    "visual.card.branch-force-delete": "Branch erzwungen löschen, gemergt oder nicht",
    "visual.card.switch": "HEAD auf einen anderen Branch setzen",
    "visual.card.switch-create": "Branch anlegen und hinwechseln",
    "visual.card.checkout": "Zu einem Branch oder Commit wechseln",
    "visual.card.checkout-create": "Branch anlegen und auschecken",
    "visual.card.merge": "Anderen Branch in diesen holen",
    "visual.card.merge-abort": "Merge mit Konflikten abbrechen",
    "visual.card.rebase": "Deine Commits auf anderem Branch neu abspielen",
    "visual.card.rebase-onto": "Einen Branch auf einen anderen rebasen",
    "visual.card.rebase-interactive": "Commits nach einem Commit umschreiben",
    "visual.card.rebase-abort": "Laufenden Rebase abbrechen",
    "visual.card.cherry-pick": "Einen Commit auf diesen Branch kopieren",
    "visual.card.reset-soft": "Branch zurücksetzen, Änderungen bleiben gestagt",
    "visual.card.reset": "Branch zurücksetzen, Änderungen bleiben ungestagt",
    "visual.card.reset-hard": "Branch zurücksetzen, Änderungen verwerfen",
    "visual.card.revert": "Neuer Commit, der einen anderen rückgängig macht",
    "visual.card.reflog": "Überall, wo HEAD schon war",
    "visual.card.stash": "Halbfertige Arbeit beiseitelegen",
    "visual.card.stash-pop": "Beiseitegelegte Arbeit zurückholen",
    "visual.card.stash-apply": "Stash anwenden und behalten",
    "visual.card.stash-list": "Alles Beiseitegelegte auflisten",
    "visual.card.log": "Commit-Historie lesen",
    "visual.card.log-oneline": "Historie, eine Zeile pro Commit",
    "visual.card.log-author": "Commits einer bestimmten Person",
    "visual.card.log-grep": "Commits, deren Nachricht ein Wort enthält",
    "visual.card.log-pickaxe": "Commits, die einen Text hinzufügten oder entfernten",
    "visual.card.show": "Alles über einen Commit",
    "visual.card.blame": "Wer jede Zeile zuletzt geändert hat",
    "visual.card.tag-list": "Alle Tags auflisten",
    "visual.card.tag": "Dem aktuellen Commit einen Namen geben",
    "visual.card.tag-annotated": "Tag mit Nachricht, für Releases",
    "visual.card.bisect-start": "Jagd auf den fehlerhaften Commit starten",
    "visual.card.bisect-bad": "Diesen Commit als kaputt markieren",
    "visual.card.bisect-good": "Diesen Commit als funktionierend markieren",
    "visual.card.bisect-reset": "Suche beenden und zurückkehren",
    "visual.card.clone": "Entferntes Repository kopieren",
    "visual.card.cd": "In einen Ordner wechseln",
    "visual.card.remote-add": "Entferntes Repository verbinden",
    "visual.card.push": "Commits zum Remote hochladen",
    "visual.card.push-branch": "Einen Branch zu origin hochladen",
    "visual.card.push-upstream": "Branch veröffentlichen und verfolgen",
    "visual.card.push-tags": "Deine Tags hochladen",
    "visual.card.pull": "Remote-Commits holen und mergen",
    "visual.card.pull-branch": "Einen Branch von origin pullen",
    "visual.nextGoal": "Nächstes Ziel",
    "visual.conflict": "Konflikt",
    "visual.conflictState": "Merge-Konflikt",
    "visual.repoState": "Zustand des Repositorys",
    "visual.elsewhere": "Remote und Stash",
    "visual.incoming": "Eingehend von {remote}",
    "visual.stashTitle": "Stash",
    "visual.cardDone": "gespielt",
    "visual.cardNext": "als Nächstes spielen",
    "visual.card.edit": "Datei im Editor öffnen",
    "visualizer.tag": "Tag",

    // Level Content - Intro Stage
    "intro.name": "Einführung in Git",
    "intro.description": "Lerne die Grundlagen von Git",

    "intro.level1.name": "Git initialisieren",
    "intro.level1.description": "Erstelle ein neues Git-Repository",
    "intro.level1.objective1": "Initialisiere ein neues Repository",
    "intro.level1.hint1": "Verwende den Befehl `git init`",
    "intro.level1.hint2":
        "Das erzeugt einen versteckten .git-Ordner — dieser Ordner *ist* das Repository, dort liegt jede Version",
    "intro.level1.requirement1.description": "Initialisiere ein Git-Repository",
    "intro.level1.requirement1.success": "Gut gemacht! Du hast ein Git-Repository erstellt.",
    "intro.level1.story.title": "Willkommen im Team",
    "intro.level1.story.narrative":
        "Herzlich willkommen in deinem neuen Job als Entwickler bei TechStart! Ich bin Alex, dein Team-Lead.\n\nBevor wir den ersten Befehl tippen: Was ist Git eigentlich, und warum besteht jedes Team darauf?\n\nStell dir vor, wir bearbeiten heute beide dieselbe Datei. Du schickst mir `login-final.js`, ich schicke `login-final-v2.js` zurück — und am Freitag weiß niemand mehr, welche Version funktioniert. Oder wie die Datei am Montag aussah, als sie es noch tat.\n\nGit ist ein Versionskontrollsystem und löst genau das. Es speichert die vollständige Historie deines Projekts: jede Änderung, wer sie gemacht hat, und einen Weg zurück zu jedem früheren Stand. Außerdem können mehrere Leute am selben Code arbeiten, ohne sich gegenseitig zu überschreiben.\n\nDiese Historie liegt in einem Repository — deinem normalen Projektordner plus einem versteckten `.git`-Ordner, in dem jede Version aufbewahrt wird. Eines anzulegen kostet einen einzigen Befehl: `git init`.",
    "intro.level1.story.realWorldContext":
        'Git ist der Standard für Versionskontrolle: praktisch jedes Software-Team nutzt es, und es ist das erste Tool, das bei einem neuen Projekt eingerichtet wird. Ohne Git bleibt die Frage "wer hat das wann und warum geändert?" unbeantwortet.',
    "intro.level1.story.taskIntroduction": "Lass uns ein neues Repository für dein Projekt erstellen.",

    "intro.level2.name": "Repository Status",
    "intro.level2.description": "Überprüfe den Status deines Repositories",
    "intro.level2.objective1": "Zeige den Status deines Repositories an",
    "intro.level2.hint1": "Verwende den Befehl `git status`",
    "intro.level2.hint2": "Dieser Befehl zeigt dir den aktuellen Status deines Repositories",
    "intro.level2.requirement1.description": "Zeige den Status des Repositories",
    "intro.level2.requirement1.success": "Perfekt! Du kannst nun den Status deines Repositories sehen.",
    "intro.level2.story.title": "Was ist los in deinem Repo?",
    "intro.level2.story.narrative":
        'Großartig! Du hast dein erstes Git-Repository erstellt. Das versteckte .git-Verzeichnis enthält nun alle Informationen, die Git braucht.\n\nAlex schaut vorbei: "Super! Als nächstes solltest du dir anschauen, was in deinem Repository passiert. Mit `git status` kannst du jederzeit den aktuellen Zustand überprüfen."',
    "intro.level2.story.realWorldContext":
        "Entwickler führen `git status` mehrmals täglich aus, um zu sehen, welche Dateien geändert wurden und welche für den nächsten Commit bereit sind.",
    "intro.level2.story.taskIntroduction": "Überprüfe den Status deines Repositories mit `git status`.",

    "intro.level3.name": "Repositories klonen",
    "intro.level3.description": "Lerne, bestehende Repositories zu klonen",
    "intro.level3.objective1": "Klone ein Remote-Repository",
    "intro.level3.objective2": "Navigiere in das geklonte Repository",
    "intro.level3.hint1":
        "Nutze `git clone` gefolgt von einer echten Adresse, z. B. `git clone https://github.com/octocat/Hello-World.git`",
    "intro.level3.hint2": "Nach dem Klonen verwende `cd`, um in den Repository-Ordner zu navigieren",
    "intro.level3.hint3":
        "Es muss eine echte Adresse sein wie https://github.com/user/repo.git — ein Platzhalter in spitzen Klammern wird abgelehnt",
    "intro.level3.requirement1.description": "Klone ein Remote-Repository",
    "intro.level3.requirement1.success": "Großartig! Du hast das Repository geklont.",
    "intro.level3.requirement2.description": "Navigiere mit cd in das geklonte Repository",
    "intro.level3.requirement2.success": "Perfekt! Du bist jetzt im geklonten Repository.",
    "intro.level3.story.title": "Einem existierenden Projekt beitreten",
    "intro.level3.story.narrative":
        'Deine erste Woche bei TechStart läuft großartig! Alex ruft dich mit aufregenden Neuigkeiten.\n\n"Wir haben ein Team-Projekt, bei dem wir deine Hilfe brauchen", sagt er. "Die Codebasis ist bereits auf unserem Git-Server. Du musst sie auf deinen lokalen Rechner klonen, um damit arbeiten zu können."\n\nEr erklärt: "Wenn du einem existierenden Projekt beitrittst, fängst du nicht bei Null an. Stattdessen klonst du das Remote-Repository, was eine vollständige Kopie auf deinem Rechner erstellt - inklusive des gesamten Codes, der Historie und aller Branches."\n\n"Stell es dir vor wie ein Buch aus der Bibliothek auszuleihen, nur dass du auch noch alle Bibliotheksaufzeichnungen dazu bekommst! Nutze `git clone` gefolgt von der Repository-Adresse — zum Beispiel `git clone https://github.com/octocat/Hello-World.git`."\n\n"Noch etwas zu diesen Anleitungen: Alles in spitzen Klammern ist ein Platzhalter. Ersetze ihn samt Klammern — Git hat keine Ahnung, was `<repository-url>` bedeuten soll."\n\n"Sobald geklont, kannst du mit `cd <ordner-name>` in den Projekt-Ordner wechseln und sofort mit der Arbeit beginnen. Die gesamte Projekthistorie und alle Änderungen stehen dir zur Verfügung."',
    "intro.level3.story.realWorldContext":
        "Das Klonen ist die Art und Weise, wie Entwickler existierenden Projekten beitreten. Ob beim Beitragen zu Open Source oder beim Eintritt in ein neues Team, git clone ist typischerweise der erste Befehl, den du ausführst.",
    "intro.level3.story.taskIntroduction":
        "Klone ein Repository und navigiere hinein, um mit der Arbeit am Projekt zu beginnen.",

    // Level Content - Files Stage
    "files.name": "Dateioperationen",
    "files.description": "Lerne, wie du Dateien mit Git verwaltest",

    "files.level1.name": "Änderungen stagen",
    "files.level1.description": "Füge Dateien zur Staging-Area hinzu",
    "files.level1.objective1": "Füge alle Dateien zur Staging-Area hinzu",
    "files.level1.hint1": "Verwende den Befehl `git add .`",
    "files.level1.hint2": "Der Punkt steht für 'alle Dateien im aktuellen Verzeichnis'",
    "files.level1.requirement1.description": "Füge alle Dateien zum Staging-Bereich hinzu",
    "files.level1.requirement1.success": "Großartig! Du hast alle Dateien zur Staging-Area hinzugefügt.",
    "files.level1.story.title": "Code-Änderungen vorbereiten",
    "files.level1.story.narrative":
        '"Hey!" ruft Sarah, deine Kollegin. "Zeit zu lernen, wie Git deine Arbeit wirklich speichert — denn eine Datei zu bearbeiten reicht nicht."\n\nSie malt drei Kästen aufs Whiteboard:\n\n1. **Dein Ordner** — hier bearbeitest du Dateien. Git schaut zu, speichert aber von sich aus nichts.\n2. **Die Staging-Area** — die Liste der Änderungen, die in deine nächste Speicherung sollen.\n3. **Das Repository** — die dauerhafte Historie aller Speicherungen.\n\n"Ein Commit speichert immer nur, was in der Staging-Area liegt", sagt sie. "Genau deshalb kannst du nicht einfach committen, nachdem du etwas geändert hast: Git nimmt nicht an, dass alle deine Änderungen zusammengehören. Das entscheidest du. `git add <datei>` legt eine Änderung ins Staging, `git add .` nimmt alles im aktuellen Ordner."',
    "files.level1.story.realWorldContext":
        "Staging ist der Schritt, den Anfänger überspringen und erfahrene Entwickler bewusst nutzen. Zwei unabhängige Dinge behoben? Staged und committed sie getrennt — dann bleibt die Historie lesbar, und jede Änderung lässt sich später einzeln zurücknehmen.",
    "files.level1.story.taskIntroduction": "Füge alle Dateien zur Staging-Area hinzu mit `git add .`.",

    "files.level2.name": "Änderungen committen",
    "files.level2.description": "Erstelle einen Commit mit deinen Änderungen",
    "files.level2.objective1": "Erstelle einen Commit mit einer Nachricht",
    "files.level2.hint1": "Verwende den Befehl `git commit -m 'Deine Nachricht'`",
    "files.level2.hint2": "Die Nachricht sollte die Änderungen beschreiben",
    "files.level2.requirement1.description": "Erstelle einen Commit mit einer Nachricht",
    "files.level2.requirement1.success": "Ausgezeichnet! Du hast erfolgreich einen Commit erstellt.",
    "files.level2.story.title": "Dein erster Commit",
    "files.level2.story.narrative":
        '"Super gemacht!" sagt Alex, als er deine Fortschritte sieht. "Deine Änderungen sind gestaged. Jetzt machen wir sie dauerhaft."\n\nEr erklärt: "`git commit` nimmt alles aus der Staging-Area und schreibt es als einen Snapshot in die Historie — mit deinem Namen, der Zeit und einer Nachricht. Danach ist die Staging-Area wieder leer, bereit für die nächste Runde."\n\n"Zwei Dinge solltest du wissen. Ein Commit ohne gestagete Änderungen tut gar nichts — Git sagt dir dann, dass es nichts zu committen gibt, und fast immer fehlt ein `git add`. Und die Nachricht ist keine Bürokratie: `-m \"...\"` ist der Weg, auf dem die nächste Person — meist du selbst in drei Monaten — erfährt, warum diese Änderung existiert."',
    "files.level2.story.realWorldContext":
        "Gute Commit-Nachrichten sind in Entwicklerteams extrem wichtig. Sie helfen allen zu verstehen, warum eine Änderung gemacht wurde, nicht nur was geändert wurde.",
    "files.level2.story.taskIntroduction": "Erstelle deinen ersten Commit mit einer aussagekräftigen Nachricht.",

    "files.level3.name": "Dateien entfernen",
    "files.level3.description": "Lerne, wie man Dateien aus Git entfernt",
    "files.level3.objective1": "Entferne eine Datei sowohl aus dem Arbeitsverzeichnis als auch aus dem Index",
    "files.level3.hint1": "Verwende den Befehl `git rm <Datei>`",
    "files.level3.hint2": "Dies entfernt die Datei aus Git und löscht sie auch aus deinem Arbeitsverzeichnis",
    "files.level3.requirement1.description": "Entferne eine Datei mit Git",
    "files.level3.requirement1.success":
        "Gut gemacht! Du hast die Datei aus Git und deinem Arbeitsverzeichnis entfernt.",
    "files.level3.story.title": "Aufräumen",
    "files.level3.story.narrative":
        '"Ich sehe, du machst gute Fortschritte", sagt Alex, während er deine Arbeit überprüft. "Aber ich bemerke, dass es einige temporäre Dateien oder Entwürfe gibt, die wir nicht mehr brauchen. Wir sollten das Repository aufräumen."\n\nEr erklärt: "Wenn du Dateien entfernen möchtest, die von Git verfolgt werden, solltest du \'git rm\' verwenden, anstatt sie manuell zu löschen. So wird sichergestellt, dass Git die Löschung richtig verfolgt."',
    "files.level3.story.realWorldContext":
        "Repositories sauber zu halten, indem unnötige Dateien entfernt werden, ist eine bewährte Methode. Der Befehl git rm stellt sicher, dass Git die Dateientfernung verfolgt.",
    "files.level3.story.taskIntroduction": "Entferne die unnötige Datei aus dem Repository mit git rm.",

    // Level Content - Branches Stage
    "branches.name": "Arbeiten mit Branches",
    "branches.description": "Lerne, wie du mit Branches arbeitest",

    "branches.level1.name": "Branches anzeigen",
    "branches.level1.description": "Zeige alle Branches in deinem Repository",
    "branches.level1.objective1": "Zeige alle vorhandenen Branches an",
    "branches.level1.hint1": "Verwende den Befehl `git branch`",
    "branches.level1.hint2": "Dies zeigt dir alle lokalen Branches an",
    "branches.level1.requirement1.description": "Zeige alle Branches an",
    "branches.level1.requirement1.success": "Sehr gut! Du kannst nun alle Branches in deinem Repository sehen.",
    "branches.level1.story.title": "Verzweigungen im Code",
    "branches.level1.story.narrative":
        '"Zeit für etwas Fortgeschritteneres", sagt Alex und zeichnet einen Baum mit Zweigen auf ein Whiteboard. "Diese Zweige sind wie Git-Branches. Sie erlauben dir, an verschiedenen Versionen deines Codes gleichzeitig zu arbeiten."\n\nEr erklärt weiter: "Derzeit arbeitest du auf dem \'main\'-Branch. Lass uns zuerst überprüfen, welche Branches wir haben."',
    "branches.level1.story.realWorldContext":
        "Branches sind ein fundamentales Konzept in Git. Sie ermöglichen parallele Entwicklung, Feature-Isolation und experimentelles Arbeiten ohne den Hauptcode zu beeinträchtigen.",
    "branches.level1.story.taskIntroduction": "Zeige dir alle vorhandenen Branches mit git branch an.",

    "branches.level2.name": "Branch erstellen und wechseln",
    "branches.level2.description": "Erstelle einen neuen Branch und wechsle zu ihm",
    "branches.level2.objective1": "Erstelle einen neuen Branch namens 'feature' und wechsle zu ihm",
    "branches.level2.hint1": "Verwende den Befehl `git switch -c feature`",
    "branches.level2.hint2": "Das -c Flag erstellt einen neuen Branch und wechselt in einem Schritt zu ihm",
    "branches.level2.requirement1.description": "Erstelle einen neuen Branch und wechsle zu ihm mit git switch -c",
    "branches.level2.requirement1.success":
        "Hervorragend! Du hast einen neuen Branch erstellt und zu ihm gewechselt mit dem modernen git switch Befehl.",
    "branches.level2.story.title": "Moderne Branch-Erstellung",
    "branches.level2.story.narrative":
        "\"Perfekt! Jetzt wollen wir ein neues Feature implementieren\", sagt Alex. \"Dafür erstellen wir einen neuen Branch namens 'feature', damit unsere Änderungen den Hauptcode nicht beeinflussen.\"\n\nEr zeigt dir den modernen Ansatz: \"Git hat den 'git switch' Befehl eingeführt, um Branch-Operationen klarer zu machen. Verwende 'git switch -c feature', um den neuen Branch zu erstellen und gleichzeitig zu ihm zu wechseln. Das ist der bevorzugte moderne Weg anstelle des älteren 'git checkout -b'.\"",
    "branches.level2.story.realWorldContext":
        "In professionellen Entwicklungsteams arbeitet man fast nie direkt im main-Branch. Der git switch Befehl, eingeführt in Git 2.23, bietet eine sauberere, intuitivere Art mit Branches zu arbeiten verglichen mit dem älteren checkout Befehl.",
    "branches.level2.story.taskIntroduction":
        "Erstelle einen neuen Branch namens 'feature' und wechsle zu ihm mit git switch -c.",

    "branches.level3.name": "Zwischen Branches wechseln",
    "branches.level3.description": "Wechsle zwischen bestehenden Branches",
    "branches.level3.objective1": "Wechsle zwischen Branches",
    "branches.level3.hint1": "Verwende den Befehl `git switch <branch>`",
    "branches.level3.hint2": "Dies wechselt zu einem bestehenden Branch",
    "branches.level3.requirement1.description": "Wechsle zu einem anderen Branch mit git switch",
    "branches.level3.requirement1.success": "Großartig! Du hast zwischen Branches gewechselt mit git switch.",
    "branches.level3.story.title": "Branch-Navigation",
    "branches.level3.story.narrative":
        '"Jetzt da du weißt, wie man Branches erstellt, lass uns das Wechseln zwischen ihnen üben", sagt Sarah. "Das ist etwas, was du ständig in der echten Entwicklungsarbeit machen wirst."\n\nSie erklärt: "Du kannst zu jedem bestehenden Branch wechseln mit \'git switch <branch-name>\'. Das ist viel klarer als das alte \'git checkout\', welches verwirrend sein konnte, weil es viele verschiedene Dinge getan hat."',
    "branches.level3.story.realWorldContext":
        "Das Wechseln zwischen Branches ist eine der häufigsten Git-Operationen. Der dedizierte git switch Befehl macht die Absicht klar und reduziert Verwirrung verglichen mit dem Mehrzweck-checkout Befehl.",
    "branches.level3.story.taskIntroduction": "Übe das Wechseln zu einem anderen Branch mit git switch.",

    "branches.level4.name": "Branches mit Checkout wechseln",
    "branches.level4.description": "Lerne den klassischen Befehl zum Wechseln von Branches",
    "branches.level4.objective1": "Wechsle zu einem anderen Branch mit dem klassischen Befehl",
    "branches.level4.hint1": "Verwende den Befehl `git checkout <branch-name>`",
    "branches.level4.hint2": "checkout ist der ältere Befehl zum Wechseln von Branches",
    "branches.level4.requirement1.description": "Wechsle zu einem anderen Branch mit git checkout",
    "branches.level4.requirement1.success": "Sehr gut! Du kennst jetzt beide Wege, zwischen Branches zu wechseln.",
    "branches.level4.story.title": "Der klassische Ansatz",
    "branches.level4.story.narrative":
        '"Es ist wichtig, auch git checkout zu kennen", erklärt Alex. "Obwohl git switch der moderne Weg ist, wirst du checkout in älteren Projekten, Tutorials und Dokumentationen oft sehen."\n\nEr fügt hinzu: "checkout kann viele Dinge tun - Branches wechseln, Dateien wiederherstellen, und mehr. Das ist der Grund, warum Git die Befehle switch und restore eingeführt hat - um die Absichten klarer zu machen."',
    "branches.level4.story.realWorldContext":
        "git checkout war jahrelang DER Befehl für Branch-Operationen. Viele Entwickler und Tools verwenden ihn noch. Beide zu kennen macht dich flexibler im Umgang mit verschiedenen Projekten und Teams.",
    "branches.level4.story.taskIntroduction":
        "Wechsle zu einem anderen Branch mit dem klassischen git checkout Befehl.",

    "branches.level5.name": "Branch mit Checkout erstellen",
    "branches.level5.description": "Erstelle einen Branch und wechsle auf die klassische Art dorthin",
    "branches.level5.objective1": "Erstelle einen neuen Branch und wechsle mit git checkout -b dorthin",
    "branches.level5.hint1": "Nutze den Befehl `git checkout -b <neuer-branch-name>`",
    "branches.level5.hint2":
        "-b sagt checkout, dass es den Branch zuerst anlegen soll. Das macht dasselbe wie `git switch -c`",
    "branches.level5.requirement1.description": "Erstelle einen neuen Branch und wechsle mit git checkout -b dorthin",
    "branches.level5.requirement1.success":
        "Perfekt! Jetzt kennst du beide Wege, einen Branch zu erstellen und dorthin zu wechseln.",
    "branches.level5.story.title": "Der klassische Weg",
    "branches.level5.story.narrative":
        '"Noch ein Befehl, der dir überall begegnen wird", sagt Sarah. "Bevor es `git switch` gab, hat jeder Branches mit `git checkout -b` erstellt. Ältere Tutorials, Antworten auf Stack Overflow und viele Kollegen nutzen ihn bis heute."\n\nSie erklärt: "`git checkout -b neuer-name` erstellt den Branch und wechselt dorthin, genau wie `git switch -c neuer-name`. Das -b steht für Branch. Nimm, was dir lieber ist, aber du solltest beide erkennen."',
    "branches.level5.story.realWorldContext":
        "`git checkout -b` gibt es seit den Anfängen von Git, und es funktioniert überall. Seit Git 2.23 erledigt `git switch -c` dasselbe mit einem klareren Namen, denn `git checkout` stellt auch Dateien wieder her, was man leicht verwechselt.",
    "branches.level5.story.taskIntroduction": "Erstelle einen neuen Branch und wechsle mit `git checkout -b` dorthin.",

    // Level Content - Merge Stage
    "merge.name": "Branches zusammenführen",
    "merge.description": "Lerne, wie du Branches zusammenführst",

    "merge.level1.name": "Feature-Branch zusammenführen",
    "merge.level1.description": "Merge einen Feature-Branch in den Development-Branch",
    "merge.level1.objective1": "Führe den 'feature/user-auth' Branch in den 'develop' Branch zusammen",
    "merge.level1.hint1": "Du bist bereits auf dem develop-Branch",
    "merge.level1.hint2": "Verwende `git merge feature/user-auth` um den Feature-Branch zu integrieren",
    "merge.level1.requirement1.description": "Führe den Feature-Branch zusammen",
    "merge.level1.requirement1.success": "Ausgezeichnet! Das Feature wurde in develop integriert.",
    "merge.level1.story.title": "Code-Review und Integration",
    "merge.level1.story.narrative":
        '"Dein Feature ist fertig!", sagt Sarah, die Senior-Entwicklerin. "Aber bevor wir es in main pushen, müssen wir es erst in den develop-Branch mergen und testen."\n\nSie erklärt: "In professionellen Teams mergen wir nie direkt in main. Erst feature → develop für Tests, dann develop → main für Production."',
    "merge.level1.story.realWorldContext":
        "🔍 Best Practice: Pull Requests\n\nIn echten Projekten würdest du jetzt einen Pull Request (PR) oder Merge Request (MR) auf GitHub/GitLab erstellen:\n\n1️⃣ Du pushst deinen Feature-Branch\n\n2️⃣ Du öffnest einen PR: feature/user-auth → develop\n\n3️⃣ Team-Mitglieder reviewen deinen Code\n\n4️⃣ Nach Approval wird der PR gemerged\n\nDas ermöglicht Code-Reviews, Diskussionen und automatische Tests vor dem Merge! 🚀",
    "merge.level1.story.taskIntroduction":
        "Führe den 'feature/user-auth'-Branch in den 'develop'-Branch zusammen (du bist bereits auf develop).",

    "merge.level2.name": "Production Deploy",
    "merge.level2.description": "Merge getesteten Code in den main-Branch",
    "merge.level2.objective1": "Führe den 'develop' Branch in den 'main' Branch zusammen",
    "merge.level2.hint1": "Du bist bereits auf dem main-Branch",
    "merge.level2.hint2": "Verwende `git merge develop` um den getesteten Code zu integrieren",
    "merge.level2.requirement1.description": "Führe develop in main zusammen",
    "merge.level2.requirement1.success": "Perfekt! Der Code ist nun in Production.",
    "merge.level2.story.title": "Production Release",
    "merge.level2.story.narrative":
        '"Super! Das Feature läuft perfekt auf develop und alle Tests sind grün", sagt Sarah. "Jetzt können wir es in main mergen und deployen."\n\nSie betont: "main ist unser Production-Branch. Nur getesteter, stabiler Code kommt hier rein. Deshalb haben wir vorher in develop getestet!"',
    "merge.level2.story.realWorldContext":
        "Git Flow Workflow 🌊\n\n📦 main: Production-ready Code\n\n🔧 develop: Integration und Testing\n\n✨ feature/*: Neue Features\n\nDieser Workflow verhindert, dass ungetesteter Code in Production landet. Viele Teams nutzen zusätzlich auch noch release-Branches!",
    "merge.level2.story.taskIntroduction": "Führe den 'develop'-Branch in den 'main'-Branch zusammen.",

    "merge.level3.name": "Umgang mit Merge-Konflikten",
    "merge.level3.description": "Lerne, wie man mit Konflikten umgeht oder Merges abbricht",
    "merge.level3.objective1": "Brich einen Merge mit Konflikten ab",
    "merge.level3.hint1": "Verwende den Befehl `git merge --abort`",
    "merge.level3.hint2": "Dies stoppt den Merge-Prozess und kehrt zum Zustand vor dem Merge zurück",
    "merge.level3.requirement1.description": "Brich einen Merge mit Konflikten ab",
    "merge.level3.requirement1.success": "Gut gemacht! Du hast den Merge-Vorgang erfolgreich abgebrochen.",
    "merge.level3.story.title": "Wenn Merges schief gehen",
    "merge.level3.story.narrative":
        '"Manchmal laufen Merges nicht wie geplant", warnt Sarah. "Wenn der gleiche Teil einer Datei in beiden Branches unterschiedlich geändert wurde, entsteht ein Merge-Konflikt."\n\nSie erklärt: "Du hast zwei Optionen: Entweder du löst den Konflikt manuell, oder du brichst den Merge mit `git merge --abort` ab und bereitest dich besser vor."',
    "merge.level3.story.realWorldContext":
        "Merge-Konflikte sind ein häufiger Teil der kollaborativen Entwicklung. Zu wissen, wie man mit ihnen umgeht – ob durch Lösung oder vorübergehendes Abbrechen – ist eine wesentliche Fähigkeit.",
    "merge.level3.story.taskIntroduction": "Übe das Abbrechen eines Merge-Vorgangs mit git merge --abort.",

    // Stash Stage
    "stash.name": "Git Stash",
    "stash.description": "Lerne, Änderungen vorübergehend zu speichern",

    "stash.level1.name": "Arbeit Stashen",
    "stash.level1.description": "Lerne Änderungen temporär zu speichern und zwischen Branches zu wechseln",
    "stash.level1.objective1": "Speichere deine Work-in-Progress Änderungen",
    "stash.level1.objective2": "Wechsle zum hotfix Branch um dringende Probleme zu beheben",
    "stash.level1.objective3": "Kehre zum feature Branch zurück um deine Arbeit fortzusetzen",
    "stash.level1.objective4": "Stelle deine gestashten Änderungen wieder her",
    "stash.level1.hint1": "Verwende 'git stash' um deine Änderungen temporär zu speichern",
    "stash.level1.hint2": "Wechsle Branches mit 'git switch <branch-name>' oder 'git checkout <branch-name>'",
    "stash.level1.hint3": "Hole deine Änderungen mit 'git stash pop' zurück",
    "stash.level1.hint4": "Prüfe die Stash-Liste mit 'git stash list'",
    "stash.level1.requirement1.description": "Stashe deine Work-in-Progress Änderungen",
    "stash.level1.requirement1.success": "✅ Super! Deine Änderungen sind sicher gestasht!",
    "stash.level1.requirement2.description": "Wechsle zum hotfix Branch",
    "stash.level1.requirement2.success": "✅ Perfekt! Du bist jetzt auf dem hotfix Branch.",
    "stash.level1.requirement3.description": "Kehre zum feature Branch zurück",
    "stash.level1.requirement3.success": "✅ Gut! Zurück zum feature Branch.",
    "stash.level1.requirement4.description": "Stelle deine gestashten Änderungen wieder her",
    "stash.level1.requirement4.success": "✅ Ausgezeichnet! Deine Änderungen sind wiederhergestellt!",
    "stash.level1.story.title": "Notfall-Unterbrechung",
    "stash.level1.story.narrative":
        'Du bist voll konzentriert an einem neuen Feature. Dein Code ist halb fertig, die Tests sind kaputt, und plötzlich... Slack explodiert! 💥\n\n"DRINGEND: Production ist down! Brauchen SOFORT einen Hotfix!" 🚨\n\nDu kannst dieses Chaos nicht committen, aber du kannst es auch nicht einfach liegen lassen. Was tust du?\n\n**Enter git stash** - dein Notfall-Speicher-Button! 🎯\n\nStell es dir vor wie die Pause-Taste bei einem Videospiel. Deine Arbeit wird an einem speziellen Ort gespeichert, dein Workspace wird sauber, und du kannst die Aufgabe wechseln. Wenn du zurückkommst, drückst du einfach Resume (git stash pop) und machst genau da weiter, wo du aufgehört hast!',
    "stash.level1.story.realWorldContext":
        "In der echten Entwicklung passieren ständig Unterbrechungen. Product Manager brauchen 'schnelle Änderungen', Bugs erscheinen in Production, und Teammates brauchen dringende Code-Reviews. Git stash ist dein Überlebens-Tool für Context-Switching ohne deinen Flow zu verlieren.",
    "stash.level1.story.taskIntroduction":
        "Lass uns den Stash-Workflow üben: Speichere deine Arbeit, erledige den Notfall, dann mach weiter!",

    "stash.level2.name": "Multi-Task Jonglieren",
    "stash.level2.description": "Meistere das Wechseln zwischen mehreren Aufgaben mit Stash",
    "stash.level2.objective1": "Stashe deine aktuelle unfertige Arbeit",
    "stash.level2.objective2": "Wechsle zum main Branch um einen neuen Feature Branch zu erstellen",
    "stash.level2.objective3": "Erstelle einen neuen Feature Branch",
    "stash.level2.objective4": "Kehre zu deinem alten Task Branch zurück",
    "stash.level2.objective5": "Stelle deine gestashte Arbeit wieder her",
    "stash.level2.hint1": "Starte mit dem Stashen: git stash",
    "stash.level2.hint2": "Wechsle zu main: git switch main (oder git checkout main)",
    "stash.level2.hint3":
        "Erstelle neuen Branch: git switch -c feature/new-task (oder git checkout -b feature/new-task)",
    "stash.level2.hint4": "Gehe zurück zum alten Task: git switch feature/old-task",
    "stash.level2.hint5": "Stelle Arbeit wieder her: git stash pop",
    "stash.level2.requirement1.description": "Stashe deine unfertige Arbeit",
    "stash.level2.requirement1.success": "✅ Arbeit gestasht! Bereit zum Task-Wechsel.",
    "stash.level2.requirement2.description": "Wechsle zum main Branch",
    "stash.level2.requirement2.success": "✅ Jetzt auf main Branch.",
    "stash.level2.requirement3.description": "Erstelle feature/new-task Branch",
    "stash.level2.requirement3.success": "✅ Neuer Branch erstellt!",
    "stash.level2.requirement4.description": "Kehre zu feature/old-task zurück",
    "stash.level2.requirement4.success": "✅ Zurück zu deinem alten Task.",
    "stash.level2.requirement5.description": "Stelle deine gestashte Arbeit wieder her",
    "stash.level2.requirement5.success": "✅ Perfekt! Arbeit wiederhergestellt!",
    "stash.level2.story.title": "Multi-Tasking Meister",
    "stash.level2.story.narrative":
        '"Hey, kannst du schnell mal an der neuen Feature-Anfrage arbeiten?", fragt dein Product Owner.\n\nDu sitzt mitten in einer anderen Aufgabe. Früher hättest du alles committen müssen oder die Änderungen verloren.\n\n"Stash ist perfekt dafür", erklärt dein Senior Developer Marc. "Sichere deine aktuelle Arbeit, erstelle einen neuen Branch für die neue Aufgabe, und später holst du die alte Arbeit einfach zurück."',
    "stash.level2.story.realWorldContext":
        "**Stash im Team-Alltag**\n\nDeveloper jonglieren oft mehrere Tasks gleichzeitig:\n\n- Sprint Planning ändert Prioritäten\n- Urgent Bugs unterbrechen Features\n- Code Reviews erfordern Context-Switches\n- Meetings unterbrechen den Flow\n\n**Git Stash macht Context-Switching schmerzlos!**\n\nOhne Stash müsstest du entweder:\n- Unfertigen Code committen (schlecht für die History)\n- Änderungen verwerfen (Arbeit verloren)\n- In einem dreckigen State bleiben (kann nicht wechseln)\n\nMit Stash: Sichere, wechsle, arbeite, kehre zurück - alles sauber! ✨",
    "stash.level2.story.taskIntroduction":
        "Stashe deine Arbeit, wechsle zu main, erstelle einen neuen Branch, kehre zurück zur alten Aufgabe und hole deine Arbeit zurück.",

    "stash.level3.name": "Stash Verwalten",
    "stash.level3.description": "Lerne Stash-Einträge anzuzeigen und zu verwalten",
    "stash.level3.objective1": "Zeige alle gestashten Änderungen an",
    "stash.level3.objective2": "Stelle den neuesten Stash wieder her",
    "stash.level3.hint1": "Verwende 'git stash list' um alle Stashes zu sehen",
    "stash.level3.hint2": "Hole den Stash mit 'git stash pop' zurück",
    "stash.level3.hint3": "Stashes werden wie ein Stack gespeichert (LIFO - Last In, First Out)",
    "stash.level3.requirement1.description": "Liste alle Stash-Einträge auf",
    "stash.level3.requirement1.success": "✅ Stashes angezeigt!",
    "stash.level3.requirement2.description": "Hole den neuesten Stash zurück",
    "stash.level3.requirement2.success": "✅ Stash wiederhergestellt!",
    "stash.level3.story.title": "Stash-Organisation",
    "stash.level3.story.narrative":
        '"Moment, wo habe ich die Änderungen nochmal gestasht?", fragst du dich.\n\n"Verwende `git stash list`", sagt Lisa. "Das zeigt dir alle gespeicherten Stashes. Mit `git stash pop` holst du den neuesten zurück und entfernst ihn aus dem Stash."\n\nSie erklärt weiter: "Es gibt auch `git stash apply` - das wendet den Stash an, aber lässt ihn im Stash. Nützlich wenn du die gleichen Änderungen mehrmals brauchst!"',
    "stash.level3.story.realWorldContext":
        '**Stash Management Commands**\n\n`git stash list` - Zeigt alle Stashes\n\n`git stash pop` - Wendet Stash an und löscht ihn\n\n`git stash apply` - Wendet Stash an, behält ihn\n\n`git stash drop` - Löscht einen Stash\n\n`git stash clear` - Löscht alle Stashes\n\n**Pro Tip**: Du kannst Stashes Namen geben mit `git stash push -m "WIP: Feature X"` - das macht die Liste übersichtlicher!',
    "stash.level3.story.taskIntroduction": "Liste deine Stashes auf und hole den neuesten zurück.",

    // Remote Stage
    "remote.name": "Remote-Repositories",
    "remote.description": "Lerne, mit Remote-Repositories zu arbeiten",

    // Remote Level 1
    "remote.level1.name": "Remotes hinzufügen",
    "remote.level1.description": "Verbinde dich mit einem Remote-Repository",
    "remote.level1.objective1": "Füge ein Remote-Repository hinzu",
    "remote.level1.hint1": "Verwende den Befehl `git remote add <name> <url>`",
    "remote.level1.hint2": "Üblicherweise nennt man sein Haupt-Remote 'origin'",
    "remote.level1.requirement1.description": "Füge ein Remote-Repository hinzu",
    "remote.level1.requirement1.success": "Ausgezeichnet! Du hast ein Remote-Repository hinzugefügt.",
    "remote.level1.story.title": "Repositories verbinden",
    "remote.level1.story.narrative":
        '"Großartige Fortschritte bisher! Jetzt ist es Zeit, dein lokales Repository mit einem Remote-Repository zu verbinden", sagt Alex. "Dies wird es dir ermöglichen, deinen Code mit dem Team zu teilen und effektiv zusammenzuarbeiten."\n\nEr erklärt: "Der erste Schritt ist, eine Verbindung zum Remote-Repository mit \'git remote add\' herzustellen. Dies überträgt noch keinen Code – es erstellt nur die Verbindung."',
    "remote.level1.story.realWorldContext":
        "Remote-Repositories sind zentral für kollaborative Entwicklungs-Workflows. Die meisten Git-basierten Systeme wie GitHub, GitLab und Bitbucket funktionieren, indem sie Remote-Repositories hosten, mit denen sich Teammitglieder verbinden.",
    "remote.level1.story.taskIntroduction": "Füge ein Remote namens 'origin' zu deinem Repository hinzu.",

    // Remote Level 2
    "remote.level2.name": "Commits zum Remote pushen",
    "remote.level2.description": "Lerne, wann und wie du deine Commits hochlädst",
    "remote.level2.objective1": "Pushe deine lokalen Commits zum Remote-Repository",
    "remote.level2.objective2": "Verstehe den Unterschied zwischen lokalem Commit und Remote Push",
    "remote.level2.hint1": "Verwende `git push origin main` um zum main-Branch zu pushen",
    "remote.level2.hint2":
        "WICHTIG: Push erst NACHDEM du einen Commit gemacht hast! Push lädt deine Commits hoch, nicht einzelne Dateien.",
    "remote.level2.hint3": "Tipp: Verwende `git log` um zu sehen, welche Commits du hast",
    "remote.level2.requirement1.description": "Pushe deine Commits zum Remote",
    "remote.level2.requirement1.success": "Perfekt! Deine Commits sind jetzt im Remote-Repository verfügbar.",
    "remote.level2.story.title": "Vom lokalen zum Remote-Repository",
    "remote.level2.story.narrative":
        '"Lass mich dir zeigen, wie der Git-Workflow funktioniert", sagt Alex und zeichnet ein Diagramm:\n\n1️⃣ Du änderst Dateien (Working Directory)\n2️⃣ Du staged sie mit `git add` (Staging Area)\n3️⃣ Du commitest sie mit `git commit` (Lokales Repository)\n4️⃣ Du pushst mit `git push` (Remote Repository)\n\n"Wichtig zu verstehen: git push lädt deine COMMITS hoch, nicht einzelne Dateien! Du musst erst einen Commit machen, bevor du pushen kannst. Deine lokalen Commits existieren nur auf deinem Computer, bis du sie pushst."',
    "remote.level2.story.realWorldContext":
        "Der Unterschied zwischen lokalem und Remote-Repository ist fundamental: Lokale Commits sind nur auf deinem Rechner. Erst durch git push werden sie für dein Team sichtbar. Das bedeutet: Du kannst beliebig viele lokale Commits machen und dann alle auf einmal pushen!",
    "remote.level2.story.taskIntroduction":
        "Du hast bereits einen Commit gemacht. Jetzt pushe diesen Commit zum Remote-Repository mit `git push origin main`.",

    "remote.level3.name": "Feature Branch pushen",
    "remote.level3.description": "Pushe einen Feature Branch zum Remote-Repository",
    "remote.level3.objective1": "Pushe deinen Feature Branch mit allen seinen Commits",
    "remote.level3.hint1": "Verwende `git push origin <branch-name>`",
    "remote.level3.hint2": "Du kannst auch `git push -u origin <branch-name>` verwenden, um das Upstream zu setzen",
    "remote.level3.requirement1.description": "Pushe einen Feature Branch zum Remote",
    "remote.level3.requirement1.success":
        "Ausgezeichnet! Dein Feature Branch ist jetzt im Remote-Repository verfügbar.",
    "remote.level3.story.title": "Features teilen",
    "remote.level3.story.narrative":
        '"Du hast an einem tollen neuen Feature auf einem separaten Branch gearbeitet", sagt Sarah. "Jetzt ist es Zeit, diesen Branch ins Remote-Repository zu pushen, damit andere Teammitglieder deine Arbeit sehen und reviewen können."\n\nSie erklärt: "Wenn du einen Branch zum ersten Mal pushst, solltest du die -u (oder --set-upstream) Option verwenden. Das verknüpft deinen lokalen Branch mit dem Remote-Branch, was zukünftige Pushs und Pulls einfacher macht."',
    "remote.level3.story.realWorldContext":
        "In professionellen Teams werden neue Features typischerweise auf separaten Branches entwickelt und dann zur Review gepusht, bevor sie in den Hauptcode gemerged werden. Das ist ein zentraler Teil des Pull-Request-Workflows.",
    "remote.level3.story.taskIntroduction":
        "Pushe deinen Feature Branch zum Remote-Repository, damit andere ihn sehen können.",

    // Reset Stage
    "reset.name": "Commits zurücknehmen",
    "reset.description": "Lerne, wie du Commits rückgängig machst und in der Historie zurückgehst",

    "reset.level1.name": "Soft Reset - Änderungen behalten",
    "reset.level1.description": "Gehe zu einem früheren Commit zurück, behalte aber deine Änderungen",
    "reset.level1.objective1": "Mache den letzten Commit rückgängig während die Änderungen gestaged bleiben",
    "reset.level1.objective2": "Setze auf HEAD (aktuellen Commit) zurück um das Konzept zu verstehen",
    "reset.level1.objective3": "Setze auf einen spezifischen früheren Commit zurück mit HEAD~n Notation",
    "reset.level1.hint1": "Starte einfach: git reset --soft HEAD~1 (letzten Commit rückgängig machen)",
    "reset.level1.hint2": "Sieh dir zuerst die Commit-Historie an: git log --oneline",
    "reset.level1.hint3": "git reset --soft HEAD behält alles wie es ist (keine Änderung)",
    "reset.level1.hint4": "git reset --soft HEAD~2 geht 2 Commits zurück",
    "reset.level1.hint5": "Dateien bleiben nach --soft reset gestaged - perfekt zum Fixen von Commit-Nachrichten!",
    "reset.level1.hint6": "Verwende git status um zu sehen was nach dem Reset gestaged ist",
    "reset.level1.requirement1.description": "Mache den letzten Commit mit --soft rückgängig",
    "reset.level1.requirement1.success": "✅ Gut! Der Commit ist weg aber Dateien sind noch gestaged!",
    "reset.level1.requirement2.description": "Setze auf HEAD zurück um das Konzept zu verstehen",
    "reset.level1.requirement2.success": "✅ Perfekt! Reset auf HEAD bedeutet 'bleib wo du bist' - keine Änderungen!",
    "reset.level1.requirement3.description": "Setze auf einen früheren Commit zurück mit HEAD~n",
    "reset.level1.requirement3.success": "✅ Ausgezeichnet! Du hast die HEAD~n Notation für Soft Resets gemeistert!",
    "reset.level1.story.title": "Einen Fehler korrigieren",
    "reset.level1.story.narrative":
        '"Oh nein!", ruft Alex aus. "Ich habe gerade gesehen, dass der letzte Commit einen Fehler in der Commit-Nachricht hat und die Config-Datei falsch ist. Zum Glück gibt es git reset --soft!"\n\nEr erklärt: "Mit --soft kannst du zu einem früheren Commit zurückgehen, aber alle deine Änderungen bleiben im Staging-Bereich. Das ist perfekt, wenn du nur die Commit-Nachricht ändern oder Dateien zum Commit hinzufügen/entfernen möchtest."',
    "reset.level1.story.realWorldContext":
        "git reset --soft ist super nützlich, wenn du deinen letzten Commit korrigieren möchtest, ohne die Arbeit zu verlieren. Du kannst die Änderungen bearbeiten und dann erneut committen.",
    "reset.level1.story.taskIntroduction":
        "Verwende git reset --soft HEAD~1, um den letzten Commit rückgängig zu machen, aber die Änderungen zu behalten.",

    "reset.level2.name": "Hard Reset - Alles verwerfen",
    "reset.level2.description": "Gehe zu einem früheren Commit zurück und verwerfe alle Änderungen",
    "reset.level2.objective1": "Verwerfe den letzten buggy Commit komplett",
    "reset.level2.objective2": "Setze auf HEAD zurück um zu verstehen dass es nichts tut",
    "reset.level2.objective3": "Spring mehrere Commits zurück und verwerfe alles",
    "reset.level2.hint1": "⚠️ WARNUNG: --hard ist DESTRUKTIV! Nicht committete Änderungen gehen endgültig verloren!",
    "reset.level2.hint2": "Prüfe zuerst was du verlieren wirst: git log --oneline",
    "reset.level2.hint3": "git reset --hard HEAD~1 entfernt letzten Commit UND alle Änderungen",
    "reset.level2.hint4": "git reset --hard HEAD tut nichts (bereits bei HEAD)",
    "reset.level2.hint5": 'git reset --hard HEAD~2 geht 2 Commits zurück, zu "Add user dashboard"',
    "reset.level2.hint6": "Nach --hard sind Änderungen WEG - keine Staging-Area, kein Working Directory",
    "reset.level2.hint7": "In Notfällen: git reflog kann helfen verlorene Commits wiederherzustellen",
    "reset.level2.requirement1.description": "Verwerfe den letzten Commit komplett mit --hard",
    "reset.level2.requirement1.success":
        "✅ Commit und Änderungen komplett gelöscht! Zurück zu einem sauberen Zustand.",
    "reset.level2.requirement2.description": "Setze auf HEAD zurück (keine Änderung)",
    "reset.level2.requirement2.success": "✅ Richtig! --hard HEAD ändert nichts - du bist bereits dort.",
    "reset.level2.requirement3.description": "Spring mehrere Commits zurück mit HEAD~n",
    "reset.level2.requirement3.success": "✅ Perfekt! Mehrere Commits entfernt, komplett sauberer Zustand!",
    "reset.level2.story.title": "Einen Neuanfang machen",
    "reset.level2.story.narrative":
        '"Manchmal läuft experimenteller Code völlig schief", sagt Alex ernst. "Der letzte Commit hat Bugs eingeführt und die Codebase ist jetzt instabil. Wir müssen komplett zur letzten funktionierenden Version zurück."\n\nEr warnt: "git reset --hard ist wie ein Zurückspulen der Zeit. Es entfernt Commits UND verwirft alle Änderungen im Arbeitsverzeichnis. Verwende es mit Vorsicht!"',
    "reset.level2.story.realWorldContext":
        "--hard reset ist ein mächtiges aber gefährliches Tool. Es wird verwendet, wenn du wirklich einen sauberen Slate brauchst. In Teams solltest du vorsichtig sein mit reset auf gepushten Commits - das kann andere verwirren.",
    "reset.level2.story.taskIntroduction":
        "Verwende git reset --hard HEAD~1, um zum vorherigen Commit zurückzukehren und alles zu verwerfen.",

    "reset.level3.name": "Reset zu einem spezifischen Commit",
    "reset.level3.description": "Gehe zu einem spezifischen Commit in der History zurück",
    "reset.level3.objective1": "Zeige die Commit-Historie an und identifiziere den guten Commit",
    "reset.level3.objective2": "Setze zu einem spezifischen Commit mit seinem Hash zurück",
    "reset.level3.hint1": "Verwende `git log --oneline` um Commits und ihre Hashes zu sehen",
    "reset.level3.hint2": "Dann verwende `git reset --soft HEAD~2`, um zwei Commits zurückzugehen",
    "reset.level3.hint3": "Du kannst auch einen Commit-Hash verwenden: git reset --soft abc1234",
    "reset.level3.hint4": "Suche nach 'Good version with styling' in der Historie",
    "reset.level3.hint5": "Tipp: Es ist wahrscheinlich bei HEAD~5 oder HEAD~6",
    "reset.level3.hint6": "Nach dem Reset verwende git status um zu sehen was gestaged ist",
    "reset.level3.hint7": "Du kannst die unerwünschten Dateien aus der Staging-Area entfernen",
    "reset.level3.requirement1.description": "Reset zu einem älteren Commit",
    "reset.level3.requirement1.success": "Perfekt! Du kannst jetzt zu jedem Punkt in der History zurückkehren.",
    "reset.level3.requirement2.description": "Finde und reset zum 'good version' Commit",
    "reset.level3.requirement2.success":
        "✅ Exzellent! Du hast den guten Commit gefunden und alle schlechten Commits entfernt!",
    "reset.level3.story.title": "Zeitreise in Git",
    "reset.level3.story.narrative":
        '"Manchmal musst du mehrere Commits zurückgehen", erklärt Sarah. "Du kannst HEAD~2 für zwei Commits zurück verwenden, HEAD~3 für drei, und so weiter. Oder du kannst den spezifischen Commit-Hash verwenden."\n\nSie zeigt dir: "git log zeigt dir alle Commits mit ihren Hashes. Du kannst dann git reset <hash> verwenden, um zu diesem exakten Punkt zurückzugehen."',
    "reset.level3.story.realWorldContext":
        "Die Fähigkeit, zu jedem Punkt in der History zurückzukehren, ist eine von Gits mächtigsten Features. Es gibt dir Sicherheit beim Experimentieren - du kannst immer zurück.",
    "reset.level3.story.taskIntroduction":
        "Verwende git reset, um zu einem früheren Commit in der History zurückzugehen.",

    // Rebase Stage
    "rebase.name": "Rebasing",
    "rebase.description": "Lerne, wie du Branches rebasen kannst",

    // Rebase Level 1
    "rebase.level1.name": "Grundlegendes Rebasing",
    "rebase.level1.description": "Wende Commits von einem Branch auf einen anderen an",
    "rebase.level1.objective1": "Rebase den aktuellen Branch auf einen anderen Branch",
    "rebase.level1.hint1": "Du bist auf dem feature Branch - rebase ihn auf main mit: git rebase main",
    "rebase.level1.hint2":
        "Dies schreibt die Historie um, indem deine Commits auf mains neueste Commits angewendet werden",
    "rebase.level1.hint3": "Verwende 'git log --oneline' um die Commit-Historie nach dem Rebase zu sehen",
    "rebase.level1.requirement1.description": "Rebase auf einen anderen Branch",
    "rebase.level1.requirement1.success": "Großartig! Du hast den Branch erfolgreich rebasiert.",
    "rebase.level1.story.title": "Erstellen einer sauberen Historie",
    "rebase.level1.story.narrative":
        '"Ich sehe, du wirst vertraut mit dem Mergen", sagt Sarah. "Lass uns jetzt einen anderen Ansatz zur Integration von Änderungen erkunden: Rebasing."\n\nSie erklärt: "Während das Mergen Historien zusammenführt, schreibt Rebasing sie um, indem deine Commits so verschoben werden, dass sie nach den Commits eines anderen Branches erscheinen. Dies erzeugt eine linearere, sauberere Historie."',
    "rebase.level1.story.realWorldContext":
        "Rebasing wird oft bevorzugt, wenn du eine saubere, lineare Projekthistorie beibehalten möchtest. Viele Teams nutzen es, um Feature-Branches zu integrieren, bevor sie in den Hauptbranch gemerged werden.",
    "rebase.level1.story.taskIntroduction": "Du bist auf dem feature Branch. Rebase ihn auf main mit: git rebase main",

    // Rebase Level 2
    "rebase.level2.name": "Umgang mit Rebase-Konflikten",
    "rebase.level2.description": "Lerne, wie man mit Rebase-Konflikten umgeht oder Rebases abbricht",
    "rebase.level2.objective1": "Brich einen Rebase mit Konflikten ab",
    "rebase.level2.hint1": "Verwende den Befehl `git rebase --abort`",
    "rebase.level2.hint2": "Dies stoppt den Rebase-Prozess und kehrt zum Zustand vor dem Rebase zurück",
    "rebase.level2.requirement1.description": "Brich einen Rebase mit Konflikten ab",
    "rebase.level2.requirement1.success": "Ausgezeichnet! Du hast den Rebase-Vorgang erfolgreich abgebrochen.",
    "rebase.level2.story.title": "Wenn Rebases kompliziert werden",
    "rebase.level2.story.narrative":
        '"Genau wie beim Mergen kann Rebasing zu Konflikten führen", weist Alex darauf hin. "Aber das Lösen von Konflikten während eines Rebases kann komplexer sein, weil Git jeden deiner Commits einzeln anwendet."\n\nEr fährt fort: "Wenn du mitten in einem Rebase bist und entscheidest, dass es zu komplex ist oder du deinen Ansatz überdenken musst, kannst du den Prozess jederzeit abbrechen."',
    "rebase.level2.story.realWorldContext":
        "Zu wissen, wann und wie man einen Rebase abbricht, ist in der realen Entwicklung wichtig. Manchmal sind die Konflikte zu komplex, um sie sofort zu lösen, oder du erkennst, dass eine andere Strategie besser wäre.",
    "rebase.level2.story.taskIntroduction": "Übe das Abbrechen eines Rebase-Vorgangs mit git rebase --abort.",

    // Rebase Level 3
    "rebase.level3.name": "Interaktives Rebasing",
    "rebase.level3.description": "Lerne, wie man interaktives Rebasing nutzt, um die Commit-Historie zu ändern",
    "rebase.level3.objective1": "Starte eine interaktive Rebasing-Sitzung",
    "rebase.level3.hint1": "Verwende den Befehl `git rebase -i`",
    "rebase.level3.hint2":
        "Interaktives Rebasing ermöglicht dir, Commits zu ordnen, zu bearbeiten, zusammenzuführen oder zu löschen",
    "rebase.level3.requirement1.description": "Starte ein interaktives Rebase",
    "rebase.level3.requirement1.success": "Perfekt! Du hast eine interaktive Rebasing-Sitzung gestartet.",
    "rebase.level3.story.title": "Aufräumen der Historie",
    "rebase.level3.story.narrative":
        '"Dein Feature sieht gut aus", sagt Alex, während er deinen Code überprüft. "Aber ich sehe, dass du mehrere kleine Commits mit Tippfehler-Korrekturen und kleinen Änderungen hast. Bevor wir das in den main-Branch mergen, sollten wir die Commit-Historie aufräumen."\n\nEr erklärt: "Git bietet ein mächtiges Werkzeug namens interaktives Rebasing, mit dem du deine Commit-Historie ändern kannst. Du kannst kleine Commits zusammenführen, Commit-Nachrichten umformulieren oder sogar Commits komplett löschen."',
    "rebase.level3.story.realWorldContext":
        "Interaktives Rebasing wird häufig verwendet, um eine saubere, zusammenhängende Commit-Historie zu erstellen, bevor Feature-Branches gemerged werden. Dies macht die Codebase-Historie lesbarer und aussagekräftiger.",
    "rebase.level3.story.taskIntroduction":
        "Starte eine interaktive Rebasing-Sitzung, um deine Commit-Historie zu modifizieren.",

    // Rebase Level 4
    "rebase.level4.name": "Rebasing auf Main",
    "rebase.level4.description":
        "Lerne den Workflow des Rebasings von Feature-Branches auf aktualisierte Main-Branches",
    "rebase.level4.objective1": "Rebase deinen Feature-Branch auf den aktualisierten Main-Branch",
    "rebase.level4.hint1": "Verwende `git rebase main` während du auf deinem Feature-Branch bist",
    "rebase.level4.hint2": "Dies wird deine Feature-Änderungen auf den neuesten Stand des Main-Branches anwenden",
    "rebase.level4.requirement1.description": "Rebase Feature auf Main",
    "rebase.level4.requirement1.success":
        "Ausgezeichnet! Du hast deinen Feature-Branch auf den neuesten Main-Branch rebasiert.",
    "rebase.level4.story.title": "Auf dem neuesten Stand bleiben",
    "rebase.level4.story.narrative":
        '"Ich sehe, dass während du an deinem Feature gearbeitet hast, jemand anderes Änderungen zum Main-Branch gepusht hat", weist Sarah hin. "Bevor wir deine Arbeit mergen, solltest du diese neuesten Änderungen einarbeiten."\n\nSie fährt fort: "Anstatt Main in deinen Branch zu mergen, was einen Merge-Commit erzeugt, empfehle ich, deinen Branch auf Main zu rebasen. Das hält die Historie sauberer."',
    "rebase.level4.story.realWorldContext":
        "In Teams ändert sich main ständig. Wenn du deinen Feature-Branch auf main rebased, bleibt er aktuell und die Historie sauber und linear. Konflikte verschwinden dadurch nicht: Ändern deine Commits dieselben Zeilen wie neue Commits auf main, löst du die Konflikte während des Rebase, Commit für Commit, in deinem eigenen Branch.",
    "rebase.level4.story.taskIntroduction":
        "Rebase deinen Feature-Branch auf den aktualisierten Main-Branch, um die neuesten Änderungen einzuarbeiten.",

    // Advanced Stage
    "advanced.name": "Fortgeschrittene Git-Techniken",
    "advanced.description": "Meistere fortgeschrittene Git-Features und Workflows",

    // Advanced Level 1: Git Tags
    "advanced.level1.name": "Versions-Tagging",
    "advanced.level1.description": "Lerne, wichtige Punkte in der Historie mit Tags zu markieren",
    "advanced.level1.objective1": "Erstelle einen annotierten Tag für ein Release",
    "advanced.level1.objective2": "Liste alle Tags im Repository auf",
    "advanced.level1.objective3": "Pushe Tags zum Remote-Repository",
    "advanced.level1.hint1": "Erstelle einen annotierten Tag mit: git tag -a v1.0.1 -m 'Bug fix release'",
    "advanced.level1.hint2": "Liste alle Tags auf mit: git tag",
    "advanced.level1.hint3": "Annotierte Tags enthalten Autor-Informationen und eine Nachricht",
    "advanced.level1.hint4": "Tags werden verwendet, um Release-Punkte zu markieren (v1.0, v2.0, etc.)",
    "advanced.level1.requirement1.description": "Erstelle einen Versions-Tag",
    "advanced.level1.requirement1.success": "Ausgezeichnet! Du hast diesen Commit als Release-Punkt markiert.",
    "advanced.level1.requirement2.description": "Liste alle Tags auf, um deinen neuen Tag zu sehen",
    "advanced.level1.requirement2.success": "Perfekt! Du kannst alle Tags im Repository sehen.",
    "advanced.level1.requirement3.description": "Pushe die Tags zum Remote-Repository",
    "advanced.level1.requirement3.success": "Ausgezeichnet! Deine Tags sind jetzt für das Team verfügbar.",
    "advanced.level1.story.title": "Meilensteine markieren",
    "advanced.level1.story.narrative":
        '"Die Bugfixes sind fertig, und Release 1.0.1 geht heute in Produktion", verkündet Sarah. "Bevor wir deployen, taggen wir diesen Commit. Tags sind wie Lesezeichen in deiner Git-Historie: Sie markieren wichtige Punkte wie Releases."\n\nSie fährt fort: "Anders als ein Branch, der mit jedem neuen Commit weiterwandert, bleibt ein Tag, wo er ist. So können wir auch in Jahren noch genau den Stand auschecken, den wir als v1.0.1 ausgeliefert haben. Nimm einen annotierten Tag mit `-a`: Der speichert auch, wer getaggt hat, wann, und eine Nachricht."\n\n"Und noch etwas: Ein normales `git push` schickt keine Tags mit. Push sie mit `git push --tags`, damit Team und Build-Server sie sehen."',
    "advanced.level1.story.realWorldContext":
        "Tags sind Industriestandard für das Markieren von Releases. Sie ermöglichen semantische Versionierung (v1.0.0), machen Rollbacks sicher und helfen Teams, über spezifische Versionen zu kommunizieren.",
    "advanced.level1.story.taskIntroduction":
        "Erstelle einen annotierten Tag um dieses Release zu markieren: git tag -a v1.0.1 -m 'Bug fix release'",

    // Advanced Level 2: Git Log Advanced
    "advanced.level2.name": "Fortgeschrittene Commit-Historie",
    "advanced.level2.description": "Meistere fortgeschrittene Techniken um die Repository-Historie zu erkunden",
    "advanced.level2.objective1": "Zeige komprimierte Commit-Historie an",
    "advanced.level2.objective2": "Filtere Commits nach Autor oder Datum",
    "advanced.level2.objective3": "Durchsuche Commit-Nachrichten",
    "advanced.level2.hint1": "Zeige einzeilige Commit-Historie mit: git log --oneline",
    "advanced.level2.hint2": "Zeige Commit-Historie mit Graph: git log --graph --oneline",
    "advanced.level2.hint3": "Begrenze auf die letzten N Commits: git log --oneline -n 5",
    "advanced.level2.hint4": "Suche in Commit-Nachrichten: git log --grep='fix'",
    "advanced.level2.requirement1.description": "Zeige kompakte Commit-Historie an",
    "advanced.level2.requirement1.success": "Perfekt! Du hast die Commit-Historie erkundet.",
    "advanced.level2.requirement2.description": "Filtere Commits nach Autor",
    "advanced.level2.requirement2.success": "Großartig! Du kannst jetzt Commits von bestimmten Autoren finden.",
    "advanced.level2.requirement3.description": "Durchsuche Commit-Nachrichten nach Text",
    "advanced.level2.requirement3.success": "Ausgezeichnet! Du kannst jetzt durch Commit-Nachrichten suchen.",
    "advanced.level2.story.title": "Historie erkunden",
    "advanced.level2.story.narrative":
        '"Ein Bug wurde irgendwo in den letzten 50 Commits eingeführt", seufzt dein Kollege. "Wie finde ich ihn?"\n\nDein Senior Developer lächelt: "Git log ist dein Detektiv-Werkzeug. Das Standard-Format zeigt alles, aber das ist überwältigend. Lass mich dir die Power-Tools zeigen."\n\n"git log --oneline zeigt jeden Commit in einer Zeile - perfekt zum Scannen. Füge --graph hinzu, um die Branch-Struktur zu sehen. Verwende --grep, um Commit-Nachrichten zu durchsuchen. Diese Skills verwandeln dich von einem Git-Nutzer in einen Git-Detektiv."',
    "advanced.level2.story.realWorldContext":
        "Git log zu meistern ist essenziell für Debugging, Code-Archäologie und das Verstehen der Projekt-Evolution. Professionelle Entwickler nutzen diese Flags täglich.",
    "advanced.level2.story.taskIntroduction": "Erkunde die Commit-Historie mit: git log --oneline",

    // Advanced Level 3: Git Show
    "advanced.level3.name": "Commits inspizieren",
    "advanced.level3.description": "Lerne, spezifische Commits im Detail zu inspizieren",
    "advanced.level3.objective1": "Inspiziere einen spezifischen Commit mit seinem Hash",
    "advanced.level3.hint1": "Nutze zuerst 'git log --oneline' um einen Commit-Hash zu finden",
    "advanced.level3.hint2": "Zeige einen spezifischen Commit: git show <commit-hash>",
    "advanced.level3.hint3": "git show zeigt die Commit-Nachricht, Autor, Datum und Diff mit Dateiänderungen an",
    "advanced.level3.requirement1.description": "Inspiziere einen Commit mit seinem Hash",
    "advanced.level3.requirement1.success": "Großartig! Du hast die Commit-Details und Dateiänderungen inspiziert.",
    "advanced.level3.story.title": "Commit-Forensik",
    "advanced.level3.story.narrative":
        '"Dieser Commit hat etwas kaputt gemacht, aber ich kann nicht erkennen, was sich geändert hat", sagt dein Teamkollege.\n\n"Verwende git show!", antwortest du selbstbewusst. "Es zeigt dir alles über einen Commit: die Nachricht, wer ihn gemacht hat, wann, und am wichtigsten - die tatsächlichen Code-Änderungen."\n\n"Es ist wie eine Lupe für Commits. Essenziell für Code-Reviews, Debugging und das Verstehen dessen, was Kollegen geändert haben."',
    "advanced.level3.story.realWorldContext":
        "git show ist ein fundamentales Werkzeug für Code-Review und Debugging. Es wird ständig in Pull Requests und bei der Untersuchung von Problemen verwendet.",
    "advanced.level3.story.taskIntroduction":
        "Such dir mit `git log --oneline` einen Commit-Hash und sieh dir den Commit dann mit `git show <hash>` an.",

    // Archaeology Stage
    "archaeology.name": "Git-Archäologie",
    "archaeology.description": "Untersuche Code-Historie und führe Git-Forensik wie ein Detektiv durch",

    // Mastery Stage
    "mastery.name": "Git-Meisterschaft",
    "mastery.description": "Die ultimativen Git-Herausforderungen für wahre Meister",

    // Archaeology Stage Levels
    "archaeology.level1.name": "Git Blame - Code-Archäologie",
    "archaeology.level1.description":
        "Untersuche Code-Historie um Änderungen zu verstehen und den Ursprung von Bugs zu finden",
    "archaeology.level1.objective1":
        "Nutze git blame, um zu sehen, welcher Commit jede Zeile von src/utils/validator.js zuletzt geändert hat",
    "archaeology.level1.objective2": "Nutze git log --oneline für eine kompakte Übersicht der Commit-Historie",
    "archaeology.level1.objective3":
        "Nutze git show, um die vollständigen Details eines bestimmten Commits zu untersuchen",
    "archaeology.level1.hint1":
        "Führe `git blame src/utils/validator.js` aus, um zu sehen, welcher Commit jede Zeile zuletzt geändert hat",
    "archaeology.level1.hint2":
        "Grenze mit einem Zeilenbereich ein, z. B. `git blame -L 10,20 src/utils/validator.js`, um dich auf einen Teil der Datei zu konzentrieren",
    "archaeology.level1.hint3":
        "Führe `git log --oneline` aus, um eine kompakte Historie aller Commits mit kurzem Hash zu sehen",
    "archaeology.level1.hint4":
        "Kopiere einen Commit-Hash aus dem Log und führe `git show <hash>` (oder `git show HEAD`) aus, um genau zu sehen, was sich geändert hat",
    "archaeology.level1.requirement1.description":
        "Führe git blame auf src/utils/validator.js aus, um zu sehen, welcher Commit jede Zeile zuletzt geändert hat",
    "archaeology.level1.requirement1.success": "Code-Urheberschaft aufgedeckt!",
    "archaeology.level1.requirement2.description":
        "Führe git log --oneline aus, um eine kompakte Commit-Historie zu sehen",
    "archaeology.level1.requirement2.success": "Aktuelle Historie untersucht!",
    "archaeology.level1.requirement3.description":
        "Führe git show auf einem Commit aus, z. B. git show HEAD, um dessen vollständige Details zu sehen",
    "archaeology.level1.requirement3.success": "Commit-Details analysiert!",
    "archaeology.level1.story.title": "Der Fall des mysteriösen Bugs",
    "archaeology.level1.story.narrative":
        "Ein kritischer Bug im Validierungscode betrifft 23% der europäischen Kunden. Der Code wurde von 4 verschiedenen Entwicklern über 18 Monate geschrieben. Dein Senior-Entwickler erklärt: 'Willkommen bei der Code-Archäologie! Git ist nicht nur Versionskontrolle - es ist deine Zeitmaschine. Jede Zeile hat eine Geschichte.' Beginne mit `git blame src/utils/validator.js`, um zu sehen, welcher Commit jede Zeile zuletzt geändert hat, und nutze dann `git log --oneline` und `git show`, um zu verstehen, warum der Code so geschrieben wurde.",
    "archaeology.level1.story.realWorldContext":
        "Code-Archäologie-Fähigkeiten sind essenziell für die Wartung großer, langlebiger Codebasen mit mehreren Mitwirkenden.",
    "archaeology.level1.story.taskIntroduction":
        "Lerne, Code-Historie zu untersuchen und die Quelle von Bugs mithilfe von Gits Forensik-Tools aufzuspüren: git blame, git log und git show.",

    "archaeology.level2.name": "Commit-Forensik mit Git Log",
    "archaeology.level2.description": "Beherrsche fortgeschrittene Techniken zur Untersuchung komplexer Code-Historie",
    "archaeology.level2.objective1": "Nutze git log --grep, um Commit-Nachrichten nach einem Stichwort zu durchsuchen",
    "archaeology.level2.objective2":
        "Nutze git log -S, um Commits zu finden, die einen bestimmten Text hinzugefügt oder entfernt haben",
    "archaeology.level2.objective3": "Nutze git log --author, um Commits nach einer bestimmten Person zu filtern",
    "archaeology.level2.hint1":
        "Führe `git log --grep=security` aus, um Commit-Nachrichten nach 'security' zu durchsuchen",
    "archaeology.level2.hint2":
        "Führe `git log -S password` aus, um Commits zu finden, die das Wort 'password' im Code hinzugefügt oder entfernt haben",
    "archaeology.level2.hint3": "Führe `git log --author=Sarah` aus, um nur Commits von Sarah zu sehen",
    "archaeology.level2.hint4": "Du kannst diese mit `--oneline` für kompaktere Ausgabe kombinieren",
    "archaeology.level2.requirement1.description":
        "Durchsuche Commit-Nachrichten nach 'security' mit git log --grep=security",
    "archaeology.level2.requirement1.success": "Sicherheitsrelevante Commits gefunden!",
    "archaeology.level2.requirement2.description":
        "Finde Commits, die das Wort 'password' hinzugefügt oder entfernt haben, mit git log -S password",
    "archaeology.level2.requirement2.success": "Passwort-bezogene Änderungen verfolgt!",
    "archaeology.level2.requirement3.description": "Finde alle Commits von Sarah mit git log --author=Sarah",
    "archaeology.level2.requirement3.success": "Sarahs Beitrags-Historie analysiert!",
    "archaeology.level2.story.title": "Der Security-Audit-Pfad",
    "archaeology.level2.story.narrative":
        "Deine Firma erhielt ein Security-Audit. Die Auditoren wollen eine vollständige Historie aller sicherheitsrelevanten Änderungen: Authentifizierung, Passwort-Handling, Verschlüsselung. Die Codebase hat 2.847 Commits über 3 Jahre. Dein Security-Lead erklärt Gits Such-Fähigkeiten: --grep für Nachrichten, -S für Code-Inhalt, --author für Mitwirkende. Erstelle einen umfassenden Audit-Trail mit fortgeschrittenen git log Techniken.",
    "archaeology.level2.story.realWorldContext":
        "Fortgeschrittene Git-Log-Techniken sind essenziell für Security-Audits, Code-Reviews und das Verstehen komplexer Projekt-Historien.",
    "archaeology.level2.story.taskIntroduction":
        "Beherrsche fortgeschrittene Git-Log-Techniken für umfassende Code-Historie-Untersuchung und forensische Analyse.",

    "archaeology.level3.name": "Git Reflog - Die Zeitmaschine",
    "archaeology.level3.description":
        "Verwende Git reflog um verlorene Commits wiederherzustellen und Repository-Zustandsänderungen zu verstehen",
    "archaeology.level3.objective1":
        "Nutze git reflog, um jede HEAD-Bewegung zu sehen, einschließlich 'verlorener' Commits",
    "archaeology.level3.objective2":
        "Nutze git reset --hard mit einer reflog-Referenz (z. B. HEAD@{1}), um die verlorene Arbeit wiederherzustellen",
    "archaeology.level3.objective3":
        "Erstelle einen Branch, der auf einen reflog-Eintrag zeigt, um die wiederhergestellten Commits zu sichern",
    "archaeology.level3.hint1":
        "`git reflog` listet jeden Commit auf, auf den HEAD gezeigt hat - auch scheinbar 'gelöschte'",
    "archaeology.level3.hint2":
        "Jeder reflog-Eintrag hat eine Referenz wie `HEAD@{0}`, `HEAD@{1}` - `HEAD@{0}` ist der aktuelle Stand, `HEAD@{1}` der Stand eine Bewegung davor (vor dem versehentlichen Reset)",
    "archaeology.level3.hint3":
        "Nutze `git reset --hard <reflog-referenz>`, um den Branch auf diesen Commit zurückzusetzen",
    "archaeology.level3.hint4":
        "Du kannst auch einen neuen Branch auf einen reflog-Eintrag zeigen lassen: `git branch <name> <reflog-referenz>`. Nach dem Reset ist `HEAD@{0}` der wiederhergestellte Commit",
    "archaeology.level3.requirement1.description": "Führe git reflog aus, um kürzliche HEAD-Bewegungen zu sehen",
    "archaeology.level3.requirement1.success": "Reflog-Historie untersucht!",
    "archaeology.level3.requirement2.description":
        "Stelle den verlorenen Commit mit git reset --hard und einer reflog-Referenz wieder her, z. B. git reset --hard HEAD@{1}",
    "archaeology.level3.requirement2.success": "Repository-Zustand wiederhergestellt!",
    "archaeology.level3.requirement3.description":
        "Erstelle einen Recovery-Branch, der auf einen reflog-Eintrag zeigt, z. B. git branch recovery HEAD@{0}",
    "archaeology.level3.requirement3.success": "Recovery-Branch erstellt!",
    "archaeology.level3.story.title": "Die große Git-Katastrophen-Wiederherstellung",
    "archaeology.level3.story.narrative":
        "Es ist Freitag 16:30 Uhr. Dein Teamkollege Jake gerät in Panik: 'Ich habe versehentlich git reset --hard ausgeführt und zwei Wochen Arbeit verloren! Das Authentifizierungssystem, UI-Komponenten, Tests - alles weg!' Aber du erinnerst dich: Git vergisst nie. Git reflog verfolgt jeden Commit, Branch-Wechsel, Merge und Reset. Selbst 'gelöschte' Commits bleiben eine Weile im Reflog: standardmäßig 30 Tage, sobald kein Branch mehr auf sie zeigt. Deine Mission: Führe `git reflog` aus, finde die verlorenen Commits und stelle Jakes Arbeit mit `git reset --hard` und einem Recovery-Branch wieder her. Zeit, der Held zu sein!",
    "archaeology.level3.story.realWorldContext":
        "Git reflog ist ein mächtiges Wiederherstellungs-Tool das Entwickler vor katastrophalen Datenverlusten retten kann.",
    "archaeology.level3.story.taskIntroduction":
        "Beherrsche Git reflog um der Held zu werden der 'verlorene' Arbeit wiederherstellen und den Tag retten kann.",

    // Workflow Stage
    "workflow.name": "Git Workflows",
    "workflow.description": "Lerne professionelle Git-Workflows für Teamarbeit",

    "workflow.level1.name": "Feature Branch Workflow",
    "workflow.level1.description":
        "Lerne den branchenüblichen Feature-Branch-Workflow, der von Teams weltweit verwendet wird",
    "workflow.level1.objective1": "Erstelle einen Feature-Branch von main",
    "workflow.level1.objective2": "Mache Commits mit beschreibenden Nachrichten",
    "workflow.level1.objective3": "Push deinen Feature-Branch zum Remote",
    "workflow.level1.objective4": "Wechsle zurück zum main Branch",
    "workflow.level1.objective5": "Merge deinen Feature-Branch zurück zu main",
    "workflow.level1.objective6": "Vervollständige den Feature-Branch-Workflow",
    "workflow.level1.hint1": "Beginne mit der Erstellung eines Feature-Branches: 'git switch -c feature/user-auth'",
    "workflow.level1.hint2": "Modifiziere die auth.js Datei, dann verwende 'git add' um deine Änderungen zu stagen",
    "workflow.level1.hint3": "Committe mit: 'git commit'",
    "workflow.level1.hint4": "Push zum Remote: 'git push origin feature/user-auth'",
    "workflow.level1.hint5": "Wechsle zurück zu main: 'git switch main'",
    "workflow.level1.hint6": "Abschließend merge: 'git merge feature/user-auth'",
    "workflow.level1.requirement1.description": "Erstelle einen neuen Feature-Branch mit 'git switch -c <branch>'",
    "workflow.level1.requirement1.success": "Feature-Branch erfolgreich erstellt!",
    "workflow.level1.requirement2.description": "Stage deine Änderungen (modifiziere zuerst eine Datei!)",
    "workflow.level1.requirement2.success": "Änderungen gestaged!",
    "workflow.level1.requirement3.description": "Committe deine Änderungen mit einer beschreibenden Nachricht",
    "workflow.level1.requirement3.success": "Änderungen committed!",
    "workflow.level1.requirement4.description": "Push deinen Feature-Branch zum Remote (git push origin <dein-branch>)",
    "workflow.level1.requirement4.success": "Feature-Branch zum Remote gepusht!",
    "workflow.level1.requirement5.description": "Wechsle zurück zum main Branch mit 'git switch main'",
    "workflow.level1.requirement5.success": "Zu main Branch gewechselt!",
    "workflow.level1.requirement6.description": "Merge deinen Feature-Branch in main",
    "workflow.level1.requirement6.success": "Feature erfolgreich gemergt! So integrieren echte Teams neue Features.",
    "workflow.level1.story.title": "Die Feature-Fabrik",
    "workflow.level1.story.narrative": `Du bist Entwickler bei TechCorp und das Team folgt strikten Git-Workflows. Deine Managerin Sarah hat dir gerade ein neues Feature zugewiesen: die Implementierung der Benutzer-Authentifizierung.

"Denk dran," sagt Sarah, "wir committen nie direkt auf main. Verwende immer Feature-Branches und stelle sicher, dass deine Commits eine Geschichte erzählen."

**Was ist ein Feature-Branch?**
Ein Feature-Branch ist ein separater Branch, auf dem du ein neues Feature isoliert entwickelst. Das ermöglicht dir:
- Zu arbeiten ohne den stabilen main Branch zu beeinflussen
- Code-Reviews zu bekommen bevor du mergst
- Arbeit einfach zu verwerfen oder zu ändern ohne andere zu beeinflussen

**Der komplette Workflow:**
1. Erstelle einen Feature-Branch von main: \`git switch -c feature/user-auth\`
2. Ändere Dateien und stage sie mit \`git add\`
3. Committe Änderungen mit beschreibenden Nachrichten
4. Pushe deinen Branch zum Remote: \`git push origin feature/user-auth\`
5. Wechsle zurück zu main: \`git switch main\`
6. Merge das Feature: \`git merge feature/user-auth\`

**Was sind Pull Requests (PRs)?**
In echten Teams würdest du nach Schritt 4 (Push deines Branches) einen **Pull Request** auf GitHub/GitLab erstellen statt direkt zu mergen:

**Pull Request Workflow:**
1. Du pushst deinen Feature-Branch zum Remote-Repository
2. Auf GitHub/GitLab öffnest du einen Pull Request von \`feature/user-auth\` zu \`main\`
3. Deine Teamkollegen erhalten eine Benachrichtigung
4. Sie reviewen deinen Code, hinterlassen Kommentare und schlagen Verbesserungen vor
5. Du machst Änderungen basierend auf dem Feedback und pushst erneut
6. Nach der Genehmigung merged jemand den PR in main
7. Dein Feature ist jetzt Teil der main Codebasis!

**Warum Pull Requests wichtig sind:**
- **Code-Qualität**: Mehrere Augen fangen Bugs und schlagen Verbesserungen vor
- **Wissensaustausch**: Das Team lernt über Änderungen bevor sie live gehen
- **Dokumentation**: PR-Beschreibungen erklären WARUM Änderungen gemacht wurden
- **Diskussion**: Komplexe Entscheidungen werden diskutiert und aufgezeichnet
- **Sicherheit**: Verhindert, dass fehlerhafter Code in Produktion gelangt

In diesem Level simulieren wir den Workflow indem du pushst und direkt mergst, um die Git-Befehle zu lernen. In echten Projekten würdest du immer Pull Requests für Team-Kollaboration verwenden!`,
    "workflow.level1.story.realWorldContext":
        "Der Feature-Branch-Workflow ist der Industriestandard. Entwickler erstellen isolierte Branches, pushen sie zu Remote-Repos (GitHub/GitLab), erstellen Pull Requests für Code-Reviews und mergen nach Genehmigung. Dieser kollaborative Ansatz verhindert, dass instabiler Code in Produktion gelangt und verbessert die Code-Qualität durch Peer-Reviews.",
    "workflow.level1.story.taskIntroduction":
        "Meistere den kompletten Feature-Branch-Workflow: erstellen, committen, pushen und mergen. So liefern professionelle Teams täglich Features aus.",

    "workflow.level2.name": "Hotfix-Workflow",
    "workflow.level2.description": "Behandle dringende Produktions-Fixes mit dem Hotfix-Workflow",
    "workflow.level2.objective1": "Erstelle einen Hotfix-Branch von main",
    "workflow.level2.objective2": "Änderungen stagen und committen",
    "workflow.level2.objective3": "Zurück zu main wechseln",
    "workflow.level2.objective4": "Hotfix-Branch mergen",
    "workflow.level2.hint1": "Hotfixes branchen direkt von main/master",
    "workflow.level2.hint2": "Verwende beschreibende Hotfix-Namen wie 'hotfix/critical-security-patch'",
    "workflow.level2.hint3": "Hotfixes sollten zurück zu main und develop Branches gemergt werden",
    "workflow.level2.hint4": "Tagge Hotfix-Releases immer für die Nachverfolgung",
    "workflow.level2.requirement1.description": "Erstelle einen Hotfix-Branch für das Sicherheitsproblem",
    "workflow.level2.requirement1.success": "Hotfix-Branch erstellt!",
    "workflow.level2.requirement2.description": "Stage deine Sicherheits-Fixes",
    "workflow.level2.requirement2.success": "Sicherheits-Fixes gestaged!",
    "workflow.level2.requirement3.description": "Committe den kritischen Sicherheits-Patch",
    "workflow.level2.requirement3.success": "Sicherheits-Patch committed!",
    "workflow.level2.requirement4.description": "Wechsle zurück zum main Branch",
    "workflow.level2.requirement4.success": "Zu main Branch gewechselt!",
    "workflow.level2.requirement5.description": "Merge den Hotfix in main",
    "workflow.level2.requirement5.success": "Hotfix erfolgreich gemergt!",
    "workflow.level2.story.title": "Code Rot: Produktions-Notfall",
    "workflow.level2.story.narrative": `🚨 DRINGEND: Produktion ist down! 🚨

Um 2:47 Uhr morgens vibriert dein Telefon mit Alarmen. Das Zahlungssystem fällt aus und Kunden können keine Käufe abschließen. Der Bug-Tracker zeigt eine kritische Sicherheitslücke, die im letzten Release eingeführt wurde.

Als Bereitschafts-Entwickler musst du:
1. Sofort einen Hotfix-Branch erstellen: \`git switch -c hotfix/security-patch\`
2. Das kritische Sicherheitsproblem im Code beheben
3. Deine Fixes stagen und committen
4. Zurück zu main wechseln: \`git switch main\`
5. Den Hotfix mergen: \`git merge hotfix/security-patch\`

Jede Minute kostet das Unternehmen Tausende. Das unterscheidet Junior- von Senior-Entwicklern - Anmut unter Druck und das Wissen um die richtigen Git-Workflows.

Zeit ist Geld. Lass uns das fixen!`,
    "workflow.level2.story.realWorldContext":
        "Produktions-Hotfixes sind kritisch für die Aufrechterhaltung der Systemstabilität und erfordern sofortige, fokussierte Workflow-Ausführung.",
    "workflow.level2.story.taskIntroduction": "Meistere den Hotfix-Workflow für Notfall-Produktions-Fixes.",

    "workflow.level3.name": "Git Flow Meisterschaft",
    "workflow.level3.description": "Meistere den kompletten Git-Flow-Workflow mit Release-Branches",
    "workflow.level3.objective1": "Erstelle einen Release-Branch von develop",
    "workflow.level3.objective2": "Bereite vor und committe Release-Änderungen",
    "workflow.level3.objective3": "Merge das Release zu main",
    "workflow.level3.objective4": "Tagge die Release-Version",
    "workflow.level3.hint1": "Starte auf develop und erstelle Release-Branch: 'git switch -c release/2.0.0'",
    "workflow.level3.hint2": "Mache finale Anpassungen und committe deine Release-Vorbereitung",
    "workflow.level3.hint3": "Wechsle zu main: 'git switch main'",
    "workflow.level3.hint4": "Merge das Release: 'git merge release/2.0.0'",
    "workflow.level3.hint5": "Tagge das Release: 'git tag v2.0.0'",
    "workflow.level3.hint6": "In echten Projekten würdest du auch zurück zu develop mergen",
    "workflow.level3.requirement1.description": "Erstelle einen Release-Branch (z.B. 'release/2.0.0')",
    "workflow.level3.requirement1.success": "Release-Branch erstellt!",
    "workflow.level3.requirement2.description": "Stage deine Release-Vorbereitungs-Änderungen",
    "workflow.level3.requirement2.success": "Release-Änderungen gestaged!",
    "workflow.level3.requirement3.description": "Committe die Release-Vorbereitung mit einer klaren Nachricht",
    "workflow.level3.requirement3.success": "Release-Vorbereitung committed!",
    "workflow.level3.requirement4.description": "Wechsle zum main Branch um für den Release-Merge vorzubereiten",
    "workflow.level3.requirement4.success": "Zu main gewechselt!",
    "workflow.level3.requirement5.description": "Merge deinen Release-Branch in main",
    "workflow.level3.requirement5.success": "Release zu main gemergt!",
    "workflow.level3.requirement6.description": "Tagge das Release mit Versionsnummer (z.B. 'v2.0.0')",
    "workflow.level3.requirement6.success": "Release getaggt! Version 2.0.0 ist jetzt live in Produktion!",
    "workflow.level3.story.title": "Der Release-Manager",
    "workflow.level3.story.narrative": `Glückwunsch! Du wurdest zum Release-Manager bei GitFlow Inc. befördert, einem Unternehmen das alle zwei Wochen wie ein Uhrwerk Software ausliefert.

Deine Aufgabe ist es, das Release der Version 2.0 zu orchestrieren, welches beinhaltet:
- Drei neue Features von verschiedenen Teams
- Zwei kritische Bug-Fixes
- Performance-Verbesserungen
- Aktualisierte Dokumentation

**Der Release-Workflow:**

1. **Release-Branch erstellen**: Starte von develop und erstelle einen Release-Branch
   \`git switch -c release/2.0.0\`

2. **Finale Vorbereitungen**: Versionsnummern aktualisieren, CHANGELOG, etc.
   - Dateien nach Bedarf bearbeiten
   - \`git add .\`
   - \`git commit -m "Release 2.0.0 vorbereiten"\`

3. **Zu Main mergen**: In Produktion deployen
   - \`git switch main\`
   - \`git merge release/2.0.0\`

4. **Release taggen**: Diese Version in der Historie markieren
   \`git tag v2.0.0\`

Das erstellt einen permanenten Marker für dieses Release. In echten Projekten würdest du auch:
- Zurück zu develop mergen um es synchron zu halten
- Den Release-Branch löschen
- Alles zum Remote pushen
- In Produktion deployen

Das ist Git-Management auf Enterprise-Level. Willkommen in der großen Liga!`,
    "workflow.level3.story.realWorldContext":
        "Release-Branches werden in Git Flow verwendet um Produktions-Releases vorzubereiten. Sie ermöglichen finale Bug-Fixes und Dokumentations-Updates ohne die laufende Entwicklung zu blockieren. Das Release wird für einfache Referenz und Rollback bei Bedarf getaggt.",
    "workflow.level3.story.taskIntroduction":
        "Lerne den professionellen Release-Workflow: branchen, vorbereiten, mergen und taggen. So liefern Teams stabile Software in Produktion aus.",

    // Teamwork Stage
    "teamwork.name": "Team-Kollaboration",
    "teamwork.description": "Lerne effektiv mit Teams zu arbeiten mit Git-Kollaborations-Techniken",

    "teamwork.level1.name": "Team-Kollaboration Grundlagen",
    "teamwork.level1.description": "Lerne wie man effektiv mit einem Team mit Git arbeitet",
    "teamwork.level1.objective1": "Hole den neuesten Team-Code vom Remote",
    "teamwork.level1.objective2": "Erstelle einen neuen Feature-Branch für deine Arbeit",
    "teamwork.level1.objective3": "Bearbeite team.md und füge deinen Namen zur Liste hinzu",
    "teamwork.level1.objective4": "Stage deine Änderungen",
    "teamwork.level1.objective5": "Committe deine Änderungen",
    "teamwork.level1.objective6": "Push deine Änderungen zum Remote",
    "teamwork.level1.hint1": "Starte mit: 'git pull origin main' um die neueste Version zu holen",
    "teamwork.level1.hint2": "Erstelle deinen Feature-Branch: 'git switch -c feature/my-feature'",
    "teamwork.level1.hint3": "Modifiziere Dateien, dann stage mit 'git add'",
    "teamwork.level1.hint4": "Stage alle Änderungen mit: 'git add .'",
    "teamwork.level1.hint5": "Committe mit: 'git commit -m \"Mein Profil hinzufügen\"'",
    "teamwork.level1.hint6": "Push zum Remote: 'git push origin feature/my-feature'",
    "teamwork.level1.requirement1.description": "Hole die neuesten Änderungen vom Remote (git pull origin main)",
    "teamwork.level1.requirement1.success": "Neueste Team-Änderungen geholt!",
    "teamwork.level1.requirement2.description": "Erstelle einen Feature-Branch für deine Arbeit",
    "teamwork.level1.requirement2.success": "Feature-Branch erstellt!",
    "teamwork.level1.requirement3.description": "Bearbeite team.md und füge deinen Namen hinzu",
    "teamwork.level1.requirement3.success": "Datei geändert! Dein Name wurde hinzugefügt.",
    "teamwork.level1.requirement4.description": "Stage deine Änderungen",
    "teamwork.level1.requirement4.success": "Änderungen gestaged!",
    "teamwork.level1.requirement5.description": "Committe deine Änderungen mit einer klaren Nachricht",
    "teamwork.level1.requirement5.success": "Änderungen committed!",
    "teamwork.level1.requirement6.description": "Push deinen Feature-Branch zum Remote",
    "teamwork.level1.requirement6.success":
        "Feature-Branch zum Remote gepusht! Dein Team kann deine Arbeit jetzt sehen.",
    "teamwork.level1.story.title": "Dein erster Tag im Team",
    "teamwork.level1.story.narrative": `Es ist dein erster Tag bei DevTeam Pro, einem schnell wachsenden Startup. Du sitzt neben María, deiner Team-Leiterin.

"Willkommen im Team!" sagt sie enthusiastisch. "Wir arbeiten alle am gleichen Codebase. Hier ist, wie wir zusammenarbeiten:"

**Der Team-Workflow:**

1. **Immer mit Pull starten**: Bevor du mit der Arbeit beginnst, hole die neuesten Änderungen
   \`git pull origin main\`
   Das stellt sicher, dass du mit dem neuesten Code arbeitest

2. **Feature-Branch erstellen**: Niemals direkt auf main arbeiten
   \`git switch -c feature/my-awesome-feature\`

3. **Deine Arbeit machen**: Dateien ändern, testen, debuggen

4. **Stage und Commit**: Änderungen speichern
   \`git add .\`
   \`git commit -m "Beschreibende Nachricht"\`

5. **Zum Remote pushen**: Deine Arbeit mit dem Team teilen
   \`git push origin feature/my-awesome-feature\`

"In echten Teams," erklärt María, "würdest du nach dem Push einen Pull Request erstellen. Deine Teamkollegen würden deinen Code reviewen, Feedback geben und nach Genehmigung würdest du in main mergen."

"Lass uns mit deinem ersten Feature beginnen!"`,
    "teamwork.level1.story.realWorldContext":
        "Team-Kollaboration mit Git ist fundamental in der modernen Softwareentwicklung. Entwickler synchronisieren sich ständig mit Remote-Repositories, arbeiten auf Feature-Branches und teilen ihre Arbeit mit dem Team.",
    "teamwork.level1.story.taskIntroduction":
        "Lerne den grundlegenden Team-Kollaborations-Workflow: pull, branch, commit, push.",

    "teamwork.level2.name": "Merge-Konflikte behandeln",
    "teamwork.level2.description": "Lerne wie man Merge-Konflikte löst wenn mehrere Personen am gleichen Code arbeiten",
    "teamwork.level2.objective1": "Verstehe die Konflikt-Situation",
    "teamwork.level2.objective2": "Löse den Merge-Konflikt",
    "teamwork.level2.objective3": "Committe die gelösten Änderungen",
    "teamwork.level2.hint1": "Wenn ein Merge-Konflikt auftritt, wird Git Konflikt-Marker in die Datei einfügen",
    "teamwork.level2.hint2": "Öffne die konfliktbehaftete Datei und suche nach <<<<<<<, =======, und >>>>>>>",
    "teamwork.level2.hint3": "Entscheide welchen Code du behalten willst und entferne die Konflikt-Marker",
    "teamwork.level2.objective4": "Stage und committe die gemergete Lösung",
    "teamwork.level2.hint4": "Nach dem Bearbeiten der Datei, stage sie mit 'git add <datei>'",
    "teamwork.level2.hint5": "Schließe den Merge ab mit 'git commit'",
    "teamwork.level2.hint6": "Editiere login.js um sowohl deine als auch Sarahs Verbesserungen zu kombinieren",
    "teamwork.level2.hint7": "Die beste Lösung behält BEIDES: Sarahs E-Mail-Check UND deine strengeren Längenvorgaben",
    "teamwork.level2.hint8": "Nach dem Lösen: 'git add .' dann 'git commit -m \"Merge-Konflikt lösen\"'",
    "teamwork.level2.requirement1.description": "Editiere die konfliktbehaftete Datei um Konflikt-Marker zu entfernen",
    "teamwork.level2.requirement1.success": "Konfliktbehaftete Datei bearbeitet!",
    "teamwork.level2.requirement2.description": "Stage die gelöste Datei",
    "teamwork.level2.requirement2.success": "Konflikt gelöst und gestaged!",
    "teamwork.level2.requirement3.description": "Committe die Merge-Resolution",
    "teamwork.level2.requirement3.success": "Merge-Konflikt erfolgreich gelöst! Das ist eine wertvolle Team-Fähigkeit.",
    "teamwork.level2.requirement4.description": "Stage den gelösten Konflikt",
    "teamwork.level2.requirement4.success": "Konflikt-Lösung gestaged!",
    "teamwork.level2.requirement5.description": "Committe die Merge-Resolution",
    "teamwork.level2.requirement5.success": "Merge-Konflikt gelöst!",
    "teamwork.level2.story.title": "Die Konflikt-Zone",
    "teamwork.level2.story.narrative": `Du arbeitest an einem Feature während dein Teamkollege Jake am gleichen File arbeitet. Ihr habt beide dieselbe Funktion modifiziert!

Als du versuchst deinen Code zu mergen, siehst du:

\`\`\`
CONFLICT (content): Merge conflict in app.js
Automatic merge failed; fix conflicts and then commit the result.
\`\`\`

**Was ist passiert?**
Git konnte nicht automatisch entscheiden welche Änderungen beibehalten werden sollen, weil ihr beide dieselben Zeilen modifiziert habt.

**Die Datei sieht jetzt so aus:**
\`\`\`javascript
<<<<<<< HEAD (Deine Änderungen)
function calculate() {
  return price * 1.2; // Mit 20% Steuer
}
=======
function calculate() {
  return price * 1.15; // Mit 15% Steuer
}
>>>>>>> feature/jakes-changes
\`\`\`

**Wie man löst:**
1. Öffne die konfliktbehaftete Datei im Editor
2. Finde die Konflikt-Marker (<<<<<<<, =======, >>>>>>>)
3. Entscheide welchen Code du behalten willst (oder kombiniere beide)
4. Entferne alle Konflikt-Marker
5. Speichere die Datei
6. Stage: \`git add app.js\`
7. Committe: \`git commit\` (Git wird eine Standard-Merge-Nachricht vorschlagen)

"Hey," ruft Jake herüber, "tut mir leid wegen des Konflikts! Die Steuer ist eigentlich 20% - nimm deine Version!"

Zeit das zu fixen und weiterzumachen!`,
    "teamwork.level2.story.realWorldContext":
        "Merge-Konflikte treten in jedem Team auf. Die Fähigkeit sie schnell und korrekt zu lösen ist eine essenzielle Entwickler-Fähigkeit. In echten Projekten kommunizierst du mit Teamkollegen um zu entscheiden welche Änderungen beibehalten werden sollen.",
    "teamwork.level2.story.taskIntroduction":
        "Meistere die Konflikt-Resolution: editieren, stagen und committen um Merge-Konflikte zu beheben.",

    "teamwork.level3.name": "Code-Review-Workflow",
    "teamwork.level3.description": "Lerne den Prozess von Pull Requests und Code-Reviews",
    "teamwork.level3.objective1": "Push deinen Feature-Branch",
    "teamwork.level3.objective2": "Simuliere einen Code-Review-Prozess",
    "teamwork.level3.objective3": "Merge nach Review-Genehmigung",
    "teamwork.level3.objective4": "Push deinen Branch für Team-Review",
    "teamwork.level3.hint1": "Erstelle einen Feature-Branch und mache Änderungen",
    "teamwork.level3.hint2": "Push zum Remote um einen PR zu 'öffnen'",
    "teamwork.level3.hint3": "Nach dem Review, merge deinen Branch",
    "teamwork.level3.hint4": "In echten Projekten würdest du GitHub/GitLab für PRs verwenden",
    "teamwork.level3.hint5": "Push zum Remote: git push origin feature/password-reset",
    "teamwork.level3.hint6": "Alternative mit Kurzform: git push -u origin feature/password-reset",
    "teamwork.level3.hint7":
        "Hinweis: Verwende den Branch-Namen den du erstellt hast (nicht 'feature/password-reset' falls du einen anderen Namen gewählt hast)",
    "teamwork.level3.requirement1.description": "Erstelle einen Feature-Branch",
    "teamwork.level3.requirement1.success": "Feature-Branch erstellt!",
    "teamwork.level3.requirement2.description": "Mache und committe Änderungen",
    "teamwork.level3.requirement2.success": "Änderungen committed!",
    "teamwork.level3.requirement3.description": "Push deinen Branch zum Remote",
    "teamwork.level3.requirement3.success": "Branch zum Remote gepusht - bereit für Review!",
    "teamwork.level3.requirement4.description": "Wechsle zu main Branch",
    "teamwork.level3.requirement4.success": "Zu main gewechselt!",
    "teamwork.level3.story.title": "Der Code-Review",
    "teamwork.level3.story.narrative": `Du hast gerade ein wichtiges Feature fertiggestellt: ein neues Dashboard für deine App. Zeit es durch Code-Review zu bekommen!

**Der Pull-Request-Prozess:**

1. **Push deinen Branch**: Deine Arbeit auf den Remote-Server hochladen
   \`git push origin feature/dashboard\`

2. **PR auf GitHub/GitLab öffnen**: (Wir simulieren das hier)
   - Gehe zu deinem Projekt auf GitHub
   - Klicke "New Pull Request"
   - Wähle deinen Branch und Ziel-Branch (main)
   - Schreibe eine klare Beschreibung:
     - Was ändert dieser PR?
     - Warum ist diese Änderung nötig?
     - Screenshots beifügen falls UI-Änderungen
   - Request reviewers aus deinem Team

3. **Review-Prozess**:
   Deine Teamkollegen werden:
   - Deinen Code Zeile für Zeile lesen
   - Kommentare und Vorschläge hinterlassen
   - Fragen zu Design-Entscheidungen stellen
   - Bugs oder Verbesserungen vorschlagen

4. **Adressiere Feedback**:
   - Mache angeforderte Änderungen
   - Push erneut zum gleichen Branch
   - Der PR wird automatisch aktualisiert

5. **Genehmigung und Merge**:
   Sobald genehmigt:
   - Jemand (oft du) klickt "Merge Pull Request"
   - Dein Code ist jetzt Teil von main!
   - Branch kann gelöscht werden

**Warum Code-Reviews wichtig sind:**
✓ Fängt Bugs früh
✓ Teilt Wissen im Team
✓ Verbessert Code-Qualität
✓ Mentoring-Möglichkeit
✓ Dokumentiert Entscheidungen

Deine Reviewerin Sarah kommentiert: "Großartige Arbeit! Nur ein paar kleine Vorschläge..." Nach Behebung der Vorschläge: "LGTM! 🚀" (Looks Good To Me)

Zeit zu mergen!`,
    "teamwork.level3.story.realWorldContext":
        "Pull Requests und Code-Reviews sind der Standard in professionellen Teams. Sie stellen sicher, dass Code-Qualität hoch bleibt, Wissen geteilt wird und Bugs früh gefangen werden. Plattformen wie GitHub, GitLab und Bitbucket bieten robuste PR-Workflows mit inline Kommentaren, automatisierten Tests und Genehmigungsprozessen.",
    "teamwork.level3.story.taskIntroduction":
        "Lerne den Pull-Request-Workflow: push, review und merge. Das ist wie professionelle Teams Code liefern.",

    // Mastery Stage
    "mastery.level1.name": "Multi-Branch Merge Challenge",
    "mastery.level1.description": "Meistere komplexe Merges über mehrere Branches mit Konflikten",
    "mastery.level1.objective1": "Merge mehrere Feature-Branches gleichzeitig",
    "mastery.level1.objective2": "Löse komplexe Merge-Konflikte",
    "mastery.level1.objective3": "Stage die gelösten Konflikte",
    "mastery.level1.objective4": "Vervollständige den Multi-Way-Merge",
    "mastery.level1.hint1": "Verwende git merge um mehrere Branches auf einmal zu mergen",
    "mastery.level1.hint2": "Analysiere jeden Konflikt sorgfältig - sie können interagieren",
    "mastery.level1.hint3": "Die beste Lösung kombiniert oft Elemente von allen Branches",
    "mastery.level1.hint4": "Teste deinen gemergten Code vor dem Committen",
    "mastery.level1.requirement1.description": "Merge alle Feature-Branches in main",
    "mastery.level1.requirement1.success": "Komplexer Merge initiiert! Jetzt löse die Konflikte.",
    "mastery.level1.requirement2.description": "Stage alle gelösten Dateien",
    "mastery.level1.requirement2.success": "Konflikte gelöst und gestaged!",
    "mastery.level1.requirement3.description": "Vervollständige den Merge mit einem Commit",
    "mastery.level1.requirement3.success": "Master-Level Merge abgeschlossen! Du hast Multi-Way-Merges erobert!",
    "mastery.level1.story.title": "Die Integrations-Challenge",
    "mastery.level1.story.narrative":
        "Drei Teams haben parallel für das Quartals-Release gearbeitet. Jedes Team hat kritische Features auf separaten Branches entwickelt. Jetzt ist Integrations-Tag und du bist der Lead Developer, der für das Mergen von allem verantwortlich ist. Die Herausforderung: Alle drei Branches haben gemeinsame Utility-Dateien modifiziert. Du musst alle Branches mergen und die Konflikte lösen um ein kohärentes, funktionierendes System zu schaffen.",
    "mastery.level1.story.realWorldContext":
        "Komplexe Multi-Branch-Merges sind üblich in großen Projekten mit mehreren parallelen Entwicklungs-Streams. Diese Fähigkeit zu meistern ist essentiell für Senior Developers und Technical Leads.",
    "mastery.level1.story.taskIntroduction":
        "Merge drei Feature-Branches mit überlappenden Änderungen und löse alle Konflikte um eine vereinte Codebasis zu schaffen.",

    "mastery.level2.name": "Arbeiten mit Git-Hooks",
    "mastery.level2.description": "Sieh dir an, was ein pre-commit-Hook prüft, und mach einen Commit, der ihn besteht",
    "mastery.level2.objective1": "Prüfe deine Änderung mit git diff, so wie der Hook sie sehen wird",
    "mastery.level2.objective2": "Entferne den fest eingetragenen API-Key und stage deine Änderung",
    "mastery.level2.objective3": "Committe eine Änderung, die den pre-commit-Hook besteht",
    "mastery.level2.hint1": "`cat .git/hooks/pre-commit` zeigt das Skript, das Git vor jedem Commit ausführt",
    "mastery.level2.hint2": "`git diff` zeigt die Zeile mit `sk-test-`: genau das, was der Hook blockieren würde",
    "mastery.level2.hint3":
        "Bearbeite `src/main.js` und lies den Key stattdessen aus einer Umgebungsvariable, zum Beispiel `const apiKey = process.env.PRICE_API_KEY;`",
    "mastery.level2.hint4": 'Dann `git add src/main.js` und `git commit -m "Load price API key from environment"`',
    "mastery.level2.requirement1.description": "Prüfe deine Änderung mit git diff",
    "mastery.level2.requirement1.success":
        "Entdeckt: ein fest eingetragener API-Key. Der Hook würde diesen Commit stoppen.",
    "mastery.level2.requirement2.description": "Stage src/main.js ohne den API-Key",
    "mastery.level2.requirement2.success": "Gestaged, und kein Key in Sicht. Die Suche des Hooks fände nichts.",
    "mastery.level2.requirement3.description": "Committe die bereinigte Änderung",
    "mastery.level2.requirement3.success": "Committet! Lint, Tests und die Geheimnis-Prüfung wären alle grün.",
    "mastery.level2.story.title": "Der Qualitätswächter",
    "mastery.level2.story.narrative":
        'Letzten Monat hat jemand einen Test-API-Key ins Repository gepusht, und das Team hat einen ganzen Nachmittag lang überall Keys ausgetauscht. Seitdem hat jedes Repository im Team einen **pre-commit-Hook**.\n\n"Ein Hook ist ein Skript in `.git/hooks/`", erklärt Alex. "Git führt `pre-commit` direkt vor dem Erstellen eines Commits aus. Endet das Skript mit einem Fehler, wird der Commit abgebrochen. Unserer startet Linter und Tests und durchsucht die gestagten Änderungen nach API-Keys. Schau ihn dir an: `cat .git/hooks/pre-commit`."\n\nDein neues Preis-Feature funktioniert, aber in `src/main.js` steht `const apiKey = \'sk-test-51Hx9f2\';`. Der Hook würde diesen Commit blockieren.\n\n"Prüf deine Änderung mit `git diff` und lies den Key dann aus einer Umgebungsvariable, statt ihn in den Code zu schreiben. Danach stagen und committen."\n\n*Hinweis: Dieser Simulator führt keine Hook-Skripte aus. Echtes Git würde dieses vor jedem Commit starten; hier prüft das Level dieselbe Regel für dich.*',
    "mastery.level2.story.realWorldContext":
        "Hooks liegen in .git/hooks, und das committet Git nie. Teams verteilen sie deshalb mit Tools wie Husky, pre-commit oder lefthook, die sie bei allen installieren. Ein Hook ist ein Sicherheitsnetz, keine Garantie: `git commit --no-verify` überspringt ihn. Und ist ein Geheimnis doch gepusht, reicht Löschen nicht. Tausch den Key aus.",
    "mastery.level2.story.taskIntroduction":
        "Prüfe deine Änderung mit `git diff`, entferne den Key aus `src/main.js`, dann stagen und committen.",

    "mastery.level3.name": "Die ultimative Git-Herausforderung",
    "mastery.level3.description":
        "Kombiniere alles was du gelernt hast in einer komplexen, praxisnahen Herausforderung",
    "mastery.level3.objective1": "Multi-Branch-Feature-Entwicklung bewältigen",
    "mastery.level3.objective2": "Merge-Konflikte lösen",
    "mastery.level3.objective3": "Saubere Historie mit Rebase aufrechterhalten",
    "mastery.level3.objective4": "Koordiniere mit Remote-Repository",
    "mastery.level3.hint1": "Das ist ein Szenario aus der Praxis - verwende alle Fähigkeiten die du gelernt hast",
    "mastery.level3.hint2": "Erstelle Feature-Branches für verschiedene Aufgaben",
    "mastery.level3.hint3": "Verwende rebase um Historie sauber zu halten",
    "mastery.level3.hint4": "Behandle Merge-Konflikte sorgfältig",
    "mastery.level3.requirement1.description": "Erstelle und merge mehrere Feature-Branches",
    "mastery.level3.requirement1.success": "Multi-Branch-Workflow gemeistert!",
    "mastery.level3.requirement2.description": "Behandle Konflikte professionell",
    "mastery.level3.requirement2.success": "Konflikt-Resolution gemeistert!",
    "mastery.level3.requirement3.description": "Halte saubere Git-Historie aufrecht",
    "mastery.level3.requirement3.success": "Saubere Historie erreicht!",
    "mastery.level3.requirement4.description": "Synchronisiere erfolgreich mit Remote",
    "mastery.level3.requirement4.success": "Remote-Koordination gemeistert! Du bist jetzt ein Git-Meister!",
    "mastery.level3.story.title": "Die ultimative Git-Challenge: Projekt-Launch-Tag",
    "mastery.level3.story.narrative": `🚀 **Heute ist Launch-Tag für dein Startup!** 🚀

Du bist Lead Developer bei QuickShip, einem vielversprechenden Startup. In 8 Stunden launched ihr die App. Aber es gibt Chaos:

**Die Situation:**
- 3 kritische Features müssen fertiggestellt werden
- Ein Produktions-Bug muss gefixt werden (HOTFIX!)
- Dein Teamkollege hat Änderungen gepusht die mit deinen kollidieren
- Die Release-Branch muss vorbereitet werden
- Alles muss zur richtigen Zeit gemergt werden

**Deine Mission:**

**Phase 1: Hotfix (DRINGEND!)**
Production ist broken! User können sich nicht einloggen.
- Erstelle hotfix-Branch von main
- Fixe auth.js
- Merge zurück zu main UND develop
- Tag v1.0.1

**Phase 2: Feature-Entwicklung**
Du arbeitest an 3 Features gleichzeitig:

Feature A: Payment-Integration
- Branch: feature/payment
- Files: payment.js
- Status: In progress

Feature B: Email-Benachrichtigungen
- Branch: feature/email
- Files: email.js
- Status: Ready to merge

Feature C: User-Dashboard
- Branch: feature/dashboard
- Files: dashboard.js
- Status: Wartet auf Review

**Phase 3: Merge-Konflikt-Chaos**
Dein Kollege Maria hat ihre Änderungen gepusht. Als du pullst:
\`\`\`
CONFLICT in app.js
CONFLICT in config.js
\`\`\`
Du musst entscheiden welcher Code beibehalten wird.

**Phase 4: Release-Vorbereitung**
- Erstelle release/2.0.0 von develop
- Update VERSION file
- Update CHANGELOG.md
- Merge zu main
- Tag v2.0.0
- Push alles!

**Phase 5: Clean-Up**
- Rebase feature-Branches wenn nötig
- Squash unwichtige Commits
- Schreibe perfekte Commit-Nachrichten
- Stelle sicher alle Branches sind synchronisiert

**Erfolgskriterien:**
✓ Hotfix ist deployed (v1.0.1 getaggt)
✓ Alle 3 Features sind sauber gemergt
✓ Keine Konflikte bleiben übrig
✓ Git-Historie ist sauber und linear
✓ Release v2.0.0 ist auf main
✓ Remote ist vollständig synchronisiert
✓ Dokumentation ist aktualisiert

**Timing ist kritisch:**
- Hotfix: 30 Minuten
- Feature-Merges: 1 Stunde
- Konflikt-Resolution: 45 Minuten
- Release-Prep: 1 Stunde
- Launch: 8:00 PM pünktlich!

"Okay Team," sagt dein CTO über Slack, "alle Eyes on Launch. Wir vertrauen dir bei Git. Du hast das!"

Das ist es. Alles wofür du trainiert hast. Zeit zu zeigen was du drauf hast!

**Erinnerung: Die Werkzeuge die du hast:**
- \`git branch\` - Branch-Verwaltung
- \`git switch/checkout\` - Branch-Navigation (bevorzuge git switch!)
- \`git merge\` - Änderungen kombinieren
- \`git rebase\` - Historie umschreiben
- \`git cherry-pick <commit-hash>\` - Selektive Commits (kopiert spezifische Commits von einem Branch zum anderen)
- \`git stash\` - Arbeit temporär speichern
- \`git pull/push\` - Remote-Sync
- \`git tag\` - Releases markieren
- \`git log\` - Historie untersuchen
- \`git reflog\` - Notfall-Wiederherstellung
- \`git bisect\` - Binäre Suche nach Bugs in der History
- \`git mv <alt> <neu>\` - Dateien umbenennen mit Git-History-Tracking

**Was ist git cherry-pick?**
Cherry-picking erlaubt dir, spezifische Commits von einem Branch zu einem anderen zu kopieren. Statt ganze Branches zu mergen, kannst du einzelne Commits auswählen. Perfekt um Hotfixes von einem Branch zum anderen zu übertragen!

Beispiel: \`git cherry-pick abc123\` - wendet Commit abc123 auf deinen aktuellen Branch an

**Was ist git bisect?**
Bisect hilft dir herauszufinden, welcher Commit einen Bug eingeführt hat, mittels binärer Suche. Git wird Commits für dich auschecken zum Testen, und du sagst ihm "good" oder "bad" bis es den problematischen Commit findet.

Beispiel:
\`git bisect start\`
\`git bisect bad\` (aktueller Commit ist kaputt)
\`git bisect good abc123\` (dieser alte Commit funktionierte)
Git führt dich dann durch das Testen von Commits bis es den ersten kaputten findet!

**Was ist git mv?**
Verschiebe oder benenne Dateien um während die Git-Historie erhalten bleibt. Besser als manuelles Umbenennen weil Git die Umbenennung verfolgt.

Beispiel: \`git mv alter-name.js neuer-name.js\`

Viel Erfolg, Git-Meister! 🚀`,
    "mastery.level3.story.realWorldContext":
        "Das ist ein realistisches Szenario das Lead Developers täglich erleben: Multiple Branches jonglieren, Konflikte lösen, Hotfixes koordinieren und Release-Management - alles während der Druck hoch ist. Die Fähigkeit mit komplexen Git-Situationen umzugehen unterscheidet Senior Developers von Juniors.",
    "mastery.level3.story.taskIntroduction":
        "Beweise deine Git-Meisterschaft indem du einen komplexen, praxisnahen Projekt-Launch mit mehreren Features, Hotfixes, Konflikten und Release-Management bewältigst.",

    // Intro Level 4
    "intro.level4.name": "Änderungen inspizieren",
    "intro.level4.description": "Sieh genau, was sich in deinen Dateien geändert hat",
    "intro.level4.objective1": "Finde heraus, welche Dateien geändert wurden",
    "intro.level4.objective2": "Untersuche die genauen Änderungen Zeile für Zeile",
    "intro.level4.hint1": "Verwende `git status`, um zu sehen, welche Dateien geändert wurden",
    "intro.level4.hint2": "Verwende `git diff`, um die genauen Änderungen in diesen Dateien zu sehen",
    "intro.level4.hint3": "Mit `git diff <datei>` kannst du auch eine einzelne Datei untersuchen",
    "intro.level4.requirement1.description": "Prüfe, welche Dateien geändert wurden",
    "intro.level4.requirement1.success": "Gut! `git status` zeigt, dass src/config.js geändert wurde.",
    "intro.level4.requirement2.description": "Zeige die genauen Änderungen mit git diff",
    "intro.level4.requirement2.success":
        "Ausgezeichnet! Jetzt siehst du genau, welche Zeilen sich geändert haben, bevor irgendetwas committet wird.",
    "intro.level4.story.title": "Die mysteriöse Änderung",
    "intro.level4.story.narrative":
        'Montagmorgen bei TechStart. Alex kommt mit besorgtem Blick an deinen Schreibtisch.\n\n"Sarah hat am Freitag an diesem Laptop gearbeitet und etwas an der Website-Konfiguration geändert, es aber nie committet. Jetzt ist sie im Urlaub, und wir releasen heute. Ich muss genau wissen, was sie geändert hat."\n\nEr erklärt: "`git status` sagt dir nur, WELCHE Dateien sich geändert haben. Um zu sehen, WAS sich darin geändert hat, nutzen wir `git diff`. Der Befehl vergleicht deine Arbeitsdateien mit dem letzten Commit und zeigt jede hinzugefügte und entfernte Zeile."\n\n"Prüfe zuerst den Status des Repositories und untersuche die Änderung dann mit `git diff`. Zeilen mit + wurden hinzugefügt, Zeilen mit - wurden entfernt."',
    "intro.level4.story.realWorldContext":
        "Entwickler führen `git diff` viele Male am Tag aus - besonders direkt vor dem Committen. Wer seine eigenen Änderungen zuerst überprüft, entdeckt Debug-Flags, vergessenen Testcode und Secrets, bevor sie in der Projekt-Historie landen.",
    "intro.level4.story.taskIntroduction":
        "Finde mit `git status` die geänderte Datei und sieh dir dann mit `git diff` genau an, was sich geändert hat.",

    // Files Level 4
    "files.level4.name": "Dateien umbenennen",
    "files.level4.description": "Benenne eine Datei mit Git um und erhalte ihre Historie",
    "files.level4.objective1": "Benenne src/app-config.js mit git mv in src/config.js um",
    "files.level4.objective2": "Committe die Umbenennung mit einer aussagekräftigen Nachricht",
    "files.level4.hint1": "Verwende den Befehl `git mv <alter-Name> <neuer-Name>`",
    "files.level4.hint2": "`git mv` benennt die Datei um und staged die Änderung in einem Schritt",
    "files.level4.hint3": "Schließe mit `git commit -m 'Deine Nachricht'` ab, um die Umbenennung festzuhalten",
    "files.level4.requirement1.description": "Benenne die Datei mit git mv um",
    "files.level4.requirement1.success":
        "Sehr gut! Git hat die Datei umbenannt und die Änderung bereits für dich gestaged.",
    "files.level4.requirement2.description": "Committe die Umbenennung mit einer Nachricht",
    "files.level4.requirement2.success": "Perfekt! Die Umbenennung ist jetzt Teil der Projekthistorie.",
    "files.level4.story.title": "Ordnung im Code",
    "files.level4.story.narrative":
        '"Eine Sache noch vor dem Code-Review", sagt Alex und zeigt auf deinen Dateibaum. "Wir haben uns im Team auf kurze, einheitliche Dateinamen geeinigt. app-config.js soll einfach config.js heißen."\n\nEr ergänzt: "Benenne sie aber nicht einfach im Datei-Explorer um! Nutze stattdessen `git mv` - das benennt die Datei um und staged die Änderung in einem einzigen Schritt, sodass Git die Historie der Datei behält."',
    "files.level4.story.realWorldContext":
        "Dateien werden ständig umbenannt, wenn Projekte wachsen und sich Namenskonventionen weiterentwickeln. Mit `git mv` hält Git die Umbenennung sauber fest, statt nur eine Löschung und eine völlig neue Datei zu sehen.",
    "files.level4.story.taskIntroduction":
        "Benenne src/app-config.js mit `git mv` in src/config.js um und committe die Änderung anschließend.",

    // Branches Level 6
    "branches.level6.name": "Branch-Aufräumarbeiten",
    "branches.level6.description": "Lösche gemergte und verworfene Branches, um dein Repository aufgeräumt zu halten",
    "branches.level6.objective1": "Lösche den gemergten Branch feature/search-filters",
    "branches.level6.objective2": "Lösche den verworfenen Branch experiment/new-ui mit Force",
    "branches.level6.hint1": "Führe `git branch` aus, um zu sehen, welche Branches noch existieren",
    "branches.level6.hint2":
        "Verwende `git branch -d feature/search-filters` - das kleine -d löscht nur Branches, die vollständig gemergt sind",
    "branches.level6.hint3":
        "Ungemergte Branches lehnt Git mit -d ab. Verwende `git branch -D experiment/new-ui`, um das Löschen zu erzwingen",
    "branches.level6.requirement1.description": "Lösche den gemergten Branch feature/search-filters mit git branch -d",
    "branches.level6.requirement1.success":
        "Gut gemacht! Git hat das Löschen erlaubt, weil alles aus feature/search-filters bereits in main ist.",
    "branches.level6.requirement2.description": "Lösche den verworfenen Branch experiment/new-ui mit git branch -D",
    "branches.level6.requirement2.success":
        "Perfekt! Mit -D hast du das ungemergte Experiment verworfen - deine Branch-Liste ist wieder sauber.",
    "branches.level6.story.title": "Frühjahrsputz im Repository",
    "branches.level6.story.narrative":
        '"Unsere Branch-Liste wird langsam unübersichtlich", sagt Alex und scrollt durchs Repository. "Die Suchfilter aus feature/search-filters wurden schon vor Wochen in main gemergt, und experiment/new-ui war ein Prototyp, gegen den wir uns entschieden haben."\n\nEr erklärt: "Verwende `git branch -d` für den gemergten Branch - das kleine -d ist sicher, weil Git prüft, dass nichts verloren geht. Beim Experiment wird Git sich weigern, denn seine Commits wurden nie gemergt. Dafür gibt es das große -D: Es löscht den Branch auch mit ungemergter Arbeit - benutze es also nur, wenn du sicher bist."',
    "branches.level6.story.realWorldContext":
        "In echten Projekten sammeln sich mit der Zeit Dutzende verwaiste Branches an. Gemergte Branches regelmäßig zu löschen hält das Repository übersichtlich. Das kleine -d ist der sichere Standard, weil Git ungemergte Commits schützt, während -D Arbeit bewusst verwirft - die Commits lassen sich oft noch über das Reflog retten, aber darauf solltest du dich nie verlassen.",
    "branches.level6.story.taskIntroduction":
        "Lösche zuerst den gemergten Branch feature/search-filters mit `git branch -d` und erzwinge danach das Löschen des verworfenen Branches experiment/new-ui mit `git branch -D`.",

    // Merge Level 4
    "merge.level4.name": "Merge-Konflikte lösen",
    "merge.level4.description": "Löse einen Merge-Konflikt von Hand und schließe den Merge ab",
    "merge.level4.objective1": "Prüfe mit git status, welche Datei im Konflikt steht",
    "merge.level4.objective2": "Bearbeite src/api.js, entferne die Konfliktmarker und stage die gelöste Datei",
    "merge.level4.objective3": "Schließe den Merge mit einem Commit ab",
    "merge.level4.hint1": "Starte mit `git status`, um zu sehen, welche Dateien im Konflikt stehen",
    "merge.level4.hint2":
        "Öffne `src/api.js` und entferne die Konfliktmarker (`<<<<<<<`, `=======`, `>>>>>>>`) — behalte den Code, den das Team braucht, und stage die Datei danach mit `git add .`",
    "merge.level4.hint3": "Schließe den Merge mit `git commit -m 'Resolve merge conflict'` ab",
    "merge.level4.requirement1.description": "Untersuche den Konflikt mit git status",
    "merge.level4.requirement1.success":
        "Gut! Jetzt weißt du genau, welche Datei deine Aufmerksamkeit braucht: src/api.js.",
    "merge.level4.requirement2.description": "Stage die gelöste Datei",
    "merge.level4.requirement2.success": "Super! Die gelöste Datei ist gestagt — kein Konfliktmarker mehr übrig.",
    "merge.level4.requirement3.description": "Committe, um den Merge abzuschließen",
    "merge.level4.requirement3.success": "Stark! Du hast deinen ersten Merge-Konflikt wie ein Profi gelöst.",
    "merge.level4.story.title": "Kein Zurückweichen mehr",
    "merge.level4.story.narrative":
        '"Erinnerst du dich an den Merge, den wir abgebrochen haben?", fragt Sarah mit einem Lächeln. "Der Rate-Limiter muss heute live gehen — diesmal lösen wir den Konflikt, statt auszuweichen."\n\nSie zeigt auf deinen Bildschirm: "Git hat den Konflikt direkt in der Datei markiert. Alles zwischen <<<<<<< HEAD und ======= ist unsere Version aus main, alles darunter bis >>>>>>> kommt aus feature/rate-limit. Deine Aufgabe: Bearbeite die Datei, behalte, was wir brauchen, und lösche die Marker. Danach `git add` und `git commit` — so schließt man einen Merge ab."',
    "merge.level4.story.realWorldContext":
        "Konflikte zu lösen gehört in Teams zum Alltag. Die Schritte sind immer gleich: 1) Konfliktdatei öffnen, 2) entscheiden, welcher Code überlebt (oft eine Kombination aus beidem), 3) Marker entfernen, 4) Datei stagen und committen. Moderne Editoren heben die Marker für dich hervor, aber darunter steckt genau dieser Workflow.",
    "merge.level4.story.taskIntroduction":
        "Ein Merge von feature/rate-limit nach main ist mit einem Konflikt in src/api.js stehen geblieben. Prüfe den Status, löse den Konflikt in der Datei, stage sie und schließe den Merge mit einem Commit ab.",

    // Rebase Level 5
    "rebase.level5.name": "Rebasen ohne Branch-Wechsel",
    "rebase.level5.description":
        "Lerne die Zwei-Argumente-Form von git rebase kennen, um einen Branch zu rebasen, ohne ihn vorher auszuchecken",
    "rebase.level5.objective1":
        "Rebase den Branch feature/payment-api mit der Zwei-Argumente-Form von git rebase auf main",
    "rebase.level5.hint1":
        "Du kannst zwei Argumente übergeben: `git rebase <upstream> <branch>` — Git checkt `<branch>` aus und rebased ihn in einem Schritt auf `<upstream>`",
    "rebase.level5.hint2": "Versuche `git rebase main feature/payment-api` — du musst vorher nicht den Branch wechseln",
    "rebase.level5.requirement1.description": "Rebase feature/payment-api mit der Zwei-Argumente-Form auf main",
    "rebase.level5.requirement1.success":
        "Stark! Du hast feature/payment-api mit einem einzigen Befehl auf main rebased — ganz ohne Branch-Wechsel.",
    "rebase.level5.story.title": "Ein Befehl, zwei Argumente",
    "rebase.level5.story.narrative":
        '"Heute Abend shippen wir das Payments-Release", sagt Alex mit Blick auf das Board. "Du bist gerade auf main und prüfst das Release — und der Branch feature/payment-api hinkt schon wieder hinterher."\n\nEr grinst: "Hier ist ein Trick, den viele übersehen: git rebase akzeptiert ein zweites Argument. Statt zuerst den Branch zu wechseln, sagst du Git direkt im Befehl, welcher Branch rebased werden soll — Git checkt ihn aus und spielt ihn in einem Rutsch auf main neu ein."',
    "rebase.level5.story.realWorldContext":
        "Die Zwei-Argumente-Form git rebase <upstream> <branch> ist im Alltag eine praktische Abkürzung: Sie checkt <branch> aus und rebased ihn in einem einzigen Schritt auf <upstream>. Das spart einen zusätzlichen Checkout und hält stressige Release-Tage im Fluss.",
    "rebase.level5.story.taskIntroduction":
        "Du bist auf main. Rebase feature/payment-api mit einem einzigen Befehl auf main: git rebase main feature/payment-api",

    // Remote Level 4
    "remote.level4.name": "Upstream-Tracking mit -u",
    "remote.level4.description": "Setze einmal ein Upstream und pushe danach ganz ohne Argumente",
    "remote.level4.objective1": "Veröffentliche den login-form Branch mit Upstream-Tracking",
    "remote.level4.objective2": "Committe die verbesserten Fehlermeldungen",
    "remote.level4.objective3": "Pushe erneut — diesmal ganz ohne Argumente",
    "remote.level4.hint1":
        "Veröffentliche zuerst den Branch: `git push -u origin login-form`. Das `-u` Flag verknüpft deinen lokalen Branch mit dem Remote-Branch.",
    "remote.level4.hint2":
        "Stage und committe dann den Feinschliff: `git add .` gefolgt von `git commit -m 'Polish login error messages'`",
    "remote.level4.hint3":
        "Da das Upstream gesetzt ist, reicht jetzt ein einfaches `git push` — ohne Remote und ohne Branch-Namen.",
    "remote.level4.requirement1.description":
        "Veröffentliche den login-form Branch mit `git push -u origin login-form`",
    "remote.level4.requirement1.success":
        "Branch veröffentlicht! Git merkt sich jetzt, dass login-form origin/login-form trackt.",
    "remote.level4.requirement2.description": "Committe die verbesserten Fehlermeldungen in src/login.js",
    "remote.level4.requirement2.success":
        "Super! Dein Feinschliff ist lokal committet — nur noch einen Schritt vom Team entfernt.",
    "remote.level4.requirement3.description": "Pushe deinen neuen Commit mit einem einfachen `git push`",
    "remote.level4.requirement3.success":
        "Perfekt! Ein einfaches `git push` hat gereicht — das ist die Stärke von Upstream-Tracking.",
    "remote.level4.story.title": "Einmal setzen, für immer pushen",
    "remote.level4.story.narrative":
        '"Das Login-Formular sieht fantastisch aus!", sagt Alex und rollt mit seinem Stuhl an deinen Schreibtisch bei TechStart. "Veröffentliche deinen `login-form` Branch, damit das Team mit dem Review starten kann. Und tu dir selbst einen Gefallen: Pushe ihn mit `-u`. Dieses Flag setzt das Upstream — Git merkt sich, zu welchem Remote-Branch dein lokaler Branch gehört."\n\nEr grinst: "In `src/login.js` sehe ich noch eine uncommittete Verbesserung — die freundlicheren Fehlermeldungen. Veröffentliche zuerst den Branch, committe dann den Feinschliff und pushe erneut. Achte genau hin: Beim zweiten Mal reicht ein einfaches `git push`. Kein Remote, kein Branch-Name — Git weiß schon, wohin es geht."',
    "remote.level4.story.realWorldContext":
        "Der allererste Push eines neuen Branches ist fast immer `git push -u origin <branch>`. Sobald das Upstream gesetzt ist, funktionieren `git push` und `git pull` ohne Argumente, und `git status` kann dir sagen, wie viele Commits du dem Remote voraus oder hinterher bist. Ohne Upstream stoppt dich Git mit dem berühmten Fehler: 'The current branch has no upstream branch.'",
    "remote.level4.story.taskIntroduction":
        "Veröffentliche den Branch mit `git push -u origin login-form`, committe dann die verbesserten Fehlermeldungen und pushe sie mit einem einfachen `git push`.",

    // Workflow Level 4
    "workflow.level4.name": "Der perfekte Commit: Amend",
    "workflow.level4.description":
        "Repariere deinen letzten Commit mit git commit --amend, bevor jemand den Fehler bemerkt",
    "workflow.level4.objective1": "Stage die vergessene Konfigurationsdatei",
    "workflow.level4.objective2": "Ergänze deinen letzten Commit mit der Datei und korrigiere die Nachricht",
    "workflow.level4.objective3": "Pushe den korrigierten Commit zum Remote",
    "workflow.level4.hint1":
        "Führe `git status` aus — die aktualisierte /src/config.js wurde nie gestaged, dein Fix-Commit ist also unvollständig.",
    "workflow.level4.hint2": "Stage die fehlende Datei mit `git add src/config.js` (oder `git add .`).",
    "workflow.level4.hint3":
        "Nutze `git commit --amend -m 'Fix login timeout'`, um die gestagte Datei in deinen letzten Commit aufzunehmen UND den Tippfehler in der Nachricht zu korrigieren.",
    "workflow.level4.hint4":
        "Amend ist hier sicher, weil der Commit noch nie gepusht wurde. Schließe mit `git push origin main` ab. Ändere niemals Commits, die bereits gepusht sind!",
    "workflow.level4.requirement1.description": "Stage die vergessene Konfigurationsdatei",
    "workflow.level4.requirement1.success":
        "Datei gestaged! Jetzt kann sie in den vorherigen Commit aufgenommen werden.",
    "workflow.level4.requirement2.description": "Ergänze den letzten Commit mit 'git commit --amend'",
    "workflow.level4.requirement2.success":
        "Commit ergänzt! Ein Bug, ein sauberer Commit — inklusive Konfigurationsdatei und fehlerfreier Nachricht.",
    "workflow.level4.requirement3.description": "Pushe den korrigierten Commit mit 'git push origin main'",
    "workflow.level4.requirement3.success":
        "Gepusht! Niemand wird je von dem Tippfehler erfahren — deine History sieht aus, als hättest du alles beim ersten Mal richtig gemacht.",
    "workflow.level4.story.title": "Der fast perfekte Commit",
    "workflow.level4.story.narrative":
        'Es ist Freitag, 16:55 Uhr bei TechStart. Du hast gerade den Fix für den Login-Timeout-Bug committet und greifst schon nach deiner Jacke, als Teamlead Alex mit dem Stuhl an deinen Schreibtisch rollt.\n\n"Moment — schau dir deinen letzten Commit an," sagt Alex und zeigt auf den Bildschirm.\n\n`git log` zeigt deine Commit-Nachricht: **"Fix login timout"**. Autsch, ein Tippfehler. Und `git status` offenbart etwas Schlimmeres: `src/config.js` — die Datei, die den Session-Timeout tatsächlich auf 30 Minuten erhöht — wurde nie gestaged. Dein "Fix"-Commit enthält nur die halbe Lösung.\n\n"Keine Panik," grinst Alex. "Du hast noch nicht gepusht. Das heißt, wir können den letzten Commit umschreiben, als wäre der Fehler nie passiert."\n\n**Was macht `git commit --amend`?**\nEs ERSETZT deinen letzten Commit durch eine korrigierte Version:\n- Alles, was aktuell gestaged ist, wird in den Commit aufgenommen\n- Mit `-m` kannst du eine ganz neue Commit-Nachricht schreiben\n- Der alte Commit wird verworfen — die History bleibt sauber\n\n**Der Rettungsplan:**\n1. Stage die vergessene Datei: `git add src/config.js`\n2. Schreibe den Commit um: `git commit --amend -m "Fix login timeout"`\n3. Liefere aus: `git push origin main`\n\n**Die goldene Regel:** Ändere nur Commits, die NOCH NICHT gepusht wurden. Amend schreibt die History um — wenn Teamkollegen den alten Commit bereits gepullt haben, verursachst du Chaos in jedem Klon. Lokal und ungepusht? Dann nur zu.',
    "workflow.level4.story.realWorldContext":
        "Eine Datei zu vergessen oder einen Tippfehler in der Commit-Nachricht zu machen, passiert jedem Entwickler — jede Woche. `git commit --amend` ist das Alltagswerkzeug für eine saubere History: eine logische Änderung, ein polierter Commit. Professionelle Teams folgen einer eisernen Regel: Ändere niemals einen Commit, der bereits gepusht wurde, denn das Umschreiben geteilter History zerstört die Repositories deiner Teamkollegen.",
    "workflow.level4.story.taskIntroduction":
        "Rette deinen letzten Commit: Stage die vergessene Konfigurationsdatei, ergänze den Commit mit korrigierter Nachricht und pushe eine History, die so sauber ist, dass niemand je etwas merken wird.",

    // Reset Level 4
    "reset.level4.name": "Sicheres Rückgängigmachen mit Revert",
    "reset.level4.description": "Mache einen öffentlichen Commit rückgängig, ohne die Historie umzuschreiben",
    "reset.level4.objective1": "Untersuche die Historie, um den fehlerhaften Commit zu finden",
    "reset.level4.objective2": "Mache den letzten Commit sicher mit revert rückgängig",
    "reset.level4.hint1": "Nutze `git log --oneline` für eine kompakte Historie",
    "reset.level4.hint2": "`git revert HEAD` erstellt einen neuen Commit, der den letzten aufhebt",
    "reset.level4.hint3":
        "Anders als `git reset` schreibt revert niemals Historie um, die Teammitglieder bereits gepullt haben",
    "reset.level4.requirement1.description": "Zeige die kompakte Commit-Historie",
    "reset.level4.requirement1.success": "Da ist er — 'Quick fix without review' ist der fehlerhafte Commit ganz oben.",
    "reset.level4.requirement2.description": "Mache den letzten Commit rückgängig",
    "reset.level4.requirement2.success":
        "Perfekt! Ein neuer Revert-Commit hebt die Änderung auf — die Historie bleibt intakt.",
    "reset.level4.story.title": "Der Fix, der die Rückerstattungen zerstörte",
    "reset.level4.story.narrative":
        "Alarmstufe Rot! Jemand hat einen 'Quick Fix' ohne Review direkt auf main gepusht — und er zerstört den Rückerstattungs-Flow.\n\nAlex eilt herbei: \"Wir können hier kein `git reset` verwenden. Der Commit ist bereits öffentlich und das ganze Team hat ihn gepullt. Wenn wir jetzt die Historie umschreiben, geht bei allen das Repository kaputt.\n\nGenau dafür gibt es `git revert`: Es erstellt einen NEUEN Commit, der den fehlerhaften aufhebt. Die Historie bleibt intakt und alle bleiben synchron.\"",
    "reset.level4.story.realWorldContext":
        "Auf gemeinsamen Branches nutzen professionelle Teams fast immer revert statt reset. Öffentliche Historie umzuschreiben verursacht Chaos bei allen, die sie bereits gepullt haben.",
    "reset.level4.story.taskIntroduction":
        "Prüfe die Historie mit `git log --oneline` und mache dann den fehlerhaften Commit mit `git revert HEAD` rückgängig.",

    // Stash Level 4
    "stash.level4.name": "Behalte dein Backup: Stash Apply",
    "stash.level4.description": "Wende gestashte Arbeit an und behalte den Stash als Backup",
    "stash.level4.objective1": "Stashe dein riskantes Experiment",
    "stash.level4.objective2": "Hole die Arbeit mit apply zurück (Stash bleibt erhalten)",
    "stash.level4.objective3": "Committe das Experiment, sobald du ihm vertraust",
    "stash.level4.hint1": "`git stash` sichert deine Änderungen und hinterlässt einen sauberen Arbeitsbereich",
    "stash.level4.hint2":
        "`git stash apply` stellt die Änderungen wieder her, behält aber eine Kopie im Stash — anders als `git stash pop`",
    "stash.level4.hint3": 'Nach dem Stagen mit `git add` committest du mit `git commit -m "Nachricht"`',
    "stash.level4.requirement1.description": "Stashe deine aktuellen Änderungen",
    "stash.level4.requirement1.success": "Experiment sicher verstaut — dein Arbeitsbereich ist sauber.",
    "stash.level4.requirement2.description": "Wende den Stash an, ohne ihn zu löschen",
    "stash.level4.requirement2.success": "Arbeit wiederhergestellt — und der Stash enthält weiterhin dein Backup!",
    "stash.level4.requirement3.description": "Committe das Experiment",
    "stash.level4.requirement3.success":
        "Committet! Das Stash-Backup hat dich davor bewahrt, die riskante Arbeit zu verlieren.",
    "stash.level4.story.title": "Das riskante Experiment",
    "stash.level4.story.narrative":
        'Du experimentierst mit Fuzzy-Suche — vielversprechend, aber riskant.\n\nAlex schlägt vor: "Bevor du weitermachst, stashe es. Und hier ein Profi-Trick: Nutze `git stash apply` statt `pop`, wenn du es zurückholst. Apply stellt deine Änderungen wieder her, BEHÄLT aber die Kopie im Stash. Wenn dein nächster Schritt schiefgeht, ist dein Backup noch da."',
    "stash.level4.story.realWorldContext":
        "Entwickler nutzen `apply` statt `pop`, wenn sie ein Sicherheitsnetz wollen: Der Stash-Eintrag bleibt als Backup bestehen, bis sie ihn explizit löschen.",
    "stash.level4.story.taskIntroduction":
        "Stashe das Experiment, hole es mit `git stash apply` zurück und committe es dann.",

    // Teamwork Level 4
    "teamwork.level4.name": "Review vor dem Ausliefern",
    "teamwork.level4.description": "Prüfe deine eigenen Änderungen mit git diff, bevor du committest",
    "teamwork.level4.objective1": "Prüfe deine ungestagten Änderungen",
    "teamwork.level4.objective2": "Stage die geprüften Änderungen",
    "teamwork.level4.objective3": "Kontrolliere, was gleich committet wird",
    "teamwork.level4.objective4": "Committe die geprüften Änderungen",
    "teamwork.level4.hint1": "`git diff` zeigt Änderungen im Arbeitsverzeichnis, die noch nicht gestagt sind",
    "teamwork.level4.hint2": "`git diff --staged` zeigt genau, was in den nächsten Commit wandert",
    "teamwork.level4.hint3": "Erst prüfen, dann `git add`, nochmal mit `--staged` prüfen, dann committen",
    "teamwork.level4.requirement1.description": "Zeige deine ungestagten Änderungen",
    "teamwork.level4.requirement1.success": "Gute Angewohnheit! Du hast den Diff geprüft, bevor du etwas gestagt hast.",
    "teamwork.level4.requirement2.description": "Stage die Änderungen",
    "teamwork.level4.requirement2.success": "Änderungen gestagt — bereit für den letzten Check.",
    "teamwork.level4.requirement3.description": "Zeige die gestagten Änderungen",
    "teamwork.level4.requirement3.success": "Genau das landet im Commit. Keine Überraschungen.",
    "teamwork.level4.requirement4.description": "Committe die geprüften Änderungen",
    "teamwork.level4.requirement4.success": "Mit Vertrauen ausgeliefert — zweimal geprüft, einmal committet!",
    "teamwork.level4.story.title": "Die Selbst-Review-Gewohnheit",
    "teamwork.level4.story.narrative":
        'Deine Kollegin Sarah hat sich gerade blamiert: Sie hat versehentlich eine Debug-Zeile committet und der Reviewer hat es im Pull Request entdeckt. Peinlich.\n\nAlex teilt die goldene Regel des Teams: "Prüfe deinen EIGENEN Diff, bevor ihn jemand anderes sieht. `git diff` zeigt, was du geändert hast, und nach dem Stagen zeigt `git diff --staged` genau, was in den Commit wandert. Zwei schnelle Checks, die Debug-Zeilen, Tippfehler und vergessene Dateien abfangen."',
    "teamwork.level4.story.realWorldContext":
        "Den eigenen Diff vor dem Committen zu prüfen ist eine der wirkungsvollsten Gewohnheiten in professionellen Teams — Fehler werden abgefangen, bevor sie überhaupt ins Code-Review gelangen.",
    "teamwork.level4.story.taskIntroduction":
        "Prüfe mit `git diff`, stage mit `git add`, verifiziere mit `git diff --staged` und committe dann.",

    // Advanced Level 4
    "advanced.level4.name": "Fehlerjagd mit Bisect",
    "advanced.level4.description": "Finde den Commit, der die App zerstört hat, per binärer Suche",
    "advanced.level4.objective1": "Starte eine Bisect-Sitzung",
    "advanced.level4.objective2": "Markiere die kaputte und die funktionierende Version",
    "advanced.level4.objective3": "Beende die Bisect-Sitzung",
    "advanced.level4.hint1": "`git bisect start` beginnt die binäre Suche durch deine Historie",
    "advanced.level4.hint2":
        "Markiere den aktuellen kaputten Stand mit `git bisect bad`, dann einen funktionierenden Commit mit `git bisect good <commit>` (z. B. `git bisect good HEAD~3`)",
    "advanced.level4.hint3": "Wenn du fertig bist, bringt dich `git bisect reset` zum Ausgangspunkt zurück",
    "advanced.level4.requirement1.description": "Starte das Bisecting",
    "advanced.level4.requirement1.success": "Bisect-Sitzung gestartet — Git ist bereit, den Übeltäter einzukreisen.",
    "advanced.level4.requirement2.description": "Markiere den aktuellen Commit als fehlerhaft",
    "advanced.level4.requirement2.success": "Aktuelle Version als kaputt markiert.",
    "advanced.level4.requirement3.description": "Markiere einen funktionierenden Commit als gut",
    "advanced.level4.requirement3.success":
        "Git kennt jetzt den Gut/Schlecht-Bereich und kann dazwischen binär suchen!",
    "advanced.level4.requirement4.description": "Beende die Bisect-Sitzung",
    "advanced.level4.requirement4.success": "Sitzung beendet — du hast den Übeltäter in logarithmischer Zeit gefunden!",
    "advanced.level4.story.title": "Die Nadel im Heuhaufen",
    "advanced.level4.story.narrative":
        'Die Suche ist in Produktion kaputt — aber letzte Woche funktionierte sie noch, und dazwischen liegen Dutzende Commits.\n\nAlex grinst: "Jeden Commit von Hand zu prüfen würde Stunden dauern. `git bisect` macht eine binäre Suche: Nenne ihm einen kaputten und einen funktionierenden Commit, und es checkt wiederholt die Mitte aus, bis es den exakten Commit findet, der alles zerstört hat. Zwanzig Commits? Nur etwa fünf Prüfungen."',
    "advanced.level4.story.realWorldContext":
        "git bisect ist der schnellste Weg, Regressionen in großen Historien zu finden. Bei 1000 Commits braucht die binäre Suche nur ~10 Schritte bis zum Übeltäter.",
    "advanced.level4.story.taskIntroduction":
        "Starte mit `git bisect start`, markiere Versionen mit `bad` und `good` und beende mit `git bisect reset`.",

    // Archaeology Level 4
    "archaeology.level4.name": "Arbeitsverzeichnis-Rettung",
    "archaeology.level4.description": "Mache versehentliche Änderungen mit git restore rückgängig",
    "archaeology.level4.objective1": "Entferne die versehentlich gestagte Config-Änderung aus der Staging-Area",
    "archaeology.level4.objective2": "Verwirf die verstümmelten Änderungen in der Notizdatei",
    "archaeology.level4.hint1":
        "`git restore --staged config.js` nimmt eine Datei aus der Staging-Area, ohne ihre Änderungen zu verlieren",
    "archaeology.level4.hint2":
        "`git restore notes.md` verwirft Änderungen im Arbeitsverzeichnis und stellt die committete Version wieder her",
    "archaeology.level4.hint3": "Prüfe jederzeit mit `git status`, was gestagt und was geändert ist",
    "archaeology.level4.requirement1.description": "Entferne die Config-Datei aus der Staging-Area",
    "archaeology.level4.requirement1.success": "Die lokale URL ist raus aus der Staging-Area — Krise abgewendet.",
    "archaeology.level4.requirement2.description": "Stelle die Notizdatei auf den committeten Stand zurück",
    "archaeology.level4.requirement2.success":
        "Das Meisterwerk der Katze ist weg — deine Notizen sind zurück auf dem committeten Stand.",
    "archaeology.level4.story.title": "Der Tastatur-Katzen-Vorfall",
    "archaeology.level4.story.narrative":
        'Doppeltes Unglück: Erst hast du versehentlich eine Config-Änderung gestagt, die die App auf localhost zeigen lässt — das darf auf KEINEN Fall committet werden. Dann ist deine Katze über die Tastatur gelaufen und hat deine Sprint-Notizen verstümmelt.\n\nAlex lacht: "Passiert jedem. `git restore --staged` holt eine Datei aus der Staging-Area zurück, und `git restore` ohne Flag verwirft Änderungen im Arbeitsverzeichnis und stellt die letzte committete Version wieder her. Zwei verschiedene Rettungen, ein Befehl."',
    "archaeology.level4.story.realWorldContext":
        "git restore ist der moderne, sicherere Ersatz für die alten Rezepte 'git checkout -- datei' und 'git reset HEAD datei' zum Unstagen und Verwerfen von Änderungen.",
    "archaeology.level4.story.taskIntroduction":
        "Entferne config.js mit `git restore --staged config.js` aus der Staging-Area und verwirf dann die Änderungen an notes.md mit `git restore notes.md`.",

    // Mastery Level 4
    "mastery.level4.name": "Das perfekte Release",
    "mastery.level4.description": "Korrigiere den letzten Commit mit --amend und tagge das Release",
    "mastery.level4.objective1": "Stage die vergessenen Release Notes",
    "mastery.level4.objective2": "Ergänze sie per Amend im Release-Commit",
    "mastery.level4.objective3": "Tagge das fertige Release",
    "mastery.level4.hint1": "Stage die vergessene Datei mit `git add .`",
    "mastery.level4.hint2": '`git commit --amend -m "Nachricht"` fügt gestagte Änderungen dem vorherigen Commit hinzu',
    "mastery.level4.hint3": 'Erstelle einen annotierten Tag mit `git tag -a v3.0.0 -m "Release 3.0.0"`',
    "mastery.level4.requirement1.description": "Stage die Release Notes",
    "mastery.level4.requirement1.success": "Release Notes gestagt — bereit für den Release-Commit.",
    "mastery.level4.requirement2.description": "Ergänze den vorherigen Commit",
    "mastery.level4.requirement2.success":
        "Der Release-Commit enthält jetzt die Notes — als hättest du sie nie vergessen.",
    "mastery.level4.requirement3.description": "Erstelle einen annotierten Release-Tag",
    "mastery.level4.requirement3.success":
        "v3.0.0 getaggt — ein Release wie aus dem Bilderbuch. Du hast Git wahrhaft gemeistert!",
    "mastery.level4.story.title": "Ein Commit, sie alle zu binden",
    "mastery.level4.story.narrative":
        "Release-Tag! Du hast 'Prepare release v3.0.0' committet — und entdeckst dann die Release-Notes-Datei: ungestagt und vergessen. Ein zweiter 'Ups, Notes vergessen'-Commit würde in der Historie schlampig aussehen.\n\nAlex nickt anerkennend: \"Solange der Commit noch nicht gepusht ist, nutze `git commit --amend`. Es fügt deine gestagten Änderungen dem vorherigen Commit hinzu, als wären sie immer da gewesen. Dann kröne das Ganze mit einem annotierten Tag.\"",
    "mastery.level4.story.realWorldContext":
        "Ungepushte Commits zu amenden hält die Historie sauber und bewusst gestaltet. Zusammen mit annotierten Tags schneiden Profis so ordentliche, gut dokumentierte Releases.",
    "mastery.level4.story.taskIntroduction":
        "Stage die Notes mit `git add .`, ergänze sie mit `git commit --amend` und tagge mit `git tag -a`.",
    "visual.card.config-name": "Sag Git deinen Namen",
    "visual.card.config-email": "Sag Git deine E-Mail",
    "visual.card.config-alias": "Lege eine Abkürzung für einen Befehl an",
    "visual.card.config-list": "Zeige alle deine Einstellungen",
    "visual.card.clean-dry": "Vorschau: welche ungetrackten Dateien gelöscht würden",
    "visual.card.clean-force": "Ungetrackte Dateien und Ordner löschen",
    "visual.card.log-branch": "Historie eines anderen Branches",
    "visual.card.fetch": "Neue Commits holen, nichts verändern",
    "visual.card.pull-rebase": "Pullen und deine Commits obendrauf setzen",
    "visual.slot.value": "Gib den Wert ein",
    "visual.slot.alias": "Benenne die Abkürzung",
    "intro.level5.name": "Stell dich Git vor",
    "intro.level5.description": "Lege Namen und E-Mail fest, die Git in jeden Commit schreibt",
    "intro.level5.objective1": "Setze deinen Namen mit git config --global user.name",
    "intro.level5.objective2": "Setze deine E-Mail mit git config --global user.email",
    "intro.level5.objective3": "Prüfe deine Einstellungen mit git config --list",
    "intro.level5.hint1":
        'Führe `git config --global user.name "Dein Name"` aus. Die Anführungszeichen halten Vor- und Nachname zusammen',
    "intro.level5.hint2": "Danach `git config --global user.email du@example.com`",
    "intro.level5.hint3":
        "`--global` speichert die Einstellung für alle Repositories auf deinem Rechner, nicht nur für dieses",
    "intro.level5.hint4":
        "`git config --list` zeigt alles, was Git über dich weiß; `git config user.name` zeigt einen einzelnen Wert",
    "intro.level5.requirement1.description": "Setze deinen Namen mit git config --global user.name",
    "intro.level5.requirement1.success": "Freut mich! Jeder Commit, den du ab jetzt machst, trägt diesen Namen.",
    "intro.level5.requirement2.description": "Setze deine E-Mail mit git config --global user.email",
    "intro.level5.requirement2.success":
        "Alles klar. Dienste wie GitHub verknüpfen deine Commits über diese E-Mail mit deinem Account.",
    "intro.level5.requirement3.description": "Zeige deine Einstellungen mit git config --list",
    "intro.level5.requirement3.success": "Alles eingerichtet. Git weiß, wer du bist. Zeit für die ersten Commits!",
    "intro.level5.story.title": "Wer bist du? Git will es wissen",
    "intro.level5.story.narrative":
        'Vor deinem ersten Commit schaut Alex noch einmal vorbei. "Eine Sache noch, die man leicht vergisst: Git weiß noch gar nicht, wer du bist."\n\n"Jeder Commit speichert einen Autor, also einen Namen und eine E-Mail. Mit `git log` siehst du meinen beim ersten Commit. Diese beiden Werte holt Git aus seiner Konfiguration, und auf einem frischen Rechner sind sie einfach nicht gesetzt. Echtes Git verweigert dann den Commit oder rät etwas Peinliches aus deinem Benutzernamen zusammen."\n\n"Also sagen wir es ihm einmal: `git config --global user.name` und `git config --global user.email`. `--global` heißt: für mich, auf diesem Rechner, in jedem Repository. Ohne `--global` gilt die Einstellung nur für das aktuelle Repository, praktisch, wenn du in einem Projekt eine andere E-Mail brauchst."',
    "intro.level5.story.realWorldContext":
        "user.name und user.email zu setzen ist das Allererste, was Entwickler auf einem neuen Rechner tun. Die E-Mail ist wichtiger, als sie aussieht: GitHub und GitLab verknüpfen darüber deine Commits mit deinem Profil. Ein Tippfehler dort heißt, dass deine Commits scheinbar niemandem gehören.",
    "intro.level5.story.taskIntroduction":
        "Setze Namen und E-Mail mit `git config --global` und prüfe sie danach mit `git config --list`.",
    "files.level5.name": "Dateien ignorieren mit .gitignore",
    "files.level5.description": "Halte Abhängigkeiten, Geheimnisse und Logs aus deinem Repository heraus",
    "files.level5.objective1": "Trage Muster für node_modules/, .env und Log-Dateien in .gitignore ein",
    "files.level5.objective2": "Stage den Rest mit git add .",
    "files.level5.objective3": "Committe die .gitignore, damit das ganze Team sie hat",
    "files.level5.hint1": "Öffne `.gitignore` im Editor (oder `nano .gitignore`) und schreib ein Muster pro Zeile",
    "files.level5.hint2":
        "`node_modules/` ignoriert den ganzen Ordner, `.env` eine einzelne Datei und `*.log` jede Datei, die auf .log endet",
    "files.level5.hint3": "Führe danach `git status` aus: ignorierte Dateien verschwinden aus der Liste",
    "files.level5.hint4": 'Dann `git add .` und `git commit -m "Add .gitignore"`',
    "files.level5.requirement1.description": "Sorge dafür, dass .gitignore node_modules/, .env und debug.log abdeckt",
    "files.level5.requirement1.success": "Git sieht jetzt einfach an Abhängigkeiten, Geheimnissen und Logs vorbei.",
    "files.level5.requirement2.description": "Stage die übrigen Änderungen mit git add",
    "files.level5.requirement2.success": "Nur die .gitignore wurde gestaged. Der ganze Ballast blieb draußen.",
    "files.level5.requirement3.description": "Committe deine .gitignore",
    "files.level5.requirement3.success":
        "Committet! Jeder, der das Repository klont, bekommt jetzt dieselben Ignore-Regeln.",
    "files.level5.story.title": "6.000 Dateien, die keiner will",
    "files.level5.story.narrative":
        'Du willst gerade `git add .` tippen, da legt Alex eine Hand auf deine Tastatur. "Moment. Erst `git status`."\n\nDie Liste ist lang: `node_modules/` mit Tausenden Dateien von anderen Leuten, `debug.log` von deinem letzten Testlauf und `.env` mit dem echten Stripe-Key.\n\n"Nichts davon gehört in Git", sagt Alex. "`node_modules` holt man mit `npm install` jederzeit wieder. Logs sind Wegwerfware. Und `.env` ist die gefährliche: Ist ein Geheimnis einmal committet und gepusht, steht es für immer in der Historie. Später löschen hilft nicht, dann musst du den Key austauschen."\n\n"Die Lösung ist eine Datei namens `.gitignore`. Jede Zeile ist ein Muster, und alles, was passt, verschwindet aus Gits Blickfeld. Trag `node_modules/`, `.env` und `*.log` ein, schau dir `git status` noch mal an und committe dann die `.gitignore` selbst, damit das ganze Team dieselben Regeln hat."',
    "files.level5.story.realWorldContext":
        "Fast jedes Repository hat eine .gitignore im Hauptordner, und GitHub bietet fertige Vorlagen für die meisten Sprachen. Ein Haken: .gitignore wirkt nur auf ungetrackte Dateien. Eine Datei, die schon committet ist, bleibt getrackt, bis du sie mit `git rm --cached` aus dem Index nimmst.",
    "files.level5.story.taskIntroduction":
        "Trag `node_modules/`, `.env` und `*.log` in `.gitignore` ein, dann stagen und committen.",
    "remote.level5.name": "Erst fetch, dann pull",
    "remote.level5.description": "Sieh dir an, was dein Team gepusht hat, bevor du es in deinen Branch holst",
    "remote.level5.objective1": "Lade die neuen Commits des Teams mit git fetch herunter",
    "remote.level5.objective2": "Prüfe mit git status, wie weit du hinterherhängst",
    "remote.level5.objective3": "Hol die Änderungen mit git pull in main",
    "remote.level5.hint1":
        "`git fetch` lädt neue Commits nach `origin/main`, lässt aber deine Dateien und dein `main` unverändert",
    "remote.level5.hint2": "Nach dem Fetch sagt `git status`: Your branch is behind 'origin/main' by 1 commit",
    "remote.level5.hint3": "Neugierig? `git log origin/main` zeigt den neuen Commit, bevor du ihn pullst",
    "remote.level5.hint4":
        "`git pull` holt den Commit dann in dein `main`. Es ist ein Fetch plus Merge in einem Schritt",
    "remote.level5.requirement1.description": "Lade die neuesten Commits mit git fetch herunter",
    "remote.level5.requirement1.success":
        "Gefetcht. Deine Dateien sind völlig unverändert, aber Git weiß jetzt, was auf dem Server liegt.",
    "remote.level5.requirement2.description": "Prüfe mit git status, wie weit du hinterherhängst",
    "remote.level5.requirement2.success":
        "Einen Commit hinterher, und ein Fast-Forward ist möglich. Keine Überraschungen.",
    "remote.level5.requirement3.description": "Hol den neuen Commit mit git pull in main",
    "remote.level5.requirement3.success": "Auf dem neuesten Stand! Der Rundungsfix ist jetzt auch in deinem main.",
    "remote.level5.story.title": "Erst schauen, dann pullen",
    "remote.level5.story.narrative":
        'Montagmorgen bei TechStart. Am Wochenende hat jemand aus dem Team einen Fix für die Warenkorbsumme gepusht, und den willst du haben, bevor du loslegst.\n\n"Die meisten tippen einfach `git pull`", sagt Alex. "Das klappt, sind aber eigentlich zwei zusammengeklebte Schritte: `git fetch` lädt die neuen Commits herunter, und dann merged Git sie sofort in deinen Branch."\n\n"Ich trenne die gern. `git fetch` ist völlig ungefährlich: Es aktualisiert `origin/main`, Gits Kopie des Server-Branches, und rührt keine einzige deiner Dateien an. Dann sagt dir `git status`, wie weit du hinterherhängst, und mit `git log origin/main` kannst du dir die neuen Commits ansehen. Wenn du weißt, was kommt, holt `git pull` es rein."',
    "remote.level5.story.realWorldContext":
        "Viele Entwickler führen regelmäßig `git fetch` aus, und Editoren wie VS Code machen das im Hintergrund, damit `git status` immer weiß, wo du stehst. Ein Fetch verändert nie deine Arbeit und ist deshalb der sichere erste Schritt, wenn du nicht weißt, was ein Pull bringen würde.",
    "remote.level5.story.taskIntroduction":
        "Führe `git fetch` aus, prüfe `git status` und hol den Fix dann mit `git pull`.",
    "reset.level5.name": "Großputz mit git clean",
    "reset.level5.description": "Ungetrackten Kram sicher entfernen: erst Vorschau, dann löschen",
    "reset.level5.objective1": "Zeig mit git clean -n vorab, was gelöscht würde",
    "reset.level5.objective2": "Lösche ungetrackte Dateien und Ordner mit git clean -fd",
    "reset.level5.objective3": "Bestätige mit git status, dass nur deine echte Arbeit übrig ist",
    "reset.level5.hint1": "`git clean -n` (Probelauf) listet nur Dateien auf und löscht nichts",
    "reset.level5.hint2":
        "Ohne `-d` überspringt git clean ungetrackte Ordner wie `coverage/`. Probier `git clean -n -d`",
    "reset.level5.hint3": "Wenn die Liste stimmt, löscht `git clean -fd` wirklich. `-f` steht für force",
    "reset.level5.hint4":
        "Ignorierte Dateien wie `.env` bleiben, solange du kein `-x` angibst. Deine lokalen Einstellungen sind sicher",
    "reset.level5.hint5": "Getrackte Dateien fasst git clean nie an: deine Änderung an `src/server.js` bleibt",
    "reset.level5.requirement1.description": "Zeig mit git clean -n vorab, was weg würde",
    "reset.level5.requirement1.success":
        "Gute Angewohnheit! Erst ein Probelauf, denn git clean lässt sich nicht rückgängig machen.",
    "reset.level5.requirement2.description": "Lösche ungetrackte Dateien und Ordner mit git clean -fd",
    "reset.level5.requirement2.success": "Weggefegt: Log, Notizdatei und Coverage-Bericht sind weg.",
    "reset.level5.requirement3.description": "Prüfe das Ergebnis mit git status",
    "reset.level5.requirement3.success": "Sauber! Nur deine Änderung an src/server.js ist übrig, und .env ist noch da.",
    "reset.level5.story.title": "Der Morgen nach dem Debugging",
    "reset.level5.story.narrative":
        'Die gestrige Debugging-Session hat Chaos hinterlassen. `git status` zeigt `npm-debug.log`, eine `scratch.js` voller Experimente und einen ganzen `coverage/`-Ordner. Irgendwo dazwischen steckt die eine Änderung, die du behalten willst: der neue `/version`-Endpoint in `src/server.js`.\n\n"Ungetrackte Dateien sind für `git restore` und `git reset` unsichtbar", erklärt Sarah. "Git hat sie nie gespeichert, also kann es sie auch nicht zurückholen. Genau dafür gibt es `git clean`."\n\n"Aber Vorsicht: Was `git clean` löscht, ist endgültig weg. Kein Reflog, kein Stash. Deshalb verweigert Git den Befehl ohne `-n` oder `-f`. Mach immer zuerst einen Probelauf mit `-n` und lies die Liste. Mit `-d` kommen Ordner dazu. Erst dann `-f`."\n\n"Und keine Sorge um `.env`. Ignorierte Dateien bleiben, solange du nicht ausdrücklich `-x` angibst."',
    "reset.level5.story.realWorldContext":
        "`git clean -n` und danach `git clean -fd` ist der übliche Weg zurück zu einem blitzsauberen Arbeitsverzeichnis, zum Beispiel vor einem Release-Build. Viele Teams legen einen Alias für den Probelauf an, und manche nutzen `-x` nie, weil es auch ignorierte Dateien wie lokale Konfiguration und installierte Abhängigkeiten löscht.",
    "reset.level5.story.taskIntroduction":
        "Vorschau mit `git clean -n -d`, löschen mit `git clean -fd`, dann `git status` prüfen.",
    "advanced.level5.name": "Einen Fix cherry-picken",
    "advanced.level5.description": "Kopiere einen einzelnen Commit aus einem anderen Branch, ohne den Rest mitzunehmen",
    "advanced.level5.objective1": "Finde den Fix im Branch feature/redesign mit git log",
    "advanced.level5.objective2": "Kopiere genau diesen Commit mit git cherry-pick auf main",
    "advanced.level5.objective3": "Liefere den Fix mit git push origin main aus",
    "advanced.level5.hint1":
        "`git log --oneline feature/redesign` zeigt die Commits dieses Branches, ohne dass du main verlässt",
    "advanced.level5.hint2": 'Kopiere den Hash vor "Fix rounding in order total"',
    "advanced.level5.hint3": "Bleib auf main und führe `git cherry-pick <hash>` aus",
    "advanced.level5.hint4": "Zum Schluss `git push origin main`. Die unfertigen Commits bleiben in ihrem Branch",
    "advanced.level5.requirement1.description": "Sieh dir die Historie von feature/redesign mit git log --oneline an",
    "advanced.level5.requirement1.success": "Da ist er, eingeklemmt zwischen unfertiger Redesign-Arbeit.",
    "advanced.level5.requirement2.description": "Cherry-picke den Rundungsfix auf main",
    "advanced.level5.requirement2.success":
        "Kopiert! main hat den Fix als neuen Commit und sonst nichts aus dem Redesign.",
    "advanced.level5.requirement3.description": "Pushe den Fix mit git push origin main",
    "advanced.level5.requirement3.success":
        "Ausgeliefert! Die Kunden bekommen heute korrekte Summen, und das Redesign kann in Ruhe weiterwachsen.",
    "advanced.level5.story.title": "Nur dieser eine Commit",
    "advanced.level5.story.narrative":
        'Der Support ist am Telefon: Manche Bestellsummen im Shop zeigen Preise wie 59.900000000000006. Alex kennt das Problem. "Das hab ich letzte Woche gefixt, aber in meinem Branch `feature/redesign`. Und der ist noch lange nicht fertig, da sind halbe Layouts drin und Buttons, die wackeln."\n\nDen Branch zu mergen würde all das ausliefern. "Du willst nur einen Commit", sagt Alex. "Genau das macht `git cherry-pick`: Es nimmt die Änderungen eines einzelnen Commits und wendet sie als neuen Commit auf den Branch an, auf dem du gerade bist."\n\n"Bleib auf `main`. Such mit `git log --oneline feature/redesign` den Hash von \'Fix rounding in order total\', cherry-picke ihn und pushe. Mein Branch bleibt, wie er ist."',
    "advanced.level5.story.realWorldContext":
        "Mit Cherry-Picking portieren Teams Fixes zurück: Ein Bugfix aus einem Entwicklungsbranch wird auf einen Release-Branch kopiert, ohne unfertige Features mitzuschleppen. Die Kopie ist ein neuer Commit mit neuem Hash. Mit `git cherry-pick -x` vermerkt die Commit-Nachricht, woher der Commit stammt.",
    "advanced.level5.story.taskIntroduction":
        "Finde den Fix mit `git log --oneline feature/redesign`, cherry-picke ihn auf main und pushe.",
    "teamwork.level5.name": "Pull mit Rebase",
    "teamwork.level5.description": "Hol die Arbeit des Teams ohne zusätzlichen Merge-Commit",
    "teamwork.level5.objective1": "Committe deinen Such-Fix",
    "teamwork.level5.objective2": "Hol Alex' Commit mit git pull --rebase",
    "teamwork.level5.objective3": "Prüfe die gerade Historie mit git log --oneline",
    "teamwork.level5.objective4": "Pushe deinen Commit",
    "teamwork.level5.hint1":
        'Deine Änderung ist schon gestaged. Committe sie mit `git commit -m "Make search case-insensitive"`',
    "teamwork.level5.hint2":
        "`git pull --rebase` legt deinen Commit beiseite, holt die neuen Commits und setzt deinen dann obendrauf",
    "teamwork.level5.hint3": "`git log --oneline` sollte deinen Commit über dem von Alex zeigen, ohne Merge-Commit",
    "teamwork.level5.hint4": "Danach reicht ein einfaches `git push`, weil du nicht mehr hinterherhängst",
    "teamwork.level5.requirement1.description": "Committe deinen gestagten Such-Fix",
    "teamwork.level5.requirement1.success": "Lokal committet. Jetzt schauen wir, was das Team inzwischen gemacht hat.",
    "teamwork.level5.requirement2.description": "Pulle mit git pull --rebase",
    "teamwork.level5.requirement2.success": "Rebased! Alex' Changelog ist da, und dein Commit liegt jetzt obendrauf.",
    "teamwork.level5.requirement3.description": "Sieh dir die Historie mit git log --oneline an",
    "teamwork.level5.requirement3.success": "Eine gerade Linie, keine Merge-Blase. Für alle leicht zu lesen.",
    "teamwork.level5.requirement4.description": "Pushe deinen Commit",
    "teamwork.level5.requirement4.success":
        "Gepusht! Die Suche findet jetzt endlich 'Laptop', wenn man 'laptop' tippt.",
    "teamwork.level5.story.title": "Schluss mit Merge-Blasen",
    "teamwork.level5.story.narrative":
        'Dein Fix ist fertig: Die Produktsuche ignoriert jetzt Groß- und Kleinschreibung. Während du daran gearbeitet hast, hat Alex das Changelog für Release 2.3 auf `main` gepusht.\n\n"Ein normales `git pull` würde funktionieren", sagt Sarah, "aber es würde einen Merge-Commit erzeugen, in dem nur \'Merge branch main of origin\' steht. Mach das ein paar Mal am Tag, und die Historie wird zu einem Knäuel aus kleinen Merge-Blasen."\n\n"`git pull --rebase` ist ordentlicher. Git legt deinen Commit beiseite, holt Alex\' Commit und setzt deinen dann obendrauf, als hättest du erst nach Alex angefangen. Das Ergebnis ist eine gerade Linie."\n\n"Committe deinen Fix, pulle mit `--rebase`, schau dir `git log --oneline` an und pushe. Und denk dran: Eigene, noch nicht gepushte Commits zu rebasen ist in Ordnung. Rebase niemals Commits, die andere schon haben."',
    "teamwork.level5.story.realWorldContext":
        "Viele Teams machen Rebase mit `git config --global pull.rebase true` zum Standard, sodass sich jedes `git pull` wie `git pull --rebase` verhält. Gibt es beim Neuaufsetzen einen Konflikt, hält Git wie bei einem normalen Rebase an: Datei reparieren, mit `git add` stagen und `git rebase --continue` ausführen.",
    "teamwork.level5.story.taskIntroduction":
        "Committe deinen Fix, führe `git pull --rebase` aus, prüfe `git log --oneline` und pushe dann.",
    "workflow.level5.name": "Abkürzungen mit Git-Aliasen",
    "workflow.level5.description": "Mach aus langen Befehlen, die du täglich tippst, kurze",
    "workflow.level5.objective1": "Lege den Alias st für status an",
    "workflow.level5.objective2": "Probier ihn mit git st aus",
    "workflow.level5.objective3": "Lege den Alias lg für ein kompaktes Log an",
    "workflow.level5.objective4": "Probier ihn mit git lg aus",
    "workflow.level5.hint1": "`git config --global alias.st status` sorgt dafür, dass `git st` `git status` bedeutet",
    "workflow.level5.hint2":
        'Ein Alias kann Optionen enthalten. Setz sie in Anführungszeichen: `git config --global alias.lg "log --oneline --graph --all"`',
    "workflow.level5.hint3":
        "Alles, was du nach dem Alias tippst, wird weitergereicht: `git st -s` führt `git status -s` aus",
    "workflow.level5.hint4":
        "`git config --list` zeigt deine Aliase. Eingebaute Befehle gewinnen immer, ein Alias namens status bewirkt also nichts",
    "workflow.level5.requirement1.description": "Lege den Alias st für status an",
    "workflow.level5.requirement1.success": "Alias gespeichert. Vier Buchstaben weniger, dutzende Male am Tag.",
    "workflow.level5.requirement2.description": "Führe git st aus",
    "workflow.level5.requirement2.success": "Funktioniert genau wie git status.",
    "workflow.level5.requirement3.description": "Lege den Alias lg für ein kompaktes Log an",
    "workflow.level5.requirement3.success": "Gespeichert. Der ersetzt eine ganze Zeile voller Optionen.",
    "workflow.level5.requirement4.description": "Führe git lg aus",
    "workflow.level5.requirement4.success": "Deine ganze Historie auf einen Blick, mit zwei Buchstaben.",
    "workflow.level5.story.title": "Weniger tippen, gleiches Git",
    "workflow.level5.story.narrative":
        'Du schaust Alex eine Minute bei der Arbeit zu. `git st`. `git lg`. Jeder Befehl ist zwei Buchstaben lang, und ein bunter Branch-Graph füllt den Bildschirm.\n\n"Aliase", sagt Alex. "Mit Git kannst du dir eigene Abkürzungen anlegen. Sie stehen in deiner Git-Konfiguration, genau wie dein Name und deine E-Mail."\n\n"`git config --global alias.st status` heißt: Wenn ich `git st` tippe, führ `git status` aus. Alles, was du danach tippst, wird weitergereicht. Fürs Log nehme ich `log --oneline --graph --all`, das zeigt alle Branches als kleinen Graphen. Das will niemand zehnmal am Tag tippen."\n\n"Leg `st` und `lg` an und probier sie aus. Ab dann funktionieren sie in jedem Repository auf deinem Rechner."',
    "workflow.level5.story.realWorldContext":
        "Fast jeder erfahrene Entwickler hat eine Handvoll Aliase: `st`, `co` für checkout, `br` für branch, `lg` für ein hübsches Log, manchmal `undo` für `reset --soft HEAD~1`. Sie stehen in ~/.gitconfig, gelten also in jedem Repository, und viele pflegen die Datei in ihren Dotfiles.",
    "workflow.level5.story.taskIntroduction":
        "Lege die Aliase `st` und `lg` mit `git config --global alias.<name>` an und probier sie aus.",
};

export default levels;
