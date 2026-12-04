import { accountTranslations } from "./account";
import { builderStrings } from "./builder";
import { shopStrings } from "./shop";
import { classroomStrings } from "./classroom";
import { coursesDe } from "./courses";
import type { TranslationKey } from "./en";
import { learnStrings } from "./learn";
import { sheetStrings } from "./sheet";

/** Deutsche UI-Texte. Level-Texte stehen bei den Leveln (src/content). */
export const de: Record<TranslationKey, string> = {
    ...coursesDe,
    "meta.title": "SQL Mastery - SQL spielend lernen",
    "meta.description":
        "Lerne SQL mit echtem SQLite direkt im Browser: kurze Level, sofortiges Feedback, Antworten werden am Ergebnis geprüft.",

    "nav.main": "Hauptnavigation",
    "nav.home": "Start",
    "nav.course": "Kurs",
    "nav.playground": "Spielwiese",
    "nav.language": "Sprache",
    "nav.sister": "Git Mastery",
    "nav.sisterHint": "Das Schwesterspiel für Git",
    "nav.xp": "{xp} XP",

    "footer.tagline": "Lerne SQL, indem du es schreibst. Echtes SQLite, direkt im Browser.",
    "footer.privacy": "Jede Abfrage läuft auf deinem Gerät. Nichts, was du tippst, wird verschickt.",
    "footer.sister": "Auch von uns: Git Mastery",
    "footer.source": "Quellcode",
    "footer.engine": "SQLite {version} (WebAssembly)",
    "footer.nav": "Fußzeile",

    "home.title": "Lerne SQL",
    "home.title2": "spielend",
    "home.subtitle":
        "Kurze Level in einem kleinen Spieleladen. Du schreibst echtes SQL, eine echte Datenbank antwortet, und jede Antwort wird an ihrem Ergebnis geprüft.",
    "home.start": "Jetzt lernen",
    "home.continue": "Weiter",
    "home.playground": "Spielwiese",
    "home.demoPath": "byte-shop.db",
    "home.stats.xp": "XP",
    "home.stats.completed": "Level geschafft",
    "home.stats.stars": "Sterne",
    "home.stats.next": "Als Nächstes",
    "home.stats.allDone": "Alles geschafft",
    "home.pathTitle": "Dein Weg durch SQL",
    "home.pathLegend": "Sterne: 3 ohne Fehler, 2 mit bis zu zwei, 1 mit mehr.",
    "home.levelState.completed": "Geschafft, {stars} von 3 Sternen",
    "home.levelState.open": "Level starten",
    "home.levelState.locked": "Gesperrt",
    "home.current": "NÄCHSTES",
    "home.features.title": "Was anders ist",
    "home.features.real.title": "Eine echte Datenbank",
    "home.features.real.body":
        "SQLite läuft in deinem Browser, dieselbe Datenbank, die in jedem Handy steckt. Die Fehlermeldungen sind die echten.",
    "home.features.result.title": "Geprüft am Ergebnis",
    "home.features.result.body":
        "Es gibt mehr als eine richtige Abfrage. Deine zählt, wenn sie die richtigen Zeilen liefert, egal wie du sie schreibst.",
    "home.features.hidden.title": "Kein Glückstreffer",
    "home.features.hidden.body":
        "Jede Antwort wird auch mit Daten geprüft, die du nicht siehst. Eine Abfrage, die nur zu den Zeilen auf dem Bildschirm passt, reicht nicht.",
    "home.features.pass": "bestanden",
    "home.features.fail": "nicht bestanden",
    "home.features.result.same": "Gleiche Zeilen, also zählen beide.",
    "home.features.hidden.task": "Aufgabe: Zeige die Produkte, die ausverkauft sind.",
    "home.features.hidden.visible": "Daten, die du siehst",
    "home.features.hidden.hiddenData": "Versteckte Daten",
    "home.cta.title": "Deine erste Abfrage dauert zehn Sekunden.",
    "home.cta.button": "Jetzt schreiben",

    "level.level": "Level",
    "level.notFound": "Dieses Level gibt es nicht.",
    "level.backHome": "Zurück zum Kurs",
    "level.tab.task": "Aufgabe",
    "level.tab.tables": "Tabellen",
    "level.tabs": "Level-Bereiche",
    "level.lesson": "So geht's",
    "level.objectives": "Ziele",
    "level.showHints": "Tipps zeigen",
    "level.hideHints": "Tipps ausblenden",
    "level.hints": "Tipps",
    "level.next": "Nächstes Level",
    "level.finish": "Zurück zum Kurs",
    "level.reset": "Level zurücksetzen",
    "level.resetDone": "Level zurückgesetzt. Die Daten sind wieder wie am Anfang.",
    "level.completed": "Level geschafft!",
    "level.completedStars": "{stars} von 3 Sternen",
    "level.story": "Mo, Ladenbesitzer",
    "level.progress": "{done} von {total} Leveln",
    "level.locked": "Schließ zuerst die Level davor ab.",
    "level.lockedAction": "Zu Level {number}",

    "console.label": "SQL-Editor",
    "console.input": "Editor für SQL-Abfragen",
    "console.placeholder": "Schreib hier SQL und drück dann „Abfrage ausführen“ oder Strg/⌘+Enter.",
    "console.run": "Abfrage ausführen",
    "console.runSelection": "Auswahl ausführen",
    "console.runHint":
        "Strg/⌘+Enter führt aus (nur die Auswahl, wenn etwas markiert ist) · Tab übernimmt einen Vorschlag · Strg/⌘+↑/↓ frühere Abfragen · Esc, dann Tab verlässt den Editor",
    "console.keys": "Tastenkürzel",
    "console.keysRun": "Ausführen (nur die Auswahl, wenn etwas markiert ist)",
    "console.keysTab": "Vorschlag übernehmen",
    "console.keysHistory": "Frühere Abfragen",
    "console.keysEsc": "Editor verlassen",
    "console.time": "{ms} ms",
    "console.ctrl": "Strg",
    "console.editorLoading": "Editor lädt…",
    "console.result": "Ergebnis",
    "console.history": "Frühere Ausführungen ({count})",
    "console.historyLoad": "In den Editor laden",
    "console.helpButton": "Hilfe (.help)",
    "console.kind.keyword": "Schlüsselwort",
    "console.kind.function": "Funktion",
    "console.kind.table": "Tabelle",
    "console.kind.column": "Spalte",
    "console.kind.command": "Befehl",
    "console.loading": "SQLite startet…",
    "console.loadFailed": "SQLite konnte nicht geladen werden. Prüf deine Verbindung und lade die Seite dann neu.",
    "console.reload": "Seite neu laden",
    "console.welcome":
        "SQLite {version} · Byte-Shop-Datenbank geladen. Schreib eine Abfrage und führ sie aus. .tables und .schema zeigen, was drin ist, .help nennt die Tasten.",
    "console.rows": "{count} Zeilen",
    "console.row": "1 Zeile",
    "console.noRows": "Keine Zeilen",
    "console.changed": "{count} Zeilen geändert",
    "console.changedOne": "1 Zeile geändert",
    "console.done": "Erledigt",
    "console.truncated": "Nur die ersten {count} Zeilen werden gezeigt.",
    "console.error": "Fehler",
    "console.timedOut":
        "Die Anweisung hat zu lange gedauert und wurde gestoppt. Gibt es eine Endlosschleife, etwa eine rekursive Abfrage ohne Abbruch?",
    "console.null": "NULL",
    "console.help":
        ".tables listet die Tabellen · .schema [tabelle] zeigt, wie eine Tabelle aufgebaut ist · .clear leert die Ergebnisse · Strg/⌘+Enter führt aus, nur die Auswahl, wenn etwas markiert ist · Strg/⌘+↑/↓ holt frühere Abfragen zurück · Strg+Leertaste zeigt Vorschläge, Tab übernimmt den ersten (oder den mit ↑/↓ gewählten, auch mit Enter) · Esc, dann Tab verlässt den Editor",
    "console.tables": "Tabellen: {tables}",
    "console.noTables": "Es gibt keine Tabellen.",
    "console.unknownCommand": "Unbekannter Befehl {command}. Tippe .help für die Liste.",
    "console.noSuchTable": "Es gibt keine Tabelle namens {table}.",

    "feedback.passed": "Richtig! Genau das war gefragt.",
    "feedback.passedState": "Richtig! Die Daten sehen genau so aus, wie sie sollen.",
    "feedback.notYet": "Noch nicht die Antwort.",
    "feedback.noResult": "Deine letzte Anweisung hat keine Zeilen geliefert. Diese Aufgabe will eine Abfrage (SELECT).",
    "feedback.columnCount": "Erwartet sind {expected} Spalten, deine Abfrage hat {actual}.",
    "feedback.columnNames": "Die Spalten sollen {expected} heißen, deine heißen {actual}.",
    "feedback.rowCount": "Erwartet sind {expected} Zeilen, deine Abfrage hat {actual}.",
    "feedback.rowCountState": "Am Ende soll die Tabelle {expected} Zeilen haben, sie hat {actual}.",
    "feedback.columnOrder":
        "Die Werte stimmen, aber die Spalten stehen in einer anderen Reihenfolge. Ordne sie so an, wie die Aufgabe sie nennt.",
    "feedback.order": "Das sind die richtigen Zeilen, aber nicht in der richtigen Reihenfolge.",
    "feedback.rows": "Die Anzahl der Zeilen stimmt, die Zeilen selbst noch nicht.",
    "feedback.rowsState": "Die Zeilen stimmen noch nicht ganz.",
    "feedback.missingExample": "Zum Beispiel fehlt diese Zeile: {row}",
    "feedback.extraExample": "Zum Beispiel gehört diese Zeile nicht dazu: {row}",
    "feedback.hiddenOnly":
        "Das passt zu den Daten, die du siehst, aber nicht allgemein: Wir prüfen auch mit anderen Zeilen. Beschreib die Zeilen mit einer Bedingung, statt ids oder Namen herauszupicken.",
    "feedback.keywords":
        "Das Ergebnis stimmt, aber in diesem Level geht es um {keywords}. Benutz es in deiner Anweisung.",
    "feedback.dataChanged":
        "Du hast in diesem Level Daten geändert, deshalb weichen die Tabellen vom Original ab. Setz das Level zurück, um neu anzufangen.",
    "feedback.dataChangedState":
        "Alles, was du in diesem Level ausgeführt hast, zählt, auch frühere Anweisungen. Wenn eine davon schiefging, setz das Level zurück und versuch es noch mal.",
    "feedback.stateError":
        "Die Prüfung konnte die Daten nicht lesen ({error}). Vergleiche deine Tabellen- und Spaltennamen mit denen aus der Aufgabe.",

    "tables.label": "Tabellen",
    "tables.rows": "{count} Zeilen",
    "tables.row": "1 Zeile",
    "tables.empty": "Diese Tabelle ist leer.",
    "tables.none": "Es gibt keine Tabellen.",
    "tables.legend.added": "neu",
    "tables.legend.changed": "geändert",
    "tables.legend.removed": "gelöscht",
    "tables.legendLabel": "Änderungen seit Beginn des Levels",
    "tables.more": "{count} weitere Zeilen nicht angezeigt",
    "tables.columns": "Spalten",
    "tables.primaryKey": "Primärschlüssel",

    "playground.title": "Spielwiese",
    "playground.subtitle":
        "Die ganze Byte-Shop-Datenbank, ohne Aufgabe und ohne Bewertung. Probier alles aus; Zurücksetzen holt die Originaldaten zurück.",
    "playground.reset": "Daten zurücksetzen",
    "playground.path": "spielwiese",

    "stars.label": "{count} von 3 Sternen",

    "notFound.title": "Tabelle nicht gefunden",
    "notFound.body": "SELECT * FROM seiten WHERE url = diese; hat keine Zeilen geliefert.",
    "notFound.home": "Zur Startseite",

    ...accountTranslations.de,
    ...builderStrings.de,
    ...shopStrings.de,
    ...learnStrings.de,
    ...sheetStrings.de,
    ...classroomStrings.de,
};
