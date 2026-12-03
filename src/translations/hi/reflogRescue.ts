// Reflog Rescue minigame.
//
// {hash}, {selector} और {branch} जैसे प्लेसहोल्डर कंपोनेंट भरता है। `बैकटिक` के अंदर का टेक्स्ट
// कोड की तरह दिखता है। कमांड, फ़्लैग, हैश, Git के मैसेज और कमिट के विषय अंग्रेज़ी में रहते हैं:
// Git यही प्रिंट करता है।
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "रीफ़्लॉग रेस्क्यू",
    "minigame.reflogRescue.description": "reflog में खोया हुआ कमिट कम से कम चालों में ढूंढें, फिर उसे वापस लाएं",
    "minigame.reflogRescue.category": "रिकवरी",

    "minigame.reflogRescue.intro.pitch":
        "Git की पाँच दुर्घटनाएँ, पाँच खोए हुए कमिट। reflog पढ़ें, कम से कम चालों में पता लगाएं कि क्या खोया है, फिर वह कमांड चुनें जो उसे वापस लाए।",
    "minigame.reflogRescue.intro.read": "पहले पढ़ें: ज़्यादातर खोए हुए कमिट reflog के मैसेज से ही पकड़ में आ जाते हैं।",
    "minigame.reflogRescue.intro.inspect":
        "किसी एंट्री को `git show` से जांचने में एक चाल लगती है। गलत अंदाज़े में भी।",
    "minigame.reflogRescue.intro.rescue":
        "मिल गया? वह कमांड चुनें जो उसे वापस लाए। जल्दी और सही बचाव पर थोड़ा बोनस मिलता है।",
    "minigame.reflogRescue.intro.meta": "{rounds} राउंड · अधिकतम {max} अंक",
    "minigame.reflogRescue.intro.path": "सीखने का रास्ता: {path}",
    "minigame.reflogRescue.start": "बचाव शुरू करें",

    "minigame.reflogRescue.hud.round": "{total} में से राउंड {round}",
    "minigame.reflogRescue.hud.moves": "इस राउंड की चालें: {moves}",
    "minigame.reflogRescue.hud.bonus": "स्पीड बोनस: {seconds} सेकंड बाकी",
    "minigame.reflogRescue.hud.score": "स्कोर: {score}",

    "minigame.reflogRescue.reflog": "reflog एंट्रियाँ",
    "minigame.reflogRescue.entry.inspected": "जांचा गया",
    "minigame.reflogRescue.entry.wrong": "खोया हुआ कमिट नहीं",
    "minigame.reflogRescue.entry.found": "खोया हुआ कमिट",
    "minigame.reflogRescue.console.idle": "एक एंट्री चुनें। उसे जांचें, या अगर आप पहले से जानते हैं तो सीधे बता दें।",
    "minigame.reflogRescue.console.ready": "{selector} चुनी गई है। इसे जांचने में एक चाल लगेगी।",
    "minigame.reflogRescue.console.announce": "{selector} जांचा गया: “{subject}”, {date}, {summary}।",
    "minigame.reflogRescue.action.inspect": "{selector} को git show से जांचें। एक चाल लगेगी।",
    "minigame.reflogRescue.action.cost": "+1 चाल",
    "minigame.reflogRescue.action.shown": "दिखाया गया",
    "minigame.reflogRescue.action.pick": "यही खोया हुआ कमिट है",
    "minigame.reflogRescue.wrongPick": "{selector} वह नहीं है।",

    "minigame.reflogRescue.why.current": "HEAD अभी {hash} पर है, इसलिए यह खोया नहीं है।",
    "minigame.reflogRescue.why.reachable": "{hash} अब भी {branch} पर है, वहाँ कुछ नहीं खोया।",
    "minigame.reflogRescue.why.rewritten":
        "{hash} उस कमिट की पुरानी कॉपी है जिसे rebase ने {copy} के रूप में दोबारा लागू किया। इसके बदलाव अब भी {branch} पर हैं।",

    "minigame.reflogRescue.found.title": "मिल गया: {selector} ही खोया हुआ कमिट है।",
    "minigame.reflogRescue.found.perfect": "सीधे reflog से, एक भी चाल बर्बाद किए बिना।",
    "minigame.reflogRescue.found.moves": "{moves} चालों में मिला।",
    "minigame.reflogRescue.rescue.question": "कौन-सी कमांड इसे वापस लाएगी?",
    "minigame.reflogRescue.rescue.right": "बचा लिया!",
    "minigame.reflogRescue.rescue.wrong": "इससे यह नहीं बचेगा।",
    "minigame.reflogRescue.rescue.answer": "बचाव:",
    "minigame.reflogRescue.points": "+{points} अंक",
    "minigame.reflogRescue.score.base": "{points} बेस",
    "minigame.reflogRescue.score.moves": "{points} अतिरिक्त चालें",
    "minigame.reflogRescue.score.wrong": "{points} गलत कमांड",
    "minigame.reflogRescue.score.floor": "{points} न्यूनतम",
    "minigame.reflogRescue.score.speed": "{points} स्पीड बोनस",
    "minigame.reflogRescue.next": "अगली दुर्घटना",
    "minigame.reflogRescue.toResults": "नतीजे देखें",

    "minigame.reflogRescue.results.title": "बचाव रिपोर्ट",
    "minigame.reflogRescue.results.outOf": "कुल {max} अंकों में से",
    "minigame.reflogRescue.results.moves.one": "1 चाल",
    "minigame.reflogRescue.results.moves.other": "{moves} चालें",
    "minigame.reflogRescue.results.rescued": "बचाया गया",
    "minigame.reflogRescue.results.missed": "गलत कमांड",
    "minigame.reflogRescue.verdict.flawless": "बेदाग़। हर कमिट सीधे reflog से ढूंढा और सही कमांड से वापस लाया।",
    "minigame.reflogRescue.verdict.solid": "बढ़िया बचाव। कुछ चक्कर लगे, पर reflog में आपको रास्ता पता है।",
    "minigame.reflogRescue.verdict.learning":
        "हर चक्कर आपको reflog के बारे में कुछ सिखाता है। फिर से खेलें और जांचने से पहले मैसेज पढ़ें।",

    "minigame.reflogRescue.graph.lost":
        "कमिट ग्राफ: खोया हुआ कमिट {branch} के पास लटका है और कोई भी उसकी ओर इशारा नहीं करता।",
    "minigame.reflogRescue.graph.rescued.extend": "कमिट ग्राफ: {branch} आगे बढ़कर बचाए गए कमिट पर आ गया है।",
    "minigame.reflogRescue.graph.rescued.move":
        "कमिट ग्राफ: {branch} बगल में खिसककर बचाए गए कमिट पर आ गया है, और उसका पुराना सिरा लटका रह गया है।",
    "minigame.reflogRescue.graph.rescued.copy":
        "कमिट ग्राफ: खोए हुए कमिट की एक कॉपी, {copy}, अब {branch} का नया सिरा है। असली कमिट अब भी लटका है।",
    "minigame.reflogRescue.graph.rescued.branch":
        "कमिट ग्राफ: नई ब्रांच {branch} बचाए गए कमिट को थामे हुए है, और HEAD वहीं रहता है जहाँ था।",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "एक HEAD~ ज़्यादा",
    "minigame.reflogRescue.s.resetTooFar.story":
        "आप अपना डीबग कमिट `git reset --hard HEAD~1` से हटाना चाहते थे, पर टाइप कर दिया `HEAD~2`। अभी-अभी पूरा किया पेमेंट फ़ॉर्म भी उसके साथ चला गया।",
    "minigame.reflogRescue.s.resetTooFar.goal": "“Add payment form” ढूंढें।",
    "minigame.reflogRescue.s.resetTooFar.why.debug":
        "{hash} वही डीबग कमिट है जिसे आप हटाना चाहते थे। उसे खोया ही रहने दें।",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "`main` ब्रांच पेमेंट फ़ॉर्म पर लौट आती है, और जिस डीबग कमिट को आप हटाना चाहते थे, वह हटा ही रहता है।",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "इससे डीबग कमिट भी वापस आ जाएगा, क्योंकि `HEAD@{1}` वही डीबग कमिट है। आप ठीक वहीं पहुँच जाएंगे जहाँ से शुरू किया था।",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert` एक नया कमिट जोड़ता है जो “Update checkout copy” को पलट देता है। कुछ भी वापस नहीं आता।",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "आप कमिट को detached HEAD पर देख लेंगे, पर `main` अब भी गलत कमिट पर ही रहेगा।",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "मर्ज से पहले ही डिलीट",
    "minigame.reflogRescue.s.deletedBranch.story":
        "सफ़ाई करते हुए आपने `git branch -D` से `feature/search` को ज़बरदस्ती डिलीट कर दिया। वह कभी मर्ज नहीं हुई थी: सर्च पर किए काम के दो कमिट गायब हैं।",
    "minigame.reflogRescue.s.deletedBranch.goal": "`feature/search` का सिरा ढूंढें, यानी उस पर किया गया आखिरी कमिट।",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} `feature/search` पर था, पर वह सिरा नहीं है। इसे बचाएंगे तो “Add search filters” खोया ही रहेगा।",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip": "ब्रांच ठीक वहीं लौट आती है जहाँ थी, दोनों कमिट के साथ।",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "इससे `main` पर एक नई ब्रांच शुरू होती है, सर्च के किसी भी काम के बिना।",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "इससे `main` बिना मर्ज हुए सर्च के काम पर चला जाता है और “Bump version to 2.3.1” फेंक दिया जाता है।",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "करीब, पर `0b8c5d2` पुराना कमिट है। ब्रांच “Add search filters” के बिना लौटेगी।",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "लालची amend",
    "minigame.reflogRescue.s.greedyAmend.story":
        "आप पासवर्ड रीसेट को नए कमिट के रूप में सहेजना चाहते थे, पर `git commit --amend` टाइप कर दिया। आपका “Add login form” कमिट निगल लिया गया।",
    "minigame.reflogRescue.s.greedyAmend.goal": "“Add login form” को वैसा ढूंढें जैसा वह amend से पहले था।",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} amend किया हुआ कमिट है, यानी जो अभी आपके पास है। आपको amend से पहले वाला वर्ज़न चाहिए।",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "`auth` ब्रांच लॉगिन फ़ॉर्म वाले कमिट पर लौट आती है, और पासवर्ड रीसेट स्टेज्ड रहता है, अपने अलग कमिट के लिए तैयार।",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "लॉगिन फ़ॉर्म लौट आता है, पर `--hard` पासवर्ड रीसेट के बदलाव फेंक देता है।",
    "minigame.reflogRescue.s.greedyAmend.opt.revert": "इससे पूरा amend किया हुआ कमिट पलट जाता है, लॉगिन फ़ॉर्म समेत।",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "दोबारा amend करने से कमिट बस एक बार और बदल जाता है। असली कमिट खोया ही रहता है।",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "एक लाइन ज़्यादा",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "`git rebase -i origin/main` के दौरान आपने todo लिस्ट से एक लाइन ज़्यादा मिटा दी। rebase चुपचाप पूरा हो गया, और “Add CSV export” गायब है।",
    "minigame.reflogRescue.s.droppedInRebase.goal": "मूल “Add CSV export” कमिट ढूंढें।",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick` छोड़े गए कमिट को एक नए कमिट के रूप में `report` के ऊपर फिर से लागू करता है, जैसे आपने वह लाइन कभी मिटाई ही न हो।",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "rebase पहले ही पूरा हो चुका है, इसलिए रद्द करने को कुछ नहीं है। Git बस जवाब देता है `No rebase in progress?`।",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "इससे `report` rebase से पहले वाले CSV एक्सपोर्ट कमिट पर लौट जाता है: rebase और “Add chart legend” दोनों चले जाते हैं।",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` आपकी ब्रांच पर मौजूद कमिट को पलटता है, पर CSV एक्सपोर्ट तो `report` पर है ही नहीं। पलटने को कुछ नहीं है, और कुछ भी वापस नहीं आता।",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "detached HEAD पर छूट गया",
    "minigame.reflogRescue.s.detachedHead.story":
        "हॉटफ़िक्स टेस्ट करने के लिए आपने टैग `v2.0.0` चेकआउट किया और फ़िक्स वहीं कमिट कर दिया। फिर `git switch main` ने चेतावनी दी कि आप एक कमिट पीछे छोड़ रहे हैं। आपने उसे पढ़ा नहीं।",
    "minigame.reflogRescue.s.detachedHead.goal": "वह कमिट ढूंढें जो आपने detached HEAD पर किया था।",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "ब्रांच फ़िक्स को एक नाम देती है, ताकि वह फिर न खोए। Git की अपनी चेतावनी भी ठीक यही सुझाती है।",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "यह `main` से ब्रांच बनाता है, जहाँ आप अभी हैं, आपके फ़िक्स से नहीं।",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "आप फ़िक्स फिर से देख लेंगे, पर detached HEAD पर। अब भी कोई ब्रांच उसे नहीं थामे होगी।",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "इससे `main` वापस `v2.0.0` और फ़िक्स पर चला जाता है, और टैग के बाद आया सब कुछ फेंक दिया जाता है।",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "घबराहट वाला reset",
    "minigame.reflogRescue.s.undoneMerge.story":
        "आपने `feature/invoices` को `main` में मर्ज किया और ब्रांच डिलीट कर दी। एक टेस्ट फ़ेल हुआ, आप घबरा गए और `git reset --hard HEAD~1` चला दिया। टेस्ट बस flaky था, और अब मर्ज गायब है।",
    "minigame.reflogRescue.s.undoneMerge.goal": "मर्ज कमिट ढूंढें।",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} डिलीट हुई `feature/invoices` ब्रांच पर किया गया काम था। इसे बचाने से ब्रांच लौटती है, वह मर्ज नहीं जिसे आपने पलटा था।",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "`main` ब्रांच फिर से मर्ज की ओर इशारा करती है, और इनवॉइस का हर कमिट अपनी जगह लौट आता है।",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "ब्रांच डिलीट हो चुकी है, इसलिए Git जवाब देता है `not something we can merge`।",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert` “Fix tax rounding” को एक नए कमिट से पलट देता है। मर्ज खोया ही रहता है।",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "मर्ज को cherry-pick करना `-m` के बिना फ़ेल होता है, और उसके साथ भी आपको असली मर्ज की जगह एक सपाट कॉपी मिलेगी।",
};

export default reflogRescue;
