/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain = {
    "graph.explain.failed": "{command} से काम नहीं बना, इसलिए कुछ नहीं बदला। टर्मिनल बताता है कि क्यों।",
    "graph.explain.init":
        "आपने एक खाली रिपॉज़िटरी बनाई: HEAD पहले से {branch} की ओर इशारा करता है, जो आपके पहले commit के साथ बनेगी।",
    "graph.explain.clone.one":
        "आपने रिपॉज़िटरी को उसके {count} commit के साथ clone किया: आप {branch} पर काम करते हैं, और {remote} याद रखती है कि रिमोट कहाँ तक पहुँचा है।",
    "graph.explain.clone.other":
        "आपने रिपॉज़िटरी को उसके सभी {count} commits के साथ clone किया: आप {branch} पर काम करते हैं, और {remote} याद रखती है कि रिमोट कहाँ तक पहुँचा है।",

    // Conflicts: Git stopped and waits for you.
    "graph.explain.conflict.merge.one":
        "{file} में merge टकराव: Git ने merge रोक दिया है। फ़ाइल ठीक करें, उसे stage करें, फिर {command} से merge पूरा करें।",
    "graph.explain.conflict.merge.other":
        "{count} फ़ाइलों में merge टकराव: Git ने merge रोक दिया है। उन्हें ठीक करें, stage करें, फिर {command} से merge पूरा करें।",
    "graph.explain.conflict.rebase.one":
        "{file} में टकराव की वजह से rebase रुक गया: फ़ाइल ठीक करें, उसे stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.rebase.other":
        "{count} फ़ाइलों में टकराव की वजह से rebase रुक गया: उन्हें ठीक करें, stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.cherryPick.one":
        "{file} में टकराव की वजह से cherry-pick रुक गया: फ़ाइल ठीक करें, उसे stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.cherryPick.other":
        "{count} फ़ाइलों में टकराव की वजह से cherry-pick रुक गया: उन्हें ठीक करें, stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.revert.one":
        "{file} में टकराव की वजह से revert रुक गया: फ़ाइल ठीक करें, उसे stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.revert.other":
        "{count} फ़ाइलों में टकराव की वजह से revert रुक गया: उन्हें ठीक करें, stage करें, फिर {command} से आगे बढ़ें।",
    "graph.explain.conflict.stash.one":
        "Stash लागू करते समय {file} में टकराव: फ़ाइल ठीक करें और उसे stage करें। Stash एंट्री बची हुई है, इसलिए कुछ भी नहीं खोया।",
    "graph.explain.conflict.stash.other":
        "Stash लागू करते समय {count} फ़ाइलों में टकराव: उन्हें ठीक करें और stage करें। Stash एंट्री बची हुई है, इसलिए कुछ भी नहीं खोया।",
    "graph.explain.conflict.one":
        "{file} में टकराव: फ़ाइल ठीक करें, फिर टकराव को सुलझा हुआ चिह्नित करने के लिए उसे stage करें।",
    "graph.explain.conflict.other":
        "{count} फ़ाइलों में टकराव: उन्हें ठीक करें, फिर टकरावों को सुलझा हुआ चिह्नित करने के लिए उन्हें stage करें।",

    // Operations that started or ended.
    "graph.explain.rebaseTodo":
        "इंटरैक्टिव rebase शुरू हुआ: todo सूची में हर commit के लिए pick, reword, edit, squash, fixup या drop चुनें, फिर सहेजें।",
    "graph.explain.abort.merge": "Merge रद्द हुआ: {branch} और आपकी फ़ाइलें वैसी ही हैं जैसी merge से पहले थीं।",
    "graph.explain.abort.rebase": "Rebase रद्द हुआ: {branch} वापस {commit} पर है, जैसे rebase कभी हुआ ही नहीं।",
    "graph.explain.abort.cherryPick":
        "Cherry-pick रद्द हुआ: {branch} वापस {commit} पर है, जैसे आपने इसे कभी शुरू ही नहीं किया।",
    "graph.explain.abort.revert": "Revert रद्द हुआ: {branch} वापस {commit} पर है, जैसे आपने इसे कभी शुरू ही नहीं किया।",
    "graph.explain.abort.bisect": "Bisect ख़त्म हुआ: HEAD वापस {commit} पर है, ठीक वहीं जहाँ से आपने शुरू किया था।",
    "graph.explain.abort.quit":
        "Git ने अधूरा ऑपरेशन भुला दिया, लेकिन HEAD, आपकी branches और आपकी फ़ाइलों को ठीक वहीं छोड़ दिया जहाँ वे हैं।",
    "graph.explain.abort.skip":
        "वह commit छोड़ दिया गया: Git ने उसके बदलाव शामिल नहीं किए और काम पूरा किया, बाकी सब वैसा ही है।",
    "graph.explain.other.bisectStart":
        "Bisect शुरू हुआ: एक सही और एक खराब commit मार्क करें, फिर Git बीच के commits checkout करता है ताकि आप उन्हें टेस्ट कर सकें।",

    // New commits.
    "graph.explain.initialCommit":
        "आपका पहला commit {commit}: branch {branch} अब बन गई है और उसकी ओर इशारा करती है, और HEAD {branch} पर है।",
    "graph.explain.commit.one": "{branch} पर नया commit {commit}: branch {from} से {to} पर आ गई, और HEAD भी साथ आया।",
    "graph.explain.commit.other": "{branch} पर {count} नए commits: branch {from} से {to} पर आ गई, और HEAD भी साथ आया।",
    "graph.explain.commit.rewritten":
        "{branch} के आख़िरी commit की जगह नया commit {commit} आ गया: branch अब {from} के बजाय उसकी ओर इशारा करती है।",
    "graph.explain.detachedCommit.one":
        "Detached HEAD पर नया commit {commit}: कोई branch इसकी ओर इशारा नहीं करती, इसलिए कहीं और जाने से पहले {command} से एक branch बनाएँ।",
    "graph.explain.detachedCommit.other":
        "Detached HEAD पर {count} नए commits: कोई branch इनकी ओर इशारा नहीं करती, इसलिए कहीं और जाने से पहले {command} से एक branch बनाएँ।",
    "graph.explain.detachedCommit.rebase":
        "Rebase रुके होने के दौरान नया commit {commit}: {command} से यह rebase हुई branch में शामिल हो जाएगा।",
    "graph.explain.amend":
        "Amend हुआ: {branch} पर {new} ने {old} की जगह ले ली। कोई commit कभी बदल नहीं सकता, इसलिए Git ने नई ID वाला एक नया commit बनाया।",
    "graph.explain.merge":
        "Merge commit {commit} {source} को {branch} में लाता है: इसके दो पैरेंट हैं, {first} और {second}।",
    "graph.explain.merge.octopus":
        "Octopus merge {commit}: इतिहास की {count} धाराएँ एक ही commit में {branch} में जुड़ गईं।",
    "graph.explain.merge.pending":
        "Merge तैयार है, पर अभी commit नहीं हुआ: merge किए गए बदलाव staged हैं, और {command} से merge पूरा होगा।",
    "graph.explain.cherryPick.one":
        "{source} cherry-pick हुआ: {branch} पर {commit} उसकी कॉपी है, जिसमें वही बदलाव हैं पर ID नई है।",
    "graph.explain.cherryPick.other":
        "{count} commits {branch} पर cherry-pick हुए: हर एक कॉपी है, जिसमें वही बदलाव हैं पर ID नई है।",
    "graph.explain.cherryPick.unknown":
        "Cherry-pick पूरा हुआ: {branch} पर {commit} चुने गए बदलावों को नई ID वाले नए commit के रूप में ले आता है।",
    "graph.explain.cherryPick.empty":
        "Cherry-pick रुक गया: {branch} में ये बदलाव पहले से हैं, इसलिए कॉपी खाली होगी। {first} से इसे छोड़ें, या {second} से इसे फिर भी रखें।",
    "graph.explain.revert.one":
        "{source} revert हुआ: नया commit {commit} उसके बदलावों को उलट देता है। इतिहास जस का तस रहता है, कुछ भी डिलीट नहीं हुआ।",
    "graph.explain.revert.other":
        "{branch} पर {count} नए commits पहले के बदलावों को उलट देते हैं। इतिहास जस का तस रहता है, कुछ भी डिलीट नहीं हुआ।",
    "graph.explain.revert.unknown":
        "{branch} पर नया commit {commit} पहले के एक commit को उलट देता है। इतिहास जस का तस रहता है, कुछ भी डिलीट नहीं हुआ।",
    "graph.explain.revert.empty":
        "Revert रुक गया: {branch} पर वे बदलाव पहले ही उलटे जा चुके हैं, इसलिए नया commit खाली होगा। {first} से इसे छोड़ें, या {second} से इसे फिर भी रखें।",
    "graph.explain.revert.pending":
        "Revert तैयार है, पर अभी commit नहीं हुआ: commit को उलटने वाले बदलाव staged हैं, और {command} उन्हें एक commit के रूप में सहेजेगा।",

    // Moving the branch you are on.
    "graph.explain.fastForward":
        "Fast-forward: {branch} बस {from} से आगे बढ़कर {to} पर आ गई। किसी नए commit की ज़रूरत नहीं पड़ी।",
    "graph.explain.rebase.one":
        "{branch} को {onto} पर rebase किया: उसका commit नई ID वाली कॉपी के रूप में दोबारा लगाया गया, मूल commit पीछे रह जाता है।",
    "graph.explain.rebase.other":
        "{branch} को {onto} पर rebase किया: उसके {count} commits नई ID वाली कॉपियों के रूप में दोबारा लगाए गए, मूल commits पीछे रह जाते हैं।",
    "graph.explain.rebase.root.one":
        "{branch} को उसकी जड़ (root) से rebase किया: उसका commit नई ID वाली कॉपी के रूप में दोबारा लगाया गया, मूल commit पीछे रह जाता है।",
    "graph.explain.rebase.root.other":
        "{branch} को उसकी जड़ (root) से rebase किया: उसके सभी {count} commits नई ID वाली कॉपियों के रूप में दोबारा लगाए गए, मूल commits पीछे रह जाते हैं।",
    "graph.explain.rebase.none":
        "Rebase पूरा हुआ: दोबारा लगाने के लिए कोई commit नहीं बचा, इसलिए {branch} अब सीधे {to} की ओर इशारा करती है।",
    "graph.explain.rebase.paused":
        "Rebase detached HEAD के साथ {commit} पर रुका है: जो बदलना है बदलें, फिर {command} से आगे बढ़ें।",
    "graph.explain.rebase.unchanged":
        "Rebase पूरा हुआ: हर commit ठीक वैसा ही रहा, इसलिए {branch} अब भी {commit} की ओर इशारा करती है और इतिहास नहीं बदला।",
    "graph.explain.reset.soft.none":
        "Soft reset: {branch} {from} से {to} पर चली गई। बीच के बदलाव staged हैं, कोई commit नहीं खोया।",
    "graph.explain.reset.soft.one":
        "Soft reset: {branch} {from} से {to} पर चली गई, बीच के बदलाव staged हैं। {count} commit अब पहुँच से बाहर है, पर reflog में वह अब भी है।",
    "graph.explain.reset.soft.other":
        "Soft reset: {branch} {from} से {to} पर चली गई, बीच के बदलाव staged हैं। {count} commits अब पहुँच से बाहर हैं, पर reflog में वे अब भी हैं।",
    "graph.explain.reset.mixed.none":
        "Reset: {branch} {from} से {to} पर चली गई। बीच के बदलाव अब भी आपकी फ़ाइलों में हैं, बस staged नहीं हैं। कोई commit नहीं खोया।",
    "graph.explain.reset.mixed.one":
        "Reset: {branch} {from} से {to} पर चली गई, बीच के बदलाव आपकी फ़ाइलों में unstaged हैं। {count} commit अब पहुँच से बाहर है, पर reflog में वह अब भी है।",
    "graph.explain.reset.mixed.other":
        "Reset: {branch} {from} से {to} पर चली गई, बीच के बदलाव आपकी फ़ाइलों में unstaged हैं। {count} commits अब पहुँच से बाहर हैं, पर reflog में वे अब भी हैं।",
    "graph.explain.reset.hard.none":
        "Hard reset: {branch} {from} से {to} पर चली गई, और आपकी फ़ाइलें अब ठीक उसी से मेल खाती हैं। कोई commit नहीं खोया।",
    "graph.explain.reset.hard.one":
        "Hard reset: {branch} {from} से {to} पर चली गई, आपकी फ़ाइलें ठीक उसी से मेल खाती हैं। {count} commit अब पहुँच से बाहर है, सिर्फ़ reflog में वह अब भी है।",
    "graph.explain.reset.hard.other":
        "Hard reset: {branch} {from} से {to} पर चली गई, आपकी फ़ाइलें ठीक उसी से मेल खाती हैं। {count} commits अब पहुँच से बाहर हैं, सिर्फ़ reflog में वे अब भी हैं।",
    "graph.explain.reset.none": "{branch} बिना नए commit के {from} से {to} पर चली गई। कोई commit नहीं खोया।",
    "graph.explain.reset.one":
        "{branch} बिना नए commit के {from} से {to} पर चली गई। {count} commit अब पहुँच से बाहर है, पर reflog में वह अब भी है।",
    "graph.explain.reset.other":
        "{branch} बिना नए commit के {from} से {to} पर चली गई। {count} commits अब पहुँच से बाहर हैं, पर reflog में वे अब भी हैं।",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "{count} commit pull हुआ: {branch} अभी मौजूद नहीं थी, इसलिए Git ने उसे {remote} के मुताबिक {to} पर बनाया।",
    "graph.explain.pull.unborn.other":
        "{count} commits pull हुए: {branch} अभी मौजूद नहीं थी, इसलिए Git ने उसे {remote} के मुताबिक {to} पर बनाया।",
    "graph.explain.pull.merge":
        "Pull हुआ: Git ने {remote} को fetch किया और नए merge commit {commit} के साथ उसे {branch} में merge किया।",
    "graph.explain.pull.ff.one":
        "{count} commit pull हुआ: Git ने {remote} को fetch किया और {branch} को {from} से {to} पर fast-forward किया।",
    "graph.explain.pull.ff.other":
        "{count} commits pull हुए: Git ने {remote} को fetch किया और {branch} को {from} से {to} पर fast-forward किया।",
    "graph.explain.pull.rebase.one":
        "Rebase के साथ pull हुआ: Git ने {remote} को fetch किया और आपका commit नई ID वाली कॉपी के रूप में उसके ऊपर दोबारा लगाया।",
    "graph.explain.pull.rebase.other":
        "Rebase के साथ pull हुआ: Git ने {remote} को fetch किया और आपके {count} commits नई ID वाली कॉपियों के रूप में उसके ऊपर दोबारा लगाए।",
    "graph.explain.pull.rebase.none":
        "Rebase के साथ pull हुआ: {remote} में आपके बदलाव पहले से थे, इसलिए {branch} अब बस {to} की ओर इशारा करती है।",
    "graph.explain.fetch.one":
        "{count} नया commit fetch हुआ: {remote} अब {to} की ओर इशारा करती है। आपकी अपनी branches नहीं हिलीं।",
    "graph.explain.fetch.other":
        "{count} नए commits fetch हुए: {remote} अब {to} की ओर इशारा करती है। आपकी अपनी branches नहीं हिलीं।",
    "graph.explain.fetch.none":
        "Fetch हुआ: {remote} अब {to} की ओर इशारा करती है, किसी नए commit की ज़रूरत नहीं पड़ी। आपकी अपनी branches नहीं हिलीं।",
    "graph.explain.fetch.pruned":
        "{remote} हट गई: वह branch अब रिमोट पर मौजूद नहीं है, इसलिए Git ने उसकी रिमोट-ट्रैकिंग branch भी हटा दी।",
    "graph.explain.push": "{branch} push हुई: अब रिमोट में आपके commits हैं, और {remote} {from} से {to} पर आ गई।",
    "graph.explain.push.new": "{branch} पहली बार push हुई: अब यह रिमोट पर है, और {remote} {to} की ओर इशारा करती है।",
    "graph.explain.push.force":
        "{branch} force-push हुई: {remote} {from} से सीधे {to} पर पहुँच गई, और रिमोट पर branch की पुरानी स्थिति ओवरराइट हो गई।",
    "graph.explain.push.delete": "रिमोट पर branch डिलीट हुई: {remote} हट गई, आपकी लोकल branches जस की तस हैं।",
    "graph.explain.push.many":
        "{count} branches push हुईं: उनकी रिमोट-ट्रैकिंग branches अब आपकी लोकल branches से मेल खाती हैं।",
    "graph.explain.other.remoteConfig":
        "आपने एक रिमोट की सेटिंग्स बदलीं, इसलिए Git ने उसकी रिमोट-ट्रैकिंग branches भी अपडेट कर दीं। रिमोट पर खुद कुछ नहीं बदला।",

    // Branches, HEAD and tags.
    "graph.explain.createSwitch":
        "{commit} पर नई branch {branch}, और आप उसी पर हैं: बस एक नया लेबल, कोई commit कॉपी नहीं हुआ।",
    "graph.explain.branchCreate":
        "{commit} पर नई branch {branch}: बस एक नया लेबल, कोई commit कॉपी नहीं हुआ। HEAD जहाँ था, वहीं रहता है।",
    "graph.explain.switch":
        "{branch} पर switch किया: HEAD अब उसकी ओर इशारा करता है, और आपकी फ़ाइलें {commit} की स्थिति दिखाती हैं।",
    "graph.explain.switch.same":
        "{branch} पर switch किया: वह उसी commit {commit} पर है, इसलिए सिर्फ़ HEAD बदला और आपकी फ़ाइलें वैसी ही रहीं।",
    "graph.explain.switch.unborn":
        "HEAD अब {branch} की ओर इशारा करता है, जिसमें अभी कोई commit नहीं है: आपका अगला commit उसे बनाएगा।",
    "graph.explain.switch.forced":
        "{branch} पर switch करके उसे {from} से {to} पर ले जाया गया: HEAD और आपकी फ़ाइलें भी साथ आईं।",
    "graph.explain.switch.lost.one":
        "{branch} पर switch किया और {commit} पीछे छूट गया: कोई branch उस तक नहीं ले जाती, इसलिए वह अब पहुँच से बाहर है। Reflog में वह अब भी है।",
    "graph.explain.switch.lost.other":
        "{branch} पर switch किया और {count} commits पीछे छूट गए: कोई branch उन तक नहीं ले जाती, इसलिए वे अब पहुँच से बाहर हैं। Reflog में वे अब भी हैं।",
    "graph.explain.detach":
        "HEAD अब {commit} पर detached है: आप किसी branch पर नहीं, एक commit पर हैं, इसलिए नए commits किसी branch का हिस्सा नहीं होंगे।",
    "graph.explain.detach.move": "HEAD {from} से {to} पर गया और अब भी detached है: उसके साथ कोई branch आगे नहीं बढ़ती।",
    "graph.explain.detach.move.lost.one":
        "HEAD {from} से {to} पर गया और {commit} पीछे छूट गया: कोई branch उस तक नहीं ले जाती, इसलिए वह अब पहुँच से बाहर है। Reflog में वह अब भी है।",
    "graph.explain.detach.move.lost.other":
        "HEAD {from} से {to} पर गया और {count} commits पीछे छूट गए: कोई branch उन तक नहीं ले जाती, इसलिए वे अब पहुँच से बाहर हैं। Reflog में वे अब भी हैं।",
    "graph.explain.detach.bisect":
        "Bisect ने आपके लिए {commit} checkout किया: इसे टेस्ट करें, फिर इसे {first} या {second} से मार्क करें।",
    "graph.explain.branchForce":
        "{branch} बिना checkout हुए {from} से {to} पर चली गई: branch बस एक लेबल है जिसे आप कहीं भी ले जा सकते हैं।",
    "graph.explain.branchForce.lost.one":
        "{branch} बिना checkout हुए {from} से {to} पर चली गई। {count} commit अब पहुँच से बाहर है, पर reflog में वह अब भी है।",
    "graph.explain.branchForce.lost.other":
        "{branch} बिना checkout हुए {from} से {to} पर चली गई। {count} commits अब पहुँच से बाहर हैं, पर reflog में वे अब भी हैं।",
    "graph.explain.branchDelete":
        "Branch {branch} डिलीट हुई: सिर्फ़ लेबल हटा है, उसके commits तक अब भी पहुँचा जा सकता है।",
    "graph.explain.branchDelete.lost.one":
        "Branch {branch} डिलीट हुई, और उसके साथ {commit} तक पहुँचने का इकलौता रास्ता भी: वह commit अब पहुँच से बाहर है।",
    "graph.explain.branchDelete.lost.other":
        "Branch {branch} डिलीट हुई: {count} commits अब पहुँच से बाहर हैं, कोई branch या टैग अब उन तक नहीं ले जाता।",
    "graph.explain.branchDelete.remote":
        "रिमोट-ट्रैकिंग branch {remote} डिलीट हुई: सिर्फ़ उस लेबल की आपकी लोकल कॉपी हटी है, रिमोट पर branch जस की तस है।",
    "graph.explain.branchRename": "{old} का नाम अब {new} है: commit वही {commit} है, सिर्फ़ लेबल बदला।",
    "graph.explain.tagCreate":
        "टैग {tag} अब {commit} को चिह्नित करता है: branch के उलट, commit करने पर यह अपनी जगह से नहीं हिलता।",
    "graph.explain.tagCreate.moved":
        "टैग {tag} अब {from} के बजाय {to} को चिह्नित करता है: टैग आम तौर पर कभी नहीं हिलते, इसलिए इसे ज़बरदस्ती करना पड़ा।",
    "graph.explain.tagDelete": "टैग {tag} डिलीट हुआ: commit {commit} खुद जस का तस है।",
    "graph.explain.tagDelete.lost.one":
        "टैग {tag} डिलीट हुआ: {commit} तक पहुँचने का यही इकलौता रास्ता था, इसलिए वह commit अब पहुँच से बाहर है।",
    "graph.explain.tagDelete.lost.other":
        "टैग {tag} डिलीट हुआ: उसके {count} commits तक और कुछ नहीं ले जाता, इसलिए वे अब पहुँच से बाहर हैं।",

    // The stash.
    "graph.explain.stashPush":
        "Stash हुआ: आपके बिना commit किए बदलाव अलग रख दिए गए और आपकी फ़ाइलें फिर से साफ़ हैं। {command} से वे वापस आ जाते हैं।",
    "graph.explain.stashPop": "Stash किए गए आपके बदलाव फ़ाइलों में वापस आ गए, और उनकी stash एंट्री हट गई।",
    "graph.explain.stashPop.apply":
        "Stash किए गए आपके बदलाव फ़ाइलों में वापस आ गए, और एंट्री stash में भी बनी रहती है।",
    "graph.explain.stashDrop.one": "एक stash एंट्री डिलीट हुई: उसके बदलाव चले गए।",
    "graph.explain.stashDrop.other": "{count} stash एंट्रियाँ डिलीट हुईं: उनके बदलाव चले गए।",

    // The staging area and the working tree.
    "graph.explain.stage.one": "{file} अब staged है: यह आपके अगले commit में जाएगी। इतिहास अभी नहीं बदला।",
    "graph.explain.stage.other": "{count} फ़ाइलें अब staged हैं: ये आपके अगले commit में जाएँगी। इतिहास अभी नहीं बदला।",
    "graph.explain.stage.removed.one":
        "{file} को हटाना staged है: आपके अगले commit में यह फ़ाइल नहीं होगी, पुराने commits में यह अब भी है।",
    "graph.explain.stage.removed.other":
        "{count} फ़ाइलों को हटाना staged है: आपके अगले commit में ये फ़ाइलें नहीं होंगी, पुराने commits में ये अब भी हैं।",
    "graph.explain.unstage.one":
        "{file} अब staged नहीं है: आपके बदलाव फ़ाइल में अब भी हैं, बस अगले commit में नहीं जाएँगे।",
    "graph.explain.unstage.other":
        "{count} फ़ाइलें अब staged नहीं हैं: आपके बदलाव फ़ाइलों में अब भी हैं, बस अगले commit में नहीं जाएँगे।",
    "graph.explain.discard.one":
        "{file} में आपके बदलाव मिटा दिए गए: वह अपने आख़िरी staged या commit किए गए वर्शन पर वापस है। ये बदलाव वापस नहीं आ सकते।",
    "graph.explain.discard.other":
        "{count} फ़ाइलों में आपके बदलाव मिटा दिए गए: वे अपने आख़िरी staged या commit किए गए वर्शन पर वापस हैं। ये बदलाव वापस नहीं आ सकते।",
    "graph.explain.worktree.one":
        "आपके वर्किंग ट्री में {file} बदली: Git इसे देखता है, पर अभी कुछ भी staged या commit नहीं हुआ।",
    "graph.explain.worktree.other":
        "आपके वर्किंग ट्री में {count} फ़ाइलें बदलीं: Git इन्हें देखता है, पर अभी कुछ भी staged या commit नहीं हुआ।",
    "graph.explain.worktree.new.one":
        "{file} आपकी वर्किंग डायरेक्टरी में एक नई फ़ाइल है: Git इसे देखता है, पर जब तक आप इसे stage नहीं करते, इसे track नहीं करता।",
    "graph.explain.worktree.new.other":
        "आपकी वर्किंग डायरेक्टरी में {count} नई फ़ाइलें हैं: Git इन्हें देखता है, पर जब तक आप इन्हें stage नहीं करते, इन्हें track नहीं करता।",
    "graph.explain.worktree.unchanged":
        "{command} से Git को दिखने वाली चीज़ें नहीं बदलीं: पहले जैसी ही फ़ाइलें बदली हुई गिनी जाती हैं, और इतिहास जस का तस है।",

    // Nothing to see, or nothing we have a sentence for.
    "graph.explain.readOnly": "{command} सिर्फ़ देखने के लिए है: इससे आपको कुछ दिखा, पर रिपॉज़िटरी में कुछ नहीं बदला।",
    "graph.explain.readOnly.noop":
        "कुछ नहीं बदला: {command} के बाद commits, branches और फ़ाइलें ठीक वैसी ही हैं जैसी पहले थीं।",
    "graph.explain.readOnly.nothing": "कुछ नहीं बदला: commits, branches और फ़ाइलें ठीक वैसी ही हैं जैसी पहले थीं।",
    "graph.explain.other": "आपकी कमांड ने रिपॉज़िटरी बदली: नीचे की सूची ठीक-ठीक दिखाती है कि क्या बदला।",
    "graph.explain.unstage.removed.one":
        "{file} अब आपके अगले commit से नहीं हटेगी। फ़ाइल डिस्क पर अब भी ग़ायब है, इसलिए अब वह बिना staged किया हुआ बदलाव गिनी जाती है।",
    "graph.explain.unstage.removed.other":
        "{count} फ़ाइलें अब आपके अगले commit से नहीं हटेंगी। वे डिस्क पर अब भी ग़ायब हैं, इसलिए अब वे बिना staged किए बदलाव गिनी जाती हैं।",
    "graph.explain.unstage.tracked.one":
        "{file} फिर से ट्रैक हो रही है: आपका अगला commit उसे हटाने की जगह रखेगा, और डिस्क की फ़ाइल नहीं बदली।",
    "graph.explain.unstage.tracked.other":
        "{count} फ़ाइलें फिर से ट्रैक हो रही हैं: आपका अगला commit उन्हें हटाने की जगह रखेगा, और डिस्क की फ़ाइलें नहीं बदलीं।",
    "graph.explain.deleted.one":
        "{file} मिटा दी गई: Git ने उसे कभी ट्रैक नहीं किया, इसलिए किसी commit में उसकी कॉपी नहीं है। इसे वापस नहीं लाया जा सकता।",
    "graph.explain.deleted.other":
        "{count} अनट्रैक्ड फ़ाइलें मिटा दी गईं: Git ने उन्हें कभी ट्रैक नहीं किया, इसलिए किसी commit में उनकी कॉपी नहीं है। इन्हें वापस नहीं लाया जा सकता।",
    "graph.explain.patch.stage":
        "{command} ने आपके चुने हुए बदलाव staged कर दिए: वे आपके अगले commit में जाएँगे। जो आपने छोड़े, वे आपकी फ़ाइलों में बिना staged किए रहते हैं।",
    "graph.explain.patch.unstage":
        "{command} ने आपके चुने हुए बदलाव staging area से बाहर निकाल दिए: वे आपकी फ़ाइलों में हैं, बस अगले commit में नहीं।",
    "graph.explain.patch.discard":
        "{command} ने आपके चुने हुए बदलाव मिटा दिए: वे आपकी फ़ाइलों से हमेशा के लिए चले गए। जो आपने छोड़े, वे अब भी वहीं हैं।",
    "graph.explain.cd":
        "अब आप {folder} में हैं: यहाँ से Git कमांड इस repository पर काम करते हैं। Commits, branches और फ़ाइलें नहीं बदलीं।",
    "graph.explain.cd.moved":
        "टर्मिनल {folder} में चला गया। Git कमांड सिर्फ़ repository के अंदर चलते हैं, और repository में कुछ नहीं बदला।",
    "graph.explain.cd.noRepo":
        "अब आप {folder} में हैं। यहाँ अभी कोई repository नहीं है: {command} ठीक यहीं एक बना देता है।",
};

export default graphExplain;
