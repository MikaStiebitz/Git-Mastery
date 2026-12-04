const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Pull request में conflict",
    "sim.mergeConflict.teaser":
        "मेरे pull request में conflicts हैं, और क्लाइंट डेमो सिर पर है। थोड़ी हेल्प कर दो ना? 😬",

    "sim.mergeConflict.intro1":
        "सुनो, एक सेकंड है? क्लाइंट डेमो बस आने वाला है, और मेरा बैनर वाला PR merge ही नहीं हो रहा 😬",
    "sim.mergeConflict.intro2":
        "GitHub बोल रहा है “This branch has conflicts that must be resolved”। तो मैंने fetch करके `origin/main` को अपनी branch में merge किया, और अब Git CONFLICT बोल रहा है। ज़रा टर्मिनल देखो।",
    "sim.mergeConflict.intro3":
        "जब मैं हेडलाइन बदल रही थी, तभी Tim ने main पर बैनर में कूपन लिंक जोड़ दिया। मुझे दोनों चाहिए। merge पूरा करके मेरी branch `feature/new-banner` वापस GitHub पर डाल दो ना?",

    "sim.mergeConflict.q.result": "आख़िर में बैनर कैसा दिखना चाहिए?",
    "sim.mergeConflict.a.result":
        "ऊपर मेरी नई हेडलाइन, ठीक उसके नीचे Tim का कूपन लिंक। क्लाइंट को डेमो में दोनों देखने हैं। बस पुराना “Welcome to Lumo” हट सकता है।",
    "sim.mergeConflict.q.branch": "तुम्हारी branch पर कोई और भी काम करता है?",
    "sim.mergeConflict.a.branch":
        "नहीं, `feature/new-banner` सिर्फ़ मेरी है। Tim और Jonas बस pull request review करते हैं। उस पर कुछ rewrite करना पड़े, तो बेझिझक करो।",
    "sim.mergeConflict.q.main": "इसे सीधा main पर नहीं डाल सकते?",
    "sim.mergeConflict.a.main":
        "नहीं, main protected है। सब कुछ pull request से ही जाता है, Jonas का भी। GitHub मुझे merge तभी करने देगा जब मेरी branch में main का सब कुछ आ जाए।",

    "sim.mergeConflict.hint1":
        "Tim के changes फिर से मेरी branch से बाहर हो गए। कुछ भी solve करने से पहले उन्हें वापस लाना होगा: `git merge origin/main` merge फिर से शुरू करता है, conflict समेत।",
    "sim.mergeConflict.hint2":
        "Git पास-पास की दो लाइनों में से चुन नहीं पाया, इसलिए उसने दोनों versions `src/banner.js` में लिख दिए, `<<<<<<<` और `>>>>>>>` के बीच। `nano src/banner.js` से फ़ाइल खोलो, मेरी हेडलाइन और Tim का कूपन लिंक रखो, और पुरानी हेडलाइन और तीनों marker लाइनें हटा दो।",
    "sim.mergeConflict.hint3":
        "फ़ाइल अब सही है, पर Git को अभी ये पता नहीं। `git add src/banner.js` conflict को solved mark करता है, `git commit` (या `git merge --continue`) merge पूरा करता है, और `git push` pull request को update करता है। Rebase के बाद ये `git rebase --continue` होता है, फिर `git push --force-with-lease`।",
    "sim.mergeConflict.hint4":
        "सब कुछ क्रम से: `nano src/banner.js` (मेरी हेडलाइन और Tim का लिंक, कोई marker नहीं), `git add src/banner.js`, `git merge --continue`, `git push`।",

    "sim.mergeConflict.goal.merged":
        "Merge पूरा हो गया: मेरी branch में latest main है, Tim के commit के साथ, और मेरा पूरा काम भी",
    "sim.mergeConflict.goal.banner":
        "बैनर में मेरी नई हेडलाइन और Tim का कूपन लिंक है, कोई conflict marker नहीं, और बाकी कुछ भी नहीं खोया",
    "sim.mergeConflict.goal.pushed": "मेरी branch GitHub पर है, ताकि pull request merge हो सके",
    "sim.mergeConflict.bonus":
        "`<<<<<<<` वाला कोई भी commit कभी GitHub तक न पहुँचे। पिछली बार ये लाइव साइट पर पहुँच गए थे 🙈",

    "sim.mergeConflict.r.markersCommitted1": "रुको, commit में अभी भी वो `<<<<<<<` वाली लाइनें हैं! 😱",
    "sim.mergeConflict.r.markersCommitted2": "पिछली बार ये लाइव साइट पर पहुँच गई थीं। ये सच में अंदर नहीं रह सकतीं।",
    "sim.mergeConflict.r.couponLost":
        "हम्म, अब कूपन लिंक गायब है। मुझे दोनों चाहिए, मेरी हेडलाइन भी और Tim का लिंक भी!",
    "sim.mergeConflict.r.headlineLost":
        "रुको, अब मेरी नई हेडलाइन गायब है 😅 मुझे दोनों चाहिए, मेरी हेडलाइन भी और Tim का लिंक भी।",
    "sim.mergeConflict.r.twoHeadlines":
        "Markers हट गए, बढ़िया। पर अब दो हेडलाइन हैं: पुराना “Welcome to Lumo” हटाना होगा।",
    "sim.mergeConflict.r.notMarked": "पर फ़ाइल तो तैयार है… क्या Git को ये अलग से बताना पड़ता है?",
    "sim.mergeConflict.r.mergeUndone":
        "ठीक है, सब कुछ merge से पहले जैसा हो गया। पर merge के बिना डेमो में नया बैनर नहीं होगा 😅",
    "sim.mergeConflict.r.status":
        "“both modified”: मतलब `banner.js` Tim ने भी बदली और मैंने भी। और बाकी सब Git ने ख़ुद ही merge कर दिया?",
    "sim.mergeConflict.r.pushMain":
        "main सीधा कुछ नहीं लेता, वो protected है। मेरे changes `feature/new-banner` पर ऊपर जाते हैं, और बाकी pull request संभाल लेता है।",
    "sim.mergeConflict.r.editor":
        "इस लैपटॉप पर ऐसा कुछ सेट अप नहीं है। मैं फ़ाइलें बस `nano` से एडिट करती हूँ, या “फ़ाइलें” टैब में।",

    "sim.mergeConflict.outro1": "GitHub बोल रहा है “This branch has no conflicts with the base branch” ✅",
    "sim.mergeConflict.outro2": "मैं अभी merge करती हूँ। हेडलाइन और कूपन, दोनों डेमो में। बहुत-बहुत थैंक्स!",

    "sim.mergeConflict.debrief.summary":
        "जब Sofia अपनी branch पर बैनर की हेडलाइन बदल रही थी, उसी वक्त Tim ने main पर ठीक नीचे वाली लाइन में कूपन लिंक जोड़ दिया। अलग-अलग जगहों के changes Git ख़ुद merge कर लेता है (stylesheet और Lena का न्यूज़लेटर fix बिना कुछ पूछे निकल गए), पर पास-पास की लाइनों वाले changes के लिए इंसान चाहिए। दोनों changes रखे गए, `git add` ने conflict को solved mark किया, एक merge commit ने उसे पूरा किया, और push से pull request main के साथ up to date हो गया।",
    "sim.mergeConflict.debrief.note.resolve": "दोनों रखो, नई headline और coupon link, और conflict markers हटा दो",
    "sim.mergeConflict.debrief.tip":
        "Conflict कोई error नहीं है, ये Git का तुमसे एक सवाल है: नतीजे में कौन सी लाइनें रहनी चाहिए? दोनों तरफ़ पढ़ो, दोनों लोगों का जो मतलब था वो रखो, और हर marker लाइन हटा दो। `git add` से पहले फ़ाइल में एक बार और `<<<<<<<` ढूँढ लो: Git ये तुम्हारे लिए चेक नहीं करता।",
};

export default mergeConflict;
