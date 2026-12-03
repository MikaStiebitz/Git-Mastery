// The living commit graph: explain card, canvas labels, action sheet and drag and drop.
// Sentences that explain a command live in graphExplain.ts, action labels in graphActions.ts.
const graph = {
    // Explain card
    "graph.panel.title": "क्या हुआ?",
    "graph.panel.empty":
        "कोई कमांड चलाएँ, या HEAD या किसी branch लेबल को किसी commit पर खींचें। ग्राफ़ दिखाता है कि क्या बदला और क्यों।",
    "graph.panel.beforeNote": "{command} से पहले आपकी रिपॉज़िटरी ऐसी थी।",
    "graph.panel.before": "पहले",
    "graph.panel.after": "बाद में",
    "graph.panel.viewLabel": "कमांड से पहले या बाद का ग्राफ़ दिखाएँ",
    "graph.panel.replay": "बदलाव फिर से दिखाएँ",
    "graph.panel.changes": "क्या बदला",
    "graph.panel.moreChanges": "सभी बदलाव दिखाएँ",
    "graph.panel.toggle": "समझाने वाला मोड",

    // Change chips
    "graph.chip.copyOf": "कॉपी, मूल:",
    "graph.chip.unreachable": "पहुँच से बाहर",
    "graph.chip.staged": "staged",
    "graph.chip.unstaged": "unstaged",
    "graph.chip.worktree": "बदली गई",
    "graph.chip.created": "नई",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "टकराव",

    // Canvas (screen reader names)
    "graph.canvas.label": "Commit ग्राफ़",
    "graph.canvas.commit": "Commit {label}, {sha}: {message}",
    "graph.canvas.ghostCommit": "पहुँच से बाहर commit {label}, {sha}: {message}",
    "graph.canvas.headOn": "HEAD, branch {branch} पर",
    "graph.canvas.headAt": "HEAD, {commit} पर detached",
    "graph.canvas.branch": "Branch {name}, {commit} पर",
    "graph.canvas.tag": "टैग {name}, {commit} पर",
    "graph.canvas.remote": "रिमोट branch {name}, {commit} पर",
    "graph.canvas.wasHere": "{name} की पिछली जगह",
    "graph.canvas.copyOf": "{label} की कॉपी",
    "graph.canvas.new": "नया",

    // The working directory node above HEAD: the next commit once something is staged
    "graph.draft.title": "अगला commit",
    "graph.draft.detail.one": "1 फ़ाइल staged",
    "graph.draft.detail.other": "{count} फ़ाइलें staged",
    "graph.work.title": "वर्किंग डायरेक्टरी",
    "graph.work.detail.one": "1 फ़ाइल बदली, अभी staged नहीं",
    "graph.work.detail.other": "{count} फ़ाइलें बदलीं, अभी staged नहीं",
    "graph.work.detailNew.one": "1 नई फ़ाइल, अभी staged नहीं",
    "graph.work.detailNew.other": "{count} नई फ़ाइलें, अभी staged नहीं",
    "graph.work.alsoChanged.one": "+1 और बदली हुई फ़ाइल",
    "graph.work.alsoChanged.other": "+{count} और बदली हुई फ़ाइलें",
    "graph.work.conflicted.one": "1 फ़ाइल में टकराव",
    "graph.work.conflicted.other": "{count} फ़ाइलों में टकराव",
    "graph.work.state.staged": "staged",
    "graph.work.state.changed": "बदली गई",
    "graph.work.state.new": "नई",
    "graph.work.state.conflict": "टकराव",

    // What the working directory, HEAD and the empty graph offer (workActions.ts)
    "graph.work.init.label": "यहाँ एक रिपॉज़िटरी बनाएँ",
    "graph.work.init.hint":
        "इस फ़ोल्डर को Git रिपॉज़िटरी बना देता है। इसका इतिहास खाली शुरू होता है और पहले commit का इंतज़ार करता है।",
    "graph.work.clone.label": "रिपॉज़िटरी clone करें",
    "graph.work.clone.hint": "पूरे प्रोजेक्ट को उसके इतिहास समेत एक नए फ़ोल्डर {name} में कॉपी करता है।",
    "graph.work.cd.label": "{name} में जाएँ",
    "graph.work.cd.hint":
        "Git कमांड किसी रिपॉज़िटरी के अंदर काम करती हैं: जिस फ़ोल्डर को आपने clone किया है, उसमें जाएँ।",
    "graph.work.status.label": "स्टेटस देखें",
    "graph.work.status.hint":
        "आपकी branch दिखाता है और बताता है कि कौन-सी फ़ाइलें staged, बदली हुई या नई हैं। कुछ नहीं बदलता।",
    "graph.work.log.label": "इतिहास दिखाएँ",
    "graph.work.log.hint": "वे commits दिखाता है जिन तक HEAD पहुँच सकता है, सबसे नया पहले, हर commit एक लाइन में।",
    "graph.work.touch.label": "नई फ़ाइल बनाएँ",
    "graph.work.touch.hint":
        "आपकी वर्किंग डायरेक्टरी में एक खाली फ़ाइल आ जाती है। जब तक आप उसे stage नहीं करते, Git उसे untracked कहता है।",
    "graph.work.add.label": "{file} को stage करें",
    "graph.work.add.hint": "{file} को उसकी मौजूदा हालत में स्टेजिंग एरिया में रखता है: वह अगले commit में जाएगी।",
    "graph.work.addAll.label": "सभी बदलाव stage करें",
    "graph.work.addAll.hint": "सभी {count} बदली हुई फ़ाइलों को एक साथ स्टेजिंग एरिया में रखता है।",
    "graph.work.commit.label": "staged बदलाव commit करें",
    "graph.work.commit.hint":
        "मैसेज बॉक्स खोलता है, फिर {branch} पर एक नया commit सहेजता है। Branch आगे बढ़कर उस commit तक आ जाती है।",
    "graph.work.commit.hintFirst":
        "मैसेज बॉक्स खोलता है, फिर आपका सबसे पहला commit सहेजता है। Branch {branch} वहीं से शुरू होती है।",
    "graph.work.commit.hintDetached":
        "मैसेज बॉक्स खोलता है, फिर HEAD के बाद एक नया commit सहेजता है। कोई branch साथ नहीं बढ़ती: HEAD detached है।",
    "graph.work.commit.hintMerge":
        "मैसेज बॉक्स खोलता है और merge पूरा करता है: दो पैरेंट वाला एक merge commit {branch} पर आ जाता है।",
    "graph.work.addPatch.label": "फ़ाइल के कुछ हिस्से stage करें",
    "graph.work.addPatch.hint": "हंक पिकर खोलता है: हिस्सा दर हिस्सा चुनें कि कौन-से बदलाव अगले commit में जाएँ।",
    "graph.work.mergetool.label": "टकराव सुलझाएँ",
    "graph.work.mergetool.hint":
        "टकराव वाली हर फ़ाइल के लिए टकराव एडिटर खोलता है। फ़ाइल सहेजने पर वह सुलझी हुई मानी जाती है और stage हो जाती है।",
    "graph.work.continueRebase.label": "Rebase जारी रखें",
    "graph.work.continueRebase.hint":
        "सुलझाया हुआ commit सहेजता है और अगला commit दोबारा लगाता है। अगर फिर कोई टकराव आया, तो Git फिर से रुक जाएगा।",
    "graph.work.continueCherryPick.label": "Cherry-pick पूरा करें",
    "graph.work.continueCherryPick.hint": "कॉपी किए गए commit को आपके सुलझाए हुए बदलावों के साथ {branch} पर सहेजता है।",
    "graph.work.continueRevert.label": "Revert पूरा करें",
    "graph.work.continueRevert.hint":
        "बदलाव उलटने वाले commit को आपके सुलझाए हुए बदलावों के साथ {branch} पर सहेजता है।",
    "graph.work.abortMerge.label": "Merge रद्द करें",
    "graph.work.abortMerge.hint":
        "Merge रोक देता है और branch, स्टेजिंग एरिया और आपकी फ़ाइलों को पहले जैसा कर देता है।",
    "graph.work.abortRebase.label": "Rebase रद्द करें",
    "graph.work.abortRebase.hint": "Rebase रोक देता है: branch वहीं लौट जाती है जहाँ वह rebase शुरू होने से पहले थी।",
    "graph.work.abortCherryPick.label": "Cherry-pick रद्द करें",
    "graph.work.abortCherryPick.hint": "Commit की कॉपी बनाना रोक देता है और सब कुछ पहले जैसा कर देता है।",
    "graph.work.abortRevert.label": "Revert रद्द करें",
    "graph.work.abortRevert.hint": "Revert रोक देता है और सब कुछ पहले जैसा कर देता है।",
    "graph.work.diff.label": "देखें कि क्या बदला",
    "graph.work.diff.hint": "वे बदलाव लाइन दर लाइन दिखाता है जो अभी staged नहीं हैं।",
    "graph.work.diffStaged.label": "देखें कि क्या staged है",
    "graph.work.diffStaged.hint": "वे बदलाव दिखाता है जो अगले commit में जाएँगे।",
    "graph.work.unstage.label": "{file} को unstage करें",
    "graph.work.unstage.hint": "{file} को अगले commit से बाहर निकालता है। आपके बदलाव फ़ाइल में बने रहते हैं।",
    "graph.work.discard.label": "{file} के बदलाव मिटाएँ",
    "graph.work.discard.hint":
        "{file} का आख़िरी सहेजा हुआ वर्शन वापस लाता है। जो बदलाव staged नहीं हैं, वे हमेशा के लिए चले जाते हैं।",
    "graph.start.title": "यहाँ से आज़माएँ",

    // Action sheet
    "graph.menu.close": "बंद करें",
    "graph.menu.empty": "अभी यहाँ करने को कुछ नहीं है।",
    "graph.menu.confirm": "चलाने के लिए फिर से दबाएँ",
    "graph.menu.danger": "इतिहास बदलता है",
    "graph.menu.run": "चलाएँ",
    "graph.menu.branchName": "branch का नाम",
    "graph.menu.tagName": "टैग का नाम",
    "graph.menu.branchNamePlaceholder": "जैसे feature-login",
    "graph.menu.tagNamePlaceholder": "जैसे v1.0",
    "graph.menu.fileName": "फ़ाइल का नाम",
    "graph.menu.fileNamePlaceholder": "जैसे notes.txt",
    "graph.menu.name.invalid": "Git इस नाम की अनुमति नहीं देता।",
    "graph.menu.name.taken": "यह नाम पहले से मौजूद है।",
    "graph.menu.name.invalidFile": "अक्षर, अंक, डॉट और डैश इस्तेमाल करें, और फ़ोल्डर के लिए /।",
    "graph.menu.name.takenFile": "इस नाम की फ़ाइल पहले से मौजूद है।",
    "graph.menu.locked": "इस सेशन में ग्राफ़ के एक्शन बंद हैं। कमांड टर्मिनल में टाइप करें।",
    "graph.menu.mergeCommit": "Merge",
    "graph.menu.branchAt": "{commit} की ओर इशारा करती है।",
    "graph.menu.branchCurrent": "{commit} की ओर इशारा करती है। आप इसी branch पर हैं।",
    "graph.menu.headOn": "आप {branch} पर हैं।",
    "graph.menu.headDetached": "{commit} पर detached: commit करने पर कोई branch आगे नहीं बढ़ती।",
    "graph.menu.dropHint": "छोड़ने पर क्या हो?",

    // Drag and drop
    "graph.drag.hint": "इसे किसी commit या branch पर छोड़ें",
    "graph.drag.notHere": "यहाँ करने को कुछ नहीं",
    "graph.drag.choices.one": "1 विकल्प: चुनने के लिए छोड़ें",
    "graph.drag.choices.other": "{count} विकल्प: चुनने के लिए छोड़ें",

    // Around the canvas
    "graph.toolbar.commits.one": "1 commit",
    "graph.toolbar.commits.other": "{count} commits",
    "graph.hint":
        "विकल्पों के लिए किसी commit, लेबल या अपने बदलावों पर टैप करें। HEAD या किसी branch को किसी commit पर खींचकर वहाँ ले जाएँ।",
    "graph.hintLocked":
        "कोई commit या लेबल क्या है, यह देखने के लिए उस पर टैप करें। इस सेशन में ग्राफ़ के एक्शन बंद हैं।",
    "graph.tabNews": "ग्राफ़ में दिखाने के लिए एक नया बदलाव है",
    "graph.emptyCommitHint": "एक फ़ाइल बनाएँ और git add से उसे stage करें: आपका अगला commit यहाँ दिखेगा।",
    "graph.canvas.branchUnborn": "Branch {name}, अभी कोई commit नहीं",
    "graph.work.state.removed": "हटाना staged",
    "graph.work.commit.labelMerge": "Merge पूरा करें",
    "graph.work.continueRebase.hintNothing":
        "कुछ भी staged नहीं है, इसलिए यहाँ कोई नया commit नहीं बनता। Git rebase के बाक़ी हिस्से के साथ आगे बढ़ता है।",
    "graph.work.skipCherryPick.label": "यह cherry-pick छोड़ें",
    "graph.work.skipCherryPick.hint":
        "कॉपी करने को कुछ नहीं बचा, इसलिए Git यह commit छोड़ देता है और अगला (अगर हो) शुरू करता है।",
    "graph.work.skipRevert.label": "यह revert छोड़ें",
    "graph.work.skipRevert.hint":
        "पलटने को कुछ नहीं बचा, इसलिए Git यह commit छोड़ देता है और अगला (अगर हो) शुरू करता है।",
    "graph.work.unstage.hintRemoved": "अगला commit अब {file} को नहीं हटाएगा। फ़ाइल डिस्क पर हटी हुई ही रहती है।",
    "graph.work.unstage.hintTracked": "अगला commit {file} को हटाने की जगह रखेगा। डिस्क की फ़ाइल जैसी है वैसी रहती है।",
    "graph.menu.dangerEdits": "बिना staged किए बदलाव खो जाते हैं",
    "graph.menu.armed": "{action}: चलाने के लिए फिर से दबाएँ।",
    "graph.menu.disarmed": "{action} नहीं चलाया गया।",
};

export default graph;
