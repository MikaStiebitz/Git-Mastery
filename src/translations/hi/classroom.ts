/** Classroom mode. Translated from `../en/classroom.ts`; keep the keys identical. */
const classroom = {
    // Roles, chosen at registration
    "classroom.role.label": "आप यहाँ किसलिए हैं?",
    "classroom.account.teacherTitle": "आपका शिक्षक खाता",
    "classroom.account.teacherDescription":
        "मुफ़्त है और ईमेल की ज़रूरत नहीं। इससे आप क्लासें बना सकते हैं और देख सकते हैं कि हर विद्यार्थी कहाँ तक पहुँचा।",
    "classroom.account.studentTitle": "क्लास के लिए आपका खाता",
    "classroom.account.studentDescription":
        "मुफ़्त है और ईमेल की ज़रूरत नहीं। इस डिवाइस पर आपने अब तक जो भी खेला है, वह सब इस खाते में आ जाएगा।",
    "classroom.role.student": "सीखने के लिए",
    "classroom.role.studentHint": "लेवल खेलें और कोड डालकर अपने शिक्षक की क्लास में शामिल हों।",
    "classroom.role.teacher": "पढ़ाने के लिए",
    "classroom.role.teacherHint": "अपनी पसंद के लेवल से क्लास बनाएँ और हर विद्यार्थी की प्रगति पर नज़र रखें।",
    "classroom.role.required": "सीखने या पढ़ाने में से एक चुनें।",
    "classroom.role.nameStudent": "शिक्षार्थी",
    "classroom.role.nameTeacher": "शिक्षक",

    // Errors from the classroom API
    "classroom.error.not_teacher": "सिर्फ़ शिक्षक खाते ही क्लास बना और संभाल सकते हैं।",
    "classroom.error.not_student":
        "शिक्षक खाते किसी क्लास में शामिल नहीं हो सकते। पहले खाता सेटिंग्स में अपनी भूमिका बदलकर शिक्षार्थी करें।",
    "classroom.error.invalid_name": "क्लास को ज़्यादा से ज़्यादा 60 वर्णों का नाम दें।",
    "classroom.error.invalid_note": "विद्यार्थियों के लिए नोट ज़्यादा से ज़्यादा 500 वर्णों का हो सकता है।",
    "classroom.error.invalid_due": "यह डेडलाइन सही तारीख़ नहीं है।",
    "classroom.error.unknown_level": "इनमें से एक लेवल अब मौजूद नहीं है। पेज रीलोड करके फिर कोशिश करें।",
    "classroom.error.too_many_levels": "एक क्लास में ज़्यादा से ज़्यादा 120 लेवल हो सकते हैं।",
    "classroom.error.too_many_classes": "एक खाते के लिए क्लासों की सीमा पूरी हो चुकी है।",
    "classroom.error.class_not_found": "इस कोड से कोई क्लास नहीं मिली। जाँच लें कि कोड सही लिखा है।",
    "classroom.error.class_closed":
        "यह क्लास अभी नए विद्यार्थी नहीं ले रही है। अपने शिक्षक से जुड़ना चालू करने को कहें।",
    "classroom.error.class_full": "यह क्लास भर चुकी है।",
    "classroom.error.invalid_code": "क्लास कोड में 8 अक्षर और अंक होते हैं, जैसे ABCD-EF23।",
    "classroom.error.member_not_found": "यह विद्यार्थी अब क्लास में नहीं है।",
    "classroom.error.owns_classes": "शिक्षार्थी खाते पर जाने से पहले अपनी क्लासें हटाएँ।",
    "classroom.error.member_of_classes": "शिक्षक खाते पर जाने से पहले अपनी क्लासें छोड़ें।",
    "classroom.error.rate_limited": "बहुत ज़्यादा कोशिशें हो गईं। एक मिनट रुककर फिर कोशिश करें।",
    "classroom.error.network_error": "सर्वर तक नहीं पहुँच सके। अपना कनेक्शन जाँचें और फिर कोशिश करें।",
    "classroom.error.storage_quota_exhausted": "आज के लिए सहेजना रोक दिया गया है। बाद में फिर कोशिश करें।",
    "classroom.error.unauthorized": "आप साइन आउट हो चुके हैं। आगे बढ़ने के लिए फिर से साइन इन करें।",
    "classroom.error.accounts_disabled": "साइट के इस वर्ज़न में क्लासरूम उपलब्ध नहीं है।",
    "classroom.error.unknown": "कुछ गड़बड़ हो गई। फिर कोशिश करें।",

    // Navigation
    "classroom.nav": "क्लासरूम",

    // Shared
    "classroom.hub.title": "क्लासरूम",
    "classroom.disabled": "क्लासरूम के लिए खाते चाहिए, और साइट के इस वर्ज़न में खाते नहीं हैं।",
    "classroom.loading": "लोड हो रहा है…",
    "classroom.retry": "फिर कोशिश करें",
    "classroom.signIn": "साइन इन",
    "classroom.levelCount.one": "{count} लेवल",
    "classroom.levelCount.other": "{count} लेवल",

    // Hub
    "classroom.hub.leadSignedOut":
        "असली गेम से Git पढ़ाएँ: लेवल चुनें, कोड शेयर करें, और देखें कि हर विद्यार्थी कहाँ तक पहुँचा।",
    "classroom.hub.leadTeacher": "आपकी क्लासें, और उनमें आपके विद्यार्थी कहाँ तक पहुँचे।",
    "classroom.hub.leadStudent": "आपकी क्लासें, और अगला क्लास कोड डालने की जगह।",

    // Explainer for visitors who are signed out
    "classroom.intro.title": "क्लास कैसे काम करती है",
    "classroom.intro.build": "शिक्षक क्लास बनाते हैं",
    "classroom.intro.buildHint":
        "किसी भी स्टेज के कोई भी लेवल, उसी क्रम में जिसमें उन्हें पढ़ाया जाएगा। क्लास को अपना अलग कोड मिलता है, जिससे विद्यार्थी उसमें शामिल होते हैं।",
    "classroom.intro.join": "विद्यार्थी कोड से जुड़ते हैं",
    "classroom.intro.joinHint":
        "वे एक मुफ़्त शिक्षार्थी खाता बनाकर कोड टाइप करते हैं, या इनवाइट लिंक खोलते हैं, जो उन्हें सीधे क्लास में ले जाता है।",
    "classroom.intro.play": "सब खेलते हैं, शिक्षक साथ-साथ देखते हैं",
    "classroom.intro.playHint":
        "विद्यार्थी क्लास के लेवल असली गेम में खेलते हैं। प्रगति सिंक होते ही शिक्षक देख लेते हैं कि किसने क्या पूरा किया, सितारों समेत।",
    "classroom.intro.teacherCta": "शिक्षक खाता बनाएँ",
    "classroom.intro.studentCta": "मेरे पास क्लास कोड है",
    "classroom.intro.free": "खाते मुफ़्त हैं और ईमेल की ज़रूरत नहीं। पहले से खाता है?",
    "classroom.intro.signIn": "साइन इन",

    // The student's hub
    "classroom.student.firstTitle": "अपनी क्लास में शामिल हों",
    "classroom.student.firstLead":
        "आपके शिक्षक के पास ABCD-EF23 जैसा एक क्लास कोड है, या एक लिंक जो आपको सीधे क्लास में ले आता है। कोड यहाँ टाइप करें।",
    "classroom.student.noClassYet": "किसी क्लास में नहीं हैं? आप फिर भी सारे लेवल खेल सकते हैं।",
    "classroom.student.playAnyway": "लेवल पर जाएँ",
    "classroom.student.classesTitle": "आपकी क्लासें",
    "classroom.student.refresh": "अपनी क्लासें रीफ़्रेश करें",
    "classroom.student.joinAnother": "एक और क्लास में शामिल हों",
    "classroom.student.joinAnotherHint": "शिक्षक से नया कोड मिला है? उसे यहाँ टाइप करें।",
    "classroom.student.limit":
        "एक खाता ज़्यादा से ज़्यादा {max} क्लासों में रह सकता है। नई क्लास में शामिल होने के लिए कोई एक छोड़ें।",
    "classroom.student.done": "सब पूरा",
    "classroom.student.next": "अगला:",
    "classroom.student.continue": "जारी रखें",
    "classroom.student.continueIn": "{class} में जारी रखें",
    "classroom.student.progressLabel": "{class} में प्रगति",

    // The class code field
    "classroom.join.codeLabel": "क्लास कोड",
    "classroom.join.codeHint": "8 अक्षर और अंक। कैपिटल अक्षर और डैश अपने-आप लग जाते हैं।",
    "classroom.join.lookalike":
        "क्लास कोड में कभी I, L, O, 0 या 1 नहीं होते। देखें कि कहीं मिलता-जुलता कोई अक्षर तो नहीं लिखा।",
    "classroom.join.action": "शामिल हों",
    "classroom.join.joining": "शामिल हो रहे हैं…",
    "classroom.join.joined": "शामिल हो गए",
    "classroom.join.findClass": "क्लास खोजें",

    // The invite page
    "classroom.join.title": "क्लास में शामिल हों",
    "classroom.join.manualLead": "आपके शिक्षक ने जो क्लास कोड दिया है, उसे टाइप करें।",
    "classroom.join.badLink": "इस लिंक में कोड अधूरा है। इसे अपने शिक्षक के दिए कोड से मिलाकर देखें।",
    "classroom.join.lead":
        "आपको इस क्लास में बुलाया गया है। शामिल होकर वे लेवल खेलें जो आपके शिक्षक ने इसके लिए चुने हैं।",
    "classroom.join.privacy":
        "आपके शिक्षक आपका यूज़रनेम और क्लास के लेवल में आपकी प्रगति देखेंगे। इसके अलावा कुछ नहीं, और दूसरे विद्यार्थी आपको बिल्कुल नहीं देख सकते।",
    "classroom.join.register": "खाता बनाएँ और जुड़ें",
    "classroom.join.signIn": "साइन इन करें और जुड़ें",
    "classroom.join.accountNote":
        "खाते मुफ़्त हैं और ईमेल की ज़रूरत नहीं। साइन इन करते ही आप क्लास में शामिल हो जाएँगे।",
    "classroom.join.joinClass": "क्लास में शामिल हों",
    "classroom.join.asUser": "आप {name} के रूप में शामिल होंगे।",
    "classroom.join.notYou": "यह आप नहीं हैं?",
    "classroom.join.closedNotice":
        "यह क्लास अभी नए विद्यार्थी नहीं ले रही है। अगर आप पहले से इसमें हैं, तो इसे यहीं से खोल सकते हैं।",
    "classroom.join.openClass": "क्लास खोलें",
    "classroom.join.signInOpen": "साइन इन करें और खोलें",
    "classroom.join.signedInAs": "आप {name} के रूप में साइन इन हैं।",
    "classroom.join.notMember":
        "यह खाता इस क्लास में नहीं है, और क्लास अभी नए विद्यार्थी नहीं ले रही है। अपने शिक्षक से जुड़ना चालू करने को कहें।",
    "classroom.join.teacherTitle": "शिक्षक खाते क्लास में शामिल नहीं हो सकते",
    "classroom.join.teacherBody":
        "आप शिक्षक खाते से साइन इन हैं। शिक्षार्थी के रूप में जुड़ने के लिए शिक्षार्थी खाते से साइन इन करें, या खाता सेटिंग्स में इस खाते की भूमिका बदलें।",
    "classroom.join.accountSettings": "खाता सेटिंग्स",
    "classroom.join.toClasses": "आपकी क्लासें",
    "classroom.join.unknownTitle": "इस कोड वाली कोई क्लास नहीं",

    // The class page
    "classroom.class.back": "सभी क्लासें",
    "classroom.class.teacher": "शिक्षक: {name}",
    "classroom.class.noteFrom": "{name} का नोट",
    "classroom.class.progress.one": "{count} में से {done} लेवल पूर्ण",
    "classroom.class.progress.other": "{count} में से {done} लेवल पूर्ण",
    "classroom.class.continue": "जारी रखें: {level}",
    "classroom.class.pending": "नई प्रगति सिंक होने के बाद ही आपके शिक्षक को दिखती है।",
    "classroom.class.emptyTitle": "अभी कोई लेवल नहीं",
    "classroom.class.emptyBody":
        "आपके शिक्षक ने अभी तक इस क्लास में कोई लेवल नहीं जोड़ा है। जुड़ते ही वे यहाँ दिखेंगे।",
    "classroom.class.levelsTitle": "लेवल",
    "classroom.class.sequentialHint": "क्रम से: हर लेवल अपने पिछले लेवल के पूरा होने पर खुलता है।",
    "classroom.class.graphHidden":
        "आपके शिक्षक ने इस क्लास के लिए commit ग्राफ़ बंद कर दिया है, इसलिए आप सिर्फ़ टर्मिनल में काम करेंगे।",
    "classroom.class.graphViewOnly":
        "आपके शिक्षक ने इस क्लास में ग्राफ़ को सिर्फ़ देखने के लिए रखा है: यह दिखाता है कि क्या हो रहा है, पर आप इससे कमांड नहीं चला सकते।",
    "classroom.class.visualOff":
        "आपके शिक्षक ने इस क्लास के लिए विज़ुअल मोड बंद कर दिया है, इसलिए आप इसके लेवल टर्मिनल में खेलेंगे।",

    // Level states on the class page, read out after the level's name
    "classroom.rail.done": "पूरा, 3 में से {stars} सितारे",
    "classroom.rail.next": "अगला",
    "classroom.rail.open": "खुला",
    "classroom.rail.locked": "पिछला लेवल पूरा होने तक लॉक",

    // Every class level cleared
    "classroom.complete.title": "क्लास पूरी हुई",
    "classroom.complete.body.one": "आपने {class} का इकलौता लेवल पूरा कर लिया। बहुत बढ़िया।",
    "classroom.complete.body.other": "आपने {class} के सभी {count} लेवल पूरे कर लिए। बहुत बढ़िया।",
    "classroom.complete.stars": "{max} में से {stars} सितारे",

    // Leaving a class
    "classroom.leave.label": "यह क्लास छोड़ें",
    "classroom.leave.action": "क्लास छोड़ें",
    "classroom.leave.title": "“{class}” छोड़ें?",
    "classroom.leave.body":
        "आपके शिक्षक को आपकी प्रगति अब नहीं दिखेगी। प्रगति आपके पास ही रहेगी, और क्लास कोड से आप कभी भी वापस आ सकते हैं।",
    "classroom.leave.confirm": "छोड़ें",
    "classroom.leave.stay": "बने रहें",

    // A teacher previewing their own class
    "classroom.preview.banner":
        "विद्यार्थी प्रीव्यू: आपकी क्लास ठीक वैसी, जैसी विद्यार्थियों को दिखती है, पर आपकी अपनी प्रगति के साथ।",
    "classroom.preview.back": "शिक्षक व्यू पर वापस",
    "classroom.preview.chip": "प्रीव्यू",

    // Missing class, signed out
    "classroom.missing.title": "क्लास नहीं मिली",
    "classroom.missing.body":
        "यह क्लास अब मौजूद नहीं है, या आपका खाता इसमें शामिल नहीं है। अगर आपके पास कोड है, तो आप क्लासरूम पेज पर उससे क्लास में शामिल हो सकते हैं।",
    "classroom.missing.back": "क्लासरूम पर जाएँ",
    "classroom.signedOut.title": "यह क्लास देखने के लिए साइन इन करें",
    "classroom.signedOut.body":
        "क्लासें खातों से जुड़ी होती हैं। उसी खाते से साइन इन करें जिससे आप क्लास में जुड़े थे, या जिससे आप पढ़ाते हैं।",

    // The class strip above a level
    "classroom.banner.label": "क्लास",
    "classroom.banner.position": "{total} में से लेवल {index}",
    "classroom.banner.back": "क्लास पर वापस",
    "classroom.banner.dismiss": "क्लास के बिना जारी रखें",

    // Deadlines
    "classroom.due.upcoming": "डेडलाइन: {date}",
    "classroom.due.soon": "डेडलाइन: {when}",
    "classroom.due.overdue": "डेडलाइन बीत गई: {date}",

    // Role in the account settings
    "classroom.role.title": "भूमिका",
    "classroom.role.switchToTeacher": "शिक्षक खाते में बदलें",
    "classroom.role.switchToStudent": "शिक्षार्थी खाते में बदलें",
    "classroom.role.confirmTeacher":
        "शिक्षक के रूप में आप क्लासें बना सकते हैं और अपने विद्यार्थियों की प्रगति देख सकते हैं। पर तब आप ख़ुद किसी क्लास में शामिल नहीं हो पाएँगे। भूमिका आप कभी भी वापस बदल सकते हैं।",
    "classroom.role.confirmStudent":
        "शिक्षार्थी के रूप में आप कोड से क्लासों में शामिल हो सकते हैं। भूमिका आप कभी भी वापस बदल सकते हैं।",
    "classroom.role.confirmAction": "हाँ, बदलें",
    "classroom.role.switched": "भूमिका बदल गई: {role}।",
    "classroom.role.openClasses": "अपनी क्लासों पर जाएँ",
};

export default classroom;
