// Canlı commit grafiği: açıklama kartı, grafik etiketleri, eylem menüsü ve sürükle bırak.
// Bir komutu açıklayan cümleler graphExplain.ts içinde, eylem etiketleri graphActions.ts içinde.
const graph = {
    // Açıklama kartı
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

    // Değişiklik etiketleri
    "graph.chip.copyOf": "şunun kopyası:",
    "graph.chip.unreachable": "erişilemez",
    "graph.chip.staged": "hazırlanan",
    "graph.chip.unstaged": "hazırlıktan çıkarılan",
    "graph.chip.worktree": "değişen",
    "graph.chip.created": "yeni",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "çakışma",

    // Grafik (ekran okuyucu adları)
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

    // HEAD'in üstündeki çalışma dizini düğümü: bir şey hazırlandığında sonraki commit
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

    // Çalışma dizininin, HEAD'in ve boş grafiğin sunduğu eylemler (workActions.ts)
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

    // Eylem menüsü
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

    // Sürükle bırak
    "graph.drag.hint": "Bir commit'in ya da branch'in üzerine bırak",
    "graph.drag.notHere": "Burada yapılacak bir şey yok",
    "graph.drag.choices.one": "1 seçenek: seçmek için bırak",
    "graph.drag.choices.other": "{count} seçenek: seçmek için bırak",

    // Grafiğin çevresi
    "graph.toolbar.commits.one": "1 commit",
    "graph.toolbar.commits.other": "{count} commit",
    "graph.hint":
        "Seçenekler için bir commit'e, bir etikete ya da değişikliklerine dokun. HEAD'i ya da bir branch'i taşımak için bir commit'in üzerine sürükle.",
    "graph.hintLocked":
        "Ne olduğunu görmek için bir commit'e ya da etikete dokun. Bu oturumda grafikteki eylemler kapalı.",
    "graph.tabNews": "Grafikte gösterilecek yeni bir değişiklik var",
    "graph.emptyCommitHint": "Bir dosya oluştur ve git add ile hazırla: sonraki commit'in burada görünecek.",
};

export default graph;
