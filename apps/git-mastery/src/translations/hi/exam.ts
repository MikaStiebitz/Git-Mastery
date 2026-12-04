// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam = {
    "exam.title": "अंतिम परीक्षा",

    // Briefing
    "exam.briefing.lead": "Git की चार असली स्थितियाँ, एक टाइमर, कोई संकेत नहीं। पास करें और सर्टिफ़िकेट आपका।",
    "exam.rules.time.title": "{minutes} मिनट",
    "exam.rules.time.body": "पूरी परीक्षा के लिए एक ही टाइमर। पेज रीलोड करने या छोड़ देने पर भी यह चलता रहता है।",
    "exam.rules.tasks.title": "{count} टास्क",
    "exam.rules.tasks.body": "कोर्स के हर हिस्से से एक। आप जब चाहें, इनके बीच स्विच कर सकते हैं।",
    "exam.rules.hints.title": "कोई संकेत नहीं",
    "exam.rules.hints.body": "न संकेत बटन, न अपने-आप टिक होने वाली चेकलिस्ट, न विज़ुअल मोड। बस आप और टर्मिनल।",
    "exam.rules.pass.title": "{count} में से {passMark} पर पास",
    "exam.rules.pass.body":
        "जैसे ही रिपॉजिटरी सही स्थिति में पहुँचती है, टास्क गिन लिया जाता है। असली Git जो भी रास्ता स्वीकार करे, वह मान्य है।",
    "exam.start": "परीक्षा शुरू करें",
    "exam.locked.title": "आख़िरी लेवल के बाद अनलॉक होगी",
    "exam.locked.body": "पहले इस कोर्स के सारे लेवल पूरे करें। आपने {total} में से {done} पूरे कर लिए हैं।",
    "exam.locked.cta": "कोर्स जारी रखें",
    "exam.backToCourse": "कोर्स पर वापस जाएँ",
    "exam.best.passed": "{date} को पास · सर्वश्रेष्ठ नतीजा {total} में से {solved}",
    "exam.best.notPassed": "अब तक का सर्वश्रेष्ठ: {total} में से {solved} टास्क · कोशिशें: {attempts}",
    "exam.grandfathered":
        "आपका सर्टिफ़िकेट इस परीक्षा के आने से पहले जारी हुआ था और मान्य रहेगा। परीक्षा पास करने पर वह भी आपके सर्टिफ़िकेट में जुड़ जाएगी।",
    "exam.rail.label": "सर्टिफ़िकेट तक आपका रास्ता",
    "exam.rail.certificate": "सर्टिफ़िकेट",
    "exam.rail.stageDone": "{total} में से {done} लेवल",

    // Running
    "exam.hud.tasks": "परीक्षा के टास्क",
    "exam.hud.taskButton": "टास्क {n}: {title}, {state}",
    "exam.hud.solved": "हल हुआ",
    "exam.hud.open": "बाक़ी",
    "exam.hud.progress": "{total} में से {solved} हल · पास के लिए {passMark}",
    "exam.clock.label": "बाक़ी समय",
    "exam.clock.lastMinute": "आख़िरी मिनट",
    "exam.clock.announceFive": "5 मिनट बाक़ी।",
    "exam.clock.announceOne": "1 मिनट बाक़ी।",
    "exam.submit": "जमा करें",
    "exam.task.counter": "टास्क {n} / {total}",
    "exam.task.goals": "लक्ष्य",
    "exam.task.solvedTitle": "हल हो गया",
    "exam.task.solvedBody": "रिपॉजिटरी ठीक वैसी ही है जैसी होनी चाहिए। यह टास्क गिना जाएगा।",
    "exam.task.next": "अगला टास्क",
    "exam.task.reset": "टास्क फिर से शुरू करें",
    "exam.task.tabTask": "टास्क",
    "exam.task.tabGraph": "ग्राफ़",
    "exam.task.keepsState":
        "हर टास्क की अपनी रिपॉजिटरी है। टास्क बदलने या पेज रीलोड करने पर भी वह वैसी ही रहती है जैसी आपने छोड़ी थी।",
    "exam.reset.title": "यह टास्क फिर से शुरू करें?",
    "exam.reset.body": "इसकी रिपॉजिटरी बिल्कुल शुरुआती स्थिति में लौट जाएगी। टाइमर चलता रहेगा।",
    "exam.reset.confirm": "टास्क फिर से शुरू करें",
    "exam.keepWorking": "काम जारी रखें",
    "exam.submitDialog.title": "अभी जमा करें?",
    "exam.submitDialog.pass": "आपने {total} में से {solved} हल किए हैं। पास होने के लिए इतना काफ़ी है।",
    "exam.submitDialog.fail": "आपने {total} में से {solved} हल किए हैं। पास होने के लिए {passMark} चाहिए।",
    "exam.announce.solved": "टास्क {n} हल हो गया।",
    "exam.terminal.intro": "अंतिम परीक्षा · टास्क {n}: {title}",
    "exam.terminal.solved": "✓ टास्क हल हो गया। आप यहाँ टाइप करते रहें, तब भी यह गिना जाएगा।",
    "exam.terminal.noHints": "यहाँ कोई संकेत नहीं मिलेगा। रिपॉजिटरी सही होते ही टास्क हल माना जाएगा।",
    "exam.terminal.noNext": "परीक्षा में कोई 'next' नहीं है। ऊपर कोई दूसरा टास्क चुनें या परीक्षा जमा करें।",
    "exam.terminal.opening": "{file} को एडिटर में खोल रहे हैं...",
    "exam.terminal.unlocked": "🎓 अंतिम परीक्षा अनलॉक हो गई: {count} टास्क, {minutes} मिनट, कोई संकेत नहीं।",
    "exam.terminal.redirecting": "परीक्षा की जानकारी वाले पेज पर ले जा रहे हैं...",

    // Results
    "exam.result.passed": "पास हो गए!",
    "exam.result.failed": "अभी पास नहीं हुए",
    "exam.result.passedBody": "आपने {time} में {total} में से {solved} टास्क हल किए। आपका सर्टिफ़िकेट अनलॉक हो गया है।",
    "exam.result.failedBody":
        "आपने {total} में से {solved} टास्क हल किए। पास होने के लिए {passMark} चाहिए, और हर नई कोशिश में टास्क का नया सेट मिलता है।",
    "exam.result.timeout": "समय ख़त्म हो गया।",
    "exam.result.score": "हल किए गए टास्क",
    "exam.result.time": "लगा समय",
    "exam.result.taskSolved": "हल हुआ",
    "exam.result.taskMissed": "हल नहीं हुआ",
    "exam.result.getCertificate": "अपना सर्टिफ़िकेट लें",
    "exam.result.retry": "नई कोशिश शुरू करें",
    "exam.result.practice": "लेवल का अभ्यास करें",

    // Certificates and the stage map
    "exam.certificate.pending": "अंतिम परीक्षा बाक़ी",
    "exam.certificate.pendingBody": "सारे लेवल पूरे हो गए। यह सर्टिफ़िकेट अनलॉक करने के लिए अंतिम परीक्षा पास करें।",
    "exam.certificate.take": "अंतिम परीक्षा दें",
    "exam.certificate.passed": "परीक्षा पास · {solved}/{total}",
    "exam.map.facts": "{minutes} मिनट · {count} टास्क · कोई संकेत नहीं",
    "exam.map.locked": "ऊपर के सारे लेवल पूरे होते ही अनलॉक होगी ({total} में से {done})।",
    "exam.map.ready": "सारे लेवल पूरे हो गए। अब आपके और आपके सर्टिफ़िकेट के बीच बस एक आख़िरी कदम बाक़ी है।",
    "exam.map.passed": "{total} में से {solved} टास्क के साथ पास। अपना समय बेहतर करने के लिए जब चाहें इसे दोबारा दें।",
    "exam.map.grandfathered": "आपका सर्टिफ़िकेट मान्य रहेगा। परीक्षा पास करें, ताकि वह भी सर्टिफ़िकेट में जुड़ जाए।",
    "exam.map.open": "परीक्षा खोलें",
    "exam.map.passedChip": "पास",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "आपका पहला कमिट",
    "exam.task.beginner-first-commit.brief":
        "Robin की पोर्टफ़ोलियो साइट, यानी `index.html` और `style.css`, अभी वर्ज़न कंट्रोल में नहीं है। इस फ़ोल्डर को एक Git रिपॉजिटरी में बदलें और दोनों फ़ाइलों को `main` पर पहले कमिट में दर्ज करें।",
    "exam.task.beginner-first-commit.goal.repo": "फ़ोल्डर एक Git रिपॉजिटरी है और `main` ब्रांच पर है",
    "exam.task.beginner-first-commit.goal.committed": "`main` पर `index.html` और `style.css` कमिट हो चुकी हैं",
    "exam.task.beginner-first-commit.goal.clean": "बिना कमिट किया कुछ भी बाक़ी नहीं है",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "सिर्फ़ तैयार काम कमिट करें",
    "exam.task.beginner-partial-commit.brief":
        "`src/app.js` में आपका बदलाव (खाली टू-डू अब नज़रअंदाज़ होते हैं) पूरा हो चुका है, लेकिन `src/experiment.js` एक अधूरा प्रयोग है। तैयार बदलाव को `main` पर कमिट करें, पर प्रयोग को खोए बिना उसे हर कमिट से बाहर रखें।",
    "exam.task.beginner-partial-commit.goal.app": "`src/app.js` का तैयार बदलाव `main` पर कमिट हो चुका है",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`main` के किसी भी कमिट में `src/experiment.js` नहीं है, पर वह अब भी आपकी वर्किंग डायरेक्टरी में मौजूद है",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "टीम नोट्स को नई जगह ले जाएँ",
    "exam.task.beginner-rename-file.brief":
        "`notes.txt` के टीम नोट्स Markdown के रूप में `docs` फ़ोल्डर में होने चाहिए। फ़ाइल की सामग्री बदले बिना उसे `docs/notes.md` पर ले जाएँ और यह बदलाव `main` पर कमिट करें।",
    "exam.task.beginner-rename-file.goal.moved": "`docs/notes.md` अपनी मूल सामग्री के साथ `main` पर कमिट हो चुकी है",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` अब `main` का हिस्सा नहीं है",
    "exam.task.beginner-rename-file.goal.clean": "बिना कमिट किया कुछ भी बाक़ी नहीं है",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "फ़ालतू लॉग फ़ाइल हटाएँ",
    "exam.task.beginner-remove-file.brief":
        "टीम के एक साथी ने ग़लती से `debug.log` कमिट कर दी, और लॉग फ़ाइलों की रिपॉजिटरी में कोई जगह नहीं है। इसे एक कमिट के ज़रिए `main` से हटाएँ, अपनी डिस्क से भी डिलीट करें, और बाक़ी सारी फ़ाइलें रहने दें।",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` अब `main` का हिस्सा नहीं है",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` अब आपकी वर्किंग डायरेक्टरी में मौजूद नहीं है",
    "exam.task.beginner-remove-file.goal.others":
        "`README.md`, `package.json` और `src/server.js` अब भी कमिट में शामिल हैं",
    "exam.task.beginner-remove-file.goal.clean": "बिना कमिट किया कुछ भी बाक़ी नहीं है",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "एक फ़ीचर ब्रांच शुरू करें",
    "exam.task.beginner-feature-branch.brief":
        "आपने एक कॉन्टैक्ट पेज (`contact.html`) बनाया है, लेकिन यह अभी `main` के लिए तैयार नहीं है। इसे एक नई ब्रांच `feature/contact` पर कमिट करें और `main` को ठीक वहीं रहने दें जहाँ वह है।",
    "exam.task.beginner-feature-branch.goal.committed": "`feature/contact` ब्रांच पर `contact.html` कमिट हो चुकी है",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` अब भी उसी कमिट पर है जिस पर पहले थी",
    "exam.task.beginner-feature-branch.goal.clean": "बिना कमिट किया कुछ भी बाक़ी नहीं है",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "पुरानी ब्रांचों की सफ़ाई करें",
    "exam.task.beginner-branch-cleanup.brief":
        "सफ़ाई का समय: `feature/old-header` पहले ही `main` में मर्ज हो चुकी है, और `experiment/dark-mode` वाला आइडिया हमेशा के लिए छोड़ दिया गया है। दोनों ब्रांच हटाएँ, लेकिन `feature/search` को रखें, जिस पर अभी काम चल रहा है। `main` को भी जैसी है वैसी ही रहने दें।",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "मर्ज हो चुकी ब्रांच `feature/old-header` हटा दी गई है",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` हटा दी गई है और उसका कमिट किसी दूसरी ब्रांच में नहीं बचा है",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` अब भी मौजूद है, बिना किसी बदलाव के",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` में कोई बदलाव नहीं हुआ है",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "अपनी ब्रांच प्रकाशित करें",
    "exam.task.beginner-publish-branch.brief":
        "`feature/login` पर आपके दो कमिट सिर्फ़ आपकी मशीन पर हैं, और `src/login.js` में आपका आख़िरी फ़िक्स तो अभी कमिट भी नहीं हुआ है। टीम का एक साथी यह सब रिव्यू करना चाहता है: सब कुछ `feature/login` के रूप में `origin` तक पहुँचाएँ, और पक्का करें कि आपकी लोकल ब्रांच `origin/feature/login` को ट्रैक करे।",
    "exam.task.beginner-publish-branch.goal.fix": "`src/login.js` का फ़िक्स `feature/login` पर कमिट हो चुका है",
    "exam.task.beginner-publish-branch.goal.pushed":
        "`origin` पर `feature/login` मौजूद है और आपकी लोकल ब्रांच के साथ सिंक में है",
    "exam.task.beginner-publish-branch.goal.tracking":
        "आपकी लोकल `feature/login` ब्रांच `origin/feature/login` को ट्रैक करती है",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "GitHub से कनेक्ट करें",
    "exam.task.beginner-connect-remote.brief":
        "आपका पोर्टफ़ोलियो अब तक सिर्फ़ आपके लैपटॉप पर रहा है। आपने अभी-अभी `https://github.com/robin/portfolio.git` पर एक खाली रिपॉजिटरी बनाई है: उसे `origin` के रूप में दर्ज करें, `main` को वहाँ पहुँचाएँ, और पक्का करें कि आपकी लोकल `main` ब्रांच `origin/main` को ट्रैक करे।",
    "exam.task.beginner-connect-remote.goal.remote":
        "`origin` नाम का एक रिमोट `https://github.com/robin/portfolio.git` की ओर इशारा करता है",
    "exam.task.beginner-connect-remote.goal.pushed":
        "`origin` पर `main` मौजूद है और आपकी लोकल `main` के साथ सिंक में है",
    "exam.task.beginner-connect-remote.goal.tracking": "आपकी लोकल `main` ब्रांच `origin/main` को ट्रैक करती है",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "कॉन्फ्लिक्ट वाला मर्ज",
    "exam.task.advanced-merge-conflict.brief":
        "`feature/pricing` Pro की कीमत बढ़ाकर `$12 / month` करती है, जबकि `main` में ठीक ऊपर वाली लाइन पर नई हेडिंग `Plans for growing teams` जुड़ गई है। `feature/pricing` को `main` में लाएँ, ताकि `pricing.html` में `main` वाली हेडिंग बनी रहे और सिर्फ़ नई कीमत दिखे।",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main` में `feature/pricing` का कमिट `Raise Pro price to $12` शामिल है",
    "exam.task.advanced-merge-conflict.goal.content":
        "`main` पर `pricing.html`: `main` वाली हेडिंग, सिर्फ़ `$12 / month` वाली कीमत, कोई कॉन्फ्लिक्ट मार्कर नहीं",
    "exam.task.advanced-merge-conflict.goal.finished":
        "कोई मर्ज, रीबेस या दूसरा Git ऑपरेशन अधूरा नहीं छूटा है, और ऐसा कुछ नहीं बचा जो कमिट न हुआ हो",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "रुका हुआ मर्ज पूरा करें",
    "exam.task.advanced-finish-merge.brief":
        '`hotfix/timeout` का `main` में मर्ज `config.json` में कॉन्फ्लिक्ट की वजह से रुक गया है। इसे पूरा करें, ताकि `main` पर `config.json` वैध JSON हो: उसमें hotfix का `"timeout": 30` और `main` से आया नया `"retries": 3` हो, और बाक़ी सभी सेटिंग्स जस की तस रहें।',
    "exam.task.advanced-finish-merge.goal.merged": "`main` में `hotfix/timeout` का कमिट शामिल है",
    "exam.task.advanced-finish-merge.goal.config":
        '`main` पर `config.json`: वैध JSON, `"timeout": 30`, `"retries": 3`, बाक़ी सेटिंग्स जस की तस',
    "exam.task.advanced-finish-merge.goal.finished":
        "कोई मर्ज, रीबेस या दूसरा Git ऑपरेशन अधूरा नहीं छूटा है, और ऐसा कुछ नहीं बचा जो कमिट न हुआ हो",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "पुश हो चुका कमिट पूर्ववत करें",
    "exam.task.advanced-revert-public.brief":
        "`main` का सबसे नया कमिट, `Enable experimental cache`, पहले ही `origin` पर पहुँच चुका है और उसने प्रोडक्शन तोड़ दिया है। प्रकाशित इतिहास को दोबारा लिखे बिना ठीक वही बदलाव पूर्ववत करें जो इस कमिट ने किए थे, और यह सुधार `origin/main` तक भी पहुँचाएँ।",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` अब भी `main` के इतिहास में है",
    "exam.task.advanced-revert-public.goal.undone":
        "`main` पर `experimentalCache` फिर से `false` है और `src/cache.js` हट चुकी है",
    "exam.task.advanced-revert-public.goal.health": "उससे पहले वाले कमिट का `/health` एंडपॉइंट अब भी `main` पर है",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` में भी यह सुधार है: वह उसी कमिट पर है जिस पर `main` है",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "कमिट हो चुका सीक्रेट हटाएँ",
    "exam.task.advanced-undo-local-commit.brief":
        "`main` पर आपका सबसे नया कमिट अभी पुश नहीं हुआ है, लेकिन `src/app.js` के ज़रूरी बदलाव के साथ-साथ उसमें `secrets.env` भी चली गई है। पक्का करें कि `main` के किसी भी कमिट में `secrets.env` न हो, Git उसे ट्रैक करना बंद कर दे पर फ़ाइल ख़ुद आपकी डिस्क पर बनी रहे, और `src/app.js` का बदलाव कमिट ही रहे।",
    "exam.task.advanced-undo-local-commit.goal.no-secret": "`main` के इतिहास के किसी भी कमिट में `secrets.env` नहीं है",
    "exam.task.advanced-undo-local-commit.goal.change": "`src/app.js` में रीट्राई वाला बदलाव `main` पर कमिट हो चुका है",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` अब भी आपकी डिस्क पर है, लेकिन Git उसे न ट्रैक करता है, न स्टेज",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "बीच में एक झटपट फ़िक्स",
    "exam.task.advanced-stash-hotfix.brief":
        "आप `feature/profile` पर `src/profile.js` का काम आधा कर चुके हैं, तभी किसी की नज़र `main` पर `README.md` की हेडिंग `Instalation` पर पड़ती है। `main` पर एक कमिट में इसे सुधारकर `Installation` करें, फिर वहीं से काम जारी रखें जहाँ छोड़ा था: वापस `feature/profile` पर, और आपका अधूरा काम अब भी कमिट न हुआ हो (कोई स्टैश एंट्री बची रह जाए तो कोई बात नहीं)।",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`main` पर `README.md` में `Installation` लिखा है, और यह सुधार आपके `src/profile.js` वाले काम के बिना कमिट हुआ है",
    "exam.task.advanced-stash-hotfix.goal.back": "आप वापस `feature/profile` पर हैं, और यह ब्रांच अब भी उसी कमिट पर है",
    "exam.task.advanced-stash-hotfix.goal.work":
        "`src/profile.js` पर आपका अधूरा काम वापस वर्किंग ट्री में है, और अभी कमिट नहीं हुआ है",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "सही स्टैश चुनें",
    "exam.task.advanced-stash-apply-branch.brief":
        "आपके स्टैश में दो एंट्री हैं: `search filter`, जिसमें `src/search.js` पर किया गया काम है, और उसके ऊपर `debug logging`। सर्च फ़िल्टर वाले काम को नई ब्रांच `feature/search-filter` पर कमिट करें, `main` को जैसी है वैसी ही रहने दें, और डीबग लॉगिंग को बाद के लिए स्टैश में ही रहने दें।",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` पर सर्च फ़िल्टर वाला काम कमिट हो चुका है, डीबग लॉगिंग के बिना",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` अब भी उसी कमिट पर है",
    "exam.task.advanced-stash-apply-branch.goal.clean": "वर्किंग ट्री में ऐसा कुछ नहीं बचा जो कमिट न हुआ हो",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "`debug logging` वाले बदलाव अब भी स्टैश में हैं",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "पहले अपडेट, फिर पुश",
    "exam.task.advanced-pull-before-push.brief":
        "`main` पर आपका कमिट `Add coupon support to cart` अभी पुश नहीं हुआ है, और इस बीच एक सहकर्मी ने `origin/main` पर `Validate shipping address` पुश कर दिया है। उनका कमिट खोए बिना अपना कमिट `origin/main` तक पहुँचाएँ, ताकि आख़िर में `main` और `origin/main` एक ही कमिट पर हों।",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main` में आपका कूपन वाला बदलाव है, और `Validate shipping address` अब भी मौजूद है",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` और `origin/main` एक ही कमिट पर हैं",
    "exam.task.advanced-pull-before-push.goal.finished":
        "कोई मर्ज, रीबेस या दूसरा Git ऑपरेशन अधूरा नहीं छूटा है, और ऐसा कुछ नहीं बचा जो कमिट न हुआ हो",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "रिलीज़ 2.0 जारी करें",
    "exam.task.advanced-release-tag.brief":
        "QA ने `release/2.0` को मंज़ूरी दे दी है। अब इसे जारी करें: `release/2.0` का सब कुछ `main` पर पहुँचे (जिसे इस बीच अपना एक अलग फ़िक्स मिल चुका है), टैग `v2.0.0` इसके बाद `main` के सबसे नए कमिट को चिह्नित करे, और आख़िर में रिलीज़ ब्रांच हटा दी जाए।",
    "exam.task.advanced-release-tag.goal.merged":
        "`release/2.0` का सब कुछ `main` पर है, और `main` का कोई भी कमिट खोया नहीं है",
    "exam.task.advanced-release-tag.goal.tagged": "`v2.0.0` टैग `main` के सबसे नए कमिट की ओर इशारा करता है",
    "exam.task.advanced-release-tag.goal.deleted": "ब्रांच `release/2.0` अब मौजूद नहीं है",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "फ़ीचर ब्रांच अपडेट करें",
    "exam.task.pro-rebase-onto-main.brief":
        "जब आप `feature/api` पर काम कर रहे थे, तब `origin` पर `main` में एक सहकर्मी के दो कमिट आ गए, जो आपकी लोकल `main` में अभी नहीं हैं। अपनी लोकल `main` को अप टू डेट करें, फिर `feature/api` को रैखिक इतिहास के साथ उसके ऊपर रखें, और अपने दोनों कमिट बनाए रखें।",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "आपकी लोकल `main` अब `origin` वाली `main` के साथ अप टू डेट है",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api` आपके सहकर्मी के दोनों नए कमिट के ऊपर बनी है",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` का इतिहास रैखिक है, उसमें कोई मर्ज कमिट नहीं",
    "exam.task.pro-rebase-onto-main.goal.commits": "आपके दोनों कमिट अपने बदलावों के साथ अब भी `feature/api` पर हैं",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "कॉन्फ्लिक्ट के बावजूद ब्रांच अपडेट करें",
    "exam.task.pro-rebase-conflict.brief":
        "`main` में `src/config.js` के अंदर नई सेटिंग `retries` जुड़ी है, ठीक उसी लाइन पर जहाँ आपकी ब्रांच `feature/currency` ने `currency` जोड़ी थी। अपनी ब्रांच को रैखिक इतिहास के साथ मौजूदा `main` के ऊपर रखें, दोनों सेटिंग्स और अपने दोनों कमिट बनाए रखें, और कुछ भी अधूरा न छोड़ें।",
    "exam.task.pro-rebase-conflict.goal.rebased": "`feature/currency` रैखिक इतिहास के साथ मौजूदा `main` के ऊपर बनी है",
    "exam.task.pro-rebase-conflict.goal.commits": "आपके दोनों कमिट अब भी `feature/currency` पर हैं",
    "exam.task.pro-rebase-conflict.goal.config":
        '`feature/currency` पर `src/config.js` में `retries: 3` और `currency: "EUR"` हैं, कोई कॉन्फ्लिक्ट मार्कर नहीं',
    "exam.task.pro-rebase-conflict.goal.finished": "कुछ भी अधूरा नहीं छूटा है, और ऐसा कुछ नहीं बचा जो कमिट न हुआ हो",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "बिखरी हुई ब्रांच को साफ़-सुथरा करें",
    "exam.task.pro-squash-wip.brief":
        "रिव्यू से पहले `feature/checkout` को साफ़-सुथरा करें: इसके चार कमिट (एक असली, दो WIP कमिट और एक टाइपो फ़िक्स) की जगह `main` के ऊपर `Add checkout page` नाम का सिर्फ़ एक कमिट होना चाहिए। फ़ाइलें ठीक वैसी ही रहनी चाहिए जैसी अभी हैं।",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout` ब्रांच `main` से ठीक एक कमिट आगे है",
    "exam.task.pro-squash-wip.goal.subject": "उस कमिट का नाम `Add checkout page` है",
    "exam.task.pro-squash-wip.goal.content": "`feature/checkout` पर फ़ाइलें बिल्कुल पहले जैसी हैं",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "इतिहास से एक कमिट हटाएँ",
    "exam.task.pro-drop-commit.brief":
        "`feature/reports` का बीच वाला कमिट, `Add debug logging`, एक ग़लती था। पुल रिक्वेस्ट खोलने से पहले उसे ब्रांच से ऐसे हटाएँ जैसे वह कभी था ही नहीं, और बाक़ी दोनों कमिट उनके कोड के साथ बनाए रखें।",
    "exam.task.pro-drop-commit.goal.no-commit": "`feature/reports` के इतिहास में अब `Add debug logging` नहीं है",
    "exam.task.pro-drop-commit.goal.no-code": "ब्रांच पर न `src/debug.js` बची है, न कोई डीबग कॉल",
    "exam.task.pro-drop-commit.goal.kept":
        "`Add monthly report` और `Export report as CSV` अपने कोड के साथ अब भी मौजूद हैं",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "खोया हुआ कमिट बचाएँ",
    "exam.task.pro-reflog-rescue.brief":
        "कल आपका कमिट `Add payment validation` ग़लती से फेंक दिया गया: अब कोई भी ब्रांच उसकी ओर इशारा नहीं करती, और तब से आप `Document setup steps` कमिट कर चुके हैं। नए वाले कमिट को खोए बिना खोया हुआ कमिट वापस `main` पर लाएँ।",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` में कमिट `Add payment validation` फिर से शामिल है",
    "exam.task.pro-reflog-rescue.goal.code": "`main` पर `src/payment.js` में `validateCard` फ़ंक्शन फिर से मौजूद है",
    "exam.task.pro-reflog-rescue.goal.kept": "`Document setup steps` और `README.md` में उसके बदलाव अब भी `main` पर हैं",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "हटाई गई ब्रांच वापस लाएँ",
    "exam.task.pro-restore-deleted-branch.brief":
        "आपने ग़लती से `feature/search` हटा दी और फिर `main` को अप टू डेट कर लिया। यह ब्रांच कभी `origin` तक नहीं पहुँची, इसलिए इसके दोनों कमिट कहीं और मौजूद नहीं हैं। इसे ठीक वैसी ही वापस लाएँ जैसी यह थी, यानी इसके आख़िरी कमिट `Rank title matches first` पर, इस बार `origin` पर इसका बैकअप भी रखें, और `main` को जैसी है वैसी ही रहने दें।",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` फिर से मौजूद है और `Rank title matches first` पर है",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "`origin` पर भी `feature/search` मौजूद है, उसी कमिट पर",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` में कोई बदलाव नहीं हुआ है",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "सिर्फ़ hotfix जारी करें",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "`develop` पर सुरक्षा फ़िक्स `Fix XSS in comments` एक अधूरे फ़ीड फ़ीचर के दो कमिट के बीच में है। सिर्फ़ यही फ़िक्स जारी करें: इसे `main` पर लाएँ, इस पर `v1.0.1` टैग लगाएँ, और `main` व टैग दोनों को `origin` पर प्रकाशित करें।",
    "exam.task.pro-cherry-pick-hotfix.goal.fix":
        "`main` पर कमिट `Fix XSS in comments` अपने एस्केपिंग कोड के साथ मौजूद है",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "`develop` का फ़ीड वाला कोई भी काम `main` पर नहीं है",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "`v1.0.1` टैग `main` के सबसे नए कमिट की ओर इशारा करता है",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin` पर अपडेट हुई `main` और `v1.0.1` टैग, दोनों मौजूद हैं",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "रिलीज़ कमिट ठीक करें",
    "exam.task.pro-amend-release.brief":
        "आपके सबसे नए कमिट `Prepare relase` में टाइपो है, और उसमें `CHANGELOG.md` छूट गई है, जो अब भी अनट्रैक्ड है। यह कमिट अभी `origin` तक नहीं पहुँचा है, इसलिए एक और कमिट जोड़ने के बजाय इसी कमिट को ठीक करें: संदेश `Prepare release` हो और चेंजलॉग शामिल हो। फिर इसे annotated टैग `v3.0.0` से चिह्नित करें।",
    "exam.task.pro-amend-release.goal.message": "`main` के सबसे नए कमिट का नाम `Prepare release` है",
    "exam.task.pro-amend-release.goal.changelog":
        "उसमें `CHANGELOG.md` शामिल है, और वह अब भी `package.json` का वर्ज़न बढ़ाकर `3.0.0` करता है",
    "exam.task.pro-amend-release.goal.no-extra": "कोई अतिरिक्त कमिट नहीं: यह अब भी सीधे `Add PDF export` के ऊपर है",
    "exam.task.pro-amend-release.goal.tag": "एक annotated टैग `v3.0.0` उस कमिट की ओर इशारा करता है",
};

export default exam;
