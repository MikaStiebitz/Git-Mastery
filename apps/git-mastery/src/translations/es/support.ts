/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "¿Te gusta GitMastery?",
    "support.nudge.body.early":
        "Ya has resuelto {count} niveles, sin anuncios, sin cuenta y sin muro de pago. El dominio, los servidores y el desarrollo siguen costando dinero y tiempo, y los asume una sola persona. El patrocinio es lo único que mantiene GitMastery gratis.",
    "support.nudge.body.late":
        "¡{count} niveles resueltos, impresionante! Para que GitMastery siga siendo gratis para todos, el dominio, los servidores y los niveles nuevos necesitan respaldo. Un café al mes ya mantiene el proyecto en marcha.",
    "support.nudge.later": "Recordármelo más tarde",
    "support.nudge.already": "Ya lo apoyo",
    "support.nudge.note": "Sigue aprendiendo igualmente: todo sigue siendo gratis, con o sin patrocinio.",

    // The small ask under a solved level
    "support.card.title": "GitMastery sigue siendo gratis solo con patrocinadores",
    "support.card.body":
        "El dominio, los servidores y los niveles nuevos se pagan solo con patrocinio. Un café al mes es suficiente.",
    "support.card.dismiss": "Cerrar",

    // What a supporter gets
    "support.perks.title": "Tu agradecimiento",
    "support.perks.note": "Puramente estético: todos aprenden lo mismo, nada está bloqueado tras un patrocinio.",
    "support.perk.theme":
        "El terminal Barista, un aspecto exclusivo para el terminal (en el menú de temas del terminal)",
    "support.perk.command": "Un comando secreto del terminal: `coffee`",
    "support.perk.badge": "Un corazón lleno en la barra superior, y los recordatorios terminan",

    // The code field
    "support.redeem.toggle": "Tengo un código de patrocinador",
    "support.redeem.label": "Código de patrocinador",
    "support.redeem.submit": "Canjear",
    "support.redeem.checking": "Comprobando…",
    "support.redeem.hint": "Recibes el código en el mensaje de agradecimiento después de patrocinar.",
    "support.redeem.error.invalid": "Ese código no es correcto. Pégalo entero, sin espacios en los extremos.",
    "support.redeem.error.unsupported":
        "Este código es más nuevo que esta versión de la app. Recarga la página e inténtalo de nuevo.",
    "support.redeem.error.storage": "Tu navegador no deja que esta página guarde nada (¿modo privado?).",

    // What a supporter sees in the dialog
    "support.thanks.title": "¡Gracias!",
    "support.thanks.title.named": "¡Gracias, {name}!",
    "support.thanks.lead": "Mantienes GitMastery gratis para todos. Esto es tuyo:",
    "support.thanks.more": "¿Quieres dar más?",
    "support.thanks.forget": "Cerrar sesión como patrocinador en este dispositivo",

    // Elsewhere
    "support.theme.hint": "Un agradecimiento para patrocinadores",
    "support.badge.label": "Patrocinador, ¡gracias!",
} as const;

export default support;
