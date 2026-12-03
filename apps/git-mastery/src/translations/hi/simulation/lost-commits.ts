const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "एक commit undo किया, तीन गायब",
    "sim.lostCommits.teaser": "मैं बस अपना आख़िरी commit undo करना चाहती थी। अब तीनों गायब हैं 😱",

    "sim.lostCommits.intro1": "हाय! एक मिनट है? लगता है मैंने अभी-अभी अपनी पूरी सुबह का काम delete कर दिया 😬",
    "sim.lostCommits.intro2":
        "`feature/dark-mode` पर मेरे तीन commits थे। आख़िरी वाला, neon accent color, बहुत बुरा लग रहा था, तो मैंने `git reset --hard HEAD~1` चलाया। Editor में कुछ नहीं बदला, तो मैंने फिर से चलाया। और पक्का करने के लिए एक बार और।",
    "sim.lostCommits.intro3":
        "अब log ऐसा दिख रहा है जैसे मैंने कभी शुरू ही नहीं किया। Stack Overflow पर लिखा है कि `{command}` reset को undo कर देता है, पर आज मैं ऐसा कुछ type नहीं करूँगी जो मुझे समझ न आए। मेरा toggle और dark colors वापस ला सकते हो? बस neon गायब ही रहना चाहिए।",

    "sim.lostCommits.q.pushed": "Branch push की थी?",
    "sim.lostCommits.a.pushed":
        "नहीं, वो सिर्फ़ इसी लैपटॉप पर है। किसी और के पास नहीं है, pull request मैं design review के बाद खोलने वाली थी।",
    "sim.lostCommits.q.intent": "असल में करना क्या चाहती थी?",
    "sim.lostCommits.a.intent":
        "बस neon वाला commit फेंकना था और उससे पहले वाले दो रखने थे। Toggle और dark surfaces अच्छे हैं, बस neon green हटना चाहिए।",
    "sim.lostCommits.q.urgent": "अर्जेंट है?",
    "sim.lostCommits.a.urgent":
        "थोड़ा सा: आज दोपहर design review है, और मुझे वहाँ dark mode दिखाना था। Neon के बिना, प्लीज़ 🙈",

    "sim.lostCommits.hint1":
        "मैंने कहीं पढ़ा था कि Git commits को तुरंत delete नहीं करता, बस दिखाना बंद कर देता है। और ये भी कि HEAD ने जो कुछ भी किया, उसकी एक तरह की डायरी रखता है। क्या मेरे तीनों अभी भी उसमें हो सकते हैं?",
    "sim.lostCommits.hint2":
        "`git reflog` ही वो डायरी है: HEAD की हर हरकत, सबसे नई सबसे ऊपर। मेरे तीन resets और neon के नीचे `commit: Add dark surface colors` है, यानी neon से ठीक पहले वाली मेरी branch। `git reset --hard <id>`, उस लाइन की शुरुआत वाली id के साथ, branch को वापस वहीं ले जाता है, और toggle भी साथ आ जाता है क्योंकि वो उसके नीचे है।",
    "sim.lostCommits.hint3":
        "दोनों अच्छे commits वापस आ गए! अब branch `Add dark surface colors` पर ख़त्म होनी चाहिए, और कुछ भी changed नहीं होना चाहिए। Neon अभी भी ऊपर है? `git reset --hard HEAD~1`, पर इस बार सिर्फ़ एक बार: branch किसी और के पास नहीं है, तो neon बस गायब हो सकता है। फ़ाइलें changed दिख रही हैं? अकेला `git reset --hard`, आगे कुछ लिखे बिना, उन्हें फिर से commit जैसा कर देता है।",
    "sim.lostCommits.hint4":
        "पूरा तरीका: `git reflog`, उसमें `commit: Add dark surface colors` वाली लाइन ढूँढो, फिर उस लाइन की शुरुआत वाली id के साथ `git reset --hard <id>`। अगर Git “detached HEAD” बोले, तो पहले `git switch feature/dark-mode`, फिर reset। उसके बाद `git status` clean बताएगा और `git log` मेरे दोनों अच्छे commits पर ख़त्म होगा।",

    "sim.lostCommits.goal.back": "मेरे दोनों अच्छे commits `feature/dark-mode` पर वापस आ गए हैं",
    "sim.lostCommits.goal.neonGone":
        "सिर्फ़ neon गायब है: मेरी branch checked out है, बिल्कुल वैसी जैसी neon से ठीक पहले थी",
    "sim.lostCommits.bonus": "कोई extra undo commit नहीं: branch कभी push ही नहीं हुई, तो neon बस गायब हो सकता है",

    "sim.lostCommits.r.revert":
        "ये भी चलेगा! पर branch कभी push ही नहीं हुई। क्या सच में neon को undo करने के लिए एक extra commit चाहिए?",
    "sim.lostCommits.r.detached": "रुको, ये “detached HEAD” बोल रहा है। मैं अब detached हो गई? ये कुछ बुरा है? 😅",
    "sim.lostCommits.r.filesChanged": "हम्म, ये मेरी फ़ाइलों को changed क्यों बता रहा है? मैंने तो कुछ छुआ भी नहीं।",
    "sim.lostCommits.r.oneBack": "एक वापस आ गया! 🎉 पर `Add dark surface colors` अभी भी गायब है…",
    "sim.lostCommits.r.goneAgain":
        "रुको, अब फिर से सब गायब 😵 हर step कहीं और ही पहुँच जाता है। अगले से पहले एक बार देख लें?",
    "sim.lostCommits.r.allBack": "तीनों वापस आ गए!! अब बस neon, इस बार ध्यान से।",
    "sim.lostCommits.r.reflog": "रुको, मैंने जो भी किया, Git ने सब लिखकर रखा है?! ऐसा भी होता है? 😮",
    "sim.lostCommits.r.look": "देखा? मेरे तीनों commits का नामोनिशान नहीं। कोई commit “गायब” होकर आख़िर जाता कहाँ है?",
    "sim.lostCommits.r.noSuchTool": "वो शायद मेरे लैपटॉप पर नहीं है। यहाँ बस Git है, और editing के लिए nano।",

    "sim.lostCommits.outro1": "Toggle वापस, dark surfaces वापस, neon गायब। Design review के लिए बिल्कुल टाइम पर 🌙",
    "sim.lostCommits.outro2":
        "और `git reflog` अब sticky note पर लिखकर चिपकाऊँगी। अगली बार एक ही चीज़ तीन बार type करने से पहले देख लूँगी।",

    "sim.lostCommits.debrief.summary":
        "हर `git reset --hard HEAD~1` ने काम किया था: हर एक ने `feature/dark-mode` को एक commit पीछे किया (बस editor ने reload नहीं किया था), जब तक branch वापस `main` पर नहीं पहुँच गई। Commits कभी delete हुए ही नहीं थे। `git reflog` हर वो जगह दिखाता है जहाँ HEAD कभी था, तो neon से ठीक पहले वाली branch बस एक `git reset --hard` दूर थी। Stack Overflow वाली कमांड सिर्फ़ तीन resets में से आख़िरी वाले को undo करती।",
    "sim.lostCommits.debrief.tip":
        "जब commits गायब लगें, तो कुछ और type करने से पहले `git reflog` पढ़ो: वो हर वो जगह दिखाता है जहाँ HEAD कभी था, और उसमें से किसी id के साथ `git reset --hard` तुम्हें वापस वहीं ले जाता है। reflog वाली कमांड आँख बंद करके copy मत करो: हर step के साथ नंबर खिसक जाते हैं, पर लाइन की शुरुआत वाली id नहीं बदलती। और reset सिर्फ़ उस history के लिए है जो बस तुम्हारे पास है; branch एक बार push हो गई, तो revert करो।",
};

export default lostCommits;
