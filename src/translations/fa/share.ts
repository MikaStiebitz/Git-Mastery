/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "اشتراک‌گذاری",
    "share.button.level": "اشتراک‌گذاری این مرحله",
    "share.button.progress": "اشتراک‌گذاری پیشرفت",
    "share.button.result": "اشتراک‌گذاری امتیاز",

    // Dialog
    "share.dialog.title.level": "این مرحله را به رخ همه بکش",
    "share.dialog.title.progress": "پیشرفتت را به اشتراک بگذار",
    "share.dialog.title.certificate": "گواهی‌ات را به اشتراک بگذار",
    "share.dialog.title.minigame": "امتیازت را به اشتراک بگذار",
    "share.dialog.description.level": "این لینک دقیقاً همین مرحله را باز می‌کند تا دوستانت خودشان امتحانش کنند.",
    "share.dialog.description.default": "با این لینک، GitMastery باز می‌شود: دستورات واقعی Git، رایگان در مرورگر.",
    "share.format.label": "قالب",
    "share.format.landscape": "افقی",
    "share.format.square": "مربع",
    "share.format.story": "استوری",
    "share.format.certificate": "گواهی",
    "share.format.hint.landscape": "X، LinkedIn",
    "share.format.hint.square": "پست‌ها",
    "share.format.hint.story": "استوری‌ها",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "کارت اشتراک‌گذاری: {text}",
    "share.preview.loading": "در حال رسم کارتت…",
    "share.preview.error": "کارت رسم نشد.",
    "share.preview.retry": "دوباره تلاش کن",
    "share.caption.label": "متن پست",
    "share.action.native": "اشتراک‌گذاری…",
    "share.action.download": "دانلود تصویر",
    "share.action.copyImage": "کپی تصویر",
    "share.action.copyLink": "کپی لینک",
    "share.action.copyText": "کپی متن",
    "share.action.platform": "اشتراک‌گذاری در {platform}",
    "share.platforms.label": "انتشار در",
    "share.tip":
        "وب‌سایت‌ها فقط می‌توانند لینک را به شبکه‌های اجتماعی بفرستند. تصویر را کپی یا دانلود کن و به پستت اضافه کن.",
    "share.status.imageCopied": "تصویر کپی شد. آن را در پستت جای‌گذاری کن.",
    "share.status.linkCopied": "لینک کپی شد.",
    "share.status.textCopied": "متن و لینک کپی شد.",
    "share.status.downloaded": "تصویر ذخیره شد.",
    "share.status.copyFailed": "کپی کردن اینجا مسدود است. به‌جایش تصویر را دانلود کن.",
    "share.status.shareFailed": "اشتراک‌گذاری اینجا انجام نشد. به‌جایش تصویر را دانلود یا کپی کن.",
    "share.status.cardUpdated": "کارت به‌روز شد. پیش‌نمایش را ببین و دوباره امتحان کن.",
    "share.status.platformCopied": "تصویر کپی شد. آن را در پست {platform} خودت جای‌گذاری کن.",
    "share.status.platformDownload": "تصویر ذخیره شد. آن را به پست {platform} خودت اضافه کن.",

    // Text on the card image
    "share.card.levelKicker": "مرحله {level} · {stage}",
    "share.card.stars1": "تمام شد",
    "share.card.stars2": "بازی تمیز",
    "share.card.stars3": "بازی بی‌نقص",
    "share.card.levelCleared": "مرحله فتح شد",
    "share.card.stageCleared": "بخش فتح شد",
    "share.card.challenge": "از پسش برمی‌آیی؟",
    "share.card.progressKicker": "سفر Git من · {difficulty}",
    "share.card.levels": "مرحله",
    "share.card.stars": "ستاره",
    "share.card.points": "امتیاز",
    "share.card.stages": "بخش",
    "share.card.courseComplete": "دوره کامل شد",
    "share.card.certified": "دارای گواهی",
    "share.card.arcade": "آرکید",
    "share.card.score": "امتیاز",
    "share.card.best": "بهترین",
    "share.card.bestScore": "بهترین: {score}",
    "share.card.newBest": "رکورد جدید",
    "share.card.beatMyScore": "رکوردم را بزن",
    "share.card.tagline": "Git را با بازی یاد بگیر",
    "share.card.footer": "دستورات واقعی Git، رایگان در مرورگرت",

    // Captions
    "share.text.level": "مرحله‌ی «{level}» ({stage}) را در GitMastery تمام کردم {stars} تو هم از پسش برمی‌آیی؟",
    "share.text.levelPerfect":
        "مرحله‌ی «{level}» ({stage}) را بی‌نقص تمام کردم {stars} حتی یک دستور اشتباه هم نزدم. حالا نوبت توست:",
    "share.text.progress":
        "{levels} مرحله‌ی Git را تمام کرده‌ام، رتبه‌ام {rank} است و {stars} ★ جمع کرده‌ام. دارم Git را در GitMastery با بازی یاد می‌گیرم:",
    "share.text.certificate":
        "دوره‌ی «{course}» را در GitMastery تمام کردم: {levels} مرحله‌ی عملی با دستورات واقعی Git. 🎓",
    "share.text.minigame": "در بازی «{game}» روی GitMastery به {score} امتیاز رسیدم. اگر می‌توانی بیشتر بیاور:",
    "share.text.minigameBest":
        "رکورد جدید: {score} امتیاز در بازی «{game}» روی GitMastery. اگر می‌توانی رکوردم را بزن:",

    // Minigame results
    "share.result.title": "پایان بازی",
    "share.result.score": "امتیاز تو",
    "share.result.best": "بهترین: {score}",
    "share.result.newBest": "رکورد جدید!",
    "share.result.coins": "{coins} سکه گرفتی",
} as const;

export default share;
