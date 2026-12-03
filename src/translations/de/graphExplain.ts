/**
 * Erklärmodus des lebendigen Graphen ("Was ist passiert?"): ein Satz pro Art von Schritt.
 *
 * `{Platzhalter}` werden mit gestylten Tokens gefüllt (ein Commit als `C4`, ein Branch als Pille, ein
 * Befehl in Mono) und bleiben deshalb unübersetzt. Schlüssel auf `.one` / `.other` werden nach Anzahl
 * gewählt (genau eins, alles andere); `.none` ist der Fall null, wo der Satz anders klingt.
 */
const graphExplain = {
    "graph.explain.failed": "{command} hat nicht geklappt, deshalb hat sich nichts geändert. Im Terminal steht, warum.",
    "graph.explain.init":
        "Du hast ein leeres Repository angelegt: HEAD zeigt schon auf {branch}, der Branch entsteht mit deinem ersten Commit.",
    "graph.explain.clone.one":
        "Du hast das Repository mit {count} Commit geklont: Du arbeitest auf {branch}, und {remote} merkt sich den Stand des Remotes.",
    "graph.explain.clone.other":
        "Du hast das Repository mit allen {count} Commits geklont: Du arbeitest auf {branch}, und {remote} merkt sich den Stand des Remotes.",

    // Konflikte: Git hält an und wartet auf dich.
    "graph.explain.conflict.merge.one":
        "Merge-Konflikt in {file}: Git hat den Merge angehalten. Korrigier die Datei, nimm sie in die Staging-Area auf und schließ mit {command} ab.",
    "graph.explain.conflict.merge.other":
        "Merge-Konflikte in {count} Dateien: Git hat den Merge angehalten. Korrigier sie, nimm sie in die Staging-Area auf und schließ mit {command} ab.",
    "graph.explain.conflict.rebase.one":
        "Der Rebase hält bei einem Konflikt in {file}: Korrigier die Datei, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.rebase.other":
        "Der Rebase hält bei Konflikten in {count} Dateien: Korrigier sie, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.cherryPick.one":
        "Der Cherry-Pick hält bei einem Konflikt in {file}: Korrigier die Datei, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.cherryPick.other":
        "Der Cherry-Pick hält bei Konflikten in {count} Dateien: Korrigier sie, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.revert.one":
        "Der Revert hält bei einem Konflikt in {file}: Korrigier die Datei, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.revert.other":
        "Der Revert hält bei Konflikten in {count} Dateien: Korrigier sie, nimm sie in die Staging-Area auf und mach mit {command} weiter.",
    "graph.explain.conflict.stash.one":
        "Konflikt in {file} beim Anwenden des Stash: Korrigier die Datei und nimm sie in die Staging-Area auf. Der Stash-Eintrag bleibt erhalten, nichts geht verloren.",
    "graph.explain.conflict.stash.other":
        "Konflikte in {count} Dateien beim Anwenden des Stash: Korrigier sie und nimm sie in die Staging-Area auf. Der Stash-Eintrag bleibt erhalten, nichts geht verloren.",
    "graph.explain.conflict.one":
        "Konflikt in {file}: Korrigier die Datei und nimm sie dann in die Staging-Area auf, damit der Konflikt als gelöst gilt.",
    "graph.explain.conflict.other":
        "Konflikte in {count} Dateien: Korrigier sie und nimm sie dann in die Staging-Area auf, damit die Konflikte als gelöst gelten.",

    // Vorgänge, die angefangen oder aufgehört haben.
    "graph.explain.rebaseTodo":
        "Interaktiver Rebase gestartet: Leg in der Todo-Liste für jeden Commit pick, reword, edit, squash, fixup oder drop fest und speicher sie.",
    "graph.explain.abort.merge": "Merge abgebrochen: {branch} und deine Dateien sind wieder so wie vor dem Merge.",
    "graph.explain.abort.rebase":
        "Rebase abgebrochen: {branch} steht wieder auf {commit}, als hätte es den Rebase nie gegeben.",
    "graph.explain.abort.cherryPick":
        "Cherry-Pick abgebrochen: {branch} steht wieder auf {commit}, als hättest du nie damit angefangen.",
    "graph.explain.abort.revert":
        "Revert abgebrochen: {branch} steht wieder auf {commit}, als hättest du nie damit angefangen.",
    "graph.explain.abort.bisect": "Bisect beendet: HEAD steht wieder auf {commit}, genau da, wo du angefangen hast.",
    "graph.explain.abort.quit":
        "Git hat den unfertigen Vorgang vergessen, HEAD, deine Branches und deine Dateien aber genau so gelassen, wie sie sind.",
    "graph.explain.abort.skip":
        "Der Commit wurde übersprungen: Git hat seine Änderungen weggelassen und ist fertig, alles andere bleibt, wie es ist.",
    "graph.explain.other.bisectStart":
        "Bisect gestartet: Markier einen guten und einen schlechten Commit, dann checkt Git die Commits dazwischen zum Testen für dich aus.",

    // Neue Commits.
    "graph.explain.initialCommit":
        "Dein erster Commit {commit}: Jetzt gibt es den Branch {branch} wirklich, er zeigt auf diesen Commit, und HEAD steht auf {branch}.",
    "graph.explain.commit.one":
        "Neuer Commit {commit} auf {branch}: Der Branch ist von {from} auf {to} weitergerückt, HEAD ist mitgekommen.",
    "graph.explain.commit.other":
        "{count} neue Commits auf {branch}: Der Branch ist von {from} auf {to} weitergerückt, HEAD ist mitgekommen.",
    "graph.explain.commit.rewritten":
        "Neuer Commit {commit} ersetzt die Spitze von {branch}: Der Branch zeigt jetzt darauf statt auf {from}.",
    "graph.explain.detachedCommit.one":
        "Neuer Commit {commit} auf einem losgelösten HEAD: Kein Branch zeigt darauf, leg also mit {command} einen an, bevor du wechselst.",
    "graph.explain.detachedCommit.other":
        "{count} neue Commits auf einem losgelösten HEAD: Kein Branch zeigt darauf, leg also mit {command} einen an, bevor du wechselst.",
    "graph.explain.detachedCommit.rebase":
        "Neuer Commit {commit}, während der Rebase pausiert: {command} nimmt ihn in den neu aufgebauten Branch mit.",
    "graph.explain.amend":
        "Amend: {new} ersetzt {old} auf {branch}. Ein Commit lässt sich nie ändern, deshalb hat Git einen neuen mit neuer ID angelegt.",
    "graph.explain.merge":
        "Der Merge-Commit {commit} holt {source} in {branch}: Er hat zwei Eltern, {first} und {second}.",
    "graph.explain.merge.octopus":
        "Octopus-Merge {commit}: {count} Entwicklungslinien wurden in einem einzigen Commit in {branch} zusammengeführt.",
    "graph.explain.merge.pending":
        "Der Merge ist vorbereitet, aber noch nicht committet: Die Änderungen liegen in der Staging-Area, {command} schließt den Merge ab.",
    "graph.explain.cherryPick.one":
        "Cherry-Pick von {source}: {commit} auf {branch} ist eine Kopie mit denselben Änderungen, aber neuer ID.",
    "graph.explain.cherryPick.other":
        "{count} Commits per Cherry-Pick auf {branch} übernommen: Jeder ist eine Kopie mit denselben Änderungen, aber neuer ID.",
    "graph.explain.cherryPick.unknown":
        "Cherry-Pick erledigt: {commit} auf {branch} übernimmt die ausgewählten Änderungen als neuer Commit mit neuer ID.",
    "graph.explain.cherryPick.empty":
        "Der Cherry-Pick hat angehalten: {branch} hat diese Änderungen schon, die Kopie wäre also leer. Überspring sie mit {first} oder behalte sie trotzdem mit {second}.",
    "graph.explain.revert.one":
        "{source} rückgängig gemacht: Der neue Commit {commit} hebt seine Änderungen auf. Die Historie bleibt erhalten, nichts wurde gelöscht.",
    "graph.explain.revert.other":
        "{count} neue Commits auf {branch} heben frühere Änderungen auf. Die Historie bleibt erhalten, nichts wurde gelöscht.",
    "graph.explain.revert.unknown":
        "Der neue Commit {commit} auf {branch} hebt einen früheren Commit auf. Die Historie bleibt erhalten, nichts wurde gelöscht.",
    "graph.explain.revert.empty":
        "Der Revert hat angehalten: Diese Änderungen sind auf {branch} schon rückgängig gemacht, der neue Commit wäre also leer. Überspring ihn mit {first} oder behalte ihn trotzdem mit {second}.",
    "graph.explain.revert.pending":
        "Der Revert ist vorbereitet, aber noch nicht committet: Die Änderungen, die den Commit rückgängig machen, liegen in der Staging-Area, {command} hält sie fest.",

    // Den Branch bewegen, auf dem du stehst.
    "graph.explain.fastForward":
        "Fast-forward: {branch} ist einfach von {from} auf {to} vorgerückt. Ein neuer Commit war nicht nötig.",
    "graph.explain.rebase.one":
        "Rebase von {branch} auf {onto}: Sein Commit wurde als Kopie mit neuer ID neu angewendet, das Original bleibt zurück.",
    "graph.explain.rebase.other":
        "Rebase von {branch} auf {onto}: Seine {count} Commits wurden als Kopien mit neuen IDs neu angewendet, die Originale bleiben zurück.",
    "graph.explain.rebase.root.one":
        "Rebase von {branch} ab der Wurzel: Sein Commit wurde als Kopie mit neuer ID neu angewendet, das Original bleibt zurück.",
    "graph.explain.rebase.root.other":
        "Rebase von {branch} ab der Wurzel: Alle {count} Commits wurden als Kopien mit neuen IDs neu angewendet, die Originale bleiben zurück.",
    "graph.explain.rebase.none":
        "Rebase fertig: Es gab keine Commits mehr zu übertragen, deshalb zeigt {branch} jetzt direkt auf {to}.",
    "graph.explain.rebase.paused":
        "Der Rebase pausiert bei {commit} auf einem losgelösten HEAD: Ändere, was du brauchst, und mach dann mit {command} weiter.",
    "graph.explain.rebase.unchanged":
        "Rebase fertig: Jeder Commit ist geblieben, wie er war, deshalb zeigt {branch} weiter auf {commit} und die Historie ist unverändert.",
    "graph.explain.reset.soft.none":
        "Soft Reset: {branch} ist von {from} auf {to} gesprungen. Die Änderungen dazwischen liegen in der Staging-Area, kein Commit ging verloren.",
    "graph.explain.reset.soft.one":
        "Soft Reset: {branch} ist von {from} auf {to} gesprungen, die Änderungen dazwischen liegen in der Staging-Area. {count} Commit ist jetzt unerreichbar, das Reflog kennt ihn noch.",
    "graph.explain.reset.soft.other":
        "Soft Reset: {branch} ist von {from} auf {to} gesprungen, die Änderungen dazwischen liegen in der Staging-Area. {count} Commits sind jetzt unerreichbar, das Reflog kennt sie noch.",
    "graph.explain.reset.mixed.none":
        "Reset: {branch} ist von {from} auf {to} gesprungen. Die Änderungen dazwischen sind noch in deinen Dateien, nur nicht in der Staging-Area. Kein Commit ging verloren.",
    "graph.explain.reset.mixed.one":
        "Reset: {branch} ist von {from} auf {to} gesprungen, die Änderungen dazwischen sind nur noch in deinen Dateien. {count} Commit ist jetzt unerreichbar, das Reflog kennt ihn noch.",
    "graph.explain.reset.mixed.other":
        "Reset: {branch} ist von {from} auf {to} gesprungen, die Änderungen dazwischen sind nur noch in deinen Dateien. {count} Commits sind jetzt unerreichbar, das Reflog kennt sie noch.",
    "graph.explain.reset.hard.none":
        "Hard Reset: {branch} ist von {from} auf {to} gesprungen, deine Dateien entsprechen jetzt genau diesem Stand. Kein Commit ging verloren.",
    "graph.explain.reset.hard.one":
        "Hard Reset: {branch} ist von {from} auf {to} gesprungen, deine Dateien entsprechen genau diesem Stand. {count} Commit ist jetzt unerreichbar, nur das Reflog kennt ihn noch.",
    "graph.explain.reset.hard.other":
        "Hard Reset: {branch} ist von {from} auf {to} gesprungen, deine Dateien entsprechen genau diesem Stand. {count} Commits sind jetzt unerreichbar, nur das Reflog kennt sie noch.",
    "graph.explain.reset.none":
        "{branch} ist ohne neuen Commit von {from} auf {to} gesprungen. Kein Commit ging verloren.",
    "graph.explain.reset.one":
        "{branch} ist ohne neuen Commit von {from} auf {to} gesprungen. {count} Commit ist jetzt unerreichbar, das Reflog kennt ihn noch.",
    "graph.explain.reset.other":
        "{branch} ist ohne neuen Commit von {from} auf {to} gesprungen. {count} Commits sind jetzt unerreichbar, das Reflog kennt sie noch.",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "Pull mit {count} Commit: {branch} gab es noch nicht, also hat Git den Branch auf {to} angelegt, passend zu {remote}.",
    "graph.explain.pull.unborn.other":
        "Pull mit {count} Commits: {branch} gab es noch nicht, also hat Git den Branch auf {to} angelegt, passend zu {remote}.",
    "graph.explain.pull.merge":
        "Pull: Git hat {remote} geholt und mit dem neuen Merge-Commit {commit} in {branch} zusammengeführt.",
    "graph.explain.pull.ff.one":
        "Pull mit {count} Commit: Git hat {remote} geholt und {branch} per Fast-forward von {from} auf {to} vorgerückt.",
    "graph.explain.pull.ff.other":
        "Pull mit {count} Commits: Git hat {remote} geholt und {branch} per Fast-forward von {from} auf {to} vorgerückt.",
    "graph.explain.pull.rebase.one":
        "Pull mit Rebase: Git hat {remote} geholt und deinen Commit als Kopie mit neuer ID obendrauf gesetzt.",
    "graph.explain.pull.rebase.other":
        "Pull mit Rebase: Git hat {remote} geholt und deine {count} Commits als Kopien mit neuen IDs obendrauf gesetzt.",
    "graph.explain.pull.rebase.none":
        "Pull mit Rebase: {remote} hatte deine Änderungen schon, deshalb zeigt {branch} jetzt einfach auf {to}.",
    "graph.explain.fetch.one":
        "{count} neuen Commit geholt: {remote} zeigt jetzt auf {to}. Deine eigenen Branches haben sich nicht bewegt.",
    "graph.explain.fetch.other":
        "{count} neue Commits geholt: {remote} zeigt jetzt auf {to}. Deine eigenen Branches haben sich nicht bewegt.",
    "graph.explain.fetch.none":
        "Fetch: {remote} zeigt jetzt auf {to}, neue Commits waren dafür nicht nötig. Deine eigenen Branches haben sich nicht bewegt.",
    "graph.explain.fetch.pruned":
        "{remote} ist weg: Den Branch gibt es auf dem Remote nicht mehr, also hat Git auch den Remote-Tracking-Branch entfernt.",
    "graph.explain.push":
        "{branch} gepusht: Das Remote hat jetzt deine Commits, und {remote} ist von {from} auf {to} vorgerückt.",
    "graph.explain.push.new":
        "{branch} zum ersten Mal gepusht: Das Remote kennt den Branch jetzt, und {remote} zeigt auf {to}.",
    "graph.explain.push.force":
        "Force-Push von {branch}: {remote} ist von {from} auf {to} gesprungen, der alte Stand des Branches auf dem Remote ist überschrieben.",
    "graph.explain.push.delete":
        "Branch auf dem Remote gelöscht: {remote} ist weg, deine lokalen Branches bleiben unberührt.",
    "graph.explain.other.remoteConfig":
        "Du hast die Einstellungen eines Remotes geändert, deshalb hat Git auch seine Remote-Tracking-Branches angepasst. Auf dem Remote selbst hat sich nichts geändert.",
    "graph.explain.push.many":
        "{count} Branches gepusht: Ihre Remote-Tracking-Branches entsprechen jetzt deinen lokalen Branches.",

    // Branches, HEAD und Tags.
    "graph.explain.createSwitch":
        "Neuer Branch {branch} auf {commit}, und du stehst schon darauf: nur ein neuer Zeiger, kein Commit wurde kopiert.",
    "graph.explain.branchCreate":
        "Neuer Branch {branch} auf {commit}: nur ein neuer Zeiger, kein Commit wurde kopiert. HEAD bleibt, wo er war.",
    "graph.explain.switch":
        "Zu {branch} gewechselt: HEAD zeigt jetzt darauf, und deine Dateien zeigen den Stand von {commit}.",
    "graph.explain.switch.same":
        "Zu {branch} gewechselt: Er steht auf demselben Commit {commit}, also hat sich nur HEAD geändert, deine Dateien sind gleich geblieben.",
    "graph.explain.switch.unborn":
        "HEAD zeigt jetzt auf {branch}, der noch keine Commits hat: Dein nächster Commit legt ihn an.",
    "graph.explain.switch.forced":
        "Zu {branch} gewechselt und ihn von {from} auf {to} versetzt: HEAD und deine Dateien sind mitgekommen.",
    "graph.explain.switch.lost.one":
        "Zu {branch} gewechselt und {commit} zurückgelassen: Kein Branch führt mehr dorthin, der Commit ist jetzt unerreichbar. Das Reflog kennt ihn noch.",
    "graph.explain.switch.lost.other":
        "Zu {branch} gewechselt und {count} Commits zurückgelassen: Kein Branch führt mehr zu ihnen, sie sind jetzt unerreichbar. Das Reflog kennt sie noch.",
    "graph.explain.detach":
        "HEAD ist jetzt losgelöst bei {commit}: Du stehst auf einem Commit statt auf einem Branch, neue Commits würden zu keinem Branch gehören.",
    "graph.explain.detach.move":
        "HEAD ist von {from} auf {to} gewandert und weiterhin losgelöst: Kein Branch bewegt sich mit.",
    "graph.explain.detach.move.lost.one":
        "HEAD ist von {from} auf {to} gewandert und hat {commit} zurückgelassen: Kein Branch führt mehr dorthin, der Commit ist jetzt unerreichbar. Das Reflog kennt ihn noch.",
    "graph.explain.detach.move.lost.other":
        "HEAD ist von {from} auf {to} gewandert und hat {count} Commits zurückgelassen: Kein Branch führt mehr zu ihnen, sie sind jetzt unerreichbar. Das Reflog kennt sie noch.",
    "graph.explain.detach.bisect":
        "Bisect hat {commit} für dich ausgecheckt: Teste ihn und markier ihn dann mit {first} oder {second}.",
    "graph.explain.branchForce":
        "{branch} wurde von {from} auf {to} versetzt, ohne ausgecheckt zu sein: Ein Branch ist nur ein Zeiger, den du überallhin bewegen kannst.",
    "graph.explain.branchForce.lost.one":
        "{branch} wurde von {from} auf {to} versetzt, ohne ausgecheckt zu sein. {count} Commit ist jetzt unerreichbar, das Reflog kennt ihn noch.",
    "graph.explain.branchForce.lost.other":
        "{branch} wurde von {from} auf {to} versetzt, ohne ausgecheckt zu sein. {count} Commits sind jetzt unerreichbar, das Reflog kennt sie noch.",
    "graph.explain.branchDelete":
        "Branch {branch} gelöscht: Nur der Zeiger ist weg, seine Commits sind weiterhin erreichbar.",
    "graph.explain.branchDelete.lost.one":
        "Branch {branch} gelöscht und damit der einzige Weg zu {commit}: Dieser Commit ist jetzt unerreichbar.",
    "graph.explain.branchDelete.lost.other":
        "Branch {branch} gelöscht: {count} Commits sind jetzt unerreichbar, kein Branch und kein Tag führt mehr zu ihnen.",
    "graph.explain.branchDelete.remote":
        "Remote-Tracking-Branch {remote} gelöscht: Nur deine lokale Kopie dieses Zeigers ist weg, der Branch auf dem Remote bleibt unberührt.",
    "graph.explain.branchRename":
        "{old} heißt jetzt {new}: immer noch derselbe Commit {commit}, nur der Name hat sich geändert.",
    "graph.explain.tagCreate":
        "Der Tag {tag} markiert jetzt {commit}: Anders als ein Branch bleibt er stehen, wenn du committest.",
    "graph.explain.tagCreate.moved":
        "Der Tag {tag} markiert jetzt {to} statt {from}: Tags bewegen sich normalerweise nie, das musste erzwungen werden.",
    "graph.explain.tagDelete": "Tag {tag} gelöscht: Der Commit {commit} selbst bleibt unberührt.",
    "graph.explain.tagDelete.lost.one":
        "Tag {tag} gelöscht: Er war der einzige Weg zu {commit}, deshalb ist dieser Commit jetzt unerreichbar.",
    "graph.explain.tagDelete.lost.other":
        "Tag {tag} gelöscht: Sonst führt nichts zu seinen {count} Commits, deshalb sind sie jetzt unerreichbar.",

    // Der Stash.
    "graph.explain.stashPush":
        "Gestasht: Deine nicht committeten Änderungen liegen beiseite, deine Dateien sind wieder sauber. {command} holt sie zurück.",
    "graph.explain.stashPop": "Deine gestashten Änderungen sind zurück in deinen Dateien, ihr Stash-Eintrag ist weg.",
    "graph.explain.stashPop.apply":
        "Deine gestashten Änderungen sind zurück in deinen Dateien, der Eintrag bleibt zusätzlich im Stash.",
    "graph.explain.stashDrop.one": "Ein Stash-Eintrag wurde gelöscht: Die Änderungen darin sind weg.",
    "graph.explain.stashDrop.other": "{count} Stash-Einträge wurden gelöscht: Die Änderungen darin sind weg.",

    // Staging-Area und Arbeitsverzeichnis.
    "graph.explain.stage.one":
        "{file} liegt jetzt in der Staging-Area: Die Datei kommt in deinen nächsten Commit. Die Historie hat sich noch nicht geändert.",
    "graph.explain.stage.other":
        "{count} Dateien liegen jetzt in der Staging-Area: Sie kommen in deinen nächsten Commit. Die Historie hat sich noch nicht geändert.",
    "graph.explain.stage.removed.one":
        "Das Entfernen von {file} liegt in der Staging-Area: Dein nächster Commit enthält die Datei nicht mehr, ältere Commits schon.",
    "graph.explain.stage.removed.other":
        "Das Entfernen von {count} Dateien liegt in der Staging-Area: Dein nächster Commit enthält sie nicht mehr, ältere Commits schon.",
    "graph.explain.unstage.one":
        "{file} ist nicht mehr in der Staging-Area: Deine Änderungen stecken noch in der Datei, kommen aber nicht in den nächsten Commit.",
    "graph.explain.unstage.other":
        "{count} Dateien sind nicht mehr in der Staging-Area: Deine Änderungen stecken noch in den Dateien, kommen aber nicht in den nächsten Commit.",
    "graph.explain.unstage.removed.one":
        "Dein nächster Commit löscht {file} nicht mehr. Die Datei fehlt aber noch in deinem Arbeitsverzeichnis und gilt jetzt als Änderung außerhalb der Staging-Area.",
    "graph.explain.unstage.removed.other":
        "Dein nächster Commit löscht die {count} Dateien nicht mehr. Sie fehlen aber noch in deinem Arbeitsverzeichnis und gelten jetzt als Änderungen außerhalb der Staging-Area.",
    "graph.explain.unstage.tracked.one":
        "{file} wird wieder verfolgt: Dein nächster Commit behält die Datei, statt sie zu löschen, und an der Datei selbst hat sich nichts geändert.",
    "graph.explain.unstage.tracked.other":
        "{count} Dateien werden wieder verfolgt: Dein nächster Commit behält sie, statt sie zu löschen, und an den Dateien selbst hat sich nichts geändert.",
    "graph.explain.discard.one":
        "Deine Änderungen an {file} sind verworfen: Die Datei ist wieder auf dem Stand der Staging-Area oder des letzten Commits. Das lässt sich nicht rückgängig machen.",
    "graph.explain.discard.other":
        "Deine Änderungen an {count} Dateien sind verworfen: Sie sind wieder auf dem Stand der Staging-Area oder des letzten Commits. Das lässt sich nicht rückgängig machen.",
    "graph.explain.deleted.one":
        "{file} wurde gelöscht: Git hat die Datei nie verfolgt, also hat auch kein Commit eine Kopie. Das lässt sich nicht rückgängig machen.",
    "graph.explain.deleted.other":
        "{count} nicht verfolgte Dateien wurden gelöscht: Git hat sie nie verfolgt, also hat auch kein Commit eine Kopie. Das lässt sich nicht rückgängig machen.",
    "graph.explain.patch.stage":
        "{command} hat die ausgewählten Änderungen in die Staging-Area aufgenommen: Sie kommen in deinen nächsten Commit. Was du übersprungen hast, bleibt nur in deinen Dateien.",
    "graph.explain.patch.unstage":
        "{command} hat die ausgewählten Änderungen aus der Staging-Area genommen: Sie bleiben in deinen Dateien, kommen aber nicht in deinen nächsten Commit.",
    "graph.explain.patch.discard":
        "{command} hat die ausgewählten Änderungen verworfen: Sie sind endgültig aus deinen Dateien verschwunden. Was du übersprungen hast, ist noch da.",
    "graph.explain.worktree.one":
        "{file} hat sich in deinem Arbeitsverzeichnis geändert: Git sieht das, aber noch ist nichts in der Staging-Area oder committet.",
    "graph.explain.worktree.other":
        "{count} Dateien haben sich in deinem Arbeitsverzeichnis geändert: Git sieht das, aber noch ist nichts in der Staging-Area oder committet.",
    "graph.explain.worktree.new.one":
        "{file} ist eine neue Datei in deinem Arbeitsverzeichnis: Git sieht sie, verfolgt sie aber erst, wenn du sie stagest.",
    "graph.explain.worktree.new.other":
        "{count} neue Dateien liegen in deinem Arbeitsverzeichnis: Git sieht sie, verfolgt sie aber erst, wenn du sie stagest.",
    "graph.explain.worktree.unchanged":
        "{command} hat nichts an dem geändert, was Git sieht: Dieselben Dateien gelten als geändert wie vorher, die Historie ist unberührt.",

    // Das Terminal bewegen.
    "graph.explain.cd":
        "Du bist jetzt in {folder}: Git-Befehle arbeiten ab hier mit diesem Repository. Commits, Branches und Dateien haben sich nicht geändert.",
    "graph.explain.cd.moved":
        "Das Terminal ist jetzt in {folder}. Git-Befehle funktionieren nur in einem Repository, und am Repository selbst hat sich nichts geändert.",
    "graph.explain.cd.noRepo":
        "Du bist jetzt in {folder}. Ein Repository gibt es noch nicht: {command} legt hier eins an.",

    // Nichts zu sehen, oder nichts, wofür es einen eigenen Satz gibt.
    "graph.explain.readOnly": "{command} schaut nur: Der Befehl zeigt dir etwas an, am Repository ändert sich nichts.",
    "graph.explain.readOnly.noop":
        "Nichts hat sich geändert: {command} hat Commits, Branches und Dateien genau so gelassen, wie sie waren.",
    "graph.explain.readOnly.nothing":
        "Nichts hat sich geändert: Commits, Branches und Dateien sind genau so, wie sie waren.",
    "graph.explain.other":
        "Dein Befehl hat das Repository verändert: Die Liste darunter zeigt genau, was sich bewegt hat.",
};

export default graphExplain;
