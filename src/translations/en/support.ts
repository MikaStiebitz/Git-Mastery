/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "Enjoying GitMastery?",
    "support.nudge.body.early":
        "You have solved {count} levels, with no ads, no account and no paywall. The domain, the servers and the development still cost money and time, and one developer carries them. Sponsoring is the only thing that keeps GitMastery free.",
    "support.nudge.body.late":
        "{count} levels solved, impressive! For GitMastery to stay free for everyone, the domain, the servers and new levels need backing. One coffee a month already keeps the project going.",
    "support.nudge.later": "Remind me later",
    "support.nudge.already": "I already support it",
    "support.nudge.note": "Keep learning either way: everything stays free, with or without sponsoring.",

    // The small ask under a solved level
    "support.card.title": "GitMastery stays free only with sponsors",
    "support.card.body":
        "Domain, servers and new levels are paid for by sponsoring alone. One coffee a month is enough.",
    "support.card.dismiss": "Close",

    // What a supporter gets
    "support.perks.title": "Your thank-you",
    "support.perks.note": "Purely cosmetic: everyone learns the same, nothing is locked behind a sponsorship.",
    "support.perk.theme": "The Barista terminal, an exclusive terminal look (in the terminal's theme menu)",
    "support.perk.command": "A secret terminal command: `coffee`",
    "support.perk.badge": "A filled heart in the top bar, and the reminders stop",

    // The code field
    "support.redeem.toggle": "I have a supporter code",
    "support.redeem.label": "Supporter code",
    "support.redeem.submit": "Redeem",
    "support.redeem.checking": "Checking…",
    "support.redeem.hint": "You get the code in the thank-you message after you sponsor.",
    "support.redeem.error.invalid": "That code is not right. Paste it whole, without spaces at the ends.",
    "support.redeem.error.unsupported":
        "This code is newer than this version of the app. Reload the page and try again.",
    "support.redeem.error.storage": "Your browser does not let this page save anything (private mode?).",

    // What a supporter sees in the dialog
    "support.thanks.title": "Thank you!",
    "support.thanks.title.named": "Thank you, {name}!",
    "support.thanks.lead": "You keep GitMastery free for everyone. This is yours:",
    "support.thanks.more": "Want to give more?",
    "support.thanks.forget": "Sign out as a supporter on this device",

    // Elsewhere
    "support.theme.hint": "A thank-you for supporters",
    "support.badge.label": "Supporter, thank you!",
} as const;

export default support;
