/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain = {
    "graph.explain.failed":
        "{command} komutu tamamlanamadı, bu yüzden hiçbir şey değişmedi. Nedenini terminal söylüyor.",
    "graph.explain.init":
        "Boş bir depo oluşturdun: HEAD şimdiden {branch} branch'ini gösteriyor. Bu branch ilk commit'inle birlikte doğar.",
    "graph.explain.clone.one":
        "Depoyu {count} commit'iyle birlikte clone'ladın: {branch} üzerinde çalışıyorsun, {remote} ise uzak deponun nerede durduğunu hatırlıyor.",
    "graph.explain.clone.other":
        "Depoyu tüm {count} commit'iyle birlikte clone'ladın: {branch} üzerinde çalışıyorsun, {remote} ise uzak deponun nerede durduğunu hatırlıyor.",

    // Conflicts: Git stopped and waits for you.
    "graph.explain.conflict.merge.one":
        "{file} dosyasında merge çakışması: Git merge'ü duraklattı. Dosyayı düzelt, hazırla, sonra {command} ile bitir.",
    "graph.explain.conflict.merge.other":
        "{count} dosyada merge çakışması: Git merge'ü duraklattı. Onları düzelt, hazırla, sonra {command} ile bitir.",
    "graph.explain.conflict.rebase.one":
        "Rebase, {file} dosyasındaki bir çakışmada durdu: dosyayı düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.rebase.other":
        "Rebase, {count} dosyadaki çakışmalarda durdu: onları düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.cherryPick.one":
        "Cherry-pick, {file} dosyasındaki bir çakışmada durdu: dosyayı düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.cherryPick.other":
        "Cherry-pick, {count} dosyadaki çakışmalarda durdu: onları düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.revert.one":
        "Revert, {file} dosyasındaki bir çakışmada durdu: dosyayı düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.revert.other":
        "Revert, {count} dosyadaki çakışmalarda durdu: onları düzelt, hazırla, sonra {command} ile devam et.",
    "graph.explain.conflict.stash.one":
        "Stash uygulanırken {file} dosyasında çakışma çıktı: dosyayı düzelt ve hazırla. Stash kaydı korundu, yani hiçbir şey kaybolmadı.",
    "graph.explain.conflict.stash.other":
        "Stash uygulanırken {count} dosyada çakışma çıktı: onları düzelt ve hazırla. Stash kaydı korundu, yani hiçbir şey kaybolmadı.",
    "graph.explain.conflict.one":
        "{file} dosyasında çakışma var: dosyayı düzelt, sonra çakışmayı çözüldü olarak işaretlemek için hazırla.",
    "graph.explain.conflict.other":
        "{count} dosyada çakışma var: onları düzelt, sonra çakışmaları çözüldü olarak işaretlemek için hazırla.",

    // Operations that started or ended.
    "graph.explain.rebaseTodo":
        "Etkileşimli rebase başladı: yapılacaklar listesinde her commit için pick, reword, edit, squash, fixup ya da drop seç, sonra kaydet.",
    "graph.explain.abort.merge": "Merge iptal edildi: {branch} ve dosyaların merge'den önceki hâllerine döndü.",
    "graph.explain.abort.rebase":
        "Rebase iptal edildi: {branch} yeniden {commit} üzerinde, sanki rebase hiç olmamış gibi.",
    "graph.explain.abort.cherryPick":
        "Cherry-pick iptal edildi: {branch} yeniden {commit} üzerinde, sanki hiç başlamamışsın gibi.",
    "graph.explain.abort.revert":
        "Revert iptal edildi: {branch} yeniden {commit} üzerinde, sanki hiç başlamamışsın gibi.",
    "graph.explain.abort.bisect": "Bisect bitti: HEAD yeniden {commit} üzerinde, tam başladığın yerde.",
    "graph.explain.abort.quit":
        "Git yarım kalan işlemi unuttu ama HEAD'i, branch'lerini ve dosyalarını tam oldukları yerde bıraktı.",
    "graph.explain.abort.skip":
        "O commit atlandı: Git onun değişikliklerini dışarıda bırakıp işlemi bitirdi. Geri kalan her şey olduğu gibi duruyor.",
    "graph.explain.other.bisectStart":
        "Bisect başladı: çalışan bir commit'i ve bozuk bir commit'i işaretle, Git de test etmen için aradaki commit'lere sırayla geçer.",

    // New commits.
    "graph.explain.initialCommit":
        "İlk commit'in {commit}: {branch} branch'i artık var ve onu gösteriyor, HEAD de {branch} üzerinde.",
    "graph.explain.commit.one":
        "{branch} üzerinde yeni commit {commit}: branch {from} commit'inden {to} commit'ine ilerledi, HEAD de onunla geldi.",
    "graph.explain.commit.other":
        "{branch} üzerinde {count} yeni commit: branch {from} commit'inden {to} commit'ine ilerledi, HEAD de onunla geldi.",
    "graph.explain.commit.rewritten":
        "Yeni commit {commit}, {branch} üzerindeki en uç commit'in yerini alıyor: branch artık {from} yerine onu gösteriyor.",
    "graph.explain.detachedCommit.one":
        "Ayrık HEAD üzerinde yeni commit {commit}: onu gösteren bir branch yok, bu yüzden başka yere geçmeden önce {command} ile bir branch oluştur.",
    "graph.explain.detachedCommit.other":
        "Ayrık HEAD üzerinde {count} yeni commit: onları gösteren bir branch yok, bu yüzden başka yere geçmeden önce {command} ile bir branch oluştur.",
    "graph.explain.detachedCommit.rebase":
        "Rebase duraklatılmışken yeni commit {commit}: {command} onu rebase edilen branch'e taşır.",
    "graph.explain.amend":
        "Amend edildi: {branch} üzerinde {new}, {old} commit'inin yerini aldı. Bir commit asla değişemez, bu yüzden Git yeni bir kimlikle yeni bir commit oluşturdu.",
    "graph.explain.merge":
        "{commit} merge commit'i, {source} üzerindeki değişiklikleri {branch} içine katıyor: iki ebeveyni var, {first} ve {second}.",
    "graph.explain.merge.octopus":
        "Octopus merge {commit}: {count} ayrı geçmiş çizgisi tek bir commit ile {branch} içinde birleşti.",
    "graph.explain.merge.pending":
        "Merge hazır ama henüz commit'lenmedi: birleştirilen değişiklikler hazırlandı ve merge'ü {command} ile tamamlarsın.",
    "graph.explain.cherryPick.one":
        "{source} commit'i cherry-pick edildi: {branch} üzerindeki {commit}, aynı değişikliklere sahip ama yeni kimlikli bir kopya.",
    "graph.explain.cherryPick.other":
        "{count} commit {branch} üzerine cherry-pick edildi: her biri aynı değişikliklere sahip ama yeni kimlikli bir kopya.",
    "graph.explain.cherryPick.unknown":
        "Cherry-pick tamam: {branch} üzerindeki {commit}, seçilen değişiklikleri yeni kimlikli yeni bir commit olarak getiriyor.",
    "graph.explain.cherryPick.empty":
        "Cherry-pick durdu: {branch} bu değişikliklere zaten sahip, bu yüzden kopya boş olurdu. {first} ile atla ya da {second} ile yine de tut.",
    "graph.explain.revert.one":
        "{source} commit'i revert edildi: yeni commit {commit}, onun değişikliklerini geri alıyor. Geçmiş bozulmadan kalıyor, hiçbir şey silinmedi.",
    "graph.explain.revert.other":
        "{branch} üzerindeki {count} yeni commit, önceki değişiklikleri geri alıyor. Geçmiş bozulmadan kalıyor, hiçbir şey silinmedi.",
    "graph.explain.revert.unknown":
        "{branch} üzerindeki yeni commit {commit}, önceki bir commit'i geri alıyor. Geçmiş bozulmadan kalıyor, hiçbir şey silinmedi.",
    "graph.explain.revert.empty":
        "Revert durdu: bu değişiklikler {branch} üzerinde zaten geri alınmış, bu yüzden yeni commit boş olurdu. {first} ile atla ya da {second} ile yine de tut.",
    "graph.explain.revert.pending":
        "Revert hazır ama henüz commit'lenmedi: commit'i geri alan değişiklikler hazırlandı ve onları {command} ile kaydedersin.",

    // Moving the branch you are on.
    "graph.explain.fastForward":
        "Fast-forward: {branch} sadece {from} commit'inden {to} commit'ine ilerledi. Yeni bir commit gerekmedi.",
    "graph.explain.rebase.one":
        "{branch}, {onto} üzerine rebase edildi: commit'i yeni kimlikli bir kopya olarak yeniden oynatıldı, orijinali geride kaldı.",
    "graph.explain.rebase.other":
        "{branch}, {onto} üzerine rebase edildi: {count} commit'i yeni kimlikli kopyalar olarak yeniden oynatıldı, orijinaller geride kaldı.",
    "graph.explain.rebase.root.one":
        "{branch} kökünden itibaren rebase edildi: commit'i yeni kimlikli bir kopya olarak yeniden oynatıldı, orijinali geride kaldı.",
    "graph.explain.rebase.root.other":
        "{branch} kökünden itibaren rebase edildi: tüm {count} commit'i yeni kimlikli kopyalar olarak yeniden oynatıldı, orijinaller geride kaldı.",
    "graph.explain.rebase.none":
        "Rebase tamam: yeniden oynatılacak commit kalmadı, bu yüzden {branch} artık doğrudan {to} commit'ini gösteriyor.",
    "graph.explain.rebase.paused":
        "Rebase, ayrık bir HEAD ile {commit} commit'inde durakladı: gerekeni değiştir, sonra {command} ile devam et.",
    "graph.explain.rebase.unchanged":
        "Rebase tamam: her commit tam olarak olduğu gibi kaldı, bu yüzden {branch} hâlâ {commit} commit'ini gösteriyor ve geçmiş değişmedi.",
    "graph.explain.reset.soft.none":
        "Soft reset: {branch}, {from} commit'inden {to} commit'ine taşındı. Aradaki değişiklikler hazırlık alanında, hiçbir commit kaybolmadı.",
    "graph.explain.reset.soft.one":
        "Soft reset: {branch}, {from} commit'inden {to} commit'ine taşındı, aradaki değişiklikler hazırlık alanında. {count} commit artık erişilemez, ama reflog onu hâlâ tutuyor.",
    "graph.explain.reset.soft.other":
        "Soft reset: {branch}, {from} commit'inden {to} commit'ine taşındı, aradaki değişiklikler hazırlık alanında. {count} commit artık erişilemez, ama reflog onları hâlâ tutuyor.",
    "graph.explain.reset.mixed.none":
        "Reset: {branch}, {from} commit'inden {to} commit'ine taşındı. Aradaki değişiklikler hâlâ dosyalarında, sadece hazırlanmamış durumda. Hiçbir commit kaybolmadı.",
    "graph.explain.reset.mixed.one":
        "Reset: {branch}, {from} commit'inden {to} commit'ine taşındı, aradaki değişiklikler dosyalarında hazırlanmamış olarak duruyor. {count} commit artık erişilemez, ama reflog onu hâlâ tutuyor.",
    "graph.explain.reset.mixed.other":
        "Reset: {branch}, {from} commit'inden {to} commit'ine taşındı, aradaki değişiklikler dosyalarında hazırlanmamış olarak duruyor. {count} commit artık erişilemez, ama reflog onları hâlâ tutuyor.",
    "graph.explain.reset.hard.none":
        "Hard reset: {branch}, {from} commit'inden {to} commit'ine taşındı ve dosyaların artık onunla birebir aynı. Hiçbir commit kaybolmadı.",
    "graph.explain.reset.hard.one":
        "Hard reset: {branch}, {from} commit'inden {to} commit'ine taşındı, dosyaların onunla birebir aynı. {count} commit artık erişilemez, onu yalnızca reflog hâlâ tutuyor.",
    "graph.explain.reset.hard.other":
        "Hard reset: {branch}, {from} commit'inden {to} commit'ine taşındı, dosyaların onunla birebir aynı. {count} commit artık erişilemez, onları yalnızca reflog hâlâ tutuyor.",
    "graph.explain.reset.none":
        "{branch}, yeni bir commit olmadan {from} commit'inden {to} commit'ine taşındı. Hiçbir commit kaybolmadı.",
    "graph.explain.reset.one":
        "{branch}, yeni bir commit olmadan {from} commit'inden {to} commit'ine taşındı. {count} commit artık erişilemez, ama reflog onu hâlâ tutuyor.",
    "graph.explain.reset.other":
        "{branch}, yeni bir commit olmadan {from} commit'inden {to} commit'ine taşındı. {count} commit artık erişilemez, ama reflog onları hâlâ tutuyor.",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "{count} commit pull'landı: {branch} henüz yoktu, bu yüzden Git onu {remote} ile aynı olacak şekilde {to} üzerinde oluşturdu.",
    "graph.explain.pull.unborn.other":
        "{count} commit pull'landı: {branch} henüz yoktu, bu yüzden Git onu {remote} ile aynı olacak şekilde {to} üzerinde oluşturdu.",
    "graph.explain.pull.merge":
        "Pull'landı: Git {remote} branch'ini fetch'ledi ve yeni merge commit'i {commit} ile {branch} içine merge etti.",
    "graph.explain.pull.ff.one":
        "{count} commit pull'landı: Git {remote} branch'ini fetch'ledi ve {branch} branch'ini fast-forward ile {from} commit'inden {to} commit'ine ilerletti.",
    "graph.explain.pull.ff.other":
        "{count} commit pull'landı: Git {remote} branch'ini fetch'ledi ve {branch} branch'ini fast-forward ile {from} commit'inden {to} commit'ine ilerletti.",
    "graph.explain.pull.rebase.one":
        "Rebase ile pull'landı: Git {remote} branch'ini fetch'ledi ve commit'ini onun üzerinde yeni kimlikli bir kopya olarak yeniden oynattı.",
    "graph.explain.pull.rebase.other":
        "Rebase ile pull'landı: Git {remote} branch'ini fetch'ledi ve {count} commit'ini onun üzerinde yeni kimlikli kopyalar olarak yeniden oynattı.",
    "graph.explain.pull.rebase.none":
        "Rebase ile pull'landı: {remote} değişikliklerini zaten içeriyordu, bu yüzden {branch} artık sadece {to} commit'ini gösteriyor.",
    "graph.explain.fetch.one":
        "{count} yeni commit fetch'lendi: {remote} artık {to} commit'ini gösteriyor. Kendi branch'lerin yerinden oynamadı.",
    "graph.explain.fetch.other":
        "{count} yeni commit fetch'lendi: {remote} artık {to} commit'ini gösteriyor. Kendi branch'lerin yerinden oynamadı.",
    "graph.explain.fetch.none":
        "Fetch'lendi: {remote} artık {to} commit'ini gösteriyor, yeni commit gerekmedi. Kendi branch'lerin yerinden oynamadı.",
    "graph.explain.fetch.pruned":
        "{remote} artık yok: o branch uzak depoda artık bulunmuyor, bu yüzden Git onun uzak izleme branch'ini de kaldırdı.",
    "graph.explain.push":
        "{branch} push'landı: uzak depo artık commit'lerine sahip ve {remote}, {from} commit'inden {to} commit'ine ilerledi.",
    "graph.explain.push.new":
        "{branch} ilk kez push'landı: artık uzak depoda da var ve {remote}, {to} commit'ini gösteriyor.",
    "graph.explain.push.force":
        "{branch} zorla push'landı: {remote}, {from} commit'inden {to} commit'ine atladı ve branch'in uzak depodaki eski hâlinin üzerine yazıldı.",
    "graph.explain.push.delete": "Uzak depodaki branch silindi: {remote} artık yok, yerel branch'lerine dokunulmadı.",
    "graph.explain.push.many": "{count} branch push'landı: uzak izleme branch'leri artık yerel branch'lerinle aynı.",
    "graph.explain.other.remoteConfig":
        "Bir uzak deponun ayarlarını değiştirdin, bu yüzden Git onun uzak izleme branch'lerini de güncelledi. Uzak deponun kendisinde hiçbir şey değişmedi.",

    // Branches, HEAD and tags.
    "graph.explain.createSwitch":
        "{commit} üzerinde yeni branch {branch} oluştu ve artık onun üzerindesin: yalnızca yeni bir etiket, hiçbir commit kopyalanmadı.",
    "graph.explain.branchCreate":
        "{commit} üzerinde yeni branch {branch}: yalnızca yeni bir etiket, hiçbir commit kopyalanmadı. HEAD olduğu yerde kalıyor.",
    "graph.explain.switch":
        "{branch} branch'ine geçtin: HEAD artık onu gösteriyor ve dosyaların {commit} commit'indeki durumu yansıtıyor.",
    "graph.explain.switch.same":
        "{branch} branch'ine geçtin: o da aynı commit olan {commit} üzerinde, bu yüzden yalnızca HEAD değişti ve dosyaların aynı kaldı.",
    "graph.explain.switch.unborn":
        "HEAD artık henüz hiç commit'i olmayan {branch} branch'ini gösteriyor: sonraki commit'in onu oluşturacak.",
    "graph.explain.switch.forced":
        "{branch} branch'ine geçtin ve onu {from} commit'inden {to} commit'ine taşıdın: HEAD ve dosyaların da onu izledi.",
    "graph.explain.switch.lost.one":
        "{branch} branch'ine geçtin ve {commit} commit'ini geride bıraktın: ona giden bir branch yok, bu yüzden artık erişilemez. Reflog onu hâlâ tutuyor.",
    "graph.explain.switch.lost.other":
        "{branch} branch'ine geçtin ve {count} commit'i geride bıraktın: onlara giden bir branch yok, bu yüzden artık erişilemezler. Reflog onları hâlâ tutuyor.",
    "graph.explain.detach":
        "HEAD artık {commit} üzerinde ayrık: bir branch'te değil, bir commit'tesin. Bu yüzden yeni commit'ler hiçbir branch'e ait olmaz.",
    "graph.explain.detach.move":
        "HEAD, {from} commit'inden {to} commit'ine taşındı ve hâlâ ayrık: onunla birlikte hiçbir branch ilerlemiyor.",
    "graph.explain.detach.move.lost.one":
        "HEAD, {from} commit'inden {to} commit'ine taşındı ve {commit} commit'ini geride bıraktı: ona giden bir branch yok, bu yüzden artık erişilemez. Reflog onu hâlâ tutuyor.",
    "graph.explain.detach.move.lost.other":
        "HEAD, {from} commit'inden {to} commit'ine taşındı ve {count} commit'i geride bıraktı: onlara giden bir branch yok, bu yüzden artık erişilemezler. Reflog onları hâlâ tutuyor.",
    "graph.explain.detach.bisect":
        "Bisect senin için {commit} commit'ine geçti: onu test et, sonra {first} ya da {second} ile işaretle.",
    "graph.explain.branchForce":
        "{branch}, checkout yapılmadan {from} commit'inden {to} commit'ine taşındı: branch, istediğin yere taşıyabileceğin bir etiketten ibaret.",
    "graph.explain.branchForce.lost.one":
        "{branch}, checkout yapılmadan {from} commit'inden {to} commit'ine taşındı. {count} commit artık erişilemez, ama reflog onu hâlâ tutuyor.",
    "graph.explain.branchForce.lost.other":
        "{branch}, checkout yapılmadan {from} commit'inden {to} commit'ine taşındı. {count} commit artık erişilemez, ama reflog onları hâlâ tutuyor.",
    "graph.explain.branchDelete": "{branch} branch'i silindi: yalnızca etiket gitti, commit'lerine hâlâ erişilebilir.",
    "graph.explain.branchDelete.lost.one":
        "{branch} branch'i silindi ve onunla birlikte {commit} commit'ine giden tek yol da gitti: o commit artık erişilemez.",
    "graph.explain.branchDelete.lost.other":
        "{branch} branch'i silindi: {count} commit artık erişilemez, onlara giden bir branch ya da etiket kalmadı.",
    "graph.explain.branchDelete.remote":
        "{remote} uzak izleme branch'i silindi: yalnızca o etiketin yerel kopyası gitti, uzak depodaki branch'e dokunulmadı.",
    "graph.explain.branchRename":
        "{old} artık {new} adını taşıyor: hâlâ aynı commit olan {commit} üzerinde, yalnızca etiket değişti.",
    "graph.explain.tagCreate":
        "{tag} etiketi artık {commit} commit'ini işaretliyor: bir branch'in aksine, commit'lediğinde yerinden oynamaz.",
    "graph.explain.tagCreate.moved":
        "{tag} etiketi artık {from} yerine {to} commit'ini işaretliyor: etiketler normalde hiç taşınmaz, bu yüzden zorla taşınması gerekti.",
    "graph.explain.tagDelete": "{tag} etiketi silindi: {commit} commit'inin kendisine dokunulmadı.",
    "graph.explain.tagDelete.lost.one":
        "{tag} etiketi silindi: {commit} commit'ine giden tek yol oydu, bu yüzden o commit artık erişilemez.",
    "graph.explain.tagDelete.lost.other":
        "{tag} etiketi silindi: onun {count} commit'ine giden başka bir yol yok, bu yüzden artık erişilemezler.",

    // The stash.
    "graph.explain.stashPush":
        "Stash'lendi: commit'lenmemiş değişikliklerin kenara kondu ve dosyaların yeniden temiz. {command} onları geri getirir.",
    "graph.explain.stashPop": "Stash'lediğin değişiklikler dosyalarına geri döndü ve stash kaydı silindi.",
    "graph.explain.stashPop.apply":
        "Stash'lediğin değişiklikler dosyalarına geri döndü, kayıt da stash'te kalmaya devam ediyor.",
    "graph.explain.stashDrop.one": "Bir stash kaydı silindi: içindeki değişiklikler gitti.",
    "graph.explain.stashDrop.other": "{count} stash kaydı silindi: içlerindeki değişiklikler gitti.",

    // The staging area and the working tree.
    "graph.explain.stage.one": "{file} dosyası artık hazırlandı: sonraki commit'ine girecek. Geçmiş henüz değişmedi.",
    "graph.explain.stage.other":
        "{count} dosya artık hazırlandı: hepsi sonraki commit'ine girecek. Geçmiş henüz değişmedi.",
    "graph.explain.stage.removed.one":
        "{file} dosyasının silinmesi hazırlandı: sonraki commit'in bu dosyayı artık içermeyecek, eski commit'ler ise hâlâ içeriyor.",
    "graph.explain.stage.removed.other":
        "{count} dosyanın silinmesi hazırlandı: sonraki commit'in bunları artık içermeyecek, eski commit'ler ise hâlâ içeriyor.",
    "graph.explain.unstage.one":
        "{file} dosyası artık hazırlanmış değil: değişikliklerin hâlâ dosyada, sadece sonraki commit'e girmeyecekler.",
    "graph.explain.unstage.other":
        "{count} dosya artık hazırlanmış değil: değişikliklerin hâlâ dosyalarda, sadece sonraki commit'e girmeyecekler.",
    "graph.explain.discard.one":
        "{file} dosyasındaki değişikliklerin atıldı: dosya son hazırlanan ya da commit'lenen sürümüne döndü. Bunun geri dönüşü yok.",
    "graph.explain.discard.other":
        "{count} dosyadaki değişikliklerin atıldı: dosyalar son hazırlanan ya da commit'lenen sürümlerine döndü. Bunun geri dönüşü yok.",
    "graph.explain.worktree.one":
        "{file} dosyası çalışma dizininde değişti: Git bunu görüyor, ama henüz hiçbir şey hazırlanmadı ya da commit'lenmedi.",
    "graph.explain.worktree.other":
        "{count} dosya çalışma dizininde değişti: Git bunları görüyor, ama henüz hiçbir şey hazırlanmadı ya da commit'lenmedi.",
    "graph.explain.worktree.new.one":
        "{file} çalışma dizininde yeni bir dosya: Git onu görüyor ama sen hazırlayana kadar izlemiyor.",
    "graph.explain.worktree.new.other":
        "Çalışma dizininde {count} yeni dosya var: Git onları görüyor ama sen hazırlayana kadar izlemiyor.",
    "graph.explain.worktree.unchanged":
        "{command} komutu Git'in gördüğünü değiştirmedi: değişmiş sayılan dosyalar öncekiyle aynı ve geçmişe dokunulmadı.",

    // Nothing to see, or nothing we have a sentence for.
    "graph.explain.readOnly":
        "{command} komutu yalnızca bakar: sana bir şey gösterdi ve depoda hiçbir şeyi değiştirmedi.",
    "graph.explain.readOnly.noop":
        "Hiçbir şey değişmedi: {command} komutu commit'leri, branch'leri ve dosyaları tam olarak oldukları gibi bıraktı.",
    "graph.explain.readOnly.nothing":
        "Hiçbir şey değişmedi: commit'ler, branch'ler ve dosyalar tam olarak eskisi gibi.",
    "graph.explain.other": "Komutun depoyu değiştirdi: aşağıdaki liste tam olarak neyin değiştiğini gösteriyor.",
    "graph.explain.unstage.removed.one":
        "{file} artık sonraki commit'inle silinmeyecek. Dosya diskte hâlâ yok, bu yüzden artık hazırlanmamış bir değişiklik sayılır.",
    "graph.explain.unstage.removed.other":
        "{count} dosya artık sonraki commit'inle silinmeyecek. Dosyalar diskte hâlâ yok, bu yüzden artık hazırlanmamış değişiklik sayılırlar.",
    "graph.explain.unstage.tracked.one":
        "{file} yine takip ediliyor: sonraki commit'in onu silmek yerine korur ve diskteki dosya değişmedi.",
    "graph.explain.unstage.tracked.other":
        "{count} dosya yine takip ediliyor: sonraki commit'in onları silmek yerine korur ve diskteki dosyalar değişmedi.",
    "graph.explain.deleted.one":
        "{file} silindi: Git onu hiç takip etmedi, bu yüzden hiçbir commit'te kopyası yok. Geri alma yok.",
    "graph.explain.deleted.other":
        "Takip edilmeyen {count} dosya silindi: Git onları hiç takip etmedi, bu yüzden hiçbir commit'te kopyaları yok. Geri alma yok.",
    "graph.explain.patch.stage":
        "{command} seçtiğin değişiklikleri hazırladı: sonraki commit'ine girecekler. Atladıkların dosyalarında, hazırlanmadan kalır.",
    "graph.explain.patch.unstage":
        "{command} seçtiğin değişiklikleri hazırlık alanından çıkardı: dosyalarında duruyorlar, sadece sonraki commit'in dışında.",
    "graph.explain.patch.discard":
        "{command} seçtiğin değişiklikleri attı: dosyalarından tamamen gittiler. Atladıkların hâlâ orada.",
    "graph.explain.cd":
        "Şimdi {folder} içindesin: Git komutları buradan itibaren bu repository üzerinde çalışır. Commit'ler, branch'ler ve dosyalar değişmedi.",
    "graph.explain.cd.moved":
        "Terminal {folder} klasörüne geçti. Git komutları yalnızca bir repository içinde çalışır ve repository'de hiçbir şey değişmedi.",
    "graph.explain.cd.noRepo":
        "Şimdi {folder} içindesin. Henüz repository yok: {command} tam burada bir tane oluşturur.",
};

export default graphExplain;
