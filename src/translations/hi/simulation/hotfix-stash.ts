const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Feature के बीच में hotfix",
    "sim.hotfixStash.teaser":
        "Shop में `19.9 €` दिख रहा है, fix बस एक लाइन का है, और Git मुझे main पर switch तक नहीं करने दे रहा। मेरी wishlist आधी पड़ी है 😬",

    "sim.hotfixStash.intro1":
        "सुनो, एक मिनट है? अर्जेंट है 😬 Shop में prices `19.9 €` जैसे दिख रहे हैं, और support के पास पहले ही तीन tickets आ चुके हैं।",
    "sim.hotfixStash.intro2":
        "Bug `src/price.js` में है: `toFixed(1)` की जगह `toFixed(2)` होना चाहिए। lumo-shop में हम सीधा `main` पर push करते हैं, force के साथ कभी नहीं, और main पर हर push अपने-आप deploy हो जाता है।",
    "sim.hotfixStash.intro3":
        "दिक्कत ये है: मैं `feature/wishlist` पर wishlist के बीच में हूँ, और Git मुझे main पर switch नहीं करने दे रहा। मेरे wishlist वाले changes commit नहीं हुए हैं, और वो खोने नहीं चाहिए। Fix बाहर भेज दोगे, और उसके बाद मेरी wishlist मुझे वापस दे दोगे?",

    "sim.hotfixStash.q.commit": "बस commit ही क्यों नहीं कर देते?",
    "sim.hotfixStash.a.commit":
        "नहीं यार, रहने दो। आधा बना है, अभी तो चलता भी नहीं। मुझे अपनी history में टूटा हुआ commit नहीं चाहिए, अपनी branch पर भी नहीं। जब हम ख़त्म करें, तो सब बिल्कुल अभी जैसा होना चाहिए: बदला हुआ, पर commit नहीं हुआ।",
    "sim.hotfixStash.q.main": "main पर क्या जा सकता है?",
    "sim.hotfixStash.a.main":
        "सिर्फ़ fix, और हो सके तो एक छोटे से commit में: अगर उससे कोई दिक्कत हुई, तो हम बस उसी एक को revert कर देंगे। main पर जो भी जाता है, वो एक मिनट में live होता है। और force push बिल्कुल नहीं: main ही live है, और सबका काम उसी पर टिका है।",
    "sim.hotfixStash.q.ship": "Wishlist live कब जाएगी?",
    "sim.hotfixStash.a.ship":
        "दो हफ़्ते में, sprint के आख़िर में। तब तक उसकी एक भी लाइन live नहीं जाएगी। तो fix मेरी branch का इंतज़ार नहीं कर सकता, उसे अकेले ही जाना होगा।",

    "sim.hotfixStash.hint1":
        "आधे-अधूरे काम के लिए कोई दराज़ नहीं होती क्या? `git stash` डेस्क खाली कर देता है, और `-u` के साथ वो `wishlist.css` भी ले लेता है, जिसे Git अभी track नहीं करता। उसके बाद `git switch main` चल जाएगा।",
    "sim.hotfixStash.hint2":
        'main पर: `nano src/price.js` से लाइन ठीक करो, फिर `git commit -am "Fix: show prices with two decimals"` और `git push`। `-a` सिर्फ़ वो फ़ाइलें लेता है जिन्हें Git पहले से track करता है, तो wishlist का कुछ भी चुपके से hotfix में नहीं घुस सकता।',
    "sim.hotfixStash.hint3":
        "Fix live है! अब `git switch feature/wishlist` से वापस चलो, फिर `git stash pop`: ये मेरे changes वापस फ़ाइलों में डाल देता है और उन्हें stash से हटा देता है। अगर वो इसकी जगह किसी commit में चले गए हों, तो `git reset HEAD~1` commit वापस ले लेता है और फ़ाइलें वैसी ही रहने देता है।",
    "sim.hotfixStash.hint4":
        'पूरा तरीका: `git stash -u` (डेस्क खाली), `git switch main`, `nano src/price.js` (fix), `git commit -am "Fix: show prices with two decimals"`, `git push` (deploy), `git switch feature/wishlist`, `git stash pop` (wishlist वापस)।',

    "sim.hotfixStash.goal.fix": "Fix live है: GitHub पर `main` में prices दो decimal तक दिखते हैं",
    "sim.hotfixStash.goal.clean": "Hotfix के साथ मेरी wishlist का कुछ भी बाहर नहीं गया",
    "sim.hotfixStash.goal.back":
        "उसके बाद मैं वापस `feature/wishlist` पर हूँ, और मेरे changes बिल्कुल वैसे ही हैं जैसे मैंने छोड़े थे, commit नहीं हुए",
    "sim.hotfixStash.bonus": "Hotfix बस एक commit है, जो सिर्फ़ `src/price.js` बदलता है",

    "sim.hotfixStash.r.stylesInHotfix":
        "रुको: hotfix में `wishlist.css`? वो तो wishlist का हिस्सा है, उसे live नहीं जाना चाहिए!",
    "sim.hotfixStash.r.workOnMain": "अरे, मेरी आधी wishlist main पर? उसकी जगह वहाँ नहीं है, वो मेरी branch पर जाती है।",
    "sim.hotfixStash.r.fixOnFeature":
        "हम्म, अब fix मेरे wishlist वाले commits के ऊपर बैठा है। वो तो दो हफ़्ते बाद live होंगे!",
    "sim.hotfixStash.r.whereIsMyWork": "रुको, मेरी wishlist कहाँ गई?! आधा दिन लगा है उसमें! 😰",
    "sim.hotfixStash.r.workBack": "उफ़्फ़, ये रही। बिल्कुल वैसी ही जैसी मैंने छोड़ी थी।",
    "sim.hotfixStash.r.wipCommitted":
        "मेरा आधा-अधूरा code अब commit बन गया 😬 वो commit वापस ले सकते हो, पर मेरे changes फ़ाइलों में रहने दो?",
    "sim.hotfixStash.r.deployed": "Deploy चल रहा है… `19.9 €` की जगह `19.90 €` 🎉 अब बस मेरी wishlist वापस चाहिए।",
    "sim.hotfixStash.r.switchRefused": "देखा? यही तो ये बार-बार बोल रहा है।",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, बढ़िया आइडिया! पर यहाँ के Git में वो है ही नहीं। चलो, मेरा सामान stash में पार्क कर देते हैं।",
    "sim.hotfixStash.r.editor":
        "छोटे-मोटे edits के लिए मैं हमेशा `nano` ही use करता हूँ, यहाँ और कुछ installed भी नहीं है।",
    "sim.hotfixStash.r.status":
        "हाँ: `wishlist.js` आधी दोबारा लिखी हुई है, `wishlist.css` एकदम नई है। मेरी पूरी दोपहर इसी में गई है।",

    "sim.hotfixStash.f.mainRewritten.line1": "रुको, GitHub पर main से अभी-अभी commits गायब हो गए?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "और deploy अभी ठीक यही build कर रहा है…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "Force push GitHub पर `main` को तुम्हारे version से बदल देता है, और जो भी commit उसमें नहीं है, वो उड़ जाता है। यहाँ main अपने-आप deploy होता है, तो उन commits के बिना ही shop का नया version live हो गया, और जिसने भी पहले pull किया था, उसकी history अब मेल नहीं खाती। Hotfix हमेशा ऊपर एक नया commit होता है, जो बिना force के push होता है। और अगर कुछ गलती से अंदर चला गया, तो एक और commit उसे फिर से बाहर निकाल देता है।",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "उड़े हुए commits अभी भी इस लैपटॉप पर हैं: `git reflog` उन्हें दिखाता है, और push ने पुरानी id भी print की थी। उन्हें वापस merge करो (`git merge <old-id>`) और नॉर्मल push करो, ताकि main में फिर से सब कुछ हो, बिना एक और force push के। और किसी के pull करने से पहले चैनल में टीम को बता दो।",
    "sim.hotfixStash.f.workLost.line1": "मेरी wishlist… चली गई। न stash में, न किसी commit में, कहीं नहीं। 😶",
    "sim.hotfixStash.f.workLost.line2": "पूरा दिन लगा था उसमें।",
    "sim.hotfixStash.f.workLost.explanation":
        "जो changes commit नहीं हुए, वो सिर्फ़ एक जगह होते हैं: disk पर पड़ी फ़ाइलों में। `switch -f`, `checkout -f`, `restore` और `reset --hard` उन्हें बिना पूछे overwrite कर देते हैं, और `git stash drop` या `clear` किसी stash को pop होने से पहले ही फेंक देते हैं। जो Git ने कभी save ही नहीं किया, वो उसे वापस नहीं ला सकता। पहले काम को `git stash -u` (या एक commit) से पार्क करो, और फिर उसी branch पर pop करो जिसका वो काम है।",
    "sim.hotfixStash.f.workLost.rescue":
        "पहले Git के बाहर देखो: बहुत से editors हर फ़ाइल की local history रखते हैं (VS Code: Timeline, JetBrains: Local History)। Drop किया हुआ stash कुछ समय तक बचा रहता है: `Dropped … (<id>)` वाली लाइन उसकी id दिखाती है, और `git stash apply <id>` उसे वापस ले आता है। जो changes कभी stash, stage या commit ही नहीं हुए, उन्हें फिर से लिखना पड़ेगा।",

    "sim.hotfixStash.outro1": "Deploy हो गया: हर जगह फिर से `19.90 €` 🎉",
    "sim.hotfixStash.outro2":
        "और मेरी wishlist ठीक वहीं है जहाँ मैंने छोड़ी थी, commit भी नहीं हुई। तुमने मेरी दोपहर बचा ली, थैंक्स!",

    "sim.hotfixStash.debrief.summary":
        "Kenji की आधी-अधूरी wishlist असल में uncommitted changes थे, और ऐसे changes किसी branch के नहीं होते: जब हो सके, Git उन्हें साथ ले चलता है (नई `wishlist.css`), और जब उसे उन्हें overwrite करना पड़े, तो switch करने से मना कर देता है (`wishlist.js`, जो main पर है ही नहीं)। `git stash -u` ने दोनों को साइड में रख दिया, main को अकेले एक लाइन का hotfix मिला, और उसकी branch पर वापस जाकर `git stash pop` ने सब कुछ वैसा ही लौटा दिया जैसा था।",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` को वापस `toFixed(2)` करो",
    "sim.hotfixStash.debrief.tip":
        "Uncommitted काम तुम्हारी डेस्क पर पड़ा होता है, किसी branch पर नहीं। किसी अर्जेंट काम के लिए switch करने से पहले: `git stash -u` (`-u` नई फ़ाइलें भी ले लेता है), और बाद में उसी branch पर `git stash pop`। Hotfix को `git commit -a` से commit करो या फ़ाइलों के नाम लिखो, क्योंकि `git add .` जो भी इधर-उधर पड़ा है, सब समेट लेता है। असली काम में `git worktree add ../hotfix main` से तुम्हें एक दूसरा checkout भी मिल जाता है, और तुम्हारी डेस्क बिल्कुल वैसी ही रहती है।",
};

export default hotfixStash;
