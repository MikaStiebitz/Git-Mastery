/** Klassenraum, Lehrkraft-Ansichten: Klassenliste, Level-Auswahl, Fortschritt und Einstellungen. */
const classroomTeacher = {
    // Allgemein
    "classroom.teacher.cancel": "Abbrechen",
    "classroom.teacher.close": "Schließen",
    "classroom.teacher.students.one": "{count} Mitglied",
    "classroom.teacher.students.other": "{count} Mitglieder",
    "classroom.teacher.levels.one": "{count} Level",
    "classroom.teacher.levels.other": "{count} Level",
    "classroom.teacher.joinOpen": "Beitritt offen",
    "classroom.teacher.joinClosed": "Beitritt geschlossen",
    "classroom.teacher.due": "Abgabe bis {date}",
    "classroom.teacher.duePast": "Abgabe war am {date}",

    // Klassenliste
    "classroom.teacher.hub.title": "Deine Klassen",
    "classroom.teacher.hub.new": "Neue Klasse",
    "classroom.teacher.hub.refresh": "Liste aktualisieren",
    "classroom.teacher.hub.limit": "{count} von {max} Klassen belegt. Mehr als {max} passen nicht in ein Konto.",
    "classroom.teacher.hub.limitReached":
        "Du hast {count} von {max} Klassen, mehr geht mit einem Konto nicht. Lösch eine Klasse, um Platz für eine neue zu schaffen.",

    // Vor der ersten Klasse
    "classroom.teacher.first.title": "Deine erste Klasse",
    "classroom.teacher.first.lead":
        "Drei Schritte, dann spielen deine Lernenden echtes Git im Browser – und ihr Fortschritt kommt hier bei dir an.",
    "classroom.teacher.first.step.create": "Klasse anlegen",
    "classroom.teacher.first.step.createHint":
        "Gib ihr einen Namen, den deine Lernenden wiedererkennen, etwa „10b Informatik“. Du kannst mit einem ganzen Kurs starten.",
    "classroom.teacher.first.step.levels": "Level auswählen",
    "classroom.teacher.first.step.levelsHint":
        "Zieh Level aus beliebigen Stages in deinen Plan, in der Reihenfolge, in der sie gespielt werden sollen.",
    "classroom.teacher.first.step.share": "Code teilen",
    "classroom.teacher.first.step.shareHint":
        "Deine Lernenden treten mit dem Klassencode oder dem Einladungslink und ihrem eigenen Konto bei. Ihren Fortschritt siehst du dann hier.",
    "classroom.teacher.first.cta": "Erste Klasse anlegen",

    // Dialog „Neue Klasse“
    "classroom.teacher.create.title": "Neue Klasse",
    "classroom.teacher.create.description":
        "Gib ihr einen Namen und wähl aus, womit der Plan startet. Die genauen Level suchst du gleich danach aus.",
    "classroom.teacher.create.startFrom": "Starten mit",
    "classroom.teacher.create.empty": "Leerer Plan",
    "classroom.teacher.create.emptyHint": "Du wählst jedes Level selbst aus.",
    "classroom.teacher.create.courseLevels.one": "Der ganze Kurs: {count} Level",
    "classroom.teacher.create.courseLevels.other": "Der ganze Kurs: {count} Level",
    "classroom.teacher.create.submit": "Klasse anlegen",

    // Formularfelder
    "classroom.teacher.field.name": "Name der Klasse",
    "classroom.teacher.field.namePlaceholder": "z. B. 10b Informatik",
    "classroom.teacher.field.note": "Notiz für die Klasse",
    "classroom.teacher.field.notePlaceholder": "z. B. Bis zur Stunde am Freitag die erste Stage abschließen.",
    "classroom.teacher.field.noteHint": "Steht oben auf der Klassenseite. Optional.",
    "classroom.teacher.field.due": "Abgabedatum",
    "classroom.teacher.field.dueClear": "Abgabedatum entfernen",
    "classroom.teacher.field.dueHint":
        "Optional. Deine Lernenden sehen es auf der Klassenseite; danach wird nichts gesperrt.",
    "classroom.teacher.field.dueHintSet": "Fällig zum Ende des Tages: {date}.",
    "classroom.teacher.field.sequential": "Level der Reihe nach freischalten",
    "classroom.teacher.field.sequentialHint":
        "Jedes Level wird erst frei, wenn das vorige geschafft ist. Aus: Die Level lassen sich in beliebiger Reihenfolge spielen.",
    "classroom.teacher.field.joinOpen": "Neue Lernende aufnehmen",
    "classroom.teacher.field.joinOpenHint":
        "Aus: Der Code funktioniert für niemanden mehr, der neu dazukommt. Wer schon in der Klasse ist, bleibt drin.",

    // Die Klassenseite
    "classroom.teacher.back": "Alle Klassen",
    "classroom.teacher.preview": "Ansicht für Lernende",
    "classroom.teacher.sequentialChip": "Der Reihe nach",
    "classroom.teacher.tabsLabel": "Bereiche der Klasse",
    "classroom.teacher.tab.progress": "Fortschritt",
    "classroom.teacher.tab.levels": "Level",
    "classroom.teacher.tab.settings": "Einstellungen",
    "classroom.teacher.tab.unsaved": "(nicht gespeichert)",
    "classroom.teacher.leave.title": "Ohne Speichern verlassen?",
    "classroom.teacher.leave.body":
        "Auf dieser Seite gibt es Änderungen, die noch nicht gespeichert sind. Wenn du jetzt gehst, sind sie weg.",
    "classroom.teacher.leave.confirm": "Ohne Speichern verlassen",

    // Einladen
    "classroom.teacher.invite.label": "Lernende einladen",
    "classroom.teacher.invite.codeLabel": "Klassencode",
    "classroom.teacher.invite.copyCode": "Code kopieren",
    "classroom.teacher.invite.copyLink": "Einladungslink kopieren",
    "classroom.teacher.invite.codeCopied": "Code kopiert.",
    "classroom.teacher.invite.linkCopied": "Einladungslink kopiert.",
    "classroom.teacher.invite.copyFailed": "Kopieren hat nicht geklappt. Markier den Code und kopier ihn von Hand.",

    // Fortschritt
    "classroom.teacher.progress.emptyTitle": "Noch niemand da",
    "classroom.teacher.progress.emptyLead":
        "Schreib den Code an die Tafel oder schick den Link herum. Deine Lernenden treten mit ihrem eigenen Konto bei und tauchen dann hier auf.",
    "classroom.teacher.progress.closedHint": "Der Beitritt ist geschlossen, der Code funktioniert also noch nicht.",
    "classroom.teacher.progress.openSettings": "In den Einstellungen öffnen",
    "classroom.teacher.progress.noLevelsHint": "Die Klasse hat noch keine Level.",
    "classroom.teacher.progress.pickLevels": "Level auswählen",
    "classroom.teacher.progress.noLevelsTitle": "Noch keine Level",
    "classroom.teacher.progress.noLevelsLead":
        "Wähl zuerst die Level für diese Klasse aus. Dann siehst du hier, wer welches schon geschafft hat.",
    "classroom.teacher.progress.sortLabel": "Lernende sortieren",
    "classroom.teacher.progress.sort.name": "Nach Name",
    "classroom.teacher.progress.sort.progress": "Nach Fortschritt",
    "classroom.teacher.progress.refresh": "Aktualisieren",
    "classroom.teacher.progress.refreshed": "Fortschritt aktualisiert.",
    "classroom.teacher.progress.updated": "Stand: {time}",
    "classroom.teacher.legend.done": "Geschafft",
    "classroom.teacher.legend.open": "Noch offen",
    "classroom.teacher.legend.head": "Spielt es gerade",
    "classroom.teacher.legend.stars": "Verdiente Sterne",
    "classroom.teacher.matrix.student": "Lernende",
    "classroom.teacher.matrix.column": "{level} ({ref}): {done} von {total} Lernenden haben es geschafft",
    "classroom.teacher.matrix.studentLabel": "{name}: {done} von {total} Level geschafft · {active}. Details anzeigen",
    "classroom.teacher.matrix.active": "Aktiv {time}",
    "classroom.teacher.matrix.neverActive": "Noch nicht in der Klasse aktiv",
    "classroom.teacher.matrix.cellDone": "geschafft am {date}, {stars}",
    "classroom.teacher.matrix.cellOpen": "noch nicht geschafft",
    "classroom.teacher.matrix.cellHead": "spielt es gerade (HEAD)",

    // Einzelne Lernende
    "classroom.teacher.student.joined": "Beigetreten am {date}",
    "classroom.teacher.student.done": "{done} von {total} Level geschafft",
    "classroom.teacher.student.stars": "{stars} von {max} Sternen",
    "classroom.teacher.student.progressLabel": "Geschaffte Level",
    "classroom.teacher.student.current": "Spielt gerade {level}",
    "classroom.teacher.student.listLabel": "Level der Klasse",
    "classroom.teacher.student.remove": "Aus der Klasse entfernen",
    "classroom.teacher.student.removeQuestion": "{name} aus „{class}“ entfernen?",
    "classroom.teacher.student.removeHint":
        "Der Zugang zu dieser Klasse endet sofort. Konto und eigener Spielfortschritt bleiben erhalten, und solange der Beitritt offen ist, geht es mit dem Code wieder hinein.",
    "classroom.teacher.student.removeConfirm": "Entfernen",
    "classroom.teacher.student.removed": "{name} ist nicht mehr in der Klasse.",

    // Level-Bibliothek
    "classroom.teacher.library.title": "Level-Bibliothek",
    "classroom.teacher.library.hintWide": "Zieh ein Level in den Plan oder drück +, um es hinten anzuhängen.",
    "classroom.teacher.library.hintNarrow": "Mit + hängst du ein Level hinten an den Plan an.",
    "classroom.teacher.library.search": "Level suchen",
    "classroom.teacher.library.searchPlaceholder": "Suchen, z. B. Merge oder intro/3",
    "classroom.teacher.library.clearSearch": "Suche leeren",
    "classroom.teacher.library.results.one": "{count} Level gefunden",
    "classroom.teacher.library.results.other": "{count} Level gefunden",
    "classroom.teacher.library.noMatch": "Kein Level passt zu „{query}“.",
    "classroom.teacher.library.coverage": "{done} von {total} Level im Plan",
    "classroom.teacher.library.addStage": "Alle hinzufügen",
    "classroom.teacher.library.addStageLabel": "Alle Level von {stage} zum Plan hinzufügen",
    "classroom.teacher.library.stageAllIn": "Alle Level von {stage} sind im Plan",
    "classroom.teacher.library.toggle": "„{level}“ in den Plan aufnehmen",
    "classroom.teacher.library.add": "Zum Plan hinzufügen",
    "classroom.teacher.library.inPlan": "Im Plan. Noch mal drücken, um es wieder herauszunehmen.",
    "classroom.teacher.library.done": "Fertig",

    // Klassenplan
    "classroom.teacher.plan.title": "Klassenplan",
    "classroom.teacher.plan.countLabel": "{count} von höchstens {max} Level",
    "classroom.teacher.plan.hintSequential":
        "Deine Lernenden spielen die Level in dieser Reihenfolge, jedes schaltet das nächste frei.",
    "classroom.teacher.plan.hintFree":
        "Deine Lernenden sehen die Level in dieser Reihenfolge und können sie beliebig spielen.",
    "classroom.teacher.plan.addLevels": "Level hinzufügen",
    "classroom.teacher.plan.clear": "Leeren",
    "classroom.teacher.plan.clearTitle": "Plan leeren?",
    "classroom.teacher.plan.clearBody.one":
        "Damit fliegt das eine Level aus dem Plan. Gespeichert wird erst, wenn du auf Speichern drückst, du kannst es also noch verwerfen.",
    "classroom.teacher.plan.clearBody.other":
        "Damit fliegen alle {count} Level aus dem Plan. Gespeichert wird erst, wenn du auf Speichern drückst, du kannst es also noch verwerfen.",
    "classroom.teacher.plan.clearConfirm": "Plan leeren",
    "classroom.teacher.plan.cleared": "Plan geleert.",
    "classroom.teacher.plan.emptyTitle": "Der Plan ist leer",
    "classroom.teacher.plan.emptyWide": "Zieh Level aus der Bibliothek hierher oder drück + neben einem Level.",
    "classroom.teacher.plan.emptyNarrow": "Über „Level hinzufügen“ wählst du aus allen Stages aus.",
    "classroom.teacher.plan.full": "Der Plan ist voll: Eine Klasse kann höchstens 120 Level enthalten.",
    "classroom.teacher.plan.inPlan.one": "{count} Level im Plan",
    "classroom.teacher.plan.inPlan.other": "{count} Level im Plan",
    "classroom.teacher.plan.handle": "{level} verschieben, Position {position} von {total}",
    "classroom.teacher.plan.handleRole": "Ziehgriff",
    "classroom.teacher.plan.moveUp": "{level} nach oben",
    "classroom.teacher.plan.moveDown": "{level} nach unten",
    "classroom.teacher.plan.remove": "{level} aus dem Plan entfernen",
    "classroom.teacher.plan.added": "{level} an Position {position} hinzugefügt.",
    "classroom.teacher.plan.removed": "{level} aus dem Plan entfernt.",
    "classroom.teacher.plan.moved": "{level} steht jetzt an Position {position} von {total}.",
    "classroom.teacher.plan.stageAdded.one": "{count} Level aus {stage} hinzugefügt.",
    "classroom.teacher.plan.stageAdded.other": "{count} Level aus {stage} hinzugefügt.",
    "classroom.teacher.plan.saved":
        "Plan gespeichert. Deine Lernenden sehen ihn, sobald sie die Klasse das nächste Mal öffnen.",
    "classroom.teacher.plan.discarded": "Änderungen verworfen.",

    // Speicherleiste
    "classroom.teacher.savebar.label": "Nicht gespeicherte Änderungen",
    "classroom.teacher.savebar.unsaved": "Nicht gespeichert",
    "classroom.teacher.savebar.added": "{count} hinzugefügt",
    "classroom.teacher.savebar.removed": "{count} entfernt",
    "classroom.teacher.savebar.reordered": "Reihenfolge geändert",
    "classroom.teacher.savebar.save": "Speichern",
    "classroom.teacher.savebar.discard": "Verwerfen",

    // Drag & Drop, für Screenreader
    "classroom.teacher.dnd.instructions":
        "Um ein Level zu verschieben, drück die Leertaste oder Enter. Mit den Pfeiltasten nach oben und unten bewegst du es, mit Leertaste oder Enter legst du es ab, mit Escape brichst du ab.",
    "classroom.teacher.dnd.pickedUp": "{level} aufgenommen. Es steht an Position {position} von {total}.",
    "classroom.teacher.dnd.pickedUpLibrary": "{level} aus der Bibliothek aufgenommen.",
    "classroom.teacher.dnd.over": "{level} steht jetzt an Position {position} von {total}.",
    "classroom.teacher.dnd.overLibrary": "{level} wird ungefähr an Position {position} eingefügt.",
    "classroom.teacher.dnd.outside": "{level} ist nicht mehr über dem Plan.",
    "classroom.teacher.dnd.dropped": "{level} an Position {position} von {total} abgelegt.",
    "classroom.teacher.dnd.added": "{level} zum Plan hinzugefügt.",
    "classroom.teacher.dnd.notAdded": "{level} wurde nicht hinzugefügt.",
    "classroom.teacher.dnd.cancelled": "Verschieben abgebrochen. {level} steht wieder an Position {position}.",

    // Einstellungen
    "classroom.teacher.settings.title": "Einstellungen der Klasse",
    "classroom.teacher.settings.save": "Änderungen speichern",
    "classroom.teacher.settings.saved": "Einstellungen gespeichert.",
    "classroom.teacher.settings.discarded": "Änderungen verworfen.",
    "classroom.teacher.settings.graphTitle": "Commit-Graph",
    "classroom.teacher.settings.graphLead":
        "Neben dem Terminal zeichnet das Spiel das Repository als Graphen aus Commits und Branches. Das ist die visuelle Hilfe: Deine Lernenden sehen, was jeder Befehl bewirkt.",
    "classroom.teacher.settings.graphVisible": "Commit-Graphen anzeigen",
    "classroom.teacher.settings.graphVisibleHint":
        "Aus: Deine Lernenden spielen die Level dieser Klasse nur mit dem Terminal.",
    "classroom.teacher.settings.graphInteractive": "Klicken und Ziehen im Graphen erlauben",
    "classroom.teacher.settings.graphInteractiveHint":
        "Aus: Der Graph bleibt ein Bild, das jedem Befehl folgt. Ausführen lässt sich darüber nichts.",
    "classroom.teacher.settings.graphInteractiveNeedsGraph":
        "Gilt nur, solange der Graph angezeigt wird. Schalte zuerst „Commit-Graphen anzeigen“ ein.",
    "classroom.teacher.settings.visualTitle": "Visueller Modus",
    "classroom.teacher.settings.visualLead":
        "Neben dem Tippen können Lernende „Visuell“ wählen: Sie spielen Befehle als Karten und sehen, wie der Graph reagiert. Das hilft beim Lernen, aber man kann sich damit auch durch ein Level klicken, ohne nachzudenken.",
    "classroom.teacher.settings.visualMode": "Spielen mit Karten (Visuell) erlauben",
    "classroom.teacher.settings.visualModeHint":
        "Aus: Die Level dieser Klasse werden im Terminal gespielt, die Option „Visuell“ wird nicht angeboten.",
    "classroom.teacher.settings.visualModeNeedsGraph":
        "Der visuelle Modus baut auf dem Graphen auf und ist deshalb aus, solange der Graph ausgeblendet ist. Schalte zuerst „Commit-Graphen anzeigen“ ein.",
    "classroom.teacher.danger.title": "Lässt sich nicht rückgängig machen",
    "classroom.teacher.danger.codeTitle": "Neuer Klassencode",
    "classroom.teacher.danger.codeHint":
        "Erstellt einen neuen Code und Einladungslink. Die alten funktionieren sofort nicht mehr; wer schon in der Klasse ist, bleibt drin.",
    "classroom.teacher.danger.codeAction": "Neuer Code",
    "classroom.teacher.danger.codeConfirmTitle": "Neuen Klassencode erstellen?",
    "classroom.teacher.danger.codeConfirmBody":
        "{code} und der zugehörige Einladungslink funktionieren sofort nicht mehr. Wer schon in der Klasse ist, bleibt drin.",
    "classroom.teacher.danger.codeConfirm": "Neuen Code erstellen",
    "classroom.teacher.danger.codeDone": "Neuer Klassencode: {code}. Der alte funktioniert nicht mehr.",
    "classroom.teacher.danger.deleteTitle": "Klasse löschen",
    "classroom.teacher.danger.deleteHint":
        "Löscht die Klasse, ihren Plan und die Mitgliederliste. Deine Lernenden behalten ihr Konto und ihren eigenen Fortschritt.",
    "classroom.teacher.danger.deleteAction": "Klasse löschen",
    "classroom.teacher.danger.deleteConfirmTitle": "„{name}“ löschen?",
    "classroom.teacher.danger.deleteConfirmBody":
        "Die Klasse und ihr Plan sind dann endgültig weg, und alle Lernenden darin verlieren den Zugang. Ihren eigenen Spielfortschritt behalten sie.",
    "classroom.teacher.danger.deleteType": "Gib zur Bestätigung den Namen der Klasse ein: „{name}“",
    "classroom.teacher.danger.deleteConfirm": "Endgültig löschen",
};

export default classroomTeacher;
