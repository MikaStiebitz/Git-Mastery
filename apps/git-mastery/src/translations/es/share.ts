/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "Compartir",
    "share.button.level": "Compartir este nivel",
    "share.button.progress": "Compartir progreso",
    "share.button.result": "Compartir puntuación",

    // Dialog
    "share.dialog.title.level": "Presume de este nivel",
    "share.dialog.title.progress": "Comparte tu progreso",
    "share.dialog.title.certificate": "Comparte tu certificado",
    "share.dialog.title.minigame": "Comparte tu puntuación",
    "share.dialog.description.level": "El enlace abre este mismo nivel, para que tus amigos lo prueben por su cuenta.",
    "share.dialog.description.default": "El enlace abre GitMastery: comandos reales de Git, gratis en el navegador.",
    "share.format.label": "Formato",
    "share.format.landscape": "Horizontal",
    "share.format.square": "Cuadrado",
    "share.format.story": "Historia",
    "share.format.certificate": "Certificado",
    "share.format.hint.landscape": "X, LinkedIn",
    "share.format.hint.square": "Publicaciones",
    "share.format.hint.story": "Historias",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "Tarjeta para compartir: {text}",
    "share.preview.loading": "Dibujando tu tarjeta…",
    "share.preview.error": "No se pudo dibujar la tarjeta.",
    "share.preview.retry": "Reintentar",
    "share.caption.label": "Texto",
    "share.action.native": "Compartir…",
    "share.action.download": "Descargar imagen",
    "share.action.copyImage": "Copiar imagen",
    "share.action.copyLink": "Copiar enlace",
    "share.action.copyText": "Copiar texto",
    "share.action.platform": "Compartir en {platform}",
    "share.platforms.label": "Publicar en",
    "share.tip":
        "Los sitios web solo pueden pasar un enlace a las redes sociales. Copia o descarga la imagen y adjúntala a tu publicación.",
    "share.status.imageCopied": "Imagen copiada. Pégala en tu publicación.",
    "share.status.linkCopied": "Enlace copiado.",
    "share.status.textCopied": "Texto y enlace copiados.",
    "share.status.downloaded": "Imagen guardada.",
    "share.status.copyFailed": "Aquí no se puede copiar. Descarga la imagen.",
    "share.status.shareFailed": "Aquí no se pudo compartir. Descarga o copia la imagen.",
    "share.status.cardUpdated": "La tarjeta se actualizó. Revisa la vista previa y vuelve a intentarlo.",
    "share.status.platformCopied": "Imagen copiada. Pégala en tu publicación de {platform}.",
    "share.status.platformDownload": "Imagen guardada. Adjúntala a tu publicación de {platform}.",

    // Text on the card image
    "share.card.levelKicker": "Nivel {level} · {stage}",
    "share.card.stars1": "Superado",
    "share.card.stars2": "Partida limpia",
    "share.card.stars3": "Partida perfecta",
    "share.card.levelCleared": "Nivel superado",
    "share.card.stageCleared": "Etapa superada",
    "share.card.challenge": "¿Te atreves?",
    "share.card.progressKicker": "Mi aventura con Git · {difficulty}",
    "share.card.levels": "Niveles",
    "share.card.stars": "Estrellas",
    "share.card.points": "Puntos",
    "share.card.stages": "Etapas",
    "share.card.courseComplete": "Curso completado",
    "share.card.certified": "Certificado",
    "share.card.arcade": "Arcade",
    "share.card.score": "Puntuación",
    "share.card.best": "Récord",
    "share.card.bestScore": "Récord {score}",
    "share.card.newBest": "Nuevo récord",
    "share.card.beatMyScore": "Supera mi puntuación",
    "share.card.tagline": "Aprende Git jugando",
    "share.card.footer": "Comandos reales de Git, gratis en tu navegador",

    // Captions
    "share.text.level": "Superé “{level}” ({stage}) en GitMastery {stars} ¿Te atreves?",
    "share.text.levelPerfect": "Partida perfecta en “{level}” ({stage}) {stars} Ni un solo comando fallido. Te toca:",
    "share.text.progress":
        "{levels} niveles de Git superados, rango {rank}, {stars} ★ conseguidas. Estoy aprendiendo Git jugando en GitMastery:",
    "share.text.certificate":
        "Completé el curso {course} de GitMastery: {levels} niveles prácticos con comandos reales de Git. 🎓",
    "share.text.minigame": "Conseguí {score} puntos en {game} de GitMastery. A ver si me superas:",
    "share.text.minigameBest": "Nuevo récord: {score} puntos en {game} de GitMastery. A ver si me superas:",

    // Minigame results
    "share.result.title": "Fin de la partida",
    "share.result.score": "Tu puntuación",
    "share.result.best": "Récord: {score}",
    "share.result.newBest": "¡Nuevo récord!",
    "share.result.coins": "+{coins} monedas",
} as const;

export default share;
