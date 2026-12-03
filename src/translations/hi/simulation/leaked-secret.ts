const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Commit में live key",
    "sim.leakedSecret.teaser": "मैंने हमारी live payment key लगभग GitHub पर push कर दी थी। वो मेरे एक commit में है 🙈",

    "sim.leakedSecret.intro1": "सुनो, एक सेकंड इधर आ सकते हो? Push करने से पहले किसी और की नज़र भी चाहिए 😬",
    "sim.leakedSecret.intro2":
        "मेरा payment webhook तैयार है, दो commits। मैंने आख़िरी बार उन पर नज़र डाली, और वहीं दिख गई: मेरी `.env` config वाले commit में है। Payment provider की हमारी live key के साथ।",
    "sim.leakedSecret.intro3":
        "अभी तक कुछ push नहीं हुआ है। मेरे commits से key निकाल दोगे, ताकि मैं branch push करके PR खोल सकूँ? अगर key GitHub पर पहुँच गई, तो मुझे तुरंत payment provider से उसे revoke करवाना पड़ेगा।",

    "sim.leakedSecret.q.pushed": "इसमें से कुछ GitHub पर पहले से है?",
    "sim.leakedSecret.a.pushed":
        "नहीं, मैं `git push` से ठीक पहले रुक गई। और ऐसा ही रहना चाहिए: key एक बार GitHub पर गई, चाहे एक मिनट के लिए भी, तो वो public मानी जाती है। फिर मुझे उसे revoke करवाना पड़ेगा और हर जगह बदलना पड़ेगा, और ये सब Jonas को समझाने का मेरा बिल्कुल मन नहीं है।",
    "sim.leakedSecret.q.env": "`.env` को बस delete नहीं कर सकते?",
    "sim.leakedSecret.a.env":
        "प्लीज़ नहीं! `.env` के बिना मेरे लैपटॉप पर app start ही नहीं होगा, उसमें मेरा database और testing वाली key है। बस वो कभी Git में नहीं जानी चाहिए।",
    "sim.leakedSecret.q.commits": "अगर तुम्हारे दो commits एक हो जाएँ, तो चलेगा?",
    "sim.leakedSecret.a.commits":
        "Key ज़्यादा ज़रूरी है। पर हो सके तो दो ही रहने दो: Jonas एक-एक commit करके review करता है, और config और webhook दो अलग चीज़ें हैं।",

    "sim.leakedSecret.hint1":
        "Key मेरे दो commits में से पुराने वाले में है। `.env` delete करने वाला नया commit काम नहीं आएगा, push के साथ पुराना वाला तो फिर भी ऊपर जाएगा। हमें उसी commit को बदलना होगा। अभी कुछ push नहीं हुआ है, तो ऐसा कर सकते हैं।",
    "sim.leakedSecret.hint2":
        "मुझे दो तरीके पता हैं: `git rebase -i HEAD~2` किसी पुराने commit पर रुक जाता है अगर तुम उसे `edit` mark करो, तो वहाँ तुम उसे बदल सकते हो। या `git reset --soft HEAD~2` दोनों commits खोल देता है और तुम फिर से commit करते हो। जो भी तरीका लो, `git rm --cached .env` फ़ाइल को Git से निकाल देता है पर मेरी disk पर रहने देता है।",
    "sim.leakedSecret.hint3":
        "Key मेरे commits से निकल गई। अब `.env` को `.gitignore` में डालना है, ताकि वो चुपके से वापस न घुस पाए: `nano .gitignore`, एक लाइन `.env` जोड़ो, फिर `git add .gitignore` और उसे commit करो। उसके बाद `git push -u origin feature/payment-webhook`। GitHub को कुछ भी सिर्फ़ push से ही दिखता है, इसलिए वो सबसे आख़िर में।",
    "sim.leakedSecret.hint4":
        "पूरा तरीका: `git rebase -i HEAD~2` और “Add payment provider config” के आगे `pick` को `edit` कर दो। जब Git वहाँ रुके: `git rm --cached .env`, `nano .gitignore` (`.env` जोड़ो), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`। फिर `git push -u origin feature/payment-webhook`। Rebase पुराने commit को ऐसे दोबारा लिखता है जैसे उसमें `.env` कभी थी ही नहीं, और webhook वाले commit को उसके ऊपर फिर से लगा देता है।",

    "sim.leakedSecret.goal.key": "Key अब मेरे लैपटॉप के किसी भी commit में नहीं है, किसी पुराने में भी नहीं",
    "sim.leakedSecret.goal.work": "मेरी branch में अब भी मेरा config और मेरा webhook है, बस `.env` के बिना",
    "sim.leakedSecret.goal.ignore": "`.env` commit की हुई `.gitignore` में है, ताकि ऐसा फिर कभी न हो",
    "sim.leakedSecret.goal.env": "मेरी local `.env` मेरे लैपटॉप पर ही रहती है, बिना बदले, और Git उसे ignore करता है",
    "sim.leakedSecret.goal.pushed": "Branch पूरी की पूरी GitHub पर है, ताकि मैं PR खोल सकूँ",
    "sim.leakedSecret.bonus": "मेरे दो commits अपने messages के साथ दो ही रहते हैं, बस `.env` के बिना",

    "sim.leakedSecret.r.workGone": "रुको, मेरा config और मेरा webhook कहाँ गए? न branch पर हैं, न मेरी फ़ाइलों में 😰",
    "sim.leakedSecret.r.envGone":
        "एक मिनट, मेरी local `.env` को क्या हुआ? उसके बिना app start नहीं होगा 😟 मुझे वो बिल्कुल पहले जैसी चाहिए, बस Git में नहीं।",
    "sim.leakedSecret.r.removedOnTop":
        "हम्म, पर key तो उससे पहले वाले commit में अभी भी है। अभी push किया, तो वो फिर भी GitHub पर पहुँच जाएगी, बस एक commit नीचे।",
    "sim.leakedSecret.r.keyElsewhere":
        "मेरी branch अब साफ़ है। पर यहाँ किसी और branch या tag में अभी भी key वाले पुराने commits हैं। एक `git push --all`, और key फिर भी बाहर। उसे हटा सकते हैं?",
    "sim.leakedSecret.r.ignoredButTracked":
        "रुको, `.env` अब `.gitignore` में है, फिर भी commit में है?! मुझे लगा था `.gitignore` इसी के लिए होती है। या वो सिर्फ़ उन फ़ाइलों पर लागू होती है जिन्हें Git अभी जानता ही नहीं?",
    "sim.leakedSecret.r.nano": "वो इस terminal में है ही नहीं। मैं तो वैसे भी फ़ाइलें हमेशा `nano` से edit करती हूँ।",
    "sim.leakedSecret.r.filterRepo":
        "वो तो उस history के लिए बड़ी तोप है जो पहले से GitHub पर हो। हमें उसकी ज़रूरत नहीं: अभी कुछ push नहीं हुआ, बस मेरे दो local commits हैं।",
    "sim.leakedSecret.r.look":
        "पहले देख लेना अच्छा आइडिया है। `.env` “Add payment provider config” में है, पुराने वाले में। उसके बाद वाला webhook commit ठीक है।",

    "sim.leakedSecret.f.keyOnGitHub.line1": "नहीं… key अब GitHub पर है। 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "अब cleanup से कुछ नहीं होगा। मुझे अभी payment provider को फ़ोन करके उसे revoke करवाना होगा।",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "Push branch का हर commit भेजता है, सिर्फ़ सबसे नया नहीं। जब तक किसी पुराने commit में key है, फ़ाइल delete करने वाला commit उसमें कुछ नहीं बदलता। Secret एक बार GitHub पर गया, तो वो leak माना जाता है: bots कुछ ही मिनटों में नए pushes में keys ढूँढ लेते हैं, और clones, forks और caches में ऐसी copies रह जाती हैं जिन तक कोई history rewrite नहीं पहुँच सकता। तो push से पहले उसे commits से निकालो, और अगर उसके लिए देर हो चुकी है, तो उसे revoke करो।",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "सबसे पहले provider के पास key revoke करो और नई key बनाओ, जो सिर्फ़ local `.env` या टीम के secret store में जाए। फिर cleanup: branch को `.env` के बिना rewrite करो (या अगर वो history में बहुत गहरे है, तो `git filter-repo` use करो), उसे force push करो, और GitHub support से cached views साफ़ करने को कहो। Provider के logs में देखो कि पुरानी key किस-किस चीज़ के लिए इस्तेमाल हुई, और टीम को बताओ कि क्या हुआ।",

    "sim.leakedSecret.outro1": "Push हो गया, और key का कोई नामो-निशान नहीं 🙌 मैं अभी PR खोलती हूँ।",
    "sim.leakedSecret.outro2":
        "और `.gitignore` में `.env` होने से अब ये किसी और के साथ भी नहीं होगा। बहुत-बहुत थैंक्स!",

    "sim.leakedSecret.debrief.summary":
        "Live payment key वाली Aylin की `.env` उसके config commit में घुस गई थी, और उसका webhook commit उसके ऊपर था। फ़ाइल delete करने वाला commit काम नहीं आता: push पूरी history भेजता है, और पुराना commit key को फिर भी GitHub तक ले जाता। क्योंकि अभी कुछ push नहीं हुआ था, उसी commit को `.env` के बिना दोबारा लिखा जा सका, और अब `.gitignore` उसे हमेशा के लिए बाहर रखती है।",
    "sim.leakedSecret.debrief.note.edit": "“Add payment provider config” के आगे `edit` लिखो",
    "sim.leakedSecret.debrief.note.ignore": "`.env` वाली लाइन जोड़ो",
    "sim.leakedSecret.debrief.tip":
        "जो push करने वाले हो, उसे पहले देख लो (`git log -p` या `git show --stat`), और पहले commit से पहले ही `.env` को `.gitignore` में डाल दो। जो history push नहीं हुई, उसे rewrite किया जा सकता है। Secret एक बार push हो गया, तो पहले revoke करो, cleanup बाद में। और GitHub के push protection के भरोसे मत रहना: वो सिर्फ़ जाने-पहचाने key formats पहचानता है।",
};

export default leakedSecret;
