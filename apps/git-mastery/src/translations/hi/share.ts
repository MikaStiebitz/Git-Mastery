/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "शेयर करें",
    "share.button.level": "यह लेवल शेयर करें",
    "share.button.progress": "प्रगति शेयर करें",
    "share.button.result": "स्कोर शेयर करें",

    // Dialog
    "share.dialog.title.level": "यह लेवल शान से दिखाएँ",
    "share.dialog.title.progress": "अपनी प्रगति शेयर करें",
    "share.dialog.title.certificate": "अपना सर्टिफ़िकेट शेयर करें",
    "share.dialog.title.minigame": "अपना स्कोर शेयर करें",
    "share.dialog.description.level": "लिंक सीधे इसी लेवल को खोलता है, ताकि आपके दोस्त ख़ुद इसे आज़मा सकें।",
    "share.dialog.description.default": "लिंक GitMastery खोलता है: असली Git कमांड, ब्राउज़र में मुफ़्त।",
    "share.format.label": "फ़ॉर्मेट",
    "share.format.landscape": "चौड़ा",
    "share.format.square": "चौकोर",
    "share.format.story": "स्टोरी",
    "share.format.certificate": "सर्टिफ़िकेट",
    "share.format.hint.landscape": "X, LinkedIn",
    "share.format.hint.square": "फ़ीड",
    "share.format.hint.story": "स्टोरीज़",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "शेयर कार्ड: {text}",
    "share.preview.loading": "आपका कार्ड बन रहा है…",
    "share.preview.error": "कार्ड नहीं बन सका।",
    "share.preview.retry": "फिर कोशिश करें",
    "share.caption.label": "कैप्शन",
    "share.action.native": "शेयर करें…",
    "share.action.download": "इमेज डाउनलोड करें",
    "share.action.copyImage": "इमेज कॉपी करें",
    "share.action.copyLink": "लिंक कॉपी करें",
    "share.action.copyText": "टेक्स्ट कॉपी करें",
    "share.action.platform": "{platform} पर शेयर करें",
    "share.platforms.label": "यहाँ पोस्ट करें",
    "share.tip":
        "वेबसाइटें सोशल नेटवर्क को सिर्फ़ लिंक भेज सकती हैं। इमेज कॉपी या डाउनलोड करें और उसे अपनी पोस्ट के साथ जोड़ें।",
    "share.status.imageCopied": "इमेज कॉपी हो गई। इसे अपनी पोस्ट में पेस्ट करें।",
    "share.status.linkCopied": "लिंक कॉपी हो गया।",
    "share.status.textCopied": "कैप्शन और लिंक कॉपी हो गए।",
    "share.status.downloaded": "इमेज सेव हो गई।",
    "share.status.copyFailed": "यहाँ कॉपी करना ब्लॉक है। इसकी जगह इमेज डाउनलोड करें।",
    "share.status.shareFailed": "यहाँ शेयर नहीं हो सका। इसकी जगह इमेज डाउनलोड या कॉपी करें।",
    "share.status.cardUpdated": "कार्ड अपडेट हो गया। प्रीव्यू देखें और फिर से कोशिश करें।",
    "share.status.platformCopied": "इमेज कॉपी हो गई। इसे अपनी {platform} पोस्ट में पेस्ट करें।",
    "share.status.platformDownload": "इमेज सेव हो गई। इसे अपनी {platform} पोस्ट के साथ जोड़ें।",

    // Text on the card image
    "share.card.levelKicker": "लेवल {level} · {stage}",
    "share.card.stars1": "पूरा",
    "share.card.stars2": "क्लीन रन",
    "share.card.stars3": "परफ़ेक्ट रन",
    "share.card.levelCleared": "लेवल पूरा",
    "share.card.stageCleared": "स्टेज पूरा",
    "share.card.challenge": "क्या आप इसे पार कर पाएँगे?",
    "share.card.progressKicker": "मेरी Git यात्रा · {difficulty}",
    "share.card.levels": "लेवल",
    "share.card.stars": "सितारे",
    "share.card.points": "अंक",
    "share.card.stages": "स्टेज",
    "share.card.courseComplete": "कोर्स पूरा",
    "share.card.certified": "सर्टिफ़ाइड",
    "share.card.arcade": "आर्केड",
    "share.card.score": "स्कोर",
    "share.card.best": "सर्वश्रेष्ठ",
    "share.card.bestScore": "सर्वश्रेष्ठ {score}",
    "share.card.newBest": "नया हाई स्कोर",
    "share.card.beatMyScore": "मेरा स्कोर तोड़कर दिखाएँ",
    "share.card.tagline": "खेलते-खेलते Git सीखें",
    "share.card.footer": "असली Git कमांड, आपके ब्राउज़र में मुफ़्त",

    // Captions
    "share.text.level": "मैंने GitMastery पर “{level}” ({stage}) पूरा कर लिया {stars} क्या आप इसे पार कर पाएँगे?",
    "share.text.levelPerfect": "“{level}” ({stage}) पर परफ़ेक्ट रन {stars} एक भी ग़लत कमांड नहीं। अब आपकी बारी:",
    "share.text.progress":
        "{levels} Git लेवल पूरे, रैंक {rank}, {stars} ★ जमा। GitMastery पर खेलते-खेलते Git सीखने का सफ़र जारी है:",
    "share.text.certificate":
        "मैंने GitMastery का {course} कोर्स पूरा कर लिया: असली Git कमांड वाले {levels} हैंड्स-ऑन लेवल। 🎓",
    "share.text.minigame": "मैंने GitMastery पर {game} में {score} अंक बनाए। इसे तोड़कर दिखाएँ:",
    "share.text.minigameBest": "नया हाई स्कोर: GitMastery पर {game} में {score} अंक। इसे तोड़कर दिखाएँ:",

    // Minigame results
    "share.result.title": "गेम ओवर",
    "share.result.score": "आपका स्कोर",
    "share.result.best": "सर्वश्रेष्ठ: {score}",
    "share.result.newBest": "नया हाई स्कोर!",
    "share.result.coins": "+{coins} सिक्के",
} as const;

export default share;
