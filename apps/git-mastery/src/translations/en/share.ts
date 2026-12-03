/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "Share",
    "share.button.level": "Share this level",
    "share.button.progress": "Share progress",
    "share.button.result": "Share score",

    // Dialog
    "share.dialog.title.level": "Show off this level",
    "share.dialog.title.progress": "Share your progress",
    "share.dialog.title.certificate": "Share your certificate",
    "share.dialog.title.minigame": "Share your score",
    "share.dialog.description.level": "The link opens this very level, so your friends can try it themselves.",
    "share.dialog.description.default": "The link opens GitMastery: real Git commands, free in the browser.",
    "share.format.label": "Format",
    "share.format.landscape": "Wide",
    "share.format.square": "Square",
    "share.format.story": "Story",
    "share.format.certificate": "Certificate",
    "share.format.hint.landscape": "X, LinkedIn",
    "share.format.hint.square": "Feeds",
    "share.format.hint.story": "Stories",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "Share card: {text}",
    "share.preview.loading": "Drawing your card…",
    "share.preview.error": "The card could not be drawn.",
    "share.preview.retry": "Try again",
    "share.caption.label": "Caption",
    "share.action.native": "Share…",
    "share.action.download": "Download image",
    "share.action.copyImage": "Copy image",
    "share.action.copyLink": "Copy link",
    "share.action.copyText": "Copy text",
    "share.action.platform": "Share on {platform}",
    "share.platforms.label": "Post on",
    "share.tip":
        "Websites can only hand a link to social networks. Copy or download the image and attach it to your post.",
    "share.status.imageCopied": "Image copied. Paste it into your post.",
    "share.status.linkCopied": "Link copied.",
    "share.status.textCopied": "Caption and link copied.",
    "share.status.downloaded": "Image saved.",
    "share.status.copyFailed": "Copying is blocked here. Download the image instead.",
    "share.status.shareFailed": "Sharing did not work here. Download or copy the image instead.",
    "share.status.cardUpdated": "The card was updated. Check the preview and try again.",
    "share.status.platformCopied": "Image copied. Paste it into your {platform} post.",
    "share.status.platformDownload": "Image saved. Attach it to your {platform} post.",

    // Text on the card image
    "share.card.levelKicker": "Level {level} · {stage}",
    "share.card.stars1": "Cleared",
    "share.card.stars2": "Clean run",
    "share.card.stars3": "Perfect run",
    "share.card.levelCleared": "Level cleared",
    "share.card.stageCleared": "Stage cleared",
    "share.card.challenge": "Can you beat it?",
    "share.card.progressKicker": "My Git journey · {difficulty}",
    "share.card.levels": "Levels",
    "share.card.stars": "Stars",
    "share.card.points": "Points",
    "share.card.stages": "Stages",
    "share.card.courseComplete": "Course complete",
    "share.card.certified": "Certified",
    "share.card.arcade": "Arcade",
    "share.card.score": "Score",
    "share.card.best": "Best",
    "share.card.bestScore": "Best {score}",
    "share.card.newBest": "New high score",
    "share.card.beatMyScore": "Beat my score",
    "share.card.tagline": "Learn Git by playing it",
    "share.card.footer": "Real Git commands, free in your browser",

    // Captions
    "share.text.level": "I cleared “{level}” ({stage}) on GitMastery {stars} Can you beat it?",
    "share.text.levelPerfect": "Perfect run on “{level}” ({stage}) {stars} Not a single wrong command. Your turn:",
    "share.text.progress":
        "{levels} Git levels cleared, rank {rank}, {stars} ★ collected. I’m learning Git by playing it on GitMastery:",
    "share.text.certificate":
        "I completed the GitMastery {course} course: {levels} hands-on levels of real Git commands. 🎓",
    "share.text.minigame": "I scored {score} in {game} on GitMastery. Beat that:",
    "share.text.minigameBest": "New high score: {score} in {game} on GitMastery. Beat that:",

    // Minigame results
    "share.result.title": "Game over",
    "share.result.score": "Your score",
    "share.result.best": "Best: {score}",
    "share.result.newBest": "New high score!",
    "share.result.coins": "+{coins} coins",
} as const;

export default share;
