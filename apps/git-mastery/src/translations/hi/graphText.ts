// Text description of the commit graph for screen readers.
const graphText: Record<string, string> = {
    "graphText.toggle": "ग्राफ़ टेक्स्ट के रूप में",
    "graphText.moreBelow": "नीचे और भी है",

    "graphText.summary.noRepo": "अभी कोई Git रिपॉज़िटरी नहीं है, इसलिए बताने के लिए कोई ग्राफ़ भी नहीं है।",
    "graphText.summary.empty": "रिपॉज़िटरी में अभी कोई commit नहीं है; {head} {branch} पर है।",
    "graphText.summary.onBranch": "{commits} और {branches}; {head} {branch} पर है और {commit} की ओर इशारा करता है।",
    "graphText.summary.unborn": "{commits} और {branches}; {head} {branch} पर है, जिसमें अभी कोई commit नहीं है।",
    "graphText.summary.detached": "{commits} और {branches}; {head} अलग (detached) है और {commit} की ओर इशारा करता है।",

    "graphText.count.commit.one": "1 commit",
    "graphText.count.commit.other": "{count} commit",
    "graphText.count.branch.zero": "कोई branch नहीं",
    "graphText.count.branch.one": "1 branch",
    "graphText.count.branch.other": "{count} branch",
    "graphText.count.staged.one": "1 स्टेज की गई फ़ाइल",
    "graphText.count.staged.other": "{count} स्टेज की गई फ़ाइलें",
    "graphText.count.changed.one": "1 बदली गई फ़ाइल",
    "graphText.count.changed.other": "{count} बदली गई फ़ाइलें",
    "graphText.count.untracked.one": "1 अनट्रैक्ड फ़ाइल",
    "graphText.count.untracked.other": "{count} अनट्रैक्ड फ़ाइलें",
    "graphText.count.conflicted.one": "1 conflict वाली फ़ाइल",
    "graphText.count.conflicted.other": "{count} conflict वाली फ़ाइलें",

    "graphText.detached": "अलग (detached) का मतलब है कि {head} किसी branch की जगह सीधे एक commit की ओर इशारा करता है।",

    "graphText.branch.tip": "{branch} {commit} की ओर इशारा करता है।",
    "graphText.branch.same": "{branch} {commit} की ओर इशारा करता है, वही commit जिस पर {base} है।",
    "graphText.branch.merged": "{branch} {commit} की ओर इशारा करता है और {base} में merge हो चुका है।",
    "graphText.branch.behind": "{branch} {commit} की ओर इशारा करता है और {base} से {count} पीछे है।",
    "graphText.branch.forked.one":
        "{branch} {commit} की ओर इशारा करता है, {fork} पर {base} से अलग होता है और उसका अपना 1 commit है।",
    "graphText.branch.forked.other":
        "{branch} {commit} की ओर इशारा करता है, {fork} पर {base} से अलग होता है और उसके अपने {count} commit हैं।",
    "graphText.branch.unrelated":
        "{branch} {commit} की ओर इशारा करता है और {base} के साथ इसका कोई साझा इतिहास नहीं है।",

    "graphText.merge": "{commit} एक merge commit है जो {parents} को जोड़ता है।",
    "graphText.merge.more.one": "और 1 merge commit।",
    "graphText.merge.more.other": "और {count} merge commit।",

    "graphText.tag": "टैग {tag} {commit} को चिह्नित करता है।",
    "graphText.tag.more.one": "और 1 टैग।",
    "graphText.tag.more.other": "और {count} टैग।",

    "graphText.remote.tip": "{remote} {commit} की ओर इशारा करता है।",
    "graphText.remote.same": "{remote} {commit} की ओर इशारा करता है, वही commit जिस पर {branch} है।",
    "graphText.remote.ahead": "{remote} {commit} की ओर इशारा करता है; {branch} {count} आगे है (अभी push नहीं हुआ)।",
    "graphText.remote.behind": "{remote} {commit} की ओर इशारा करता है; {branch} {count} पीछे है (अभी pull नहीं हुआ)।",
    "graphText.remote.diverged": "{remote} {commit} की ओर इशारा करता है; {branch} {ahead} आगे और {behind} पीछे है।",

    "graphText.worktree": "अभी commit नहीं हुआ: {files}।",

    "graphText.log": "Commits, सबसे नए पहले:",
    "graphText.commit": "{commit}: {message} ({hash})।",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash})।",
    "graphText.commit.more.one": "और 1 पुराना commit।",
    "graphText.commit.more.other": "और {count} पुराने commit।",
    "graphText.noMessage": "(कोई संदेश नहीं)",

    "graphText.list.and": " और ",
    "graphText.list.comma": ", ",
};

export default graphText;
