const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Production में टूट गया",
    "sim.revertPushed.teaser":
        "Production में checkout टूटा पड़ा है और मैं incident call में फँसा हूँ। मेरा लैपटॉप संभाल लोगे? 🔥",

    "sim.revertPushed.intro1":
        "एक मिनट है? कल के deploy के बाद से production में checkout टूटा हुआ है: cart का total सिर्फ़ आख़िरी item की price दिखा रहा है 🔥",
    "sim.revertPushed.intro2":
        "मैं incident call पर हूँ, तो मेरा लैपटॉप ले लो। मेरा अंदाज़ा है कि `src/cart.js` में कुछ गड़बड़ है, पर मुझे देखने का टाइम ही नहीं मिला।",
    "sim.revertPushed.intro3":
        "`main` push हो चुका है और सबने उसे pull कर लिया है, तो न history rewrite करनी है, न force push। main पर हर push deploy होता है: वो commit ढूँढो जिसने ये तोड़ा, और fix बाहर भेजो, बिना किसी और चीज़ को साथ में उड़ाए।",

    "sim.revertPushed.q.pushed": "कल से किसी ने pull किया है?",
    "sim.revertPushed.a.pushed":
        "सबने। ये कल के deploy के साथ बाहर गया था, और तब से पूरी टीम main pull कर चुकी है। तो हम जो भी करेंगे, वो ऊपर जाएगा: किसी की history rewrite नहीं होगी।",
    "sim.revertPushed.q.coupons": "कुछ ऐसा है जो किसी हाल में नहीं टूटना चाहिए?",
    "sim.revertPushed.a.coupons":
        "Tim के coupon codes। वो आज सुबह live हुए हैं, और marketing वाले `WELCOME10` वाला newsletter भेज भी चुके हैं। अगर वो चलने बंद हुए, तो अगला incident वही होगा।",
    "sim.revertPushed.q.rollback": "Deploy को बस rollback नहीं कर सकते?",
    "sim.revertPushed.a.rollback":
        "हमारा deploy बस वही है जो `main` पर है, कोई rollback button नहीं है। कल पर वापस गए, तो आज सुबह का काम भी offline हो जाएगा। main ठीक करो, production एक मिनट बाद अपने-आप ठीक हो जाएगा।",

    "sim.revertPushed.hint1":
        "Total सिर्फ़ आख़िरी item गिन रहा है, और ये कल के deploy से शुरू हुआ। कल के commits में से किसने `src/cart.js` बदली, और कैसे? चलो, वो एक commit ढूँढते हैं और सिर्फ़ उसी को undo करते हैं।",
    "sim.revertPushed.hint2":
        "`git log -p -- src/cart.js` या `git blame src/cart.js` दिखाता है कि किसने कौन-सी लाइन बदली। और जो commit पहले से push हो चुका है, उसे वापस लेने के लिए `git revert` है: ये एक नया commit जोड़ता है जो ठीक उल्टा करता है, और उसके बाद का सब कुछ वैसा ही रहता है।",
    "sim.revertPushed.hint3":
        "“Simplify cart total” की id के साथ `git revert` ठीक मेरी वो एक लाइन वापस लेता है, तो Tim की coupon वाली लाइनें बनी रहती हैं। फिर सादा `git push`: ये बस ऊपर एक commit जोड़ता है, तो बिना force के चला जाता है और fix deploy कर देता है।",
    "sim.revertPushed.hint4":
        "पूरा तरीका: `git log -p -- src/cart.js` (ढूँढो), `git revert <id>` (नया commit, मेरे वाले का ठीक उल्टा), `git push` (deploy)। अगर कोई पिछली कोशिश पहले से GitHub पर है, तो उसे भी `git revert` से वापस लो। अगर मेरा `main` पीछे चला गया हो, तो पहले `git reset --hard origin/main`। आख़िर में मेरा `main` बिल्कुल GitHub वाले जैसा होना चाहिए।",

    "sim.revertPushed.goal.history": "जो history सबने pull की है, वो जैसी है वैसी रहती है: fix ऊपर जाता है",
    "sim.revertPushed.goal.fixed": "GitHub पर cart फिर से हर item जोड़ता है, और Tim के coupons अभी भी चलते हैं",
    "sim.revertPushed.goal.synced": "यहाँ मेरे `main` में भी fix है और वो GitHub वाले जैसा है, कुछ भी बचा-खुचा नहीं",
    "sim.revertPushed.bonus": "साफ़-सुथरा revert: बस एक नया commit जो मेरा वाला वापस लेता है, और कुछ नहीं",

    "sim.revertPushed.r.couponsLive":
        "अरे, किसी ने coupons को छेड़ा क्या? `WELCOME10` एक मिनट से prod पर नहीं चल रहा 😳",
    "sim.revertPushed.r.mainLostCommits":
        "हम्म, अब मेरे `main` से वो commits गायब हैं जो कल से GitHub पर हैं। उन्हें वहाँ से हटाने के लिए force push करना पड़ेगा, और वो तो बिल्कुल नहीं होगा।",
    "sim.revertPushed.r.couponsGone":
        "Total फिर से सही है, ठीक है। पर अब Tim के coupons गायब हैं! ये तो कल की पूरी फ़ाइल है, सिर्फ़ मेरी लाइन नहीं।",
    "sim.revertPushed.r.culprit": "ये रहा: `total +=` की जगह `total =`। और author है… मैं। बहुत बढ़िया 🤦",
    "sim.revertPushed.r.forced":
        "चला तो गया, पर प्लीज़ main पर `--force` नहीं, तब भी नहीं जब इत्तफ़ाक़ से कुछ न खोए। ऊपर का नया commit सादे `git push` से ही चला जाता है।",
    "sim.revertPushed.r.bisectRun":
        "इस लैपटॉप पर `bisect run` के लिए कोई test script नहीं है। हाथ से mark करो, `good` या `bad`: `src/cart.js` पर एक नज़र डालते ही पता चल जाएगा।",
    "sim.revertPushed.r.editor": "इस लैपटॉप पर बस `nano` है, sorry। कुछ बदलना हो तो `nano src/cart.js`।",
    "sim.revertPushed.r.look": "अच्छा है, पहले देख लो। मैं घंटे भर से dashboards घूर रहा हूँ, Git नहीं।",

    "sim.revertPushed.f.historyRewritten.line1":
        "रुको। GitHub के `main` में अब वो history ही नहीं है जो सबने pull की थी 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "और वो deploy भी हो गया। अब किसी का लैपटॉप GitHub से मेल नहीं खाता, और मेरा फ़ोन अभी से बजने लगा है।",
    "sim.revertPushed.f.historyRewritten.explanation":
        "`main` shared था: deploy हो चुका था, पूरी टीम ने pull कर लिया था, और Tim, Malik और Aylin ने उसके ऊपर काम किया था। GitHub पर उसे rewrite करना (reset या rebase, और ऊपर से force push) सबके पास जो history है, उसे किसी दूसरी history से बदल देता है। जो commits हट गए, वो तुरंत production से गायब हो जाते हैं, और सबका अगला pull ऐसी history से उलझता है जो अब है ही नहीं: duplicate commits, conflicts, या कोई पुराना version force push करके वापस डाल देता है। Push हो चुकी ग़लती को ऊपर एक नए commit से undo किया जाता है: `git revert`।",
    "sim.revertPushed.f.historyRewritten.rescue":
        "जल्दी से ठीक वही वापस रखो जो पहले था: पुराना tip तुम्हारे reflog में है (`git reflog`, reset से ठीक पहले वाला)। `git push --force-with-lease origin <old-id>:main` उसे वापस ले आता है। तुरंत team channel में बता दो, ताकि बीच में कोई rewrite वाला version pull न करे और उस पर push न करे। फिर ढंग से करो: टूटे हुए commit को `git revert` करो और नॉर्मल push करो।",

    "sim.revertPushed.outro1": "Deploy हो गया, और cart फिर से हर item जोड़ रहा है ✅ Tim के coupons भी चल रहे हैं।",
    "sim.revertPushed.outro2":
        "Incident doc में लिख देता हूँ: वजह “Simplify cart total” (मेरा वाला 🙈), ऊपर एक नए commit से fix, कुछ भी rewrite नहीं हुआ। थैंक्स!",

    "sim.revertPushed.debrief.summary":
        "Jonas के “Simplify cart total” ने `total = total + …` को `total = …` बना दिया था, तो loop में बस आख़िरी item की price बचती थी। वो commit deploy हो चुका था और सबने pull कर लिया था, और आज सुबह Tim के coupon codes उसी फ़ाइल में, कुछ लाइन दूर, आ गए। `git revert` ने एक नया commit जोड़ा जो ठीक वही लाइन वापस लेता है: coupons बने रहे, और किसी की history नहीं बदली।",
    "sim.revertPushed.debrief.note.id": "log से “Simplify cart total” की id",
    "sim.revertPushed.debrief.tip":
        "Push हो गया मतलब share हो गया: उसे नए commit से undo करो (`git revert`), history rewrite करके कभी नहीं। और commit को revert करो, फ़ाइल को नहीं: फ़ाइल की पुरानी copy उन सब changes को फेंक देती है जो उसके बाद उसमें हुए।",
};

export default revertPushed;
