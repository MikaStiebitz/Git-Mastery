// Reflog Rescue minigame.
//
// {hash}, {selector} ve {branch} gibi yer tutucuları bileşen doldurur. `Ters tırnak` içindeki metin
// kod olarak gösterilir. Komutlar, seçenekler, hash'ler, Git mesajları ve commit başlıkları
// İngilizce kalır: Git tam olarak bunları yazdırır.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "Reflog Kurtarma",
    "minigame.reflogRescue.description": "Kayıp commit'i reflog'da olabildiğince az hamleyle bul, sonra geri getir",
    "minigame.reflogRescue.category": "Kurtarma",

    "minigame.reflogRescue.intro.pitch":
        "Beş Git kazası, beş kayıp commit. Reflog'u oku, neyin kaybolduğunu olabildiğince az hamleyle bul, sonra onu geri getiren komutu seç.",
    "minigame.reflogRescue.intro.read": "Önce oku: Reflog mesajları kayıp commit'lerin çoğunu ele verir.",
    "minigame.reflogRescue.intro.inspect":
        "Bir kaydı `git show` ile incelemek bir hamleye mal olur. Yanlış tahmin de öyle.",
    "minigame.reflogRescue.intro.rescue":
        "Buldun mu? Onu geri getiren komutu seç. Hızlı ve doğru bir kurtarma küçük bir bonus kazandırır.",
    "minigame.reflogRescue.intro.meta": "{rounds} tur · en fazla {max} puan",
    "minigame.reflogRescue.intro.path": "Öğrenme yolu: {path}",
    "minigame.reflogRescue.start": "Kurtarmayı başlat",

    "minigame.reflogRescue.hud.round": "Tur {round} / {total}",
    "minigame.reflogRescue.hud.moves": "Bu turdaki hamleler: {moves}",
    "minigame.reflogRescue.hud.bonus": "Hız bonusu: {seconds} saniye kaldı",
    "minigame.reflogRescue.hud.score": "Puan: {score}",

    "minigame.reflogRescue.reflog": "Reflog kayıtları",
    "minigame.reflogRescue.entry.inspected": "incelendi",
    "minigame.reflogRescue.entry.wrong": "kayıp commit değil",
    "minigame.reflogRescue.entry.found": "kayıp commit",
    "minigame.reflogRescue.console.idle": "Bir kayıt seç. İncele ya da zaten biliyorsan doğrudan söyle.",
    "minigame.reflogRescue.console.ready": "{selector} seçili. İncelemek bir hamleye mal olur.",
    "minigame.reflogRescue.console.announce": "{selector} incelendi: “{subject}”, {date}, {summary}.",
    "minigame.reflogRescue.action.inspect": "{selector} kaydını git show ile incele. Bir hamleye mal olur.",
    "minigame.reflogRescue.action.cost": "+1 hamle",
    "minigame.reflogRescue.action.shown": "gösterildi",
    "minigame.reflogRescue.action.pick": "Kayıp commit bu",
    "minigame.reflogRescue.wrongPick": "{selector} değil.",

    "minigame.reflogRescue.why.current": "HEAD şu anda {hash} üzerinde, yani kayıp değil.",
    "minigame.reflogRescue.why.reachable": "{hash} hâlâ {branch} üzerinde, orada kaybolan bir şey yok.",
    "minigame.reflogRescue.why.rewritten":
        "{hash}, rebase'in {copy} olarak yeniden uyguladığı bir commit'in eski kopyası. Değişiklikleri hâlâ {branch} üzerinde.",

    "minigame.reflogRescue.found.title": "Bulundu: Kayıp commit {selector}.",
    "minigame.reflogRescue.found.perfect": "Doğrudan reflog'dan, tek bir hamle bile boşa gitmeden.",
    "minigame.reflogRescue.found.moves": "{moves} hamlede bulundu.",
    "minigame.reflogRescue.rescue.question": "Hangi komut onu geri getirir?",
    "minigame.reflogRescue.rescue.right": "Kurtarıldı!",
    "minigame.reflogRescue.rescue.wrong": "Bu onu kurtarmaz.",
    "minigame.reflogRescue.rescue.answer": "Kurtarma:",
    "minigame.reflogRescue.points": "+{points} puan",
    "minigame.reflogRescue.score.base": "{points} taban",
    "minigame.reflogRescue.score.moves": "{points} fazla hamle",
    "minigame.reflogRescue.score.wrong": "{points} yanlış komut",
    "minigame.reflogRescue.score.floor": "{points} asgari",
    "minigame.reflogRescue.score.speed": "{points} hız bonusu",
    "minigame.reflogRescue.next": "Sonraki kaza",
    "minigame.reflogRescue.toResults": "Sonuçları gör",

    "minigame.reflogRescue.results.title": "Kurtarma raporu",
    "minigame.reflogRescue.results.outOf": "{max} puan üzerinden",
    "minigame.reflogRescue.results.moves.one": "1 hamle",
    "minigame.reflogRescue.results.moves.other": "{moves} hamle",
    "minigame.reflogRescue.results.rescued": "kurtarıldı",
    "minigame.reflogRescue.results.missed": "yanlış komut",
    "minigame.reflogRescue.verdict.flawless":
        "Kusursuz. Her commit'i doğrudan reflog'da buldun ve doğru komutla geri getirdin.",
    "minigame.reflogRescue.verdict.solid": "Sağlam bir kurtarma. Birkaç dolambaç oldu ama reflog'da yolunu biliyorsun.",
    "minigame.reflogRescue.verdict.learning":
        "Her dolambaç sana reflog'u biraz daha öğretir. Tekrar oyna ve incelemeden önce mesajları oku.",

    "minigame.reflogRescue.graph.lost":
        "Commit grafiği: Kayıp commit {branch} yanında asılı duruyor ve hiçbir şey onu göstermiyor.",
    "minigame.reflogRescue.graph.rescued.extend": "Commit grafiği: {branch} ileri giderek kurtarılan commit'e geçti.",
    "minigame.reflogRescue.graph.rescued.move":
        "Commit grafiği: {branch} yana kayarak kurtarılan commit'e geçti, eski ucu ise boşta kaldı.",
    "minigame.reflogRescue.graph.rescued.copy":
        "Commit grafiği: Kayıp commit'in bir kopyası, {copy}, artık {branch} branch'inin yeni ucu. Orijinali hâlâ boşta duruyor.",
    "minigame.reflogRescue.graph.rescued.branch":
        "Commit grafiği: Yeni {branch} branch'i kurtarılan commit'i tutuyor, HEAD ise olduğu yerde kalıyor.",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "Bir HEAD~ fazla",
    "minigame.reflogRescue.s.resetTooFar.story":
        "Debug commit'inden `git reset --hard HEAD~1` ile kurtulmak istedin ama `HEAD~2` yazdın. Az önce bitirdiğin ödeme formu da onunla birlikte gitti.",
    "minigame.reflogRescue.s.resetTooFar.goal": "“Add payment form” commit'ini bul.",
    "minigame.reflogRescue.s.resetTooFar.why.debug": "{hash} kurtulmak istediğin debug commit'i. Kayıp kalsın.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "`main` branch'i ödeme formuna geri döner, kurtulmak istediğin debug commit'i de gitmiş olarak kalır.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "Bu, debug commit'ini de geri getirir, çünkü `HEAD@{1}` tam da o. Başladığın yere dönersin.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert`, “Update checkout copy” commit'ini geri alan yeni bir commit ekler. Hiçbir şey geri gelmez.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "Commit'e detached HEAD üzerinde bakarsın ama `main` hâlâ yanlış commit'i gösterir.",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "Merge edilmeden silindi",
    "minigame.reflogRescue.s.deletedBranch.story":
        "Ortalığı toparlarken `feature/search` branch'ini `git branch -D` ile zorla sildin. Hiç merge edilmemişti: Arama üzerindeki iki commit'lik çalışma gitti.",
    "minigame.reflogRescue.s.deletedBranch.goal":
        "`feature/search` branch'inin ucunu, yani üzerinde yaptığın son commit'i bul.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} `feature/search` üzerindeydi ama uç değil. Onu kurtarırsan “Add search filters” kayıp kalır.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip":
        "Branch, iki commit'iyle birlikte tam olarak olduğu yere geri gelir.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "Bu, `main` üzerinde arama çalışmasının hiçbirini içermeyen yepyeni bir branch başlatır.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "Bu, `main` branch'ini merge edilmemiş arama çalışmasının üzerine çeker ve “Bump version to 2.3.1” commit'ini çöpe atar.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "Yaklaştın ama `0b8c5d2` daha eski commit. Branch, “Add search filters” olmadan geri gelir.",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "Açgözlü amend",
    "minigame.reflogRescue.s.greedyAmend.story":
        "Şifre sıfırlamayı yeni bir commit olarak kaydetmek istedin ama `git commit --amend` yazdın. “Add login form” commit'in yutuldu.",
    "minigame.reflogRescue.s.greedyAmend.goal": "“Add login form” commit'ini amend'den önceki haliyle bul.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} amend edilmiş commit, yani şu an elindeki. Sana amend'den önceki sürüm lazım.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "`auth` branch'i giriş formu commit'ine döner, şifre sıfırlama da stage'de kalır, kendi commit'ine hazır.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "Giriş formu geri gelir ama `--hard` şifre sıfırlama değişikliklerini çöpe atar.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert":
        "Bu, giriş formu dahil amend edilmiş commit'in tamamını geri alır.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "Tekrar amend etmek commit'i yalnızca bir kez daha yeniden yazar. Orijinali kayıp kalır.",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "Bir satır fazla",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "`git rebase -i origin/main` sırasında yapılacaklar listesinden bir satır fazla sildin. Rebase tek kelime etmeden bitti ve “Add CSV export” yok oldu.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "Orijinal “Add CSV export” commit'ini bul.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick`, atılan commit'i yeni bir commit olarak `report` branch'inin üstüne yeniden uygular, sanki o satırı hiç silmemişsin gibi.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "Rebase zaten bitti, iptal edilecek bir şey yok. Git sadece `No rebase in progress?` diye cevap verir.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "Bu, `report` branch'ini rebase öncesindeki CSV dışa aktarım commit'ine geri sarar: Rebase de “Add chart legend” de gider.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` branch'indeki bir commit'i geri alır, ama CSV dışa aktarımı `report` üzerinde hiç yok. Geri alınacak bir şey yok, geri gelen de olmaz.",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "Detached HEAD'de geride kaldı",
    "minigame.reflogRescue.s.detachedHead.story":
        "Bir hotfix'i test etmek için `v2.0.0` etiketine checkout yaptın ve düzeltmeyi tam orada commit'ledin. Sonra `git switch main` geride bir commit bıraktığın konusunda uyardı. Okumadın.",
    "minigame.reflogRescue.s.detachedHead.goal": "HEAD detached iken yaptığın commit'i bul.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "Branch, düzeltmeye bir isim verir, böylece bir daha kaybolmaz. Git'in kendi uyarısı da tam olarak bunu önerir.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "Bu, düzeltmenden değil, şu an bulunduğun `main` branch'inden dallanır.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "Düzeltmeyi yeniden görürsün ama detached HEAD üzerinde. Onu tutan bir branch hâlâ yok.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "Bu, `main` branch'ini `v2.0.0` artı düzeltmeye geri çeker ve etiketten bu yana gelen her şeyi çöpe atar.",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "Panik reset'i",
    "minigame.reflogRescue.s.undoneMerge.story":
        "`feature/invoices` branch'ini `main` branch'ine merge edip branch'i sildin. Bir test patladı, paniğe kapıldın ve `git reset --hard HEAD~1` çalıştırdın. Test sadece kararsızdı, şimdi de merge yok oldu.",
    "minigame.reflogRescue.s.undoneMerge.goal": "Merge commit'ini bul.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} silinen `feature/invoices` branch'indeki çalışmaydı. Onu kurtarmak branch'i geri getirir, geri aldığın merge'ü değil.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "`main` branch'i yeniden merge'ü gösterir, fatura commit'lerinin hepsi de yerine döner.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "Branch silindi, bu yüzden Git `not something we can merge` diye cevap verir.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert`, “Fix tax rounding” commit'ini yeni bir commit'le geri alır. Merge kayıp kalır.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "Bir merge'ü cherry-pick etmek `-m` olmadan başarısız olur; onunla bile gerçek merge yerine düz bir kopya elde edersin.",
};

export default reflogRescue;
