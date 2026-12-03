const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "सीधा main पर commit कर दिया",
    "sim.wrongBranch.teaser": "गलती से सीधा main पर commit कर दिया, और अब GitHub मेरा push reject कर रहा है 😅",

    "sim.wrongBranch.intro1": "सुनो, एक मिनट है? लगता है मैंने कुछ बिगाड़ दिया 😅",
    "sim.wrongBranch.intro2":
        "न्यूज़लेटर फ़ॉर्म वाला मेरा fix तैयार है, दो commits। पर push करती हूँ तो GitHub मना कर देता है। ज़रा टर्मिनल देखो।",
    "sim.wrongBranch.intro3":
        "Jonas ने आज सुबह बोला था कि यहाँ कुछ भी सीधा main पर नहीं जाता, सब कुछ branch और pull request से होकर जाता है। मेरे दोनों commits `fix/newsletter-form` पर डालकर वो branch push कर दो ना?",

    "sim.wrongBranch.q.pushed": "GitHub पर कुछ पहुँचा?",
    "sim.wrongBranch.a.pushed": "नहीं, push तो reject हो गया था। तो दोनों commits बस यहीं मेरे लैपटॉप पर हैं।",
    "sim.wrongBranch.q.why": "GitHub reject क्यों कर रहा है?",
    "sim.wrongBranch.a.why":
        "हमारा main protected है: सब कुछ pull request से ही आना चाहिए, ताकि पहले कोई review कर ले। Jonas भी main पर सीधा push नहीं कर सकता।",
    "sim.wrongBranch.q.keep": "commits रखने हैं?",
    "sim.wrongBranch.a.keep": "हाँ, बिल्कुल! validation सही चल रहा है। बस उसकी जगह main नहीं है।",

    "sim.wrongBranch.hint1":
        "किसी ने बताया था कि branch बस एक commit पर लगा लेबल होता है। क्या हम मेरे आख़िरी commit पर एक नया लेबल चिपका सकते हैं? कुछ ऐसा: `git branch fix/newsletter-form`।",
    "sim.wrongBranch.hint2":
        "अब मेरे commits branch पर सेफ़ हैं। मेरा main फिर से बिल्कुल GitHub वाले जैसा दिखना चाहिए, और `origin/main` वही है जो GitHub पर है: main पर रहते हुए `git reset --hard origin/main`।",
    "sim.wrongBranch.hint3":
        "अब बस branch ऊपर भेजनी है। पहली बार Git को पता होना चाहिए कि इसे कहाँ जाना है: `git push -u origin fix/newsletter-form`। `-u` अगली बार के लिए ये याद रखता है।",
    "sim.wrongBranch.hint4":
        "सब कुछ क्रम से: `git branch fix/newsletter-form` (सेव करो), `git reset --hard origin/main` (main साफ़ करो), `git push -u origin fix/newsletter-form` (push करो)।",

    "sim.wrongBranch.goal.branch": "मेरे दोनों commits `fix/newsletter-form` नाम की branch पर हैं",
    "sim.wrongBranch.goal.main": "मेरा main फिर से GitHub जैसा है, उस पर मेरा कुछ भी नहीं बचा",
    "sim.wrongBranch.goal.pushed": "branch GitHub पर है, ताकि मैं pull request खोल सकूँ",
    "sim.wrongBranch.bonus": "मेरे commits एक पल के लिए भी गायब नहीं होते",

    "sim.wrongBranch.r.lost1": "रुको… मेरे दोनों commits कहाँ गए?! 😰",
    "sim.wrongBranch.r.lost2": "प्लीज़ बोलो कि वो गए नहीं हैं।",
    "sim.wrongBranch.r.recovered": "उफ़्फ़, वापस आ गए! तुमने ढूँढे कैसे?",
    "sim.wrongBranch.r.pushMainAgain": "देखा? मेरे साथ भी बिल्कुल यही हुआ था। main सीधा कुछ नहीं लेता।",
    "sim.wrongBranch.r.upstreamMismatch":
        "अच्छा, ये branch पहले main थी, इसलिए अभी भी `origin/main` से जुड़ी है। Git जानना चाहता है कि अब इसे कहाँ जाना है।",
    "sim.wrongBranch.r.status": "“Your branch is ahead of 'origin/main' by 2 commits”: ये मेरे वाले दो हैं ना?",
    "sim.wrongBranch.r.log": "हाँ, ऊपर वाले दो मेरे हैं। बाकी सब टीम के हैं।",
    "sim.wrongBranch.r.wrongName":
        "अरे, branch बन गई! बस Jonas ने कहा था कि fix वाली branches का नाम हमेशा `fix/…` होता है। इसे rename करके `fix/newsletter-form` कर दो ना?",
    "sim.wrongBranch.r.branchCreated": "अरे वाह, branch बन गई! पर main पर तो अभी भी मेरे commits हैं ना?",
    "sim.wrongBranch.r.mainClean": "और main फिर से साफ़ है। अब बस branch ऊपर भेजनी है?",

    "sim.wrongBranch.outro1": "आ गई! मैं अभी pull request खोलती हूँ।",
    "sim.wrongBranch.outro2": "थैंक्स, तुमने सच में मेरा दिन बचा लिया 🙌",

    "sim.wrongBranch.debrief.summary":
        "Lena के दोनों commits में कोई गड़बड़ नहीं थी, बस वो उसके local main पर थे, और GitHub main पर सिर्फ़ pull request से ही कुछ लेता है। Branch बस एक commit की तरफ़ इशारा करने वाला pointer है, इसलिए कुछ भी copy नहीं करना पड़ा: एक नई branch उसके काम पर point की गई, main वापस `origin/main` पर गया, और branch GitHub पर चली गई।",
    "sim.wrongBranch.debrief.tip":
        "पहले सेव करो, फिर reset। जब तक कोई branch तुम्हारे काम की तरफ़ point कर रही है, `git reset --hard` उसे खो नहीं सकता। और अगर कभी खो भी जाए, तो `git reflog` को हर वो commit याद रहता है जिस पर HEAD कभी था।",
};

export default wrongBranch;
