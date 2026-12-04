/**
 * What dragging on the commit graph, or tapping a commit, a branch or HEAD, can do (gestures.ts).
 *
 * Every action runs a real command, which the menu prints under the label, so a label says what
 * the player wants ("Merge feature into main") and the hint says what happens to the repository.
 * `{placeholders}` are display-ready: branch names, `C4` commit labels, short hashes. A `.hint…`
 * variant is the hint for a special case of the same command: `Lost` when commits become
 * unreachable, `FastForward` / `UpToDate` when a merge or rebase has little or nothing to do.
 */
const graphActions = {
    // Moving HEAD
    "graph.action.switch.label": "{branch} पर switch करें",
    "graph.action.switch.hint": "HEAD {branch} पर चला जाता है, इसलिए आपका अगला commit वहीं बनेगा।",
    "graph.action.switch.hintLost":
        "HEAD {branch} पर चला जाता है। जिन commits तक सिर्फ़ detached HEAD पहुँचता है, वे पीछे छूट जाते हैं।",
    "graph.action.switch.hintMerge": "Merge का पहला कदम: {branch} पर पहुँचकर {source} को उसमें merge करें।",
    "graph.action.checkout.label": "{branch} पर switch करें",
    "graph.action.checkout.hint": "HEAD {branch} पर चला जाता है, इसलिए आपका अगला commit वहीं बनेगा।",
    "graph.action.checkout.hintLost":
        "HEAD {branch} पर चला जाता है। जिन commits तक सिर्फ़ detached HEAD पहुँचता है, वे पीछे छूट जाते हैं।",
    "graph.action.checkout.hintMerge": "Merge का पहला कदम: {branch} पर पहुँचकर {source} को उसमें merge करें।",
    "graph.action.detach.label": "HEAD को {commit} पर detach करें",
    "graph.action.detach.hint":
        "HEAD सीधे {commit} की ओर इशारा करता है: वहाँ बने नए commits किसी branch के नहीं होंगे।",
    "graph.action.detach.hintLost":
        "HEAD कूदकर {commit} पर पहुँच जाता है। जिन commits तक सिर्फ़ detached HEAD पहुँचता है, वे पीछे छूट जाते हैं।",
    "graph.action.checkout-detach.label": "HEAD को {commit} पर detach करें",
    "graph.action.checkout-detach.hint":
        "HEAD सीधे {commit} की ओर इशारा करता है: वहाँ बने नए commits किसी branch के नहीं होंगे।",
    "graph.action.checkout-detach.hintLost":
        "HEAD कूदकर {commit} पर पहुँच जाता है। जिन commits तक सिर्फ़ detached HEAD पहुँचता है, वे पीछे छूट जाते हैं।",

    // New branches
    "graph.action.switch-create.label": "Branch बनाकर उस पर जाएँ",
    "graph.action.switch-create.hint": "{commit} पर एक नई branch शुरू करता है और HEAD को उस पर ले जाता है।",
    "graph.action.checkout-create.label": "Branch बनाकर उस पर जाएँ",
    "graph.action.checkout-create.hint": "{commit} पर एक नई branch शुरू करता है और HEAD को उस पर ले जाता है।",
    "graph.action.branch-create.label": "यहाँ branch बनाएँ",
    "graph.action.branch-create.hint": "{commit} पर एक नई branch लगाता है। HEAD जहाँ है, वहीं रहता है।",

    // Bringing work together
    "graph.action.merge.label": "{source} को {current} में merge करें",
    "graph.action.merge.hint": "{current} पर दो पैरेंट वाला एक merge commit बनाता है।",
    "graph.action.merge.hintFastForward":
        "{current} में अपना कुछ नया नहीं है, इसलिए वह बस आगे बढ़कर {source} पर आ जाती है।",
    "graph.action.merge.hintUpToDate": "{current} में {source} पहले से शामिल है: Git जवाब देगा “Already up to date”।",
    "graph.action.merge-ff.label": "{branch} को यहाँ तक fast-forward करें",
    "graph.action.merge-ff.hint":
        "{branch} और आपकी फ़ाइलें आगे बढ़कर {commit} पर आ जाती हैं। किसी merge commit की ज़रूरत नहीं।",
    "graph.action.rebase.label": "{current} को {target} पर rebase करें",
    "graph.action.rebase.hint":
        "जो commits सिर्फ़ {current} में हैं, उन्हें नई कॉपियों के रूप में {target} के ऊपर दोबारा लगाता है।",
    "graph.action.rebase.hintFastForward":
        "{current} में ऐसा कुछ नहीं है जो {target} में न हो, इसलिए वह बस {target} पर चली जाती है।",
    "graph.action.rebase.hintUpToDate": "{current} पहले से {target} के ऊपर है: दोबारा लगाने के लिए कुछ नहीं है।",
    "graph.action.rebase-onto.label": "{branch} को {target} पर rebase करें",
    "graph.action.rebase-onto.hint":
        "{branch} पर switch करता है, फिर उसके अपने commits {target} के ऊपर दोबारा लगाता है।",
    "graph.action.rebase-onto.hintFastForward":
        "{branch} पर switch करता है, जिसमें ऐसा कुछ नहीं जो {target} में न हो, और उसे {target} पर ले जाता है।",
    "graph.action.rebase-onto.hintUpToDate": "{branch} पहले से {target} के ऊपर है: Git बस उस पर switch करता है।",
    "graph.action.rebase-onto.hintLost":
        "{branch} पर switch करता है और उसे {target} पर rebase करता है। जिन commits तक सिर्फ़ detached HEAD पहुँचता है, वे पीछे छूट जाते हैं।",
    "graph.action.cherry-pick.label": "{commit} को {current} पर cherry-pick करें",
    "graph.action.cherry-pick.hint": "{commit} के बदलाव को {current} पर एक नए commit में कॉपी करता है।",

    // Undoing
    "graph.action.revert.label": "{commit} को revert करें",
    "graph.action.revert.hint":
        "{current} पर एक नया commit जोड़ता है जो {commit} को उलट देता है। इतिहास जस का तस रहता है।",
    "graph.action.reset-soft.label": "{branch} को यहाँ soft reset करें",
    "graph.action.reset-soft.hint": "{branch} {commit} पर चली जाती है। आपके बदलाव staged रहते हैं।",
    "graph.action.reset.label": "{branch} को यहाँ reset करें",
    "graph.action.reset.hint":
        "{branch} {commit} पर चली जाती है। आपके बदलाव फ़ाइलों में बने रहते हैं, बस staged नहीं रहते।",
    "graph.action.reset-hard.label": "{branch} को यहाँ hard reset करें",
    "graph.action.reset-hard.hint":
        "{branch} और आपकी फ़ाइलें सीधे {commit} पर पहुँच जाती हैं। बिना commit किए बदलाव मिट जाते हैं।",
    "graph.action.rebase-interactive.label": "{commit} के बाद का इतिहास फिर से लिखें",
    "graph.action.rebase-interactive.hint":
        "{commit} के बाद के commits के लिए todo सूची खोलता है: उनका क्रम बदलें, या उन्हें squash, reword या drop करें।",

    // Branch labels
    "graph.action.branch-force.label": "{branch} को यहाँ ले आएँ",
    "graph.action.branch-force.hint": "{branch} को {commit} पर ले आता है, उस पर switch किए बिना।",
    "graph.action.branch-force.hintLost":
        "{branch} को {commit} पर ले आता है। जिन commits तक सिर्फ़ {branch} पहुँचती थी, वे पहुँच से बाहर हो जाते हैं।",
    "graph.action.branch-delete.label": "{branch} को डिलीट करें",
    "graph.action.branch-delete.hint": "सिर्फ़ लेबल हटता है: {current} में उसके सारे commits पहले से हैं।",
    "graph.action.branch-force-delete.label": "{branch} को ज़बरदस्ती डिलीट करें",
    "graph.action.branch-force-delete.hint":
        "Git इसे merge हुआ नहीं मानता, पर दूसरे refs अब भी इसके सारे commits तक पहुँचते हैं।",
    "graph.action.branch-force-delete.hintLost":
        "जिन commits तक सिर्फ़ {branch} पहुँचती है, वे पहुँच से बाहर हो जाते हैं।",
    "graph.action.branch-rename.label": "{branch} का नाम बदलें",
    "graph.action.branch-rename.hint": "{branch} को नया नाम देता है। उसके commits बिल्कुल वैसे ही रहते हैं।",

    // Naming and reading
    "graph.action.tag.label": "{commit} पर टैग लगाएँ",
    "graph.action.tag.hint": "{commit} पर एक पक्का नाम लगाता है, जो कभी नहीं हिलता।",
    "graph.action.show.label": "{commit} दिखाएँ",
    "graph.action.show.hint": "उसका मैसेज और बदलाव दिखाता है। रिपॉज़िटरी में कुछ नहीं बदलता।",
    "graph.action.branch-delete.hintUpstream":
        "सिर्फ़ लेबल हटता है: उसके upstream {upstream} में उसके सारे commits पहले से हैं।",
};

export default graphActions;
