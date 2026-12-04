/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "क्या आपको GitMastery पसंद आ रहा है?",
    "support.nudge.body.early":
        "आप अब तक {count} लेवल हल कर चुके हैं, बिना विज्ञापन, बिना खाते और बिना पेवॉल के। डोमेन, सर्वर और डेवलपमेंट में फिर भी पैसा और समय लगता है, और इसका बोझ एक अकेला डेवलपर उठाता है। GitMastery को मुफ़्त रखने वाली एकमात्र चीज़ स्पॉन्सरशिप है।",
    "support.nudge.body.late":
        "{count} लेवल हल हो गए, शानदार! GitMastery सबके लिए मुफ़्त बना रहे, इसके लिए डोमेन, सर्वर और नए लेवल को सहारा चाहिए। महीने में एक कॉफ़ी भी प्रोजेक्ट को चलाए रखती है।",
    "support.nudge.later": "बाद में याद दिलाएँ",
    "support.nudge.already": "मैं पहले से सपोर्ट करता/करती हूँ",
    "support.nudge.note": "सीखते रहिए: स्पॉन्सरशिप हो या न हो, सब कुछ मुफ़्त रहेगा।",

    // The small ask under a solved level
    "support.card.title": "GitMastery सिर्फ़ स्पॉन्सरों की वजह से मुफ़्त रहता है",
    "support.card.body": "डोमेन, सर्वर और नए लेवल का खर्च अकेले स्पॉन्सरशिप से चलता है। महीने में एक कॉफ़ी काफ़ी है।",
    "support.card.dismiss": "बंद करें",

    // What a supporter gets
    "support.perks.title": "आपके लिए धन्यवाद-उपहार",
    "support.perks.note": "सिर्फ़ सजावटी: सब एक जैसा सीखते हैं, स्पॉन्सरशिप के पीछे कुछ भी बंद नहीं है।",
    "support.perk.theme": "बारिस्ता टर्मिनल, टर्मिनल का एक खास लुक (टर्मिनल के थीम मेन्यू में)",
    "support.perk.command": "एक गुप्त टर्मिनल कमांड: `coffee`",
    "support.perk.badge": "ऊपर की पट्टी में भरा हुआ दिल, और याद दिलाना बंद",

    // The code field
    "support.redeem.toggle": "मेरे पास सपोर्टर कोड है",
    "support.redeem.label": "सपोर्टर कोड",
    "support.redeem.submit": "इस्तेमाल करें",
    "support.redeem.checking": "जाँच हो रही है…",
    "support.redeem.hint": "स्पॉन्सर करने के बाद मिलने वाले धन्यवाद-संदेश में आपको कोड मिलता है।",
    "support.redeem.error.invalid": "यह कोड सही नहीं है। इसे पूरा, सिरों पर खाली जगह के बिना, पेस्ट करें।",
    "support.redeem.error.unsupported": "यह कोड ऐप के इस संस्करण से नया है। पेज रीलोड करें और फिर से कोशिश करें।",
    "support.redeem.error.storage": "आपका ब्राउज़र इस पेज को कुछ सेव नहीं करने दे रहा (प्राइवेट मोड?)।",

    // What a supporter sees in the dialog
    "support.thanks.title": "धन्यवाद!",
    "support.thanks.title.named": "धन्यवाद, {name}!",
    "support.thanks.lead": "आप GitMastery को सबके लिए मुफ़्त रखते हैं। यह आपका है:",
    "support.thanks.more": "और देना चाहते हैं?",
    "support.thanks.forget": "इस डिवाइस पर सपोर्टर के रूप में साइन आउट करें",

    // Elsewhere
    "support.theme.hint": "सपोर्टरों के लिए धन्यवाद-उपहार",
    "support.badge.label": "सपोर्टर, धन्यवाद!",
} as const;

export default support;
