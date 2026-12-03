/**
 * The emergency finder ("मदद करो, …"). Key scheme: see src/lib/rescue/keys.ts.
 *
 * Every `phrase` continues the sentence started by `rescue.prefix`, so the page can print
 * "मदद करो," in the marquee face and the rest in reading type. In Hindi every phrase is a full
 * first-person clause with its own subject (मैंने / मैं / मेरा / मुझे). Every step note belongs to
 * the command above it; commands themselves live in src/lib/rescue/situations.ts and are never
 * translated.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "Git रेस्क्यू",
    "rescue.prefix": "मदद करो,",
    "rescue.intro":
        "Git की असली गड़बड़ियाँ और वे कमांड जो आपको उनसे बाहर निकालती हैं। हर समाधान असली Git पर चलाकर जाँचा गया है, और ज़्यादातर सीधे एक ऐसे लेवल तक ले जाते हैं जहाँ आप उसका अभ्यास कर सकते हैं।",
    "rescue.searchLabel": "बताएँ क्या हुआ, या error मैसेज पेस्ट करें",
    "rescue.searchHint": "अपने शब्दों में बताएँ, या Git ने जो दिखाया वह पेस्ट करें।",
    "rescue.searchShortcut": "कहीं से भी खोजने के लिए / दबाएँ।",
    "rescue.count": "{count} समाधान",
    "rescue.results": "{count} नतीजे",
    "rescue.resultsOne": "1 नतीजा",
    "rescue.noResultsStatus": "कोई नतीजा नहीं",
    "rescue.clear": "खोज साफ़ करें",
    "rescue.categoriesLabel": "किसी विषय पर जाएँ",
    "rescue.emptyTitle": "“{query}” के लिए कुछ नहीं मिला",
    "rescue.emptyText":
        "कम या अलग शब्द आज़माएँ, या Git की दिखाई हुई लाइन हूबहू पेस्ट करें। error मैसेज अक्सर सही जगह पहुँचने का सबसे तेज़ रास्ता होते हैं।",
    "rescue.showAll": "सभी समाधान दिखाएँ",
    "rescue.suggest": "GitHub पर कोई गड़बड़ी सुझाएँ",
    "rescue.missing": "आपकी गड़बड़ी इस सूची में नहीं है?",
    "rescue.back": "सभी समाधान",
    "rescue.gitSays": "Git क्या कहता है",
    "rescue.fixTitle": "समाधान",
    "rescue.whyTitle": "यह क्यों काम करता है",
    "rescue.relatedTitle": "अक्सर इसके बाद आता है",
    "rescue.practiceTitle": "सुरक्षित रूप से अभ्यास करें",
    "rescue.practiceText":
        "इस समाधान के पीछे की कमांड का अभ्यास एक लेवल में करें, जहाँ आप जो भी तोड़ें, वह असली नहीं है।",
    "rescue.practiceButton": "लेवल खेलें",
    "rescue.playgroundTitle": "प्लेग्राउंड में आज़माएँ",
    "rescue.playgroundText":
        "एक sandbox repository में यही स्थिति दोबारा बनाएँ और समाधान तब तक चलाएँ जब तक वह आदत न बन जाए। वहाँ कुछ भी असली नहीं है।",
    "rescue.playgroundButton": "प्लेग्राउंड खोलें",
    "rescue.copy": "कॉपी करें",
    "rescue.copied": "कॉपी हो गया",
    "rescue.copyFailed": "कॉपी नहीं हो पाया",
    "rescue.examplesHint": "सिर्फ़ एक उदाहरण है। इसे अपने हिसाब से बदलें।",
    "rescue.danger.discards": "बिना commit किए बदलाव मिटाता है",
    "rescue.danger.rewrites": "push हो चुका इतिहास फिर से लिखता है",
    "rescue.variant.local": "अभी push नहीं किया",
    "rescue.variant.pushed": "पहले ही push कर दिया",

    // Categories
    "rescue.category.setup": "शुरुआत",
    "rescue.category.commits": "Commit की गलतियाँ",
    "rescue.category.undo": "Undo और रिकवरी",
    "rescue.category.conflicts": "Conflict सुलझाना",
    "rescue.category.branches": "Branches और HEAD",
    "rescue.category.remote": "Push और Pull",
    "rescue.category.history": "जासूसी",

    // Before/after graph
    "rescue.graph.title": "आपके इतिहास का क्या होता है",
    "rescue.graph.before": "पहले",
    "rescue.graph.after": "बाद में",
    "rescue.graph.points": "{ref} commit {commit} पर है।",
    "rescue.graph.headOn": "HEAD {branch} पर है।",
    "rescue.graph.detached": "HEAD commit {commit} पर detached है।",
    "rescue.graph.new": "नया commit: {commits}।",
    "rescue.graph.gone": "अब किसी branch पर नहीं, पर reflog में अब भी है: {commits}।",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "मुझे “not a git repository” error मिल रहा है",
    "rescue.not-a-git-repository.summary":
        "Git को इस फ़ोल्डर में या इसके ऊपर के किसी भी फ़ोल्डर में repository नहीं मिल रही। आप लगभग हमेशा बस एक `cd` दूर होते हैं।",
    "rescue.not-a-git-repository.why":
        "Git मौजूदा फ़ोल्डर में और फिर उसके ऊपर के हर फ़ोल्डर में एक छिपा हुआ `.git` फ़ोल्डर ढूँढता है। अगर वह कहीं नहीं मिलता, तो Git यह मैसेज दिखाकर रुक जाता है। `git clone` के बाद repository उस नए फ़ोल्डर के अंदर होती है जो clone ने बनाया है, इसलिए पहले उसमें `cd` करें। `git init` सिर्फ़ तभी चलाएँ जब प्रोजेक्ट सच में नया हो, और अपने होम फ़ोल्डर में कभी नहीं: इससे आपकी पूरी होम डायरेक्टरी एक विशाल repository बन जाएगी।",
    "rescue.not-a-git-repository.terms":
        "गलत फ़ोल्डर, galat folder, डायरेक्टरी, cd, git init, clone के बाद, repository नहीं मिली, repo nahi mila, not a git repo",
    "rescue.not-a-git-repository.default.1":
        "उस फ़ोल्डर में जाएँ जिसमें आपका प्रोजेक्ट है। `git clone` के बाद यह वही फ़ोल्डर है जो clone ने अभी बनाया।",
    "rescue.not-a-git-repository.default.2":
        "अब यह काम करेगा। अगर फिर भी न चले, तो `ls -a` में यहाँ एक `.git` फ़ोल्डर दिखना चाहिए।",

    "rescue.author-identity-unknown.phrase": "मुझे commit करते समय “Please tell me who you are” दिख रहा है",
    "rescue.author-identity-unknown.summary":
        "हर commit में एक author दर्ज होता है, और Git अभी आपको नहीं जानता। config की दो लाइनें इसे हमेशा के लिए ठीक कर देती हैं।",
    "rescue.author-identity-unknown.why":
        "Git हर commit में एक नाम और एक ईमेल लिखता है, और इन्हें अंदाज़े से भरने से मना करता है। `--global` के साथ सेट करने पर ये एक ही बार में इस कंप्यूटर की हर repository के लिए सेव हो जाते हैं। अगर सिर्फ़ एक repository के लिए अलग पहचान चाहिए, जैसे ऑफ़िस के प्रोजेक्ट में ऑफ़िस का ईमेल, तो `--global` हटा दें। वही ईमेल इस्तेमाल करें जो आपके Git होस्ट को पता है, ताकि आपके commits आपके अकाउंट से जुड़ें।",
    "rescue.author-identity-unknown.terms":
        "नाम, ईमेल, email, user.name, user.email, पहचान, identity, config, पहला commit, author unknown",
    "rescue.author-identity-unknown.default.1": "आपका नाम, जैसा वह हर commit पर दिखना चाहिए।",
    "rescue.author-identity-unknown.default.2":
        "अपने GitHub या GitLab अकाउंट वाला ईमेल इस्तेमाल करें, ताकि आपके commits आपके नाम से दिखें।",
    "rescue.author-identity-unknown.default.3": "जो commit फ़ेल हुआ था, उसे फिर से चलाएँ। अब वह हो जाएगा।",

    "rescue.stuck-in-editor.phrase": "मुझसे git commit के बाद Vim बंद नहीं हो रहा",
    "rescue.stuck-in-editor.summary":
        "`-m` के बिना `git commit` एक एडिटर खोलता है, अक्सर Vim। यहाँ जानें कि commit कैसे सेव करें या रद्द करें, और दोबारा वहाँ पहुँचने से कैसे बचें।",
    "rescue.stuck-in-editor.why":
        'मैसेज न देने पर Git आपका डिफ़ॉल्ट एडिटर खोलता है ताकि आप मैसेज लिख सकें, और कई सिस्टम पर वह Vim होता है। Vim ऐसे मोड में शुरू होता है जिसमें टाइप करने से टेक्स्ट नहीं लिखा जाता, इसीलिए लगता है कि सब अटक गया है। अगली बार मैसेज सीधे `git commit -m "message"` से दें, या एक बार किसी आसान एडिटर पर स्विच कर लें: `git config --global core.editor nano`।',
    "rescue.stuck-in-editor.warning":
        "पक्का रद्द सिर्फ़ `:cq` से होता है। साधारण git commit में `:q!` भी commit रद्द कर देता है क्योंकि मैसेज अभी खाली होता है, लेकिन amend, merge, revert या rebase में Git पहले से एक मैसेज भर चुका होता है, इसलिए `:q!` उसी मैसेज के साथ आगे बढ़ जाता है। merge के बाद `:cq` सिर्फ़ commit रोकता है: उसके बाद `git merge --abort` merge को वापस ले लेता है। revert के बाद यही काम `git reset --merge` करता है।",
    "rescue.stuck-in-editor.terms":
        "vim se bahar kaise nikle, vim बंद करें, vim exit, एडिटर बंद नहीं हो रहा, टाइप नहीं हो रहा, commit मैसेज सेव, escape, wq, nano",
    "rescue.stuck-in-editor.save.label": "Commit सेव करें",
    "rescue.stuck-in-editor.save.1": "आप जिस भी मोड में हों, उससे बाहर ले आता है। दो बार दबाने से कोई नुकसान नहीं।",
    "rescue.stuck-in-editor.save.2":
        "Insert मोड। पहली, खाली लाइन पर अपना commit मैसेज लिखें, उन लाइनों के ऊपर जो `#` से शुरू होती हैं।",
    "rescue.stuck-in-editor.save.3": "वापस normal मोड में।",
    "rescue.stuck-in-editor.save.4": "सेव करें (w) और बाहर निकलें (q)। Git आपके मैसेज के साथ commit सेव कर देता है।",
    "rescue.stuck-in-editor.cancel.label": "Commit रद्द करें",
    "rescue.stuck-in-editor.cancel.1": "पहले वापस normal मोड में जाएँ।",
    "rescue.stuck-in-editor.cancel.2":
        "error के साथ बाहर निकलता है, इसलिए Git commit रद्द कर देता है। आपके staged बदलाव staged ही रहते हैं।",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "मैंने गलत branch पर commit कर दिया",
    "rescue.committed-to-wrong-branch.summary":
        "आपका commit आपकी feature branch की बजाय main पर चला गया। कुछ भी खोए बिना उसे सही जगह ले जाएँ।",
    "rescue.committed-to-wrong-branch.why":
        "branch बस एक लेबल है जो किसी commit की ओर इशारा करता है। commit अपने आप में ठीक है, बस उस पर गलत लेबल लगा है। इसलिए आप उस पर सही लेबल लगाते हैं, या तो एक बिल्कुल नई branch, या किसी मौजूदा branch पर उसकी कॉपी, और फिर main को एक commit पीछे ले जाते हैं। इस दौरान कुछ भी डिलीट नहीं होता।",
    "rescue.committed-to-wrong-branch.warning":
        "सिर्फ़ उन commits के लिए जिन्हें आपने अभी push नहीं किया है। अगर रिमोट की main में यह commit पहले से है, तो इसके बजाय main पर उसे revert करें और अपनी branch पर cherry-pick करें।",
    "rescue.committed-to-wrong-branch.terms":
        "गलत branch, galat branch, गलत ब्रांच, main पर commit, master पर commit, commit दूसरी branch में ले जाना, commit move, wrong branch, cherry-pick",
    "rescue.committed-to-wrong-branch.new-branch.label": "नई branch पर ले जाएँ",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "आप जहाँ हैं वहीं branch बनाता है और उस पर स्विच करता है। आपका commit अब उस पर है, और बिना commit किए बदलाव भी साथ आ जाते हैं।",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "आपकी फ़ाइलों को छुए बिना main को एक commit पीछे ले जाता है। तीन गलत commits? `HEAD~3` इस्तेमाल करें।",
    "rescue.committed-to-wrong-branch.existing-branch.label": "किसी मौजूदा branch पर ले जाएँ",
    "rescue.committed-to-wrong-branch.existing-branch.1": "उस branch पर स्विच करें जिस पर यह commit होना चाहिए।",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "main का सबसे नया commit इस branch पर कॉपी करता है। conflict आए तो फ़ाइल ठीक करें, उसे `git add` करें, फिर `git cherry-pick --continue` चलाएँ। अगर कुछ भी stage किया हुआ है तो Git मना कर देता है: पहले `git stash` चलाएँ और सबसे आख़िर में `git stash pop`।",
    "rescue.committed-to-wrong-branch.existing-branch.3": "वापस main पर।",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "main को एक commit पीछे ले जाता है। `--hard` के उलट, `--keep` बिना commit किए बदलावों को ओवरराइट करने की बजाय रुक जाता है।",

    "rescue.typo-in-commit-message.phrase": "मेरे आख़िरी commit मैसेज में typo रह गया",
    "rescue.typo-in-commit-message.summary":
        "एक कमांड से अपने आख़िरी commit का मैसेज ठीक करें, और जानें कि यह बदलाव push करना कब सुरक्षित है।",
    "rescue.typo-in-commit-message.why":
        "commits को एडिट नहीं किया जा सकता, इसलिए `--amend` उन्हीं बदलावों और आपके नए मैसेज के साथ एक नया commit बनाता है और उसे पुराने की जगह रख देता है। इसीलिए हैश बदल जाता है। अगर पुराना commit अभी किसी और के पास नहीं है, तो किसी को पता नहीं चलता। अगर आप उसे push कर चुके हैं, तो रिमोट पर अब भी पुराना commit है, इसीलिए force push चाहिए, और इसीलिए ऐसा सिर्फ़ उस branch पर करें जिस पर कोई और काम नहीं करता।",
    "rescue.typo-in-commit-message.terms":
        "commit मैसेज बदलना, मैसेज में गलती, typo, टाइपो, reword, amend, message edit, commit message galat",
    "rescue.typo-in-commit-message.local.1":
        "आख़िरी commit को नए मैसेज वाली कॉपी से बदल देता है। जो कुछ भी staged है, वह भी इसमें चला जाता है, इसलिए पहले `git status` देख लें।",
    "rescue.typo-in-commit-message.pushed.1": "push से पहले वाला ही समाधान: commit की सुधरी हुई कॉपी।",
    "rescue.typo-in-commit-message.pushed.2":
        "रिमोट branch को ओवरराइट करता है, लेकिन अगर किसी साथी ने कुछ ऐसा push किया है जो आपने अभी तक नहीं देखा, तो मना कर देता है। सिर्फ़ अपनी branch पर: shared branch पर typo को ऐसे ही रहने दें।",

    "rescue.forgot-file-in-commit.phrase": "मेरे आख़िरी commit में एक फ़ाइल छूट गई",
    "rescue.forgot-file-in-commit.summary":
        "छूटी हुई फ़ाइल अभी-अभी किए commit में जोड़ें, या अगर वह commit पहले ही push हो चुका है तो उसके बाद एक दूसरा commit करें।",
    "rescue.forgot-file-in-commit.why":
        "`--amend` आपके आख़िरी commit को एक नए commit से बदल देता है जिसमें वह सब होता है जो अभी staged है, और `--no-edit` मैसेज वही रखता है। क्योंकि commit बदल दिया जाता है, ऐसा सिर्फ़ push करने से पहले करें। जब वह commit दूसरों के पास हो सकता है, तब एक छोटा अतिरिक्त commit ही ईमानदार और सुरक्षित समाधान है।",
    "rescue.forgot-file-in-commit.terms":
        "फ़ाइल छूट गई, फ़ाइल जोड़ना भूल गया, file bhool gaya, missing file, आख़िरी commit में add, amend, git add भूल गया",
    "rescue.forgot-file-in-commit.local.1": "छूटी हुई फ़ाइल stage करें।",
    "rescue.forgot-file-in-commit.local.2":
        "उसे आख़िरी commit में मिला देता है और मैसेज वही रखता है। जो कुछ और staged है, वह भी साथ चला जाता है।",
    "rescue.forgot-file-in-commit.pushed.1": "छूटी हुई फ़ाइल stage करें।",
    "rescue.forgot-file-in-commit.pushed.2": "एक छोटा अतिरिक्त commit। कुछ भी दोबारा नहीं लिखा जाता।",
    "rescue.forgot-file-in-commit.pushed.3": "एक सामान्य push, किसी भी branch पर सुरक्षित।",

    "rescue.squash-commits.phrase": "मैंने बहुत सारे छोटे-छोटे commits कर दिए, अब उन्हें squash करना है",
    "rescue.squash-commits.summary":
        "कोई आपकी branch review करे, उससे पहले “wip”, “fix typo” और “wip 2” को एक साफ़ commit में बदल दें।",
    "rescue.squash-commits.why":
        'Interactive rebase आपके आख़िरी commits को एक-एक करके दोबारा चलाता है और हर एक के साथ क्या हो, यह आपको तय करने देता है। `squash` किसी commit को उसके ऊपर वाले commit में मिला देता है, इसलिए पहली लाइन `pick` ही रहनी चाहिए। एडिटर के बिना एक शॉर्टकट भी है: `git reset --soft HEAD~3` और उसके बाद `git commit -m "Add login form"` आख़िरी तीन commits को एक बना देते हैं।',
    "rescue.squash-commits.warning":
        "यह commits को दोबारा लिखता है। अगर आप उन्हें push कर चुके हैं, तो `git push --force-with-lease` से फिर से push करें, और सिर्फ़ अपनी branch पर।",
    "rescue.squash-commits.terms":
        "squash, commits मिलाना, कई commits को एक करना, commits jodna, history साफ़ करना, rebase -i, fixup, wip commits",
    "rescue.squash-commits.default.1":
        "आपके आख़िरी तीन commits एडिटर में खोलता है, सबसे पुराना सबसे ऊपर। ज़्यादा या कम के लिए कोई दूसरी संख्या दें।",
    "rescue.squash-commits.default.2":
        "पहली लाइन `pick` ही रहने दें। बाकी हर लाइन पर `pick` को `squash` (या सिर्फ़ `s`) में बदलें। सेव करें और बंद करें।",
    "rescue.squash-commits.default.3":
        "Git सभी मैसेज के साथ एडिटर एक बार और खोलता है। एक अच्छा मैसेज लिखें, सेव करें और बंद करें। हो गया।",

    "rescue.committed-a-secret.phrase": "मैंने password या API key commit कर दी",
    "rescue.committed-a-secret.summary":
        "पहले secret को revoke (रद्द) करें, फिर उसे अपने इतिहास से निकालें। इसमें क्या लगेगा, यह इस पर निर्भर है कि आपने push किया है या नहीं।",
    "rescue.committed-a-secret.why":
        "किसी फ़ाइल को नए commit में हटाना काफ़ी नहीं है: हर पुराने commit में वह अब भी मौजूद है। इसीलिए समाधान या तो आख़िरी commit को दोबारा लिखता है (push से पहले) या हर commit को (push के बाद)। लेकिन इतिहास दोबारा लिखकर वह वापस नहीं लिया जा सकता जो एक बार public हो चुका है: clones, forks और नए commits में keys ढूँढने वाले bots के पास वह पहले से हो सकता है। key को revoke करना ही असली समाधान है; इतिहास की सफ़ाई बस उसे और फैलने से रोकती है।",
    "rescue.committed-a-secret.warning":
        "पहले key revoke करें या password बदलें। एक बार push हो जाने के बाद उसे public ही मानें, इतिहास साफ़ करने के बाद भी।",
    "rescue.committed-a-secret.terms":
        "password, पासवर्ड, api key, token, secret लीक, .env commit हो गई, credentials, key leak, इतिहास से हटाना, filter-repo",
    "rescue.committed-a-secret.local.1":
        "अगर ज़रा भी संभावना है कि secret आपकी मशीन से बाहर गया है, तो फिर भी उसे revoke या rotate करें।",
    "rescue.committed-a-secret.local.2": "फ़ाइल को Git से निकालता है, लेकिन आपकी डिस्क पर रहने देता है।",
    "rescue.committed-a-secret.local.3":
        "फ़ाइल को `.gitignore` में अलग लाइन पर जोड़ता है, ताकि अब से Git उसे ignore करे।",
    "rescue.committed-a-secret.local.4": "नया ignore नियम stage करें।",
    "rescue.committed-a-secret.local.5":
        "आख़िरी commit को उस फ़ाइल के बिना दोबारा लिखता है। यह तभी काफ़ी है जब फ़ाइल उसी commit में आई हो: `git log --oneline -- .env` में ठीक एक commit दिखना चाहिए, और वह वही हो जो `git log --oneline -1` दिखाता है।",
    "rescue.committed-a-secret.pushed.1":
        "अभी तुरंत key revoke करें और नई key बनाएँ। Bots public repositories में keys कुछ ही मिनटों में ढूँढ लेते हैं।",
    "rescue.committed-a-secret.pushed.2":
        "filter-repo सिर्फ़ एक ताज़ा clone पर काम करता है, इसलिए एक नया clone बना लें। आपका मौजूदा फ़ोल्डर बैकअप के तौर पर जस का तस रहता है।",
    "rescue.committed-a-secret.pushed.3": "यहाँ से आगे नए clone में ही काम करें।",
    "rescue.committed-a-secret.pushed.4":
        "फ़ाइल को हर commit से हटा देता है। `git filter-repo` एक अलग टूल है (`pip install git-filter-repo`)। यह जान-बूझकर `origin` रिमोट हटा देता है।",
    "rescue.committed-a-secret.pushed.5": "रिमोट को फिर से जोड़ें।",
    "rescue.committed-a-secret.pushed.6":
        "रिमोट की हर branch को साफ़ किए गए इतिहास से ओवरराइट करता है। protected branches के लिए किसी admin को इसकी अनुमति देनी होगी।",
    "rescue.committed-a-secret.pushed.7": "टैग के लिए भी यही।",
    "rescue.committed-a-secret.pushed.8":
        "टीम में सभी को फिर से clone करना होगा, वरना कोई पुराना clone फ़ाइल वापस ले आएगा। अपनी `.env` नए clone में कॉपी करें और उसे `.gitignore` में जोड़ें।",

    "rescue.committed-ignored-file.phrase": "मैंने ऐसी फ़ाइल commit कर दी जिसे ignore होना चाहिए था",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, build output या logs Git में पहुँच गए। उन्हें अपनी डिस्क से डिलीट किए बिना track करना बंद करें।",
    "rescue.committed-ignored-file.why":
        "`.gitignore` सिर्फ़ Git को नई फ़ाइलें उठाने से रोकता है। जो फ़ाइल Git पहले से track कर रहा है, वह tracked ही रहती है, ignore नियम हो या न हो। `git rm --cached` उसे Git से हटाता है लेकिन आपकी डिस्क से नहीं, और ignore नियम उसके बाद उसे बाहर रखता है। पुराने commits में वह अब भी है, जो build output के लिए ठीक है। secrets के लिए यह ठीक नहीं: commit हुए passwords वाली गाइड देखें।",
    "rescue.committed-ignored-file.terms":
        "node_modules, gitignore काम नहीं कर रहा, gitignore not working, build फ़ोल्डर, dist, untrack, फ़ाइल ignore नहीं हो रही, rm --cached, बड़ी फ़ाइलें",
    "rescue.committed-ignored-file.default.1": "फ़ोल्डर को `.gitignore` में अलग लाइन पर जोड़ता है।",
    "rescue.committed-ignored-file.default.2": "इसे track करना बंद करता है। फ़ाइलें आपकी डिस्क पर रहती हैं।",
    "rescue.committed-ignored-file.default.3": "नया ignore नियम stage करें, वरना वह इस समाधान का हिस्सा नहीं बनेगा।",
    "rescue.committed-ignored-file.default.4":
        "हटाना commit करें। ध्यान दें: जब साथी इसे pull करेंगे, तो Git उनकी मशीनों पर भी यह फ़ोल्डर डिलीट कर देगा, इसलिए उन्हें फिर से `npm install` चलाना होगा।",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "मुझे आख़िरी commit undo करना है, लेकिन बदलाव रखने हैं",
    "rescue.undo-last-commit.summary":
        "आख़िरी commit वापस लें और उसका हर बदलाव रखें, ताकि आप उसे ठीक करके फिर से commit कर सकें।",
    "rescue.undo-last-commit.why":
        "`reset --soft` सिर्फ़ branch को एक commit पीछे ले जाता है। आपकी फ़ाइलें और स्टेजिंग एरिया बिल्कुल वैसे ही रहते हैं, इसलिए उस commit के बदलाव बस फिर से staged हो जाते हैं। commit एक बार push हो जाए, तो branch को पीछे ले जाना हर उस व्यक्ति के लिए गड़बड़ी खड़ी कर देगा जिसके पास वह commit है। इसके बजाय `revert` एक नया commit जोड़ता है जो उसे undo करता है, और `cherry-pick --no-commit` बदलावों को आपकी वर्किंग कॉपी में वापस ले आता है ताकि आप उन पर काम जारी रख सकें।",
    "rescue.undo-last-commit.terms":
        "commit undo, uncommit, commit वापस लेना, आख़िरी commit हटाना पर बदलाव रखना, soft reset, reset --soft, commit cancel karna",
    "rescue.undo-last-commit.local.1":
        "commit branch से हट गया है, और उसके सारे बदलाव फिर से staged हैं। एडिट करें, फिर तैयार होने पर commit करें।",
    "rescue.undo-last-commit.pushed.1":
        "एक commit जोड़ता है जो आख़िरी commit को undo करता है, आपकी टीम के पास पहले से मौजूद किसी भी चीज़ को दोबारा लिखे बिना।",
    "rescue.undo-last-commit.pushed.2": "Undo सबके साथ शेयर करें।",
    "rescue.undo-last-commit.pushed.3":
        "जिस commit को आपने revert किया था, उसका हैश इस्तेमाल करें: उसके बदलाव staged काम के रूप में वापस आते हैं, ताकि आप आगे काम कर सकें।",

    "rescue.throw-away-last-commit.phrase": "मुझे अपना आख़िरी commit पूरी तरह मिटाना है",
    "rescue.throw-away-last-commit.summary":
        "आख़िरी commit और उसके बदलाव डिलीट करें, या अगर आप push कर चुके हैं तो उसे एक नए commit से undo करें।",
    "rescue.throw-away-last-commit.why":
        "`reset --hard` branch को पीछे ले जाता है और हर tracked फ़ाइल को उसके मुताबिक़ रीसेट कर देता है। commit तुरंत नष्ट नहीं होता: अगर आपका मन बदल जाए, तो `git reflog` कुछ समय तक उसे ढूँढ सकता है। tracked फ़ाइलों में बिना commit किए बदलावों की बात अलग है: वे हमेशा के लिए चले जाते हैं। untracked फ़ाइलों को छुआ नहीं जाता। push के बाद `revert` सुरक्षित तरीका है: commit इतिहास में रहता है और एक नया commit उसका असर ख़त्म कर देता है।",
    "rescue.throw-away-last-commit.terms":
        "commit डिलीट, commit हटाना, commit मिटाना, commit hatana, discard commit, drop commit, hard reset, reset --hard",
    "rescue.throw-away-last-commit.local.1":
        "आख़िरी commit डिलीट करता है और सभी tracked फ़ाइलें रीसेट करता है। commit कुछ समय तक `git reflog` में मिल जाता है; बिना commit किए बदलाव नहीं मिलते।",
    "rescue.throw-away-last-commit.pushed.1":
        "एक commit जोड़ता है जो आख़िरी commit को undo करता है। इतिहास जस का तस रहता है।",
    "rescue.throw-away-last-commit.pushed.2": "Undo सबके साथ शेयर करें।",

    "rescue.undo-pushed-commit.phrase": "मैंने ऐसा commit push कर दिया जिसने सब कुछ तोड़ दिया",
    "rescue.undo-pushed-commit.summary":
        "`git revert` से push हो चुके किसी एक commit को सुरक्षित रूप से undo करें, उस इतिहास को दोबारा लिखे बिना जिसे आपकी टीम pull कर चुकी है।",
    "rescue.undo-pushed-commit.why":
        "`revert` कुछ भी डिलीट नहीं करता। यह एक नया commit बनाता है जो खराब commit का ठीक उल्टा करता है, ताकि हर कोई उसे बस pull कर सके। इसीलिए जो कुछ पहले से शेयर हो चुका है, उसके लिए यही सही undo है। आप किसी भी commit को revert कर सकते हैं, सिर्फ़ आख़िरी को नहीं। और अगर बाद में वह बदलाव फिर से चाहिए, तो revert को revert कर दें।",
    "rescue.undo-pushed-commit.terms":
        "production टूट गया, सब टूट गया, rollback, push undo, push वापस लेना, खराब deploy, bad commit, revert commit",
    "rescue.undo-pushed-commit.default.1": "वह commit ढूँढें जिसने चीज़ें तोड़ीं और उसका हैश कॉपी करें।",
    "rescue.undo-pushed-commit.default.2":
        "एक नया commit बनाता है जो ठीक उसी commit को undo करता है। conflict आए तो फ़ाइल ठीक करें, उसे `git add` करें, फिर `git revert --continue` चलाएँ। merge commit के लिए `-m 1` जोड़ें।",
    "rescue.undo-pushed-commit.default.3": "समाधान भेज दें। एक सामान्य push, कुछ भी force नहीं किया जाता।",

    "rescue.lost-commits-after-reset.phrase": "git reset --hard के बाद मेरे commits गायब हो गए",
    "rescue.lost-commits-after-reset.summary":
        "वे गए नहीं हैं। reflog को याद है कि HEAD कहाँ-कहाँ रहा है, इसलिए आप सीधे वापस जा सकते हैं।",
    "rescue.lost-commits-after-reset.why":
        "कोई commit सच में तभी डिलीट होता है जब कोई भी चीज़ उसकी ओर इशारा न करे और Git सफ़ाई करे, जिसमें हफ़्तों लगते हैं। तब तक reflog, यानी Git की डायरी कि HEAD कहाँ-कहाँ रहा है, उसे अब भी दिखाता है। reset से ठीक पहले का पल ढूँढें और अपनी branch को वहीं वापस रख दें। खराब reset के ठीक बाद `git reset --hard ORIG_HEAD` भी आपको वहाँ ले जाता है। `reset --hard` ने जो बिना commit किए बदलाव मिटाए, वे कभी किसी commit में पहुँचे ही नहीं, इसलिए reflog उन्हें वापस नहीं ला सकता।",
    "rescue.lost-commits-after-reset.terms":
        "commits गायब, खोए commits, commits kho gaye, commits वापस लाना, reset undo, reflog, गलती से reset --hard, recover commits",
    "rescue.lost-commits-after-reset.default.1":
        "हर वह जगह दिखाता है जहाँ HEAD रहा है, सबसे नई पहले। “reset: moving to HEAD~2” के ठीक नीचे वाली लाइन ढूँढें और उसका हैश कॉपी करें।",
    "rescue.lost-commits-after-reset.default.2":
        "आपकी branch को वहीं वापस रख देता है। अगर reset के बाद आपने कुछ और नहीं किया है, तो हैश की जगह `HEAD@{1}` भी चलेगा।",

    "rescue.deleted-a-branch.phrase": "मैंने ऐसी branch डिलीट कर दी जिसकी मुझे अभी भी ज़रूरत थी",
    "rescue.deleted-a-branch.summary":
        "branch डिलीट करने से सिर्फ़ लेबल डिलीट होता है। उसे उसके आख़िरी commit पर वापस लगाएँ और सब कुछ फिर से वहीं होगा।",
    "rescue.deleted-a-branch.why":
        "branch बस किसी commit का नाम है। `git branch -D` नाम हटा देता है, लेकिन commits हफ़्तों तक repository में रहते हैं। branch डिलीट करते समय Git ने आख़िरी commit का हैश दिखाया भी था। अगर वह स्क्रॉल होकर ऊपर चला गया है, तो reflog में मिल जाएगा। और अगर branch पहले push की गई थी, तो `git switch feature/login` उसे रिमोट से सीधे फिर से बना देता है।",
    "rescue.deleted-a-branch.terms":
        "branch डिलीट हो गई, branch वापस लाना, branch restore, branch recover, branch -D, deleted branch, branch galti se delete",
    "rescue.deleted-a-branch.default.1":
        "सिर्फ़ तब ज़रूरी है जब हैश स्क्रॉल होकर ऊपर चला गया हो। branch का आख़िरी commit “checkout: moving from feature/login to …” के ठीक नीचे वाली लाइन पर है, उस लाइन पर नहीं।",
    "rescue.deleted-a-branch.default.2":
        "उसी commit पर branch फिर से बनाता है, उस हैश से जो Git ने branch डिलीट करते समय दिखाया था।",

    "rescue.discard-local-changes.phrase": "मुझे एक फ़ाइल में किए अपने बदलाव मिटाने हैं",
    "rescue.discard-local-changes.summary":
        "किसी फ़ाइल को वैसी ही वापस लाएँ जैसी वह आपके आख़िरी commit में थी और फिर से शुरू करें, एक फ़ाइल के लिए या सबके लिए।",
    "rescue.discard-local-changes.why":
        "`git restore` फ़ाइल को स्टेजिंग एरिया से वापस कॉपी करता है, जो आपके आख़िरी commit जैसा ही होता है, जब तक आपने कुछ stage न किया हो। बदलाव पहले ही stage कर चुके हैं? `git restore --staged --worktree index.html` सीधे आख़िरी commit तक वापस ले जाता है। `git restore .` यही हर tracked फ़ाइल के लिए करता है। नई, untracked फ़ाइलों पर इनमें से किसी का असर नहीं होता: `git clean -nd` उनकी सूची दिखाता है और `git clean -fd` उन्हें डिलीट कर देता है।",
    "rescue.discard-local-changes.terms":
        "बदलाव मिटाना, changes discard, बदलाव undo, फ़ाइल reset, फ़ाइल पहले जैसी करना, restore, checkout file, शुरू से",
    "rescue.discard-local-changes.default.1":
        "इस फ़ाइल में आपके unstaged बदलाव मिटा देता है। जो बदलाव कभी commit नहीं हुए, उनके लिए कोई undo नहीं है।",

    "rescue.staged-wrong-file.phrase": "मैंने गलती से एक फ़ाइल stage कर दी",
    "rescue.staged-wrong-file.summary": "किसी फ़ाइल के अंदर कुछ भी बदले बिना उसे अगले commit से बाहर निकालें।",
    "rescue.staged-wrong-file.why":
        "stage करने से फ़ाइल बस अगले commit की सूची में चली जाती है। `restore --staged` उसे उस सूची से फिर हटा देता है और आपके एडिट वैसे ही छोड़ देता है। बिल्कुल नई repository में, जिसमें अभी कोई commit नहीं है, इसकी बजाय `git rm --cached secrets.txt` इस्तेमाल करें, क्योंकि वहाँ अभी कोई आख़िरी commit ही नहीं है जिससे restore किया जा सके।",
    "rescue.staged-wrong-file.terms":
        "unstage, git add undo, स्टेजिंग से हटाना, staging area, index, गलती से add, galti se add, reset HEAD file",
    "rescue.staged-wrong-file.default.1": "फ़ाइल को unstage करता है। उसमें किए आपके बदलाव बिल्कुल वैसे ही रहते हैं।",

    "rescue.deleted-a-file.phrase": "मैंने गलती से एक फ़ाइल डिलीट कर दी",
    "rescue.deleted-a-file.summary":
        "डिलीट हुई फ़ाइल Git से वापस लाएँ, चाहे आपने उसे एक मिनट पहले डिलीट किया हो या पिछले हफ़्ते किसी commit में।",
    "rescue.deleted-a-file.why":
        "अगर कोई फ़ाइल एक बार भी commit हुई है, तो Git के पास उसका हर commit किया हुआ वर्ज़न अब भी है। अगर आपने यह डिलीट अभी commit नहीं किया है, तो फ़ाइल को अपने आख़िरी commit से restore करें। अगर कर दिया है, तो वह commit ढूँढें जिसने उसे डिलीट किया और उससे ठीक पहले वाला वर्ज़न लें: `~1` का मतलब है एक commit पहले। जो फ़ाइल कभी commit ही नहीं हुई, वह कभी Git में थी ही नहीं, इसलिए Git उसे वापस नहीं ला सकता।",
    "rescue.deleted-a-file.terms":
        "फ़ाइल डिलीट हो गई, file delete ho gayi, फ़ाइल वापस लाना, file recover, restore file, गलती से rm, deleted file",
    "rescue.deleted-a-file.uncommitted.label": "अभी commit नहीं किया",
    "rescue.deleted-a-file.uncommitted.1":
        "फ़ाइल को आपके आख़िरी commit से वापस लाता है, चाहे आपने उसे `rm` से डिलीट किया हो या `git rm` से।",
    "rescue.deleted-a-file.committed.label": "डिलीट commit हो चुका है",
    "rescue.deleted-a-file.committed.1":
        "सबसे नई लाइन वह commit है जिसने फ़ाइल डिलीट की। `--` रहने दें: फ़ाइल अब मौजूद नहीं है, इसलिए Git को बताना ज़रूरी है कि यह एक पाथ है।",
    "rescue.deleted-a-file.committed.2": "फ़ाइल को वैसी ही वापस लाता है जैसी वह डिलीट होने से एक commit पहले थी।",
    "rescue.deleted-a-file.committed.3": "इसे फिर से stage करें।",
    "rescue.deleted-a-file.committed.4": "और इसे commit करके इतिहास में वापस लाएँ।",

    "rescue.merged-wrong-branch.phrase": "मैंने गलत branch merge कर दी",
    "rescue.merged-wrong-branch.summary": "ऐसा merge undo करें जो आप करना नहीं चाहते थे, push करने से पहले या बाद में।",
    "rescue.merged-wrong-branch.why":
        "merge से पहले Git सेव कर लेता है कि आपकी branch कहाँ थी, और उसे `ORIG_HEAD` नाम देता है, इसलिए उस पर reset करने से merge एक ही बार में undo हो जाता है। यह तुरंत करें: अगला reset, rebase या pull `ORIG_HEAD` को ओवरराइट कर देता है। push के बाद इसके बजाय merge commit को revert करें। एक पेच है: तब Git उस branch को merged मानता है, इसलिए अगर बाद में आप उसे सच में लाना चाहें, तो पहले revert को revert करें।",
    "rescue.merged-wrong-branch.terms":
        "merge undo, गलत merge, merge वापस लेना, गलती से merge, galat merge, revert merge, ORIG_HEAD, merge commit हटाना",
    "rescue.merged-wrong-branch.local.1":
        "आपकी branch को merge से पहले वाली जगह पर वापस रख देता है। tracked फ़ाइलों में बिना commit किए बदलाव भी रीसेट कर देता है।",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` merge commit है। `-m 1` बताता है कि कौन सा पक्ष रखना है: वह branch जिसमें आपने merge किया था।",
    "rescue.merged-wrong-branch.pushed.2": "Undo सबके साथ शेयर करें।",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "मेरे merge में conflict आ गया",
    "rescue.merge-conflict.summary":
        "दोनों branches ने एक ही लाइनें बदलीं और Git चाहता है कि आप फ़ैसला करें। चार कदमों में सुलझाएँ, या पीछे हट जाएँ।",
    "rescue.merge-conflict.why":
        "Git जो कुछ ख़ुद merge कर सकता है, कर लेता है। सिर्फ़ जहाँ दोनों पक्षों ने एक ही लाइनें बदली हैं, वहाँ वह रुकता है और दोनों वर्ज़न फ़ाइल में `<<<<<<<`, `=======` और `>>>>>>>` के बीच लिख देता है। आप चुनते हैं कि क्या रहेगा, `git add` Git को बताता है कि फ़ाइल सुलझ गई, और commit merge पूरा कर देता है। इस दौरान कुछ भी नहीं खोता, और `git merge --abort` आपको किसी भी समय शुरुआत पर वापस ले जाता है।",
    "rescue.merge-conflict.terms":
        "merge conflict, conflict कैसे सुलझाएँ, conflict markers, both modified, conflict resolve, merge फ़ेल, merge failed, merge abort",
    "rescue.merge-conflict.resolve.label": "सुलझाएँ",
    "rescue.merge-conflict.resolve.1": "conflict वाली फ़ाइलों को “both modified” के नीचे दिखाता है।",
    "rescue.merge-conflict.resolve.2":
        "उनमें से हर फ़ाइल खोलें। `<<<<<<<` और `>>>>>>>` के बीच आपको दोनों वर्ज़न दिखेंगे: जो रहना चाहिए उसे रखें और तीनों मार्कर लाइनें डिलीट करें।",
    "rescue.merge-conflict.resolve.3": "फ़ाइल को resolved मार्क करता है। conflict वाली हर फ़ाइल के लिए दोहराएँ।",
    "rescue.merge-conflict.resolve.4": "Git के तैयार किए मैसेज के साथ, एडिटर खोले बिना, merge पूरा करता है।",
    "rescue.merge-conflict.abort.label": "मुझे बाहर निकालो",
    "rescue.merge-conflict.abort.1":
        "merge रद्द करता है और सब कुछ पहले जैसा कर देता है। आपके बाकी बिना commit किए बदलाव बचे रहते हैं।",

    "rescue.rebase-conflict.phrase": "मेरा rebase conflicts में अटक गया है",
    "rescue.rebase-conflict.summary":
        "conflict की वजह से rebase बीच में रुक गया। इसे पूरा करें, या सब कुछ पहले जैसा कर दें।",
    "rescue.rebase-conflict.why":
        "rebase आपके commits को एक-एक करके दूसरी branch के ऊपर दोबारा चलाता है, और conflict वाले हर commit पर रुकता है। इसीलिए आपको शायद एक से ज़्यादा बार resolve, add और continue करना पड़े। ध्यान रखें: rebase के दौरान पक्ष merge के मुक़ाबले उलटे होते हैं। `HEAD` वह branch है जिस पर आप rebase कर रहे हैं, और आपका अपना बदलाव दूसरा पक्ष है। जब तक आख़िरी commit लागू न हो जाए, `git rebase --abort` हमेशा उपलब्ध है।",
    "rescue.rebase-conflict.terms":
        "rebase अटक गया, rebase stuck, could not apply, rebase continue, rebase abort, rebase में conflict, interactive rebase conflict, rebase se bahar kaise nikle",
    "rescue.rebase-conflict.resolve.label": "सुलझाएँ",
    "rescue.rebase-conflict.resolve.1":
        "conflict वाली फ़ाइलें ठीक करें। ध्यान दें: rebase में `HEAD` वाला पक्ष वह branch है जिस पर आप rebase कर रहे हैं, और आपका commit दूसरा पक्ष है।",
    "rescue.rebase-conflict.resolve.2": "फ़ाइल को resolved मार्क करता है।",
    "rescue.rebase-conflict.resolve.3":
        "बाकी commits के साथ आगे बढ़ता है। अगर मैसेज के लिए एडिटर खुले, तो सेव करके बंद करें। conflict वाले हर commit के लिए दोहराएँ।",
    "rescue.rebase-conflict.abort.label": "मुझे बाहर निकालो",
    "rescue.rebase-conflict.abort.1": "आपकी branch ठीक वहीं लौट जाती है जहाँ वह rebase से पहले थी।",

    "rescue.local-changes-would-be-overwritten.phrase": "मेरे लोकल बदलावों की वजह से branch switch नहीं हो रही",
    "rescue.local-changes-would-be-overwritten.summary":
        "जब तक आपका बिना commit किया काम खो सकता है, Git switch नहीं करेगा। उसे अलग रखें, switch करें, और बाद में वापस ले आएँ।",
    "rescue.local-changes-would-be-overwritten.why":
        "branch बदलने पर आपकी फ़ाइलें दोबारा लिखी जाती हैं, और Git ऐसा करने से मना कर देता है जब इससे ऐसे एडिट नष्ट हो जाएँ जो कहीं और मौजूद नहीं हैं। `git stash` उन एडिट को एक शेल्फ़ पर रख देता है और वर्किंग ट्री साफ़ छोड़ देता है। सादा `git stash` सिर्फ़ tracked फ़ाइलें लेता है: अगर Git इसके बजाय untracked फ़ाइलों की शिकायत करे, तो `git stash -u` इस्तेमाल करें। किसी दूसरी branch पर pop करने से conflict हो सकता है; तब Git stash को रखे रहता है, इसलिए कुछ नहीं खोता।",
    "rescue.local-changes-would-be-overwritten.terms":
        "would be overwritten, branch switch नहीं हो रही, branch change nahi ho rahi, checkout error, stash, बदलाव अलग रखना, uncommitted changes, बिना commit किए बदलाव",
    "rescue.local-changes-would-be-overwritten.default.1":
        "आपके बिना commit किए बदलावों को एक शेल्फ़ पर रख देता है। वर्किंग ट्री अब साफ़ है।",
    "rescue.local-changes-would-be-overwritten.default.2": "अब switch हो जाएगा।",
    "rescue.local-changes-would-be-overwritten.default.3": "बाद में, अपनी branch पर वापस आकर …",
    "rescue.local-changes-would-be-overwritten.default.4": "… बदलावों को शेल्फ़ से फिर उतार लें।",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "मैं “detached HEAD” स्थिति में हूँ",
    "rescue.detached-head.summary":
        "HEAD किसी branch की बजाय एक commit की ओर इशारा कर रहा है। जो किया उसे नई branch पर रखें, या बस वापस जाएँ।",
    "rescue.detached-head.why":
        "आम तौर पर HEAD एक branch की ओर इशारा करता है, और हर नया commit उस branch को आगे बढ़ाता है। किसी commit को सीधे checkout करने के बाद HEAD ख़ुद उस commit की ओर इशारा करता है: आप किसी branch पर नहीं हैं। आप इधर-उधर देख सकते हैं और commit भी कर सकते हैं, लेकिन वहाँ से हटते ही उन commits को कोई चीज़ थामे नहीं रहती। branch बनाने से उन्हें एक नाम मिल जाता है जो उन्हें थामे रखता है।",
    "rescue.detached-head.terms":
        "detached HEAD, detached, किसी branch पर नहीं, HEAD detached at, commit checkout किया, headless, branch गायब",
    "rescue.detached-head.keep.label": "जो किया उसे रखें",
    "rescue.detached-head.keep.1":
        "आप जहाँ हैं वहीं branch बनाता है। detached रहते हुए आपने जो भी commit किया, वह अब उस पर सुरक्षित है।",
    "rescue.detached-head.leave.label": "बस वापस जाएँ",
    "rescue.detached-head.leave.1":
        "वापस main पर। Git पीछे छूटे commits के बारे में चेतावनी देता है और उनका हैश दिखाता है, ताकि आप उन्हें अब भी `git branch <name> <hash>` से बचा सकें।",

    "rescue.branch-behind-main.phrase": "मुझे अपनी feature branch में main के नए commits चाहिए",
    "rescue.branch-behind-main.summary":
        "आपके काम करते-करते main आगे बढ़ गई। उसके नए commits rebase या merge से अपनी branch में लाएँ।",
    "rescue.branch-behind-main.why":
        "दोनों तरीकों के अंत में आपकी branch में main का सब कुछ होता है। rebase आपके commits को सबसे नई main के ऊपर दोबारा चलाता है, जिससे इतिहास सीधा रहता है लेकिन नए commits बनते हैं, इसलिए जो branch आप पहले push कर चुके हैं उसके लिए force push चाहिए। merge एक merge commit जोड़ता है और कुछ भी दोबारा नहीं लिखता, जो तब सुरक्षित विकल्प है जब दूसरे लोग भी उसी branch पर काम करते हैं।",
    "rescue.branch-behind-main.terms":
        "branch update, main से sync, main से पीछे, out of date, latest main, rebase onto main, main को branch में merge, branch purani ho gayi",
    "rescue.branch-behind-main.rebase.label": "Rebase से",
    "rescue.branch-behind-main.rebase.1": "पक्का करें कि आप अपनी feature branch पर हैं।",
    "rescue.branch-behind-main.rebase.2": "आपकी फ़ाइलें बदले बिना रिमोट से सबसे नए commits ले आता है।",
    "rescue.branch-behind-main.rebase.3":
        "आपके commits को सबसे नई main के ऊपर दोबारा चलाता है। conflicts? rebase conflicts वाली गाइड देखें।",
    "rescue.branch-behind-main.rebase.4":
        "सिर्फ़ तब, जब आप branch पहले push कर चुके हों। यहाँ Git के pull करने वाले सुझाव को नज़रअंदाज़ करें: वह पुरानी कॉपियाँ फिर से मिला देगा। अगर इस बीच टीम के किसी साथी ने इस branch पर push किया हो, तो `--force-if-includes` फिर भी रोक देता है।",
    "rescue.branch-behind-main.merge.label": "Merge से",
    "rescue.branch-behind-main.merge.1": "पक्का करें कि आप अपनी feature branch पर हैं।",
    "rescue.branch-behind-main.merge.2": "आपकी फ़ाइलें बदले बिना रिमोट से सबसे नए commits ले आता है।",
    "rescue.branch-behind-main.merge.3":
        "main के नए commits को एक merge commit के साथ आपकी branch में merge करता है। shared branches पर सुरक्षित।",

    "rescue.wrong-branch-name.phrase": "मैंने अपनी branch का गलत नाम रख दिया",
    "rescue.wrong-branch-name.summary":
        "branch का नाम लोकल रूप से बदलें, और अगर आप उसे push कर चुके हैं तो रिमोट पर भी।",
    "rescue.wrong-branch-name.why":
        "नाम बदलने से सिर्फ़ लेबल बदलता है। commits और इतिहास वही रहते हैं। रिमोट पर नाम बदलने जैसा कुछ नहीं होता, इसलिए आप नया नाम push करते हैं और पुराना डिलीट करते हैं। `-u` ज़रूरी है: नाम बदलने के बाद भी branch पुराने रिमोट नाम को track करती है, और सादा `git push` तब तक मना करेगा जब तक आप उसे नए नाम की ओर न मोड़ें।",
    "rescue.wrong-branch-name.terms":
        "branch rename, branch का नाम बदलना, branch naam badalna, branch नाम में typo, गलत branch नाम, branch -m, rename remote branch",
    "rescue.wrong-branch-name.local.1":
        "जिस branch पर आप हैं, उसका नाम बदलता है। किसी दूसरी branch के लिए: `git branch -m old-name new-name`।",
    "rescue.wrong-branch-name.pushed.1": "पहले लोकल रूप से नाम बदलें।",
    "rescue.wrong-branch-name.pushed.2":
        "नया नाम push करता है और उसे upstream बना देता है, ताकि सादा `git push` फिर से काम करे।",
    "rescue.wrong-branch-name.pushed.3":
        "रिमोट पर पुराना नाम डिलीट करता है। GitHub पर इससे उस branch से खुले pull requests बंद हो जाते हैं, इसलिए अगर कोई PR खुला है तो branch का नाम GitHub पर ही बदलें।",

    "rescue.tagged-wrong-commit.phrase": "मैंने गलत commit पर टैग लगा दिया",
    "rescue.tagged-wrong-commit.summary": "टैग को सही commit पर ले जाएँ, लोकल रूप से भी और रिमोट पर भी।",
    "rescue.tagged-wrong-commit.why":
        'टैग अपनी जगह पर टिके रहने के लिए होते हैं, इसलिए Git चुपचाप किसी टैग को नहीं हिलाता। आप उसे डिलीट करके फिर से बनाते हैं। क्या पुराना टैग annotated था, यानी मैसेज के साथ? उसे `git tag -a v1.0 a1b2c3d -m "Release 1.0"` से फिर से बनाएँ। जिन साथियों ने पुराना टैग पहले ही fetch कर लिया है, उनके पास वह तब तक रहेगा जब तक वे `git fetch --tags --force` न चलाएँ।',
    "rescue.tagged-wrong-commit.terms":
        "गलत टैग, टैग हटाना, tag move, retag, release tag, tag delete, tag already exists, tag badalna",
    "rescue.tagged-wrong-commit.local.1": "टैग डिलीट करता है। Git दिखाता है कि वह किस commit की ओर इशारा करता था।",
    "rescue.tagged-wrong-commit.local.2": "टैग फिर से बनाता है, सही commit पर।",
    "rescue.tagged-wrong-commit.pushed.1": "टैग को लोकल रूप से डिलीट करता है।",
    "rescue.tagged-wrong-commit.pushed.2": "उसे सही commit पर फिर से बनाता है।",
    "rescue.tagged-wrong-commit.pushed.3": "रिमोट पर पुराना टैग डिलीट करता है।",
    "rescue.tagged-wrong-commit.pushed.4": "सुधरा हुआ टैग push करता है।",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "मेरा push reject हो गया",
    "rescue.push-rejected.summary":
        "किसी ने आपसे पहले push कर दिया। अपने commits उनके commits के ऊपर रखें और फिर से push करें, बिना force के।",
    "rescue.push-rejected.why":
        "Git सिर्फ़ वही push स्वीकार करता है जो रिमोट पर पहले से मौजूद चीज़ों के ऊपर बनता है। किसी साथी के नए commits आपकी branch में नहीं हैं, इसलिए आपका push उन्हें मिटा देता, और Git मना कर देता है। `pull --rebase` उनके commits ले आता है और आपके commits उनके ऊपर दोबारा चलाता है, जिसके बाद आपका push बस एक सीधा कदम आगे है। बिना commit किए बदलाव हैं? `--autostash` जोड़ें।",
    "rescue.push-rejected.warning":
        "क्या मैसेज में non-fast-forward लिखा है, और वह भी ठीक तब जब आपने पहले से push किए commits को amend या rebase किया है? तब pull करने से आपका दोबारा लिखा इतिहास उलट जाएगा। इसके बजाय अपनी branch पर `git push --force-with-lease` इस्तेमाल करें।",
    "rescue.push-rejected.terms":
        "push rejected, push reject, push नहीं हो रहा, push nahi ho raha, failed to push, fetch first, remote contains work, non-fast-forward",
    "rescue.push-rejected.default.1":
        "आपके साथियों के commits ले आता है और आपके commits उनके ऊपर रखता है। conflicts? उन्हें वैसे ही सुलझाएँ जैसे rebase में सुलझाते हैं।",
    "rescue.push-rejected.default.2": "अब push हो जाएगा।",

    "rescue.no-upstream-branch.phrase": "मेरा push नहीं हो रहा: “has no upstream branch”",
    "rescue.no-upstream-branch.summary":
        "आपकी नई branch अभी रिमोट पर मौजूद नहीं है। -u के साथ एक push उसे बनाता है और दोनों को जोड़ देता है।",
    "rescue.no-upstream-branch.why":
        "नई लोकल branch का रिमोट पर कोई जोड़ीदार नहीं होता, इसलिए सादे `git push` को पता नहीं कि कहाँ जाना है। `-u` (`--set-upstream` का छोटा रूप) branch को push करता है और यह जोड़ी याद रखता है, जिसके बाद push और pull बिना arguments के काम करते हैं। Git 2.37 से आप इसे अपने आप होने वाला बना सकते हैं: `git config --global push.autoSetupRemote true`।",
    "rescue.no-upstream-branch.terms":
        "no upstream, set upstream, upstream set karna, upstream branch नहीं है, पहला push, नई branch push, push -u, tracking branch",
    "rescue.no-upstream-branch.default.1":
        "branch को push करता है और `origin/feature/login` को उसका upstream बना देता है। अब से सादा `git push` और `git pull` बस काम करेंगे।",

    "rescue.pull-divergent-branches.phrase": "मेरा pull नहीं हो रहा: “You have divergent branches”",
    "rescue.pull-divergent-branches.summary":
        "आपके और रिमोट दोनों के पास नए commits हैं, और Git जानना चाहता है कि उन्हें कैसे मिलाए। एक बार चुन लें, और यह मैसेज चला जाएगा।",
    "rescue.pull-divergent-branches.why":
        "जब दोनों तरफ़ काम आगे बढ़ गया हो, तो pull उन्हें merge कर सकता है या आपके commits को ऊपर दोबारा चला सकता है। Git के नए वर्ज़न चुपचाप इनमें से कोई एक नहीं चुनते, बल्कि आपसे पूछते हैं। rebase से इतिहास एक सीधी लाइन रहता है; merge से हर commit बिल्कुल वैसा ही रहता है जैसा था। दोनों ठीक हैं, ज़रूरी बात यह है कि आप सोच-समझकर चुनें।",
    "rescue.pull-divergent-branches.terms":
        "divergent branches, how to reconcile, pull नहीं हो रहा, pull nahi ho raha, pull rebase, pull merge, pull.rebase, fast-forward only",
    "rescue.pull-divergent-branches.default.1":
        "आपके लोकल commits को रिमोट वाले commits के ऊपर दोबारा चलाता है: सीधा इतिहास, कोई merge commit नहीं।",
    "rescue.pull-divergent-branches.default.2":
        "वैकल्पिक: इसे डिफ़ॉल्ट बना दें और यह मैसेज फिर कभी न देखें। merge पसंद है? `true` की जगह `false` इस्तेमाल करें।",

    "rescue.unrelated-histories.phrase": "मुझे “refusing to merge unrelated histories” मिल रहा है",
    "rescue.unrelated-histories.summary":
        "आपकी लोकल repository और रिमोट अलग-अलग शुरू हुए, आम तौर पर GitHub पर बनाई गई README की वजह से। उन्हें एक बार जोड़ दें।",
    "rescue.unrelated-histories.why":
        "दोनों इतिहासों में कोई साझा commit नहीं है, इसलिए Git डिफ़ॉल्ट रूप से उन्हें merge करने से मना करता है, ताकि आप गलती से दो अलग-अलग प्रोजेक्ट न मिला दें। जब वे सच में एक ही प्रोजेक्ट हैं, तो यह flag एक बार merge की अनुमति देता है। अगर दोनों तरफ़ एक ही नाम की फ़ाइल है, जैसे README.md, तो उस conflict को किसी भी दूसरे conflict की तरह सुलझाएँ।",
    "rescue.unrelated-histories.terms":
        "unrelated histories, allow-unrelated-histories, refusing to merge, नई repository, पहला push, README, GitHub पर repo बनाया, merge मना कर रहा",
    "rescue.unrelated-histories.default.1":
        "रिमोट का इतिहास, जो अक्सर बस एक README होता है, आपके इतिहास में merge करता है। `--no-rebase` इसे merge ही बनाता है, चाहे pull कैसे भी कॉन्फ़िगर हो।",
    "rescue.unrelated-histories.default.2": "जुड़ा हुआ इतिहास push करता है और main को origin/main से जोड़ता है।",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "मुझे नहीं पता कि किस commit ने app तोड़ दिया",
    "rescue.find-breaking-commit.summary":
        "binary search से Git को दोषी commit ढूँढने दें: सैकड़ों commits में भी बस गिनती के टेस्ट।",
    "rescue.find-breaking-commit.why":
        "bisect हर जवाब के साथ संदिग्ध दायरे को आधा कर देता है। 100 commits की दूरी वाले एक अच्छे और एक खराब commit के बीच आपको लगभग सात बार टेस्ट करना पड़ता है। यह किसी भी टेस्ट के साथ काम करता है जिसे आप चला सकें: app खोलें, कोई स्क्रिप्ट चलाएँ। `git bisect run npm test` तो टेस्ट भी आपके लिए ख़ुद कर देता है।",
    "rescue.find-breaking-commit.terms":
        "किस commit ने तोड़ा, bug कहाँ से आया, bug kahan se aaya, bisect, regression, bug ढूँढना, binary search, first bad commit",
    "rescue.find-breaking-commit.default.1": "खोज शुरू करता है।",
    "rescue.find-breaking-commit.default.2": "आप जिस commit पर हैं, वह खराब है।",
    "rescue.find-breaking-commit.default.3":
        "इस commit पर सब ठीक चल रहा था। Git इन दोनों के बीचोबीच का एक commit checkout करता है।",
    "rescue.find-breaking-commit.default.4":
        "app टेस्ट करें, फिर `git bisect good` या `git bisect bad` से जवाब दें। तब तक दोहराएँ जब तक Git पहला खराब commit न बता दे।",
    "rescue.find-breaking-commit.default.5":
        "खोज ख़त्म करता है और आपको वहीं वापस ले जाता है जहाँ से आपने शुरू किया था।",

    "rescue.who-changed-this-line.phrase": "मुझे जानना है कि यह लाइन किसने और क्यों बदली",
    "rescue.who-changed-this-line.summary":
        "कोड की किसी भी लाइन के पीछे का commit ढूँढें, उसके author, तारीख़ और उस वजह के साथ जिसके लिए वह लिखी गई थी।",
    "rescue.who-changed-this-line.why":
        "blame हर लाइन पर उस commit का लेबल लगाता है जिसने उसे आख़िरी बार छुआ था। उस commit का मैसेज और diff आम तौर पर बता देते हैं कि क्यों। किसी लाइन के सिर्फ़ आख़िरी बदलाव नहीं, बल्कि उसके सभी बदलावों को देखने के लिए `git log -L 10,20:index.html` इस्तेमाल करें। और `-w` से blame उन commits को छोड़ देता है जिन्होंने सिर्फ़ whitespace बदला।",
    "rescue.who-changed-this-line.terms":
        "blame, किसने लिखा, kisne likha, यह लाइन किसने बदली, लाइन का इतिहास, line history, annotate, author of line",
    "rescue.who-changed-this-line.default.1": "लाइन 10 से 20 के लिए commit, author और तारीख़ दिखाता है।",
    "rescue.who-changed-this-line.default.2":
        "उस commit का मैसेज और पूरा diff दिखाता है। अगर blame ने हैश की शुरुआत में `^` दिखाया हो, तो उसे हटा दें।",
};

export default rescue;
