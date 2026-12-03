/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "Teilen",
    "share.button.level": "Dieses Level teilen",
    "share.button.progress": "Fortschritt teilen",
    "share.button.result": "Ergebnis teilen",

    // Dialog
    "share.dialog.title.level": "Gib mit diesem Level an",
    "share.dialog.title.progress": "Teile deinen Fortschritt",
    "share.dialog.title.certificate": "Teile dein Zertifikat",
    "share.dialog.title.minigame": "Teile dein Ergebnis",
    "share.dialog.description.level":
        "Der Link öffnet genau dieses Level, damit deine Freunde es selbst ausprobieren können.",
    "share.dialog.description.default": "Der Link öffnet GitMastery: echte Git-Befehle, kostenlos im Browser.",
    "share.format.label": "Format",
    "share.format.landscape": "Breit",
    "share.format.square": "Quadrat",
    "share.format.story": "Story",
    "share.format.certificate": "Zertifikat",
    "share.format.hint.landscape": "X, LinkedIn",
    "share.format.hint.square": "Feeds",
    "share.format.hint.story": "Stories",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "Bild zum Teilen: {text}",
    "share.preview.loading": "Dein Bild entsteht…",
    "share.preview.error": "Das Bild konnte nicht erstellt werden.",
    "share.preview.retry": "Nochmal versuchen",
    "share.caption.label": "Beitragstext",
    "share.action.native": "Teilen…",
    "share.action.download": "Bild herunterladen",
    "share.action.copyImage": "Bild kopieren",
    "share.action.copyLink": "Link kopieren",
    "share.action.copyText": "Text kopieren",
    "share.action.platform": "Auf {platform} teilen",
    "share.platforms.label": "Posten auf",
    "share.tip":
        "Websites können sozialen Netzwerken nur einen Link übergeben. Kopier das Bild oder lade es herunter und häng es an deinen Post an.",
    "share.status.imageCopied": "Bild kopiert. Füg es in deinen Post ein.",
    "share.status.linkCopied": "Link kopiert.",
    "share.status.textCopied": "Text und Link kopiert.",
    "share.status.downloaded": "Bild gespeichert.",
    "share.status.copyFailed": "Kopieren ist hier blockiert. Lade das Bild stattdessen herunter.",
    "share.status.shareFailed": "Teilen hat hier nicht geklappt. Lade das Bild stattdessen herunter oder kopier es.",
    "share.status.cardUpdated": "Das Bild wurde aktualisiert. Prüf die Vorschau und versuch es nochmal.",
    "share.status.platformCopied": "Bild kopiert. Füg es auf {platform} in deinen Post ein.",
    "share.status.platformDownload": "Bild gespeichert. Häng es auf {platform} an deinen Post an.",

    // Text on the card image
    "share.card.levelKicker": "Level {level} · {stage}",
    "share.card.stars1": "Geschafft",
    "share.card.stars2": "Sauber gelöst",
    "share.card.stars3": "Makellos",
    "share.card.levelCleared": "Level geschafft",
    "share.card.stageCleared": "Stage geschafft",
    "share.card.challenge": "Schaffst du das auch?",
    "share.card.progressKicker": "Meine Git-Reise · {difficulty}",
    "share.card.levels": "Level",
    "share.card.stars": "Sterne",
    "share.card.points": "Punkte",
    "share.card.stages": "Stages",
    "share.card.courseComplete": "Kurs abgeschlossen",
    "share.card.certified": "Zertifiziert",
    "share.card.arcade": "Arcade",
    "share.card.score": "Punktzahl",
    "share.card.best": "Bestwert",
    "share.card.bestScore": "Bestwert {score}",
    "share.card.newBest": "Neuer Highscore",
    "share.card.beatMyScore": "Kannst du das toppen?",
    "share.card.tagline": "Lern Git beim Spielen",
    "share.card.footer": "Echte Git-Befehle, kostenlos im Browser",

    // Captions
    "share.text.level": "Ich hab „{level}“ ({stage}) auf GitMastery geknackt {stars} Schaffst du das auch?",
    "share.text.levelPerfect":
        "Ich hab „{level}“ ({stage}) makellos gelöst {stars} Kein einziger falscher Befehl. Du bist dran:",
    "share.text.progress":
        "{levels} Git-Level geschafft, Rang {rank}, {stars} ★ gesammelt. Ich lerne Git gerade spielerisch auf GitMastery:",
    "share.text.certificate":
        "Ich habe den GitMastery-Kurs „{course}“ abgeschlossen: {levels} Praxis-Level mit echten Git-Befehlen. 🎓",
    "share.text.minigame": "Ich hab in {game} auf GitMastery {score} Punkte geholt. Mach mir das erst mal nach:",
    "share.text.minigameBest": "Neuer Highscore: {score} Punkte in {game} auf GitMastery. Mach mir das erst mal nach:",

    // Minigame results
    "share.result.title": "Game Over",
    "share.result.score": "Deine Punktzahl",
    "share.result.best": "Bestwert: {score}",
    "share.result.newBest": "Neuer Highscore!",
    "share.result.coins": "+{coins} Münzen",
} as const;

export default share;
