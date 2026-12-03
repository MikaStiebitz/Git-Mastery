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
    "graph.action.switch.label": "{branch} branch'ine geç",
    "graph.action.switch.hint": "HEAD, {branch} branch'ine geçer, böylece sonraki commit'in orada oluşur.",
    "graph.action.switch.hintLost":
        "HEAD, {branch} branch'ine geçer. Yalnızca ayrık HEAD'in ulaştığı commit'ler geride kalır.",
    "graph.action.switch.hintMerge":
        "Merge'ün ilk adımı: {branch} branch'ine geçtikten sonra {source} branch'ini ona merge et.",
    "graph.action.checkout.label": "{branch} branch'ine geç",
    "graph.action.checkout.hint": "HEAD, {branch} branch'ine geçer, böylece sonraki commit'in orada oluşur.",
    "graph.action.checkout.hintLost":
        "HEAD, {branch} branch'ine geçer. Yalnızca ayrık HEAD'in ulaştığı commit'ler geride kalır.",
    "graph.action.checkout.hintMerge":
        "Merge'ün ilk adımı: {branch} branch'ine geçtikten sonra {source} branch'ini ona merge et.",
    "graph.action.detach.label": "HEAD'i {commit} üzerinde ayır",
    "graph.action.detach.hint":
        "HEAD doğrudan {commit} commit'ini gösterir: orada oluşan yeni commit'ler hiçbir branch'e ait olmaz.",
    "graph.action.detach.hintLost":
        "HEAD, {commit} commit'ine atlar. Yalnızca ayrık HEAD'in ulaştığı commit'ler geride kalır.",
    "graph.action.checkout-detach.label": "HEAD'i {commit} üzerinde ayır",
    "graph.action.checkout-detach.hint":
        "HEAD doğrudan {commit} commit'ini gösterir: orada oluşan yeni commit'ler hiçbir branch'e ait olmaz.",
    "graph.action.checkout-detach.hintLost":
        "HEAD, {commit} commit'ine atlar. Yalnızca ayrık HEAD'in ulaştığı commit'ler geride kalır.",

    // New branches
    "graph.action.switch-create.label": "Branch oluştur ve ona geç",
    "graph.action.switch-create.hint": "{commit} üzerinde yeni bir branch başlatır ve HEAD'i ona taşır.",
    "graph.action.checkout-create.label": "Branch oluştur ve ona geç",
    "graph.action.checkout-create.hint": "{commit} üzerinde yeni bir branch başlatır ve HEAD'i ona taşır.",
    "graph.action.branch-create.label": "Burada bir branch oluştur",
    "graph.action.branch-create.hint": "{commit} üzerine yeni bir branch koyar. HEAD olduğu yerde kalır.",

    // Bringing work together
    "graph.action.merge.label": "{source} branch'ini {current} içine merge et",
    "graph.action.merge.hint": "{current} üzerinde iki ebeveynli bir merge commit'i oluşturur.",
    "graph.action.merge.hintFastForward":
        "{current} branch'inde kendine ait yeni bir şey yok, bu yüzden sadece {source} konumuna ilerler.",
    "graph.action.merge.hintUpToDate":
        "{current} zaten {source} branch'ini içeriyor: Git “Already up to date” diye yanıt verecek.",
    "graph.action.merge-ff.label": "{branch} branch'ini buraya fast-forward et",
    "graph.action.merge-ff.hint": "{branch} ve dosyaların {commit} commit'ine ilerler. Merge commit'ine gerek yok.",
    "graph.action.rebase.label": "{current} branch'ini {target} üzerine rebase et",
    "graph.action.rebase.hint":
        "Yalnızca {current} branch'inde olan commit'leri yeni kopyalar olarak {target} üzerinde yeniden oynatır.",
    "graph.action.rebase.hintFastForward":
        "{current} branch'inde, {target} branch'inde olmayan bir şey yok, bu yüzden sadece {target} konumuna taşınır.",
    "graph.action.rebase.hintUpToDate": "{current} zaten {target} üzerinde duruyor: yeniden oynatılacak bir şey yok.",
    "graph.action.rebase-onto.label": "{branch} branch'ini {target} üzerine rebase et",
    "graph.action.rebase-onto.hint":
        "{branch} branch'ine geçer, sonra onun kendi commit'lerini {target} üzerinde yeniden oynatır.",
    "graph.action.rebase-onto.hintFastForward":
        "{branch} branch'ine geçer. Onda {target} branch'inde olmayan bir şey yok, bu yüzden onu sadece {target} konumuna taşır.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} zaten {target} üzerinde duruyor: Git sadece ona geçer.",
    "graph.action.rebase-onto.hintLost":
        "{branch} branch'ine geçer ve onu {target} üzerine rebase eder. Yalnızca ayrık HEAD'in ulaştığı commit'ler geride kalır.",
    "graph.action.cherry-pick.label": "{commit} commit'ini {current} üzerine cherry-pick'le",
    "graph.action.cherry-pick.hint":
        "{commit} commit'indeki değişikliği {current} üzerinde yeni bir commit'e kopyalar.",

    // Undoing
    "graph.action.revert.label": "{commit} commit'ini revert et",
    "graph.action.revert.hint":
        "{current} üzerine {commit} commit'ini geri alan yeni bir commit ekler. Geçmiş olduğu gibi kalır.",
    "graph.action.reset-soft.label": "{branch} branch'ini soft reset ile buraya taşı",
    "graph.action.reset-soft.hint": "{branch}, {commit} commit'ine taşınır. Değişikliklerin hazırlık alanında kalır.",
    "graph.action.reset.label": "{branch} branch'ini reset ile buraya taşı",
    "graph.action.reset.hint":
        "{branch}, {commit} commit'ine taşınır. Değişikliklerin dosyalarında hazırlanmamış olarak kalır.",
    "graph.action.reset-hard.label": "{branch} branch'ini hard reset ile buraya taşı",
    "graph.action.reset-hard.hint":
        "{branch} ve dosyaların {commit} commit'ine atlar. Commit'lenmemiş değişiklikler kaybolur.",
    "graph.action.rebase-interactive.label": "{commit} commit'inden sonraki geçmişi yeniden yaz",
    "graph.action.rebase-interactive.hint":
        "{commit} commit'inden sonraki commit'ler için yapılacaklar listesini açar: onları yeniden sırala, squash'la, mesajlarını değiştir ya da sil.",

    // Branch labels
    "graph.action.branch-force.label": "{branch} branch'ini buraya taşı",
    "graph.action.branch-force.hint": "{branch} branch'ini, ona geçmeden {commit} commit'ine taşır.",
    "graph.action.branch-force.hintLost":
        "{branch} branch'ini {commit} commit'ine taşır. Yalnızca {branch} branch'inin ulaştığı commit'ler erişilemez olur.",
    "graph.action.branch-delete.label": "{branch} branch'ini sil",
    "graph.action.branch-delete.hint": "Yalnızca etiket gider: {current} zaten onun tüm commit'lerini içeriyor.",
    "graph.action.branch-force-delete.label": "{branch} branch'ini zorla sil",
    "graph.action.branch-force-delete.hint":
        "Git onu merge edilmiş saymıyor, ama başka referanslar onun tüm commit'lerine hâlâ ulaşıyor.",
    "graph.action.branch-force-delete.hintLost": "Yalnızca {branch} branch'inin ulaştığı commit'ler erişilemez olur.",
    "graph.action.branch-rename.label": "{branch} branch'ini yeniden adlandır",
    "graph.action.branch-rename.hint": "{branch} branch'ine yeni bir ad verir. Commit'leri tamamen aynı kalır.",

    // Naming and reading
    "graph.action.tag.label": "{commit} commit'ini etiketle",
    "graph.action.tag.hint": "{commit} commit'ine hiç yerinden oynamayan sabit bir ad iliştirir.",
    "graph.action.show.label": "{commit} commit'ini göster",
    "graph.action.show.hint": "Mesajını ve değişikliklerini yazdırır. Depoda hiçbir şey değişmez.",
    "graph.action.branch-delete.hintUpstream":
        "Yalnızca etiket gider: upstream'i {upstream} onun tüm commit'lerini zaten içeriyor.",
};

export default graphActions;
