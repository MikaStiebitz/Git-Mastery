// The living commit graph: explain card, canvas labels, action sheet and drag and drop.
// Sentences that explain a command live in graphExplain.ts, action labels in graphActions.ts.
const graph = {
    // Explain card
    "graph.panel.title": "Ne oldu?",
    "graph.panel.empty":
        "Bir komut çalıştır ya da HEAD'i veya bir branch etiketini bir commit'in üzerine sürükle. Grafik neyin değiştiğini ve nedenini gösterir.",
    "graph.panel.beforeNote": "Deponun {command} komutundan önceki hâli bu.",
    "graph.panel.before": "Önce",
    "graph.panel.after": "Sonra",
    "graph.panel.viewLabel": "Komuttan önceki ya da sonraki grafiği göster",
    "graph.panel.replay": "Değişikliği yeniden oynat",
    "graph.panel.changes": "Neler değişti",
    "graph.panel.moreChanges": "Tüm değişiklikleri göster",
    "graph.panel.toggle": "Açıklama modu",

    // Change chips
    "graph.chip.copyOf": "şunun kopyası:",
    "graph.chip.unreachable": "erişilemez",
    "graph.chip.staged": "hazırlanan",
    "graph.chip.unstaged": "hazırlıktan çıkarılan",
    "graph.chip.worktree": "değişen",
    "graph.chip.created": "yeni",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "çakışma",

    // Canvas (screen reader names)
    "graph.canvas.label": "Commit grafiği",
    "graph.canvas.commit": "Commit {label}, {sha}: {message}",
    "graph.canvas.ghostCommit": "Erişilemez commit {label}, {sha}: {message}",
    "graph.canvas.headOn": "HEAD, {branch} branch'inde",
    "graph.canvas.headAt": "HEAD, {commit} üzerinde ayrık",
    "graph.canvas.branch": "Branch {name}, {commit} üzerinde",
    "graph.canvas.tag": "Etiket {name}, {commit} üzerinde",
    "graph.canvas.remote": "Uzak branch {name}, {commit} üzerinde",
    "graph.canvas.wasHere": "{name} önceden buradaydı",
    "graph.canvas.copyOf": "{label} kopyası",
    "graph.canvas.new": "yeni",

    // The working directory node above HEAD: the next commit once something is staged
    "graph.draft.title": "Sonraki commit",
    "graph.draft.detail.one": "1 dosya hazırlandı",
    "graph.draft.detail.other": "{count} dosya hazırlandı",
    "graph.work.title": "Çalışma dizini",
    "graph.work.detail.one": "1 dosya değişti, henüz hazırlanmadı",
    "graph.work.detail.other": "{count} dosya değişti, henüz hazırlanmadı",
    "graph.work.detailNew.one": "1 yeni dosya, henüz hazırlanmadı",
    "graph.work.detailNew.other": "{count} yeni dosya, henüz hazırlanmadı",
    "graph.work.alsoChanged.one": "+1 dosya daha değişti",
    "graph.work.alsoChanged.other": "+{count} dosya daha değişti",
    "graph.work.conflicted.one": "1 dosyada çakışma var",
    "graph.work.conflicted.other": "{count} dosyada çakışma var",
    "graph.work.state.staged": "hazırlanan",
    "graph.work.state.changed": "değişen",
    "graph.work.state.new": "yeni",
    "graph.work.state.conflict": "çakışma",

    // What the working directory, HEAD and the empty graph offer (workActions.ts)
    "graph.work.init.label": "Burada bir depo oluştur",
    "graph.work.init.hint": "Bu klasörü bir Git deposuna dönüştürür. Geçmişi boş başlar ve ilk commit'i bekler.",
    "graph.work.clone.label": "Depoyu clone'la",
    "graph.work.clone.hint": "Projenin tamamını geçmişiyle birlikte yeni bir klasöre kopyalar: {name}.",
    "graph.work.cd.label": "{name} klasörüne gir",
    "graph.work.cd.hint": "Git komutları bir deponun içinde çalışır: clone'ladığın klasöre gir.",
    "graph.work.status.label": "Durumu kontrol et",
    "graph.work.status.hint":
        "Branch'ini ve hangi dosyaların hazırlandığını, değiştiğini ya da yeni olduğunu gösterir. Hiçbir şeyi değiştirmez.",
    "graph.work.log.label": "Geçmişi göster",
    "graph.work.log.hint":
        "HEAD'in ulaşabildiği commit'leri en yenisinden başlayarak, her birini tek satırda listeler.",
    "graph.work.touch.label": "Yeni bir dosya oluştur",
    "graph.work.touch.hint":
        "Çalışma dizininde boş bir dosya belirir. Sen onu hazırlayana kadar Git ona izlenmeyen dosya der.",
    "graph.work.add.label": "{file} dosyasını hazırla",
    "graph.work.add.hint": "{file} dosyasını şu anki hâliyle hazırlık alanına koyar: sonraki commit'e girer.",
    "graph.work.addAll.label": "Tüm değişiklikleri hazırla",
    "graph.work.addAll.hint": "Değişen {count} dosyanın hepsini tek seferde hazırlık alanına koyar.",
    "graph.work.commit.label": "Hazırlanan değişiklikleri commit'le",
    "graph.work.commit.hint":
        "Mesaj kutusunu açar, ardından {branch} üzerinde yeni bir commit kaydeder. Branch yeni commit'e ilerler.",
    "graph.work.commit.hintFirst":
        "Mesaj kutusunu açar, ardından ilk commit'ini kaydeder. {branch} branch'i orada başlar.",
    "graph.work.commit.hintDetached":
        "Mesaj kutusunu açar, ardından HEAD'den sonra yeni bir commit kaydeder. Hiçbir branch ilerlemez: HEAD ayrık.",
    "graph.work.commit.hintMerge":
        "Mesaj kutusunu açar ve merge'ü tamamlar: {branch} üzerine iki ebeveynli bir merge commit'i gelir.",
    "graph.work.addPatch.label": "Bir dosyanın parçalarını hazırla",
    "graph.work.addPatch.hint":
        "Parça seçiciyi açar: sonraki commit'e hangi düzenlemelerin gireceğini parça parça seç.",
    "graph.work.mergetool.label": "Çakışmaları çöz",
    "graph.work.mergetool.hint":
        "Çakışması olan her dosyada çakışma düzenleyicisini açar. Kaydettiğin dosya çözüldü olarak işaretlenir ve hazırlanır.",
    "graph.work.continueRebase.label": "Rebase'e devam et",
    "graph.work.continueRebase.hint":
        "Çözülen commit'i kaydeder ve sıradakini yeniden oynatır. Başka bir çakışma çıkarsa Git yine durur.",
    "graph.work.continueCherryPick.label": "Cherry-pick'i tamamla",
    "graph.work.continueCherryPick.hint": "Kopyalanan commit'i senin çözümünle birlikte {branch} üzerine kaydeder.",
    "graph.work.continueRevert.label": "Revert'ü tamamla",
    "graph.work.continueRevert.hint": "Geri alan commit'i senin çözümünle birlikte {branch} üzerine kaydeder.",
    "graph.work.abortMerge.label": "Merge'ü iptal et",
    "graph.work.abortMerge.hint":
        "Merge'ü durdurur ve branch'i, hazırlık alanını ve dosyalarını eski hâllerine döndürür.",
    "graph.work.abortRebase.label": "Rebase'i iptal et",
    "graph.work.abortRebase.hint": "Rebase'i durdurur: branch, rebase başlamadan önce olduğu yere döner.",
    "graph.work.abortCherryPick.label": "Cherry-pick'i iptal et",
    "graph.work.abortCherryPick.hint": "Commit'in kopyalanmasını durdurur ve her şeyi eski hâline döndürür.",
    "graph.work.abortRevert.label": "Revert'ü iptal et",
    "graph.work.abortRevert.hint": "Revert'ü durdurur ve her şeyi eski hâline döndürür.",
    "graph.work.diff.label": "Neyin değiştiğini göster",
    "graph.work.diff.hint": "Henüz hazırlanmamış düzenlemeleri satır satır listeler.",
    "graph.work.diffStaged.label": "Neyin hazırlandığını göster",
    "graph.work.diffStaged.hint": "Sonraki commit'in içereceği değişiklikleri listeler.",
    "graph.work.unstage.label": "{file} dosyasını hazırlıktan çıkar",
    "graph.work.unstage.hint": "{file} dosyasını sonraki commit'ten çıkarır. Düzenlemelerin dosyada kalır.",
    "graph.work.discard.label": "{file} dosyasındaki düzenlemeleri at",
    "graph.work.discard.hint":
        "{file} dosyasının son kaydedilen sürümünü geri getirir. Hazırlanmamış düzenlemeler kalıcı olarak kaybolur.",
    "graph.start.title": "Buradan dene",

    // Action sheet
    "graph.menu.close": "Kapat",
    "graph.menu.empty": "Şu an burada yapılacak bir şey yok.",
    "graph.menu.confirm": "Çalıştırmak için tekrar bas",
    "graph.menu.danger": "Geçmişi değiştirir",
    "graph.menu.run": "Çalıştır",
    "graph.menu.branchName": "branch adı",
    "graph.menu.tagName": "etiket adı",
    "graph.menu.branchNamePlaceholder": "ör. feature-login",
    "graph.menu.tagNamePlaceholder": "ör. v1.0",
    "graph.menu.fileName": "dosya adı",
    "graph.menu.fileNamePlaceholder": "ör. notes.txt",
    "graph.menu.name.invalid": "Git bu ada izin vermiyor.",
    "graph.menu.name.taken": "Bu ad zaten var.",
    "graph.menu.name.invalidFile": "Harf, rakam, nokta ve tire kullan; klasörler için de / kullan.",
    "graph.menu.name.takenFile": "Bu adda bir dosya zaten var.",
    "graph.menu.locked": "Bu oturumda grafikteki eylemler kapalı. Komutları terminale yaz.",
    "graph.menu.mergeCommit": "Merge",
    "graph.menu.branchAt": "{commit} commit'ini gösteriyor.",
    "graph.menu.branchCurrent": "{commit} commit'ini gösteriyor. Bu branch üzerindesin.",
    "graph.menu.headOn": "{branch} üzerindesin.",
    "graph.menu.headDetached": "{commit} üzerinde ayrık: commit'lediğinde hiçbir branch ilerlemez.",
    "graph.menu.dropHint": "Bırakınca ne olsun?",

    // Drag and drop
    "graph.drag.hint": "Bir commit'in ya da branch'in üzerine bırak",
    "graph.drag.notHere": "Burada yapılacak bir şey yok",
    "graph.drag.choices.one": "1 seçenek: seçmek için bırak",
    "graph.drag.choices.other": "{count} seçenek: seçmek için bırak",

    // Around the canvas
    "graph.toolbar.commits.one": "1 commit",
    "graph.toolbar.commits.other": "{count} commit",
    "graph.hint":
        "Seçenekler için bir commit'e, bir etikete ya da değişikliklerine dokun. HEAD'i ya da bir branch'i taşımak için bir commit'in üzerine sürükle.",
    "graph.hintLocked":
        "Ne olduğunu görmek için bir commit'e ya da etikete dokun. Bu oturumda grafikteki eylemler kapalı.",
    "graph.tabNews": "Grafikte gösterilecek yeni bir değişiklik var",
    "graph.emptyCommitHint": "Bir dosya oluştur ve git add ile hazırla: sonraki commit'in burada görünecek.",
    "graph.canvas.branchUnborn": "Branch {name}, henüz commit yok",
    "graph.work.state.removed": "silme hazırlandı",
    "graph.work.commit.labelMerge": "Merge'ü tamamla",
    "graph.work.continueRebase.hintNothing":
        "Hazırlanan bir şey yok, bu yüzden burada yeni bir commit oluşmaz. Git rebase'in geri kalanıyla devam eder.",
    "graph.work.skipCherryPick.label": "Bu cherry-pick'i atla",
    "graph.work.skipCherryPick.hint":
        "Kopyalanacak bir şey kalmadı, bu yüzden Git bu commit'i atlar ve varsa sıradakiyle devam eder.",
    "graph.work.skipRevert.label": "Bu revert'ü atla",
    "graph.work.skipRevert.hint":
        "Geri alınacak bir şey kalmadı, bu yüzden Git bu commit'i atlar ve varsa sıradakiyle devam eder.",
    "graph.work.unstage.hintRemoved":
        "Sonraki commit artık {file} dosyasını silmez. Dosya diskte silinmiş olarak kalır.",
    "graph.work.unstage.hintTracked":
        "Sonraki commit {file} dosyasını silmek yerine korur. Diskteki dosya olduğu gibi kalır.",
    "graph.menu.dangerEdits": "Hazırlanmamış düzenlemeleri kaybettirir",
    "graph.menu.armed": "{action}: çalıştırmak için tekrar bas.",
    "graph.menu.disarmed": "{action} çalıştırılmadı.",
};

export default graph;
