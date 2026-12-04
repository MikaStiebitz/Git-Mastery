/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "Gefällt dir GitMastery?",
    "support.nudge.body.early":
        "Du hast schon {count} Level gelöst, ohne Werbung, ohne Konto und ohne Bezahlschranke. Domain, Server und Entwicklung kosten trotzdem Geld und Zeit, und die trägt ein einzelner Entwickler. Sponsoring ist das Einzige, was GitMastery kostenlos hält.",
    "support.nudge.body.late":
        "{count} Level gelöst, stark! Damit GitMastery für alle kostenlos bleibt, brauchen Domain, Server und neue Level Rückhalt. Schon ein Kaffee im Monat hält das Projekt am Laufen.",
    "support.nudge.later": "Später erinnern",
    "support.nudge.already": "Ich unterstütze schon",
    "support.nudge.note": "Lerne einfach weiter: Alles bleibt kostenlos, mit oder ohne Sponsoring.",

    // The small ask under a solved level
    "support.card.title": "GitMastery bleibt nur mit Sponsoren kostenlos",
    "support.card.body":
        "Domain, Server und neue Level werden allein durch Sponsoring bezahlt. Ein Kaffee im Monat reicht.",
    "support.card.dismiss": "Schließen",

    // What a supporter gets
    "support.perks.title": "Dein Dankeschön",
    "support.perks.note": "Rein kosmetisch: Alle lernen dasselbe, nichts ist hinter einem Sponsoring versteckt.",
    "support.perk.theme": "Das Barista-Terminal, ein exklusives Terminal-Design (im Design-Menü des Terminals)",
    "support.perk.command": "Ein geheimer Terminal-Befehl: `coffee`",
    "support.perk.badge": "Ein gefülltes Herz in der Leiste, und die Erinnerungen hören auf",

    // The code field
    "support.redeem.toggle": "Ich habe einen Unterstützer-Code",
    "support.redeem.label": "Unterstützer-Code",
    "support.redeem.submit": "Einlösen",
    "support.redeem.checking": "Prüfe…",
    "support.redeem.hint": "Den Code bekommst du in der Dankesnachricht, nachdem du gesponsert hast.",
    "support.redeem.error.invalid": "Dieser Code stimmt nicht. Füge ihn komplett ein, ohne Leerzeichen an den Rändern.",
    "support.redeem.error.unsupported":
        "Dieser Code ist neuer als diese Version der App. Lade die Seite neu und versuche es noch einmal.",
    "support.redeem.error.storage": "Dein Browser erlaubt dieser Seite nicht, etwas zu speichern (privater Modus?).",

    // What a supporter sees in the dialog
    "support.thanks.title": "Danke!",
    "support.thanks.title.named": "Danke, {name}!",
    "support.thanks.lead": "Du hältst GitMastery für alle kostenlos. Das hier gehört dir:",
    "support.thanks.more": "Möchtest du noch mehr geben?",
    "support.thanks.forget": "Auf diesem Gerät als Unterstützer abmelden",

    // Elsewhere
    "support.theme.hint": "Ein Dankeschön für Unterstützer",
    "support.badge.label": "Unterstützer, danke!",
} as const;

export default support;
