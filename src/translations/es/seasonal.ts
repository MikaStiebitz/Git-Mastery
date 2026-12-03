// Seasonal events: banner, double coins, limited shop themes.
const seasonal: Record<string, string> = {
    "season.code-freeze.name": "Code Freeze",
    "season.code-freeze.pitch":
        "Main está congelada, tus monedas no: hasta el {end}, cada moneda que ganes vale el doble.",
    "season.git-birthday.name": "Cumpleaños de Git",
    "season.git-birthday.pitch":
        "¡Git cumple {age}! Su primerísimo commit llegó el {born}, así que hasta el {end} cada moneda que ganes vale el doble.",
    "season.open-source-october.name": "Octubre Open Source",
    "season.open-source-october.pitch":
        "Octubre es del open source. Hasta el {end}, cada moneda que ganes aquí vale el doble, y en algún lugar hay un repositorio esperando un pull request tuyo.",

    "season.timeLeft": "Termina en {time}",
    "season.doubleCoins": "Monedas dobles",
    "season.doubleCoinsDetail":
        "Los niveles, los minijuegos y un comando secreto dan 2× monedas. Tu XP se queda igual.",
    "season.noStack": "¿Ya tienes Doble XP? No se acumulan: 2× es el máximo.",
    "season.shopCta": "{theme} en la tienda",
    "season.limited": "Limitado",
    "season.onSaleUntil": "A la venta hasta el {date}",
    "season.keepsForever": "Cómpralo una vez y será tuyo para siempre, mucho después del evento.",
    "season.returnsOn": "Vuelve el {date}",
    "season.seasonalHeading": "Temas de temporada",
    "season.seasonalNote": "Cada uno solo se vende durante su evento. Si lo compras, es tuyo para siempre.",
    "season.ownedNote": "En tus temas del terminal todo el año.",
    "season.marker": "{event}: las monedas valen el doble",
    "season.rewardLine": "{event}: +{coins} monedas en vez de +{base}",
    "season.rail": "{event} va del {start} al {end}. Termina en {time}.",
    "season.switcherHint": "Limitado: en la tienda hasta el {date}",
    "season.doubledFrom": "el doble de {base}",
    "season.purchased": "{item} ya es tuyo. Saldo: {coins} monedas.",

    "season.theme.frost-terminal.name": "Terminal Escarcha",
    "season.theme.frost-terminal.description":
        "Cristal de glaciar en un marco escarchado, con nieve cayendo despacio detrás de tu salida.",
    "season.theme.confetti-terminal.name": "Terminal Confeti",
    "season.theme.confetti-terminal.description":
        "Glaseado de cumpleaños sobre chocolate negro, en un marco de virutas de colores que nunca deja de celebrar.",
    "season.theme.lantern-terminal.name": "Terminal Farol",
    "season.theme.lantern-terminal.description":
        "Naranja calabaza sobre una pantalla color ciruela de medianoche, con una brasa de luz de vela recorriendo su marco.",
};

export default seasonal;
