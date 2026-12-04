/**
 * Strings of the "Datenblatt" surfaces outside the Basics: level numbers, the task card's record
 * rows, the objectives grid, the change marks in the table view, the home page's schema, stats and
 * course map. Kept apart from en.ts and de.ts like every feature module.
 */
const en = {
    "sheet.levelCode": "Level {code}",

    "level.stageOf": "Stage {stage} of {total}",
    "level.record.note": "Note",
    "level.record.commands": "Commands",
    "level.objective.done": "done",
    "level.objective.open": "not done yet",
    "level.objectives.count": "{done} of {total} done",

    "tables.changedIn": "{count} changed in {columns}",
    "tables.addedCount": "{count} added",
    "tables.removedCount": "{count} deleted",
    "tables.was": "was {before}, now {after}",
    "tables.markColumn": "Change",

    "home.schema.label": "The Byte Shop database: customers, products and orders, linked by their keys",
    "home.schema.tables": "{count} tables",
    "home.stats.nextMeta": "Level {code} · {stage}",

    "courses.meta": "{stages} stages · {levels} levels",
    "courses.stage": "Stage {number}",
    "courses.currentStage": "you are here",
    "courses.showTitles": "Show level names",
    "courses.hideTitles": "Hide level names",
    "courses.startLevel": "Start",

    "home.features.real.meta": "SQLite · WebAssembly",
    "home.features.result.meta": "2 queries · 1 result",
    "home.features.hidden.meta": "visible + hidden data",
};

const de: Record<keyof typeof en, string> = {
    "sheet.levelCode": "Level {code}",

    "level.stageOf": "Stufe {stage} von {total}",
    "level.record.note": "Notiz",
    "level.record.commands": "Befehle",
    "level.objective.done": "erledigt",
    "level.objective.open": "noch offen",
    "level.objectives.count": "{done} von {total} erledigt",

    "tables.changedIn": "{count} geändert in {columns}",
    "tables.addedCount": "{count} neu",
    "tables.removedCount": "{count} gelöscht",
    "tables.was": "vorher {before}, jetzt {after}",
    "tables.markColumn": "Änderung",

    "home.schema.label":
        "Die Datenbank des Byte Shops: Kunden, Produkte und Bestellungen, über ihre Schlüssel verbunden",
    "home.schema.tables": "{count} Tabellen",
    "home.stats.nextMeta": "Level {code} · {stage}",

    "courses.meta": "{stages} Stufen · {levels} Level",
    "courses.stage": "Stufe {number}",
    "courses.currentStage": "hier bist du",
    "courses.showTitles": "Levelnamen zeigen",
    "courses.hideTitles": "Levelnamen ausblenden",
    "courses.startLevel": "Starten",

    "home.features.real.meta": "SQLite · WebAssembly",
    "home.features.result.meta": "2 Abfragen · 1 Ergebnis",
    "home.features.hidden.meta": "sichtbare + verborgene Daten",
};

export const sheetStrings = { en, de };
