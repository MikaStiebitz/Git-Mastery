// Seasonal events: banner, double coins, limited shop themes.
const seasonal: Record<string, string> = {
    "season.code-freeze.name": "Code Freeze",
    "season.code-freeze.pitch":
        "Main ist eingefroren, deine Münzen nicht: Bis zum {end} zählt jede Münze, die du verdienst, doppelt.",
    "season.git-birthday.name": "Git-Geburtstag",
    "season.git-birthday.pitch":
        "Git wird {age}! Am {born} landete der allererste Commit – darum zählt bis zum {end} jede Münze, die du verdienst, doppelt.",
    "season.open-source-october.name": "Open-Source-Oktober",
    "season.open-source-october.pitch":
        "Der Oktober gehört Open Source. Bis zum {end} zählt hier jede Münze, die du verdienst, doppelt – und irgendwo wartet ein Repository auf einen Pull Request von dir.",

    "season.timeLeft": "Noch {time}",
    "season.doubleCoins": "Doppelte Münzen",
    "season.doubleCoinsDetail":
        "Level, Minispiele und ein geheimer Befehl bringen 2× Münzen. Deine XP bleiben, wie sie sind.",
    "season.noStack": "Schon Doppel-XP aktiv? Beides lässt sich nicht kombinieren – mehr als 2× gibt es nicht.",
    "season.shopCta": "{theme} im Shop",
    "season.limited": "Limitiert",
    "season.onSaleUntil": "Erhältlich bis zum {date}",
    "season.keepsForever": "Einmal kaufen, für immer behalten – auch lange nach dem Event.",
    "season.returnsOn": "Wieder erhältlich ab {date}",
    "season.seasonalHeading": "Saisonale Terminal-Themes",
    "season.seasonalNote": "Jedes gibt es nur während seines Events. Einmal gekauft, bleibt es dir.",
    "season.ownedNote": "Das ganze Jahr in deinen Terminal-Themes.",
    "season.marker": "{event}: Münzen zählen doppelt",
    "season.rewardLine": "{event}: +{coins} Münzen statt +{base}",
    "season.rail": "{event} läuft vom {start} bis zum {end}. Noch {time}.",
    "season.switcherHint": "Limitiert: im Shop bis zum {date}",
    "season.doubledFrom": "verdoppelt, sonst {base}",
    "season.purchased": "{item} gehört jetzt dir. Guthaben: {coins} Münzen.",

    "season.theme.frost-terminal.name": "Frost-Terminal",
    "season.theme.frost-terminal.description":
        "Gletscherglas in einer vereisten Fassung – hinter deiner Ausgabe rieselt leise Schnee.",
    "season.theme.confetti-terminal.name": "Konfetti-Terminal",
    "season.theme.confetti-terminal.description":
        "Geburtstagsglasur auf dunkler Schokolade, in einer Streusel-Fassung, die nie aufhört zu feiern.",
    "season.theme.lantern-terminal.name": "Laternen-Terminal",
    "season.theme.lantern-terminal.description":
        "Kürbisorange auf einem Bildschirm in Mitternachtspflaume – um die Fassung wandert ein Funke Kerzenlicht.",
};

export default seasonal;
