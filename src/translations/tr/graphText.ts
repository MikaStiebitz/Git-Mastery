// Text description of the commit graph for screen readers.
//
// Branch names and commit labels are filled in at runtime, so no suffix is ever attached to a
// placeholder (Turkish vowel harmony would need to know the name). They are followed by a fixed
// noun that carries the suffix instead: "{branch} branch'i", "{commit} commit'ini".
const graphText: Record<string, string> = {
    "graphText.toggle": "Grafiğin metin hâli",
    "graphText.moreBelow": "Devamı aşağıda",

    "graphText.summary.noRepo": "Henüz bir Git deposu yok, bu yüzden anlatılacak bir grafik de yok.",
    "graphText.summary.empty": "Depoda henüz commit yok; {head}, {branch} branch'inde.",
    "graphText.summary.onBranch":
        "{commits} ve {branches} var; {head}, {branch} branch'inde ve {commit} commit'ini gösteriyor.",
    "graphText.summary.unborn": "{commits} ve {branches} var; {head}, henüz commit'i olmayan {branch} branch'inde.",
    "graphText.summary.detached":
        "{commits} ve {branches} var; {head} ayrık durumda ve {commit} commit'ini gösteriyor.",

    "graphText.count.commit.one": "1 commit",
    "graphText.count.commit.other": "{count} commit",
    "graphText.count.branch.zero": "0 branch",
    "graphText.count.branch.one": "1 branch",
    "graphText.count.branch.other": "{count} branch",
    "graphText.count.staged.one": "1 hazırlanmış dosya",
    "graphText.count.staged.other": "{count} hazırlanmış dosya",
    "graphText.count.changed.one": "1 değişmiş dosya",
    "graphText.count.changed.other": "{count} değişmiş dosya",
    "graphText.count.untracked.one": "1 izlenmeyen dosya",
    "graphText.count.untracked.other": "{count} izlenmeyen dosya",
    "graphText.count.conflicted.one": "1 çakışmalı dosya",
    "graphText.count.conflicted.other": "{count} çakışmalı dosya",

    "graphText.detached": "Ayrık durum, {head}'in bir branch'i değil doğrudan bir commit'i gösterdiği anlamına gelir.",

    "graphText.branch.tip": "{branch} branch'i {commit} commit'ini gösteriyor.",
    "graphText.branch.same": "{branch} branch'i, {base} ile aynı commit olan {commit} commit'ini gösteriyor.",
    "graphText.branch.merged": "{branch} branch'i {commit} commit'ini gösteriyor ve {base} branch'ine merge edilmiş.",
    "graphText.branch.behind":
        "{branch} branch'i {commit} commit'ini gösteriyor ve {base} branch'inin {count} gerisinde.",
    "graphText.branch.forked.one":
        "{branch} branch'i {commit} commit'ini gösteriyor, {fork} commit'inde {base} branch'inden ayrılıyor ve kendine ait 1 commit'i var.",
    "graphText.branch.forked.other":
        "{branch} branch'i {commit} commit'ini gösteriyor, {fork} commit'inde {base} branch'inden ayrılıyor ve kendine ait {count} commit'i var.",
    "graphText.branch.unrelated": "{branch} branch'i {commit} commit'ini gösteriyor ve {base} ile ortak geçmişi yok.",

    "graphText.merge": "{commit} bir merge commit'i; {parents} commit'lerini birleştiriyor.",
    "graphText.merge.more.one": "Ve 1 merge commit'i daha.",
    "graphText.merge.more.other": "Ve {count} merge commit'i daha.",

    "graphText.tag": "{tag} etiketi {commit} commit'ini işaretliyor.",
    "graphText.tag.more.one": "Ve 1 etiket daha.",
    "graphText.tag.more.other": "Ve {count} etiket daha.",

    "graphText.remote.tip": "{remote}, {commit} commit'ini gösteriyor.",
    "graphText.remote.same": "{remote}, {branch} ile aynı commit olan {commit} commit'ini gösteriyor.",
    "graphText.remote.ahead": "{remote}, {commit} commit'ini gösteriyor; {branch} {count} önde (henüz gönderilmedi).",
    "graphText.remote.behind": "{remote}, {commit} commit'ini gösteriyor; {branch} {count} geride (henüz alınmadı).",
    "graphText.remote.diverged": "{remote}, {commit} commit'ini gösteriyor; {branch} {ahead} önde ve {behind} geride.",

    "graphText.worktree": "Henüz commit edilmemiş: {files}.",

    "graphText.log": "Commit'ler, en yeniden en eskiye:",
    "graphText.commit": "{commit}: {message} ({hash}).",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash}).",
    "graphText.commit.more.one": "Ve 1 eski commit daha.",
    "graphText.commit.more.other": "Ve {count} eski commit daha.",
    "graphText.noMessage": "(mesaj yok)",

    "graphText.list.and": " ve ",
    "graphText.list.comma": ", ",
};

export default graphText;
