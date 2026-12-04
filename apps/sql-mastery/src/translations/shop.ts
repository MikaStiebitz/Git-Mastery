/**
 * UI strings of the shop and the ranks. en.ts and de.ts spread them in, so `TranslationKey` covers
 * them like any other key.
 */

const en = {
    "shop.nav": "Shop",
    "shop.title": "Shop",
    "shop.lead":
        "Every level you finish pays coins, and three stars pay a bonus. Spend them on looks and small conveniences. Nothing here is needed to learn.",
    "shop.coins": "{count} coins",
    "shop.coinsLabel": "Coins",
    "shop.xpLabel": "XP",
    "shop.earnedLine": "Earned in total: {earned}. Spent: {spent}.",
    "shop.rule": "{perLevel} coins per level, {bonus} more for three stars.",
    "shop.deviceNote": "Your purchases are saved on this device. The coins you earn follow your account.",
    "shop.nav.readout": "{xp} XP, {coins} coins. Open the shop.",

    "shop.rank.title": "Your rank",
    "shop.rank.next": "{xp} XP to {rank}",
    "shop.rank.top": "Top rank reached",

    "shop.group.looks": "Looks",
    "shop.group.extras": "Extras",
    "shop.group.badge": "To save up for",

    "shop.buy": "Buy for {price}",
    "shop.cantAfford": "{missing} coins missing",
    "shop.owned": "Owned",
    "shop.purchased": "Bought {item}. {coins} coins left.",
    "shop.failed": "That did not work. Reload the page and try again.",

    "shop.use": "Use",
    "shop.inUse": "In use",
    "shop.standard": "Tiefsee (standard)",
    "shop.standardText": "The deep-sea navy every learner starts with.",
    "shop.themeGroup": "Colour scheme",
    "shop.extraOn": "On",
    "shop.extraOff": "Off",

    "shop.item.phosphor.name": "Phosphor",
    "shop.item.phosphor.text": "A green terminal: the whole site in phosphor green on near-black.",
    "shop.item.dusk.name": "Dämmerung",
    "shop.item.dusk.text": "Dusk violet with a teal signature colour.",
    "shop.item.copper.name": "Kupfer",
    "shop.item.copper.text": "Warm brown and brass, like an old index card box.",
    "shop.item.zebra.name": "Striped results",
    "shop.item.zebra.text": "Every second row of a result table a little lighter, easier to follow across wide tables.",
    "shop.item.wide.name": "Tall editor",
    "shop.item.wide.text": "The query editor shows about twelve lines instead of eight.",
    "shop.item.legend.name": "SQL Legend",
    "shop.item.legend.text": "The badge for people who finished everything. Shows next to your rank.",
    "shop.legend": "SQL Legend",

    "shop.earned.level": "+{coins} coins",
    "shop.earned.xp": "+{xp} XP",

    "rank.novice": "Novice",
    "rank.selector": "Selector",
    "rank.filter": "Filterer",
    "rank.sorter": "Sorter",
    "rank.joiner": "Joiner",
    "rank.analyst": "Analyst",
    "rank.master": "Data Master",
} as const;

const de: Record<keyof typeof en, string> = {
    "shop.nav": "Shop",
    "shop.title": "Shop",
    "shop.lead":
        "Jedes geschaffte Level bringt Münzen, drei Sterne einen Bonus. Gib sie für Looks und kleine Erleichterungen aus. Zum Lernen brauchst du hier nichts.",
    "shop.coins": "{count} Münzen",
    "shop.coinsLabel": "Münzen",
    "shop.xpLabel": "XP",
    "shop.earnedLine": "Insgesamt verdient: {earned}. Ausgegeben: {spent}.",
    "shop.rule": "{perLevel} Münzen pro Level, {bonus} mehr für drei Sterne.",
    "shop.deviceNote": "Deine Käufe sind auf diesem Gerät gespeichert. Die verdienten Münzen folgen deinem Konto.",
    "shop.nav.readout": "{xp} XP, {coins} Münzen. Shop öffnen.",

    "shop.rank.title": "Dein Rang",
    "shop.rank.next": "Noch {xp} XP bis {rank}",
    "shop.rank.top": "Höchster Rang erreicht",

    "shop.group.looks": "Looks",
    "shop.group.extras": "Extras",
    "shop.group.badge": "Zum Sparen",

    "shop.buy": "Kaufen für {price}",
    "shop.cantAfford": "{missing} Münzen fehlen",
    "shop.owned": "Gekauft",
    "shop.purchased": "{item} gekauft. {coins} Münzen übrig.",
    "shop.failed": "Das hat nicht geklappt. Lade die Seite neu und versuche es noch einmal.",

    "shop.use": "Benutzen",
    "shop.inUse": "In Benutzung",
    "shop.standard": "Tiefsee (Standard)",
    "shop.standardText": "Das Tiefsee-Blau, mit dem jede und jeder anfängt.",
    "shop.themeGroup": "Farbschema",
    "shop.extraOn": "An",
    "shop.extraOff": "Aus",

    "shop.item.phosphor.name": "Phosphor",
    "shop.item.phosphor.text": "Ein grünes Terminal: die ganze Seite in Phosphorgrün auf fast Schwarz.",
    "shop.item.dusk.name": "Dämmerung",
    "shop.item.dusk.text": "Abendliches Violett mit türkiser Signalfarbe.",
    "shop.item.copper.name": "Kupfer",
    "shop.item.copper.text": "Warmes Braun und Messing, wie ein alter Karteikasten.",
    "shop.item.zebra.name": "Gestreifte Ergebnisse",
    "shop.item.zebra.text":
        "Jede zweite Zeile einer Ergebnistabelle etwas heller, so folgt das Auge breiten Tabellen leichter.",
    "shop.item.wide.name": "Hoher Editor",
    "shop.item.wide.text": "Der Abfrage-Editor zeigt etwa zwölf statt acht Zeilen.",
    "shop.item.legend.name": "SQL-Legende",
    "shop.item.legend.text": "Das Abzeichen für alle, die alles geschafft haben. Steht neben deinem Rang.",
    "shop.legend": "SQL-Legende",

    "shop.earned.level": "+{coins} Münzen",
    "shop.earned.xp": "+{xp} XP",

    "rank.novice": "Neuling",
    "rank.selector": "Abfrager",
    "rank.filter": "Filterer",
    "rank.sorter": "Sortierer",
    "rank.joiner": "Verknüpfer",
    "rank.analyst": "Analyst",
    "rank.master": "Datenmeister",
};

export const shopStrings = { en, de };
