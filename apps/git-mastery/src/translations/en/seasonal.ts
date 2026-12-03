// Seasonal events: banner, double coins, limited shop themes.
//
// Placeholders: {end}, {start}, {date} and {born} are dates already formatted for the language;
// {time} is an amount of time with its unit ("29 days"); {event} and {theme} are names from this
// file, and {item} an item's name from the shop; {age}, {coins} and {base} are numbers.
const seasonal: Record<string, string> = {
    "season.code-freeze.name": "Code Freeze",
    "season.code-freeze.pitch": "Main is frozen, your coins are not: every coin you earn pays double until {end}.",
    "season.git-birthday.name": "Git Birthday",
    "season.git-birthday.pitch":
        "Git turns {age}! Its very first commit landed on {born}, so every coin you earn pays double until {end}.",
    "season.open-source-october.name": "Open Source October",
    "season.open-source-october.pitch":
        "October belongs to open source. Every coin you earn here pays double until {end} — and somewhere out there, a repository is waiting for a pull request from you.",

    "season.timeLeft": "{time} left",
    "season.doubleCoins": "Double coins",
    "season.doubleCoinsDetail": "Levels, mini games and one secret command pay 2× coins. Your XP stays as it is.",
    "season.noStack": "Already on Double XP? The two don't stack: 2× is the cap.",
    "season.shopCta": "{theme} in the shop",
    "season.limited": "Limited",
    "season.onSaleUntil": "On sale until {date}",
    "season.keepsForever": "Buy it once and it's yours for good, long after the event.",
    "season.returnsOn": "Back on {date}",
    "season.seasonalHeading": "Seasonal themes",
    "season.seasonalNote": "Each one is only sold during its event. Buy it once and it stays yours.",
    "season.ownedNote": "In your theme switcher all year round.",
    "season.marker": "{event}: coins count double",
    "season.rewardLine": "{event}: +{coins} coins instead of +{base}",
    "season.rail": "{event} runs from {start} to {end}. {time} left.",
    "season.switcherHint": "Limited: in the shop until {date}",
    "season.doubledFrom": "doubled from {base}",
    "season.purchased": "{item} is yours. Balance: {coins} coins.",

    "season.theme.frost-terminal.name": "Frost Terminal",
    "season.theme.frost-terminal.description":
        "Glacier glass in a frosted bezel, with snow drifting slowly behind your output.",
    "season.theme.confetti-terminal.name": "Confetti Terminal",
    "season.theme.confetti-terminal.description":
        "Birthday frosting on dark chocolate, in a sprinkle bezel that never stops partying.",
    "season.theme.lantern-terminal.name": "Lantern Terminal",
    "season.theme.lantern-terminal.description":
        "Pumpkin orange on a midnight-plum screen, with an ember of candlelight creeping round its bezel.",
};

export default seasonal;
