const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push reject हो गया",
    "sim.pushRejected.teaser": "GitHub ने मेरा push reject कर दिया, और मुझे बस घर जाना है। एक ही तो commit है! 😩",

    "sim.pushRejected.intro1":
        "सुनो, एक सेकंड है? `/login` का मेरा rate limiting तैयार है। बस एक commit, फिर मैं निकलता हूँ।",
    "sim.pushRejected.intro2":
        "पर `git push` हो ही नहीं रहा, कुछ “fetch first” जैसा बोल रहा है। Aylin ने सुबह main पर push किया था, उसी वजह से?",
    "sim.pushRejected.intro3":
        "मेरा commit main पर पहुँचा दो ना? बस force push मत करना, प्लीज़। इस एक rule पर Jonas बहुत सख़्त है 😅",

    "sim.pushRejected.q.rules": "यहाँ main के लिए कोई rules हैं?",
    "sim.pushRejected.a.rules":
        "छोटी चीज़ें सीधा main पर जाती हैं, बिना pull request के। Jonas को main एक सीधी लाइन में चाहिए, तो जहाँ तक हो सके merge commits नहीं। और main पर कभी force push नहीं: सब लोग उसी से pull करते हैं।",
    "sim.pushRejected.q.pr": "क्या ये pull request से जाना चाहिए?",
    "sim.pushRejected.a.pr":
        "नहीं, lumo-api में नहीं। छोटे changes सीधा main पर जाते हैं, वो ठीक है। अलग branch बस वैसे ही पड़ी रहेगी।",
    "sim.pushRejected.q.aylin": "Aylin ने क्या push किया?",
    "sim.pushRejected.a.aylin":
        "Payments का कुछ काम, उसने सुबह चैनल में बताया था। login से उसका कोई लेना-देना नहीं, तो मेरे change से टकराना नहीं चाहिए।",

    "sim.pushRejected.hint1":
        "Git ने “fetch first” बोला। मतलब GitHub पर कुछ commits हैं जो मेरे पास अभी नहीं हैं। क्या हम पहले उन्हें ले आएँ, मेरा वाला खोए बिना?",
    "sim.pushRejected.hint2":
        "इसी के लिए तो `git pull` है: ये GitHub के commits लाता है और उन्हें मेरे वाले के साथ मिला देता है। `--rebase` के साथ मेरा commit ऊपर चला जाता है और कोई merge commit नहीं बनता, जैसा Jonas को पसंद है।",
    "sim.pushRejected.hint3":
        "अब मेरे main में वो सब है जो GitHub पर है, और सबसे ऊपर मेरा commit। GitHub के लिए ये सीधा-सादा fast-forward है: `git push`। अगर फिर कोई हमसे तेज़ निकला, तो एक बार और `git pull --rebase` और `git push`।",
    "sim.pushRejected.hint4":
        "पूरा तरीका: `git pull --rebase` (GitHub के commits अंदर, मेरा ऊपर), फिर `git push`। फिर से reject? मतलब बीच में किसी ने push कर दिया: फिर से `git pull --rebase` और `git push`, जितनी बार ज़रूरत पड़े। main पर कभी `--force` नहीं।",

    "sim.pushRejected.goal.team":
        "मेरे push के बाद भी टीम ने `main` पर जो कुछ डाला है, वो सब बिल्कुल वैसा ही रहता है जैसा उन्होंने लिखा था",
    "sim.pushRejected.goal.pushed": "मेरा rate limiting GitHub पर `main` में है",
    "sim.pushRejected.goal.synced": "मेरा `main` फिर से GitHub वाले जैसा है, कुछ भी बचा-खुचा नहीं",
    "sim.pushRejected.bonus": "Jonas को `main` बिना merge commits के चाहिए: एक सीधी लाइन",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: main पर एक quick hotfix push किया है, CORS checkout को block कर रहा था। बीच में घुसने के लिए sorry।",

    "sim.pushRejected.r.leaseSaved":
        "अरे, `--force-with-lease` ने मना कर दिया: GitHub पर ऐसे commits हैं जो हमने कभी fetch ही नहीं किए। अच्छा हुआ, सादा `--force` उन्हें साफ़ उड़ा देता।",
    "sim.pushRejected.r.rejectedAgain": "फिर से?! 😩 अरे रुको, Jonas ने अभी-अभी hotfix push किया है। होना ही था।",
    "sim.pushRejected.r.malikGone":
        "रुको… मेरा rate limiting कहाँ गया?! 😰 प्लीज़ बोलो कि Git के पास ये अभी भी कहीं है।",
    "sim.pushRejected.r.aylinUndone":
        "एक मिनट: अभी जो staged है, वो Aylin के payment वाले changes को undo कर देगा। मेरे commit को उसकी फ़ाइलें छूनी भी नहीं चाहिए!",
    "sim.pushRejected.r.forcedOk":
        "ठीक है, चल गया, क्योंकि इस बार कुछ overwrite नहीं हुआ। पर प्लीज़ main पर `--force` की आदत मत डालना। एक सेकंड की देरी, और किसी का काम उड़ जाता।",
    "sim.pushRejected.r.mergeCommit":
        "हम्म, merge commit। Jonas को main पर ये पसंद नहीं… इसके बिना हो सकता है? वैसे ज़रूरी नहीं है।",
    "sim.pushRejected.r.malikBack": "उफ़्फ़, वापस आ गया। ऐसे डराओ मत यार 😅",
    "sim.pushRejected.r.otherBranch":
        "अलग branch? lumo-api में हम छोटी चीज़ों के लिए pull request नहीं बनाते। इसे सीधा `main` पर ही जाना है।",
    "sim.pushRejected.r.fetchedAgain": "सही किया जो पहले GitHub से latest ले लिया। Jonas हमसे बाज़ी मार गया।",
    "sim.pushRejected.r.config": "मेरी Git config को मत छेड़ो, प्लीज़ 😄 इस बार हाथ से ही कर लेते हैं।",
    "sim.pushRejected.r.look":
        "मुझे तो नॉर्मल लग रहा है: कल जो pull किया था, उसके ऊपर मेरा commit। तो GitHub को दिक्कत क्या है?",

    "sim.pushRejected.f.aylinLost.line1": "रुको। GitHub पर main से Aylin के commits गायब?! 😱",
    "sim.pushRejected.f.aylinLost.line2": "जैसे ही वो pull करेगी, उसे पता चल जाएगा। और Jonas को उससे भी पहले।",
    "sim.pushRejected.f.aylinLost.explanation":
        "Force push GitHub पर branch को तुम्हारे version से बदल देता है, और जो commits सिर्फ़ GitHub पर थे, वो बस गायब हो जाते हैं। यहाँ वो Aylin के payment वाले changes थे। अब जो भी pull करेगा, उसे उनके बिना main मिलेगा, और जिनके पास वो पहले से थे, उनकी history अब GitHub से मेल नहीं खाती। इसीलिए टीमें shared branches पर force push बैन करती हैं: पहले integrate करो (`git pull --rebase`), फिर नॉर्मल push करो।",
    "sim.pushRejected.f.aylinLost.rescue":
        "कुछ भी हमेशा के लिए नहीं गया: Aylin के दोनों commits अभी भी उसके लैपटॉप पर हैं। किसी और के pull करने से पहले, उसे और टीम को तुरंत बता दो। फिर Aylin `git fetch`, `git rebase origin/main` और `git push` चलाएगी: उसके commits नए main के ऊपर वापस आ जाएँगे, बिना एक और force push के। `git pull --rebase` नहीं: उसे याद रहता है कि ये commits पहले GitHub पर थे, वो इन्हें जान-बूझकर हटाया हुआ मानता है और उसके लैपटॉप से भी हटा देता है।",
    "sim.pushRejected.f.jonasLost.line1":
        "रुको। Jonas ने अभी लिखा था कि उसने hotfix push किया है… और अब वो main से गायब है?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "वो checkout का CORS fix था। checkout फिर से टूट गया।",
    "sim.pushRejected.f.jonasLost.explanation":
        "Force push GitHub पर `main` को तुम्हारे version से बदल देता है, चाहे वहाँ कुछ भी हो। Jonas ने कुछ सेकंड पहले ही अपना hotfix push किया था, तो वो बस गायब हो गया, और checkout फिर से टूट गया। इसीलिए कोई shared branch पर force push नहीं करता: तुम्हें दिखता ही नहीं कि एक सेकंड पहले क्या आया। नॉर्मल push reject हो जाता और hotfix बच जाता: फिर बस एक बार और pull करो और दोबारा push करो।",
    "sim.pushRejected.f.jonasLost.rescue":
        "Jonas का hotfix अभी भी उसके लैपटॉप पर है, तो वो हमेशा के लिए नहीं गया। किसी के pull करने से पहले उसे तुरंत बता दो। वो `git fetch`, `git rebase origin/main` और `git push` चलाएगा, और fix फिर से main के ऊपर आ जाएगा, बिना एक और force push के। `git pull --rebase` नहीं: उसे याद रहता है कि hotfix पहले GitHub पर था, वो उसे जान-बूझकर हटाया हुआ मानता है और उसके लैपटॉप से भी हटा देता है।",

    "sim.pushRejected.outro1": "हो गया! Rate limiting main पर live है 🎉",
    "sim.pushRejected.outro2": "और Aylin और Jonas का सब कुछ भी वहीं है। थैंक्स, मैं चला घर 👋",

    "sim.pushRejected.debrief.summary":
        "कुछ भी टूटा नहीं था। Aylin ने main पर दो commits push किए थे जो Malik के पास अभी नहीं थे, और GitHub ऐसा हर push मना कर देता है जिससे उसके पास पहले से मौजूद commits गायब हो जाएँ। उसके commits अंदर लाकर Malik का commit उनके ऊपर रखने से उसका push fast-forward बन गया। फिर बीच में Jonas ने hotfix push कर दिया, तो यही फिर से हुआ, और वही तरीका फिर से काम आया।",
    "sim.pushRejected.debrief.tip":
        "“Rejected, fetch first” का मतलब है कि कोई तुमसे तेज़ था, ये नहीं कि कुछ टूट गया। Pull करो, फिर से push करो, जितनी बार ज़रूरत हो। `git pull --rebase` तुम्हारे commits ऊपर रखता है और main को सीधी लाइन में रखता है; नया Git तो diverged branches पर सादा `git pull` चलाता भी नहीं, जब तक तुम merge या rebase चुन न लो। और shared branch पर कभी `--force` नहीं: तुम्हें दिखता ही नहीं कि एक सेकंड पहले क्या push हुआ।",
};

export default pushRejected;
