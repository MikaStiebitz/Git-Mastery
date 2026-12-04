import { accountTranslations } from "./account";
import { builderStrings } from "./builder";
import { shopStrings } from "./shop";
import { classroomStrings } from "./classroom";
import { coursesEn } from "./courses";
import { learnStrings } from "./learn";
import { sheetStrings } from "./sheet";

/** English UI strings. Level texts live with the levels (src/content). */
export const en = {
    ...coursesEn,
    "meta.title": "SQL Mastery - Learn SQL Through Play",
    "meta.description":
        "Learn SQL with real SQLite running in your browser: short levels, instant feedback, answers checked by their result.",

    "nav.main": "Main navigation",
    "nav.home": "Home",
    "nav.course": "Course",
    "nav.playground": "Playground",
    "nav.language": "Language",
    "nav.sister": "Git Mastery",
    "nav.sisterHint": "The sister game for Git",
    "nav.xp": "{xp} XP",

    "footer.tagline": "Learn SQL by writing it. Real SQLite, right in your browser.",
    "footer.privacy": "Every query runs on your device. Nothing you type is sent anywhere.",
    "footer.sister": "Also by us: Git Mastery",
    "footer.source": "Source code",
    "footer.engine": "SQLite {version} (WebAssembly)",
    "footer.nav": "Footer",

    "home.title": "Learn SQL by",
    "home.title2": "playing",
    "home.subtitle":
        "Short levels in a little game shop. You write real SQL, a real database answers, and every answer is checked by its result.",
    "home.start": "Start learning",
    "home.continue": "Continue",
    "home.playground": "Playground",
    "home.demoPath": "byte-shop.db",
    "home.stats.xp": "XP",
    "home.stats.completed": "Levels done",
    "home.stats.stars": "Stars",
    "home.stats.next": "Up next",
    "home.stats.allDone": "All done",
    "home.pathTitle": "Your path through SQL",
    "home.pathLegend": "Stars: 3 without an error, 2 with up to two, 1 with more.",
    "home.levelState.completed": "Completed, {stars} of 3 stars",
    "home.levelState.open": "Start level",
    "home.levelState.locked": "Locked",
    "home.current": "NEXT",
    "home.features.title": "What makes it different",
    "home.features.real.title": "A real database",
    "home.features.real.body":
        "SQLite runs inside your browser, the same engine that sits in every phone. Error messages are the real ones.",
    "home.features.result.title": "Checked by result",
    "home.features.result.body":
        "There is more than one right query. Yours counts if it returns the right rows, however you wrote it.",
    "home.features.hidden.title": "No lucky guesses",
    "home.features.hidden.body":
        "Every answer is also checked against data you cannot see, so a query that only fits the rows on screen does not pass.",
    "home.features.pass": "passes",
    "home.features.fail": "fails",
    "home.features.result.same": "Same rows, so both count.",
    "home.features.hidden.task": "Task: list the products that are sold out.",
    "home.features.hidden.visible": "Data you see",
    "home.features.hidden.hiddenData": "Hidden data",
    "home.cta.title": "Your first query takes ten seconds.",
    "home.cta.button": "Write it now",

    "level.level": "Level",
    "level.notFound": "This level does not exist.",
    "level.backHome": "Back to the course",
    "level.tab.task": "Task",
    "level.tab.tables": "Tables",
    "level.tabs": "Level panels",
    "level.lesson": "How it works",
    "level.objectives": "Objectives",
    "level.showHints": "Show hints",
    "level.hideHints": "Hide hints",
    "level.hints": "Hints",
    "level.next": "Next level",
    "level.finish": "Back to the course",
    "level.reset": "Reset level",
    "level.resetDone": "Level reset. The data is back to how it started.",
    "level.completed": "Level complete!",
    "level.completedStars": "{stars} of 3 stars",
    "level.story": "Mo, shop owner",
    "level.progress": "{done} of {total} levels",
    "level.locked": "Finish the levels before this one first.",
    "level.lockedAction": "Go to level {number}",

    "console.label": "SQL editor",
    "console.input": "SQL query editor",
    "console.placeholder": "Write SQL here, then press Run query or Ctrl/⌘+Enter.",
    "console.run": "Run query",
    "console.runSelection": "Run selection",
    "console.runHint":
        "Ctrl/⌘+Enter runs (only the selection, if something is selected) · Tab takes a suggestion · Ctrl/⌘+↑/↓ earlier queries · Esc, then Tab leaves the editor",
    "console.keys": "Shortcuts",
    "console.keysRun": "Run (only the selection, if one is marked)",
    "console.keysTab": "Take a suggestion",
    "console.keysHistory": "Earlier queries",
    "console.keysEsc": "Leave the editor",
    "console.time": "{ms} ms",
    "console.ctrl": "Ctrl",
    "console.editorLoading": "Loading the editor…",
    "console.result": "Result",
    "console.history": "Earlier runs ({count})",
    "console.historyLoad": "Load into the editor",
    "console.helpButton": "Help (.help)",
    "console.kind.keyword": "keyword",
    "console.kind.function": "function",
    "console.kind.table": "table",
    "console.kind.column": "column",
    "console.kind.command": "command",
    "console.loading": "Starting SQLite…",
    "console.loadFailed": "SQLite could not be loaded. Check your connection, then reload the page to try again.",
    "console.reload": "Reload page",
    "console.welcome":
        "SQLite {version} · Byte Shop database loaded. Write a query and run it. .tables and .schema show what is in it, .help lists the keys.",
    "console.rows": "{count} rows",
    "console.row": "1 row",
    "console.noRows": "No rows",
    "console.changed": "{count} rows changed",
    "console.changedOne": "1 row changed",
    "console.done": "Done",
    "console.truncated": "Showing the first {count} rows only.",
    "console.error": "Error",
    "console.timedOut":
        "The statement took too long and was stopped. Is there an endless loop, like a recursive query without a stop?",
    "console.null": "NULL",
    "console.help":
        ".tables lists the tables · .schema [table] shows how a table is built · .clear empties the results · Ctrl/⌘+Enter runs, only the selection if something is selected · Ctrl/⌘+↑/↓ bring back earlier queries · Ctrl+Space shows suggestions, Tab takes the first (or the one picked with ↑/↓, Enter too) · Esc, then Tab leaves the editor",
    "console.tables": "Tables: {tables}",
    "console.noTables": "There are no tables.",
    "console.unknownCommand": "Unknown command {command}. Type .help for the list.",
    "console.noSuchTable": "There is no table called {table}.",

    "feedback.passed": "Correct! That is exactly what was asked for.",
    "feedback.passedState": "Correct! The data looks exactly as it should.",
    "feedback.notYet": "Not the answer yet.",
    "feedback.noResult": "Your last statement returned no rows. This task wants a query (SELECT).",
    "feedback.columnCount": "Expected {expected} columns, yours has {actual}.",
    "feedback.columnNames": "The columns should be called {expected}; yours are called {actual}.",
    "feedback.rowCount": "Expected {expected} rows, yours has {actual}.",
    "feedback.rowCountState": "The table should end up with {expected} rows; it has {actual}.",
    "feedback.columnOrder":
        "The values are right, but the columns are in a different order. Put them in the order the task names them.",
    "feedback.order": "These are the right rows, but not in the right order.",
    "feedback.rows": "The number of rows is right, but not the rows themselves.",
    "feedback.rowsState": "The rows are not quite right yet.",
    "feedback.missingExample": "For example, this row is missing: {row}",
    "feedback.extraExample": "For example, this row should not be there: {row}",
    "feedback.hiddenOnly":
        "That works for the data you can see, but not in general: we also check with other rows. Describe the rows with a condition instead of picking ids or names.",
    "feedback.keywords": "The result is right, but this level is about {keywords}. Use it in your statement.",
    "feedback.dataChanged":
        "You changed data in this level, so the tables differ from the original. Reset the level to start fresh.",
    "feedback.dataChangedState":
        "Everything you ran in this level counts, earlier statements too. If one of them went wrong, reset the level and try again.",
    "feedback.stateError":
        "The check could not read the data ({error}). Compare the table and column names you used with the ones in the task.",

    "tables.label": "Tables",
    "tables.rows": "{count} rows",
    "tables.row": "1 row",
    "tables.empty": "This table is empty.",
    "tables.none": "There are no tables.",
    "tables.legend.added": "added",
    "tables.legend.changed": "changed",
    "tables.legend.removed": "deleted",
    "tables.legendLabel": "Changes since the level started",
    "tables.more": "{count} more rows not shown",
    "tables.columns": "Columns",
    "tables.primaryKey": "primary key",

    "playground.title": "Playground",
    "playground.subtitle":
        "The whole Byte Shop database, no task, no grading. Try anything; Reset brings the original data back.",
    "playground.reset": "Reset data",
    "playground.path": "playground",

    "stars.label": "{count} of 3 stars",

    "notFound.title": "Table not found",
    "notFound.body": "SELECT * FROM pages WHERE url = this one; returned no rows.",
    "notFound.home": "Back home",

    ...accountTranslations.en,
    ...builderStrings.en,
    ...shopStrings.en,
    ...learnStrings.en,
    ...sheetStrings.en,
    ...classroomStrings.en,
} as const;

export type TranslationKey = keyof typeof en;
