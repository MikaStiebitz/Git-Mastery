// Seasonal events: banner, double coins, limited shop themes.
//
// Placeholders: {end}, {start}, {date} and {born} are dates already formatted for the language;
// {time} is an amount of time with its unit ("29 days"); {event} and {theme} are names from this
// file, and {item} an item's name from the shop; {age}, {coins} and {base} are numbers.
const seasonal: Record<string, string> = {
    "season.code-freeze.name": "Code Freeze",
    "season.code-freeze.pitch":
        "A main está congelada, mas as suas moedas não: cada moeda que você ganhar vale em dobro até {end}.",
    "season.git-birthday.name": "Aniversário do Git",
    "season.git-birthday.pitch":
        "O Git faz {age} anos! O primeiro commit dele foi em {born}, então cada moeda que você ganhar vale em dobro até {end}.",
    "season.open-source-october.name": "Outubro Open Source",
    "season.open-source-october.pitch":
        "Outubro é do open source. Cada moeda que você ganhar aqui vale em dobro até {end} — e em algum lugar por aí há um repositório esperando um pull request seu.",
    "season.timeLeft": "Faltam {time}",
    "season.doubleCoins": "Moedas em dobro",
    "season.doubleCoinsDetail": "Níveis, minijogos e um comando secreto pagam 2× moedas. Seu XP continua como está.",
    "season.noStack": "Já está com XP em dobro? Os dois não se acumulam: 2× é o limite.",
    "season.shopCta": "{theme} na loja",
    "season.limited": "Limitado",
    "season.onSaleUntil": "À venda até {date}",
    "season.keepsForever": "Compre uma vez e ele é seu para sempre, muito depois do evento.",
    "season.returnsOn": "Volta em {date}",
    "season.seasonalHeading": "Temas sazonais",
    "season.seasonalNote": "Cada um só é vendido durante o seu evento. Compre uma vez e ele continua seu.",
    "season.ownedNote": "No seu seletor de temas o ano todo.",
    "season.marker": "{event}: moedas valem em dobro",
    "season.rewardLine": "{event}: +{coins} moedas em vez de +{base}",
    "season.rail": "{event} vai de {start} até {end}. Faltam {time}.",
    "season.switcherHint": "Limitado: na loja até {date}",
    "season.doubledFrom": "em dobro, de {base}",
    "season.purchased": "{item} é seu. Saldo: {coins} moedas.",
    "season.theme.frost-terminal.name": "Terminal Frost",
    "season.theme.frost-terminal.description":
        "Vidro de geleira numa moldura fosca, com neve caindo devagar atrás da sua saída.",
    "season.theme.confetti-terminal.name": "Terminal Confete",
    "season.theme.confetti-terminal.description":
        "Cobertura de aniversário sobre chocolate amargo, numa moldura de granulado que nunca para de festejar.",
    "season.theme.lantern-terminal.name": "Terminal Lanterna",
    "season.theme.lantern-terminal.description":
        "Laranja de abóbora sobre uma tela ameixa-meia-noite, com uma brasa de luz de vela contornando a moldura.",
};

export default seasonal;
