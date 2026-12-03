// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam = {
    "exam.title": "Final sınavı",

    // Briefing
    "exam.briefing.lead":
        "Dört gerçek Git senaryosu, tek bir geri sayım, sıfır ipucu. Sınavı geç, sertifika senin olsun.",
    "exam.rules.time.title": "{minutes} dakika",
    "exam.rules.time.body":
        "Tüm sınav için tek bir süre var. Sayfayı yenilesen ya da sayfadan ayrılsan da süre işlemeye devam eder.",
    "exam.rules.tasks.title": "{count} görev",
    "exam.rules.tasks.body": "Kursun her bölümünden bir görev. Aralarında istediğin zaman geçiş yapabilirsin.",
    "exam.rules.hints.title": "İpucu yok",
    "exam.rules.hints.body":
        "İpucu düğmesi yok, kendiliğinden işaretlenen kontrol listesi yok, görsel mod yok. Sadece sen ve terminal.",
    "exam.rules.pass.title": "{count} görevden {passMark} tanesi yeter",
    "exam.rules.pass.body":
        "Repository doğru duruma geldiği anda görev sayılır. Gerçek Git'in kabul ettiği her yol geçerlidir.",
    "exam.start": "Sınava başla",
    "exam.locked.title": "Son seviyeden sonra açılır",
    "exam.locked.body":
        "Önce bu kurstaki tüm seviyeleri tamamla. Şu ana kadar {total} seviyeden {done} tanesini bitirdin.",
    "exam.locked.cta": "Kursa devam et",
    "exam.backToCourse": "Kursa dön",
    "exam.best.passed": "{date} tarihinde geçildi · en iyi sonuç: {solved}/{total}",
    "exam.best.notPassed": "Şimdiye kadarki en iyi sonucun: {total} görevden {solved} · deneme sayısı: {attempts}",
    "exam.grandfathered":
        "Sertifikan, sınav henüz yokken verildi ve geçerliliğini koruyor. Sınavı geçersen bu başarı da sertifikana eklenir.",
    "exam.rail.label": "Sertifikaya giden yolun",
    "exam.rail.certificate": "Sertifika",
    "exam.rail.stageDone": "{done}/{total} seviye",

    // Running
    "exam.hud.tasks": "Sınav görevleri",
    "exam.hud.taskButton": "Görev {n}: {title}, {state}",
    "exam.hud.solved": "çözüldü",
    "exam.hud.open": "açık",
    "exam.hud.progress": "{solved}/{total} çözüldü · geçmek için {passMark}",
    "exam.clock.label": "Kalan süre",
    "exam.clock.lastMinute": "Son dakika",
    "exam.clock.announceFive": "5 dakika kaldı.",
    "exam.clock.announceOne": "1 dakika kaldı.",
    "exam.submit": "Teslim et",
    "exam.task.counter": "Görev {n}/{total}",
    "exam.task.goals": "Hedef",
    "exam.task.solvedTitle": "Çözüldü",
    "exam.task.solvedBody": "Repository tam olması gerektiği gibi. Bu görev sayılır.",
    "exam.task.next": "Sonraki görev",
    "exam.task.reset": "Görevi yeniden başlat",
    "exam.task.tabTask": "Görev",
    "exam.task.tabGraph": "Grafik",
    "exam.task.keepsState":
        "Her görevin kendi repository'si var. Görev değiştirdiğinde ya da sayfayı yenilediğinde repository bıraktığın gibi kalır.",
    "exam.reset.title": "Bu görev yeniden başlatılsın mı?",
    "exam.reset.body": "Görevin repository'si en başa döner. Süre işlemeye devam eder.",
    "exam.reset.confirm": "Görevi yeniden başlat",
    "exam.keepWorking": "Çalışmaya devam et",
    "exam.submitDialog.title": "Şimdi teslim edilsin mi?",
    "exam.submitDialog.pass": "{total} görevden {solved} tanesini çözdün. Geçmek için bu yeterli.",
    "exam.submitDialog.fail": "{total} görevden {solved} tanesini çözdün. Geçmek için {passMark} görev gerekiyor.",
    "exam.announce.solved": "Görev {n} çözüldü.",
    "exam.terminal.intro": "Final sınavı · görev {n}: {title}",
    "exam.terminal.solved": "✓ Görev çözüldü. Burada yazmaya devam etsen bile sayılır.",
    "exam.terminal.noHints": "Burada ipucu yok. Repository doğru duruma gelir gelmez görev çözülmüş sayılır.",
    "exam.terminal.noNext": "Sınavda 'next' yok. Yukarıdan başka bir görev seç ya da teslim et.",
    "exam.terminal.opening": "{file} editörde açılıyor...",
    "exam.terminal.unlocked": "🎓 Final sınavının kilidi açıldı: {count} görev, {minutes} dakika, ipucu yok.",
    "exam.terminal.redirecting": "Sınav bilgilendirme sayfasına yönlendiriliyorsun...",

    // Results
    "exam.result.passed": "Geçtin!",
    "exam.result.failed": "Henüz geçemedin",
    "exam.result.passedBody": "{total} görevden {solved} tanesini {time} içinde çözdün. Sertifikanın kilidi açıldı.",
    "exam.result.failedBody":
        "{total} görevden {solved} tanesini çözdün. Geçmek için {passMark} görev gerekiyor; yeni bir denemede görevler yeniden seçilir.",
    "exam.result.timeout": "Süre doldu.",
    "exam.result.score": "Çözülen görevler",
    "exam.result.time": "Kullanılan süre",
    "exam.result.taskSolved": "çözüldü",
    "exam.result.taskMissed": "çözülmedi",
    "exam.result.getCertificate": "Sertifikanı al",
    "exam.result.retry": "Yeni bir deneme başlat",
    "exam.result.practice": "Seviyelerde pratik yap",

    // Certificates and the stage map
    "exam.certificate.pending": "Final sınavı bekliyor",
    "exam.certificate.pendingBody": "Tüm seviyeler tamamlandı. Bu sertifikanın kilidini açmak için final sınavını geç.",
    "exam.certificate.take": "Final sınavına gir",
    "exam.certificate.passed": "Sınav geçildi · {solved}/{total}",
    "exam.map.facts": "{minutes} dk · {count} görev · ipucu yok",
    "exam.map.locked": "Yukarıdaki tüm seviyeler tamamlanınca açılır ({done}/{total}).",
    "exam.map.ready": "Tüm seviyeler tamamlandı. Sertifikana son bir adım kaldı.",
    "exam.map.passed":
        "{total} görevden {solved} tanesiyle geçtin. Süreni kısaltmak için istediğin zaman yeniden dene.",
    "exam.map.grandfathered": "Sertifikan geçerliliğini koruyor. Sınavı geç, bu başarı da sertifikana eklensin.",
    "exam.map.open": "Sınava git",
    "exam.map.passedChip": "Geçildi",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "İlk commit'in",
    "exam.task.beginner-first-commit.brief":
        "Robin'in `index.html` ve `style.css` dosyalarından oluşan portfolyo sitesi henüz sürüm kontrolü altında değil. Klasörü bir Git repository'sine dönüştür ve iki dosyayı da `main` branch'indeki ilk commit ile kayıt altına al.",
    "exam.task.beginner-first-commit.goal.repo": "Klasör bir Git repository'si ve aktif branch `main`",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` ve `style.css`, `main` branch'inde commit'lenmiş",
    "exam.task.beginner-first-commit.goal.clean": "Commit'lenmemiş hiçbir şey kalmamış",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "Yalnızca hazır olanı commit'le",
    "exam.task.beginner-partial-commit.brief":
        "`src/app.js` dosyasında yaptığın değişiklik (boş to-do'lar artık yok sayılıyor) tamamlandı, ama `src/experiment.js` yarım kalmış bir deneme. Bitmiş değişikliği `main` branch'inde commit'le; deneme ise hiçbir commit'e girmesin ama kaybolmasın da.",
    "exam.task.beginner-partial-commit.goal.app":
        "`src/app.js` dosyasındaki bitmiş değişiklik `main` branch'inde commit'lenmiş",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js`, `main` branch'indeki hiçbir commit'te yok ama hâlâ çalışma dizininde duruyor",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "Takım notlarını taşı",
    "exam.task.beginner-rename-file.brief":
        "`notes.txt` dosyasındaki takım notları, Markdown dosyası olarak `docs` klasöründe durmalı. Dosyayı içeriğini değiştirmeden `docs/notes.md` konumuna taşı ve bu taşımayı `main` branch'inde commit'le.",
    "exam.task.beginner-rename-file.goal.moved":
        "`docs/notes.md`, orijinal içeriğiyle `main` branch'inde commit'lenmiş",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` artık `main` branch'inde yer almıyor",
    "exam.task.beginner-rename-file.goal.clean": "Commit'lenmemiş hiçbir şey kalmamış",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "Başıboş log dosyasını kaldır",
    "exam.task.beginner-remove-file.brief":
        "Bir takım arkadaşın `debug.log` dosyasını yanlışlıkla commit'lemiş; oysa log dosyalarının repository'de işi yok. Dosyayı bir commit ile `main` branch'inden kaldır, diskinden de sil ve diğer tüm dosyaları koru.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` artık `main` branch'inde yer almıyor",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` artık çalışma dizininde yok",
    "exam.task.beginner-remove-file.goal.others":
        "`README.md`, `package.json` ve `src/server.js` hâlâ commit'lenmiş durumda",
    "exam.task.beginner-remove-file.goal.clean": "Commit'lenmemiş hiçbir şey kalmamış",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "Bir feature branch başlat",
    "exam.task.beginner-feature-branch.brief":
        "Bir iletişim sayfası yaptın: `contact.html`. Ama sayfa henüz `main` için hazır değil. Onu `feature/contact` adında yeni bir branch'te commit'le ve `main` branch'ini tam olduğu yerde bırak.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html`, `feature/contact` branch'inde commit'lenmiş",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` hâlâ öncekiyle aynı commit'i işaret ediyor",
    "exam.task.beginner-feature-branch.goal.clean": "Commit'lenmemiş hiçbir şey kalmamış",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "Eski branch'leri temizle",
    "exam.task.beginner-branch-cleanup.brief":
        "Temizlik zamanı: `feature/old-header` çoktan `main` branch'ine merge edildi, `experiment/dark-mode` fikrinden ise tamamen vazgeçildi. İki branch'i de sil; ama üzerinde hâlâ çalışılan `feature/search` branch'ini koru ve `main` branch'ini olduğu gibi bırak.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "Merge edilmiş `feature/old-header` branch'i silinmiş",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` silinmiş ve başka hiçbir branch onun commit'ini içermiyor",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` hâlâ var ve değişmemiş",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` değişmemiş",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "Branch'ini yayınla",
    "exam.task.beginner-publish-branch.brief":
        "`feature/login` branch'indeki iki commit'in yalnızca senin bilgisayarında duruyor; `src/login.js` dosyasındaki son düzeltmen ise henüz commit'lenmedi bile. Bir takım arkadaşın hepsini incelemek istiyor: her şeyi `feature/login` adıyla `origin` remote'una aktar ve yerel branch'inin `origin/feature/login` branch'ini takip etmesini sağla.",
    "exam.task.beginner-publish-branch.goal.fix":
        "`src/login.js` dosyasındaki düzeltme `feature/login` branch'inde commit'lenmiş",
    "exam.task.beginner-publish-branch.goal.pushed":
        "`origin` remote'unda `feature/login` var ve yerel branch'inle senkron",
    "exam.task.beginner-publish-branch.goal.tracking":
        "Yerel `feature/login` branch'in `origin/feature/login` branch'ini takip ediyor",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "GitHub'a bağlan",
    "exam.task.beginner-connect-remote.brief":
        "Portfolyon bugüne kadar yalnızca dizüstü bilgisayarında duruyordu. Az önce `https://github.com/robin/portfolio.git` adresinde boş bir repository oluşturdun: onu `origin` adıyla kaydet, `main` branch'ini oraya aktar ve yerel `main` branch'inin `origin/main` branch'ini takip etmesini sağla.",
    "exam.task.beginner-connect-remote.goal.remote":
        "`origin` adında bir remote, `https://github.com/robin/portfolio.git` adresine işaret ediyor",
    "exam.task.beginner-connect-remote.goal.pushed":
        "`origin` remote'unda `main` var ve yerel `main` branch'inle senkron",
    "exam.task.beginner-connect-remote.goal.tracking": "Yerel `main` branch'in `origin/main` branch'ini takip ediyor",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "Çakışmalı merge",
    "exam.task.advanced-merge-conflict.brief":
        "`feature/pricing` branch'i Pro fiyatını yükseltip `$12 / month` yapıyor; `main`'de ise fiyatın hemen üstündeki satıra yeni `Plans for growing teams` başlığı eklendi. `feature/pricing` branch'ini `main`'e kat: `pricing.html` dosyası `main`'deki başlığı korusun ve yalnızca yeni fiyatı göstersin.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main`, `feature/pricing` branch'inden gelen `Raise Pro price to $12` commit'ini içeriyor",
    "exam.task.advanced-merge-conflict.goal.content":
        "`main`'deki `pricing.html`: `main`'deki başlık, yalnızca `$12 / month` fiyatı, çakışma işareti yok",
    "exam.task.advanced-merge-conflict.goal.finished":
        "Yarım kalmış bir merge, rebase ya da başka bir Git işlemi yok; commit'lenmemiş hiçbir şey de kalmadı",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "Yarıda kalan merge'ü tamamla",
    "exam.task.advanced-finish-merge.brief":
        "`hotfix/timeout` branch'ini `main`'e merge ederken `config.json` dosyasında bir çakışma çıktı ve merge yarıda kaldı. Merge'ü tamamla: `main`'deki `config.json` geçerli bir JSON olsun; hotfix'ten gelen `\"timeout\": 30` değerini ve `main`'den gelen yeni `\"retries\": 3` ayarını içersin, diğer tüm ayarlar ise değişmeden kalsın.",
    "exam.task.advanced-finish-merge.goal.merged": "`main`, `hotfix/timeout` branch'inden gelen commit'i içeriyor",
    "exam.task.advanced-finish-merge.goal.config":
        '`main`\'deki `config.json`: geçerli JSON, `"timeout": 30`, `"retries": 3`, diğer ayarlar korunmuş',
    "exam.task.advanced-finish-merge.goal.finished":
        "Yarım kalmış bir merge, rebase ya da başka bir Git işlemi yok; commit'lenmemiş hiçbir şey de kalmadı",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "Push'lanmış bir commit'i geri al",
    "exam.task.advanced-revert-public.brief":
        "`main`'deki en yeni commit olan `Enable experimental cache` zaten `origin`'de ve üretim ortamını bozdu. Yayınlanmış geçmişi yeniden yazmadan, tam olarak bu commit'in yaptığı değişiklikleri geri al ve düzeltmeyi `origin/main`'e de ulaştır.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` hâlâ `main`'in geçmişinde duruyor",
    "exam.task.advanced-revert-public.goal.undone":
        "`main`'de `experimentalCache` yeniden `false` ve `src/cache.js` artık yok",
    "exam.task.advanced-revert-public.goal.health": "Bir önceki commit'ten gelen `/health` endpoint'i hâlâ `main`'de",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` de geri almayı içeriyor: `main` ile aynı commit'e işaret ediyor",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "Commit'lenmiş gizli bilgiyi kaldır",
    "exam.task.advanced-undo-local-commit.brief":
        "`main`'deki en yeni commit'in henüz push'lanmadı, ama `src/app.js` dosyasındaki istenen değişikliğin yanı sıra `secrets.env` dosyasını da içine almış. Şunu sağla: `main`'deki hiçbir commit `secrets.env` dosyasını içermesin ve Git onu artık izlemesin, ama dosyanın kendisi diskinde kalsın; `src/app.js` değişikliği ise commit'lenmiş olarak kalsın.",
    "exam.task.advanced-undo-local-commit.goal.no-secret":
        "`main`'in geçmişindeki hiçbir commit `secrets.env` dosyasını içermiyor",
    "exam.task.advanced-undo-local-commit.goal.change":
        "`src/app.js` dosyasındaki yeniden deneme değişikliği `main`'de commit'lenmiş",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` hâlâ diskinde, ama ne Git tarafından izleniyor ne de staging'de",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "Arada hızlı bir düzeltme",
    "exam.task.advanced-stash-hotfix.brief":
        "`feature/profile` branch'inde `src/profile.js` üzerindeki işini yarılamışken biri `main`'deki `README.md` dosyasında `Instalation` başlığını fark ediyor. Bunu `main`'de bir commit ile `Installation` olarak düzelt, sonra kaldığın yerden devam et: `feature/profile` branch'ine geri dön, bitmemiş işin de hâlâ commit'lenmemiş dursun (geride bir stash kaydının kalması sorun değil).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`main`'deki `README.md` dosyasında `Installation` yazıyor ve bu düzeltme, `src/profile.js` üzerindeki işin karışmadan commit'lendi",
    "exam.task.advanced-stash-hotfix.goal.back":
        "Yeniden `feature/profile` branch'indesin ve branch hâlâ aynı commit'e işaret ediyor",
    "exam.task.advanced-stash-hotfix.goal.work":
        "`src/profile.js` üzerindeki bitmemiş işin, commit'lenmemiş hâlde çalışma dizinine geri döndü",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "Doğru stash'i seç",
    "exam.task.advanced-stash-apply-branch.brief":
        "Stash'inde iki kayıt var: `src/search.js` üzerindeki işi içeren `search filter` ve onun üstünde duran `debug logging`. Arama filtresi işini yeni bir `feature/search-filter` branch'inde commit'le, `main`'e dokunma ve debug log'larını ileride kullanmak üzere stash'te tut.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` branch'inde arama filtresi işi, debug log'ları olmadan commit'lenmiş",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` hâlâ aynı commit'e işaret ediyor",
    "exam.task.advanced-stash-apply-branch.goal.clean": "Çalışma dizininde commit'lenmemiş hiçbir şey kalmadı",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "`debug logging` değişiklikleri hâlâ stash'te",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "Önce arayı kapat, sonra push'la",
    "exam.task.advanced-pull-before-push.brief":
        "`main`'deki `Add coupon support to cart` commit'in henüz push'lanmadı; bu arada bir takım arkadaşın `origin/main`'e `Validate shipping address` commit'ini push'ladı. Onunkini kaybetmeden kendi commit'ini `origin/main`'e ulaştır; sonunda `main` ile `origin/main` aynı commit'te olsun.",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main`'de kupon değişikliğin var ve `Validate shipping address` hâlâ duruyor",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` ve `origin/main` aynı commit'e işaret ediyor",
    "exam.task.advanced-pull-before-push.goal.finished":
        "Yarım kalmış bir merge, rebase ya da başka bir Git işlemi yok; commit'lenmemiş hiçbir şey de kalmadı",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "2.0 sürümünü yayına al",
    "exam.task.advanced-release-tag.brief":
        "QA ekibi `release/2.0` için onay verdi. Şimdi yayına al: `release/2.0` branch'indeki her şey `main`'e aktarılsın (bu arada ona da ayrı bir düzeltme geldi), `v2.0.0` tag'i `main`'in yeni ucunu işaretlesin ve ardından release branch'i silinsin.",
    "exam.task.advanced-release-tag.goal.merged":
        "`release/2.0` branch'indeki her şey `main`'de ve `main` kendi commit'lerinden hiçbirini kaybetmedi",
    "exam.task.advanced-release-tag.goal.tagged": "`v2.0.0` tag'i `main`'in ucuna işaret ediyor",
    "exam.task.advanced-release-tag.goal.deleted": "`release/2.0` branch'i artık yok",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "Feature branch'ini güncelle",
    "exam.task.pro-rebase-onto-main.brief":
        "Sen `feature/api` üzerinde çalışırken `origin`'deki `main`'e bir takım arkadaşının iki commit'i geldi; yerel `main`'inde bunlar henüz yok. Önce yerel `main`'ini güncelle, sonra `feature/api` branch'ini doğrusal bir geçmişle onun üzerine yerleştir ve iki commit'ini de koru.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "Yerel `main`'in, `origin`'deki `main` kadar güncel",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api`, takım arkadaşının iki yeni commit'i üzerine kurulu",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` branch'inin geçmişi doğrusal, merge commit'i yok",
    "exam.task.pro-rebase-onto-main.goal.commits":
        "İki commit'in de değişiklikleriyle birlikte hâlâ `feature/api` üzerinde",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "Çakışmaya rağmen branch'i güncelle",
    "exam.task.pro-rebase-conflict.brief":
        "`main`'de `src/config.js` dosyasına yeni bir `retries` ayarı eklendi, hem de senin `feature/currency` branch'inin `currency` ayarını eklediği satırın ta kendisine. Branch'ini doğrusal bir geçmişle güncel `main`'in üzerine yerleştir; iki ayarı da, iki commit'ini de koru ve hiçbir şeyi yarım bırakma.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "`feature/currency`, doğrusal bir geçmişle güncel `main` üzerine kurulu",
    "exam.task.pro-rebase-conflict.goal.commits": "İki commit'in de hâlâ `feature/currency` üzerinde",
    "exam.task.pro-rebase-conflict.goal.config":
        '`feature/currency` branch\'indeki `src/config.js` dosyasında `retries: 3` ve `currency: "EUR"` var, çakışma işareti yok',
    "exam.task.pro-rebase-conflict.goal.finished": "Yarım kalan ya da commit'lenmemiş hiçbir şey yok",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "Dağınık bir branch'i toparla",
    "exam.task.pro-squash-wip.brief":
        "Kod incelemesinden önce `feature/checkout` branch'ini toparla: dört commit'i (gerçek bir commit, iki WIP commit'i ve bir yazım hatası düzeltmesi), `main`'in hemen üzerinde duran ve adı `Add checkout page` olan tek bir commit'e dönüşmeli. Dosyalar tam olarak şu anki hâlleriyle kalmalı.",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout`, `main`'in tam olarak bir commit önünde",
    "exam.task.pro-squash-wip.goal.subject": "Bu commit'in adı `Add checkout page`",
    "exam.task.pro-squash-wip.goal.content": "`feature/checkout` üzerindeki dosyalar tam olarak eskisi gibi",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "Bir commit'i geçmişten çıkar",
    "exam.task.pro-drop-commit.brief":
        "`feature/reports` branch'inin ortadaki commit'i olan `Add debug logging` bir hataydı. Pull request'i açmadan önce onu hiç var olmamış gibi branch'ten çıkar; diğer iki commit'i ise kodlarıyla birlikte koru.",
    "exam.task.pro-drop-commit.goal.no-commit":
        "`feature/reports` branch'inin geçmişinde artık `Add debug logging` yok",
    "exam.task.pro-drop-commit.goal.no-code": "Branch'te ne `src/debug.js` ne de herhangi bir debug çağrısı kaldı",
    "exam.task.pro-drop-commit.goal.kept":
        "`Add monthly report` ve `Export report as CSV` kodlarıyla birlikte hâlâ yerinde",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "Kaybolan bir commit'i kurtar",
    "exam.task.pro-reflog-rescue.brief":
        "Dün `Add payment validation` commit'in yanlışlıkla çöpe gitti: artık hiçbir branch ona işaret etmiyor ve o zamandan beri `Document setup steps` commit'ini de oluşturdun. Daha yeni olanı kaybetmeden kayıp commit'i `main`'e geri getir.",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` yeniden `Add payment validation` commit'ini içeriyor",
    "exam.task.pro-reflog-rescue.goal.code":
        "`main`'deki `src/payment.js` dosyasında `validateCard` fonksiyonu yeniden var",
    "exam.task.pro-reflog-rescue.goal.kept":
        "`Document setup steps` commit'i, `README.md` değişiklikleriyle birlikte hâlâ `main`'de",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "Silinen bir branch'i geri getir",
    "exam.task.pro-restore-deleted-branch.brief":
        "`feature/search` branch'ini yanlışlıkla sildin, ardından da `main`'i güncelledin. Branch hiç `origin`'e ulaşmamıştı, yani iki commit'i başka hiçbir yerde yok. Onu tam olarak eski hâliyle, son commit'i olan `Rank title matches first` üzerinde geri getir; bu sefer `origin`'e de yedekle ve `main`'e dokunma.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` yeniden var ve `Rank title matches first` commit'ine işaret ediyor",
    "exam.task.pro-restore-deleted-branch.goal.backed-up":
        "`origin`'de de `feature/search` var ve aynı commit'e işaret ediyor",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` değişmeden kaldı",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "Yalnızca hotfix'i yayına al",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "`Fix XSS in comments` güvenlik düzeltmesi, `develop` üzerinde bitmemiş bir feed özelliğinin iki commit'i arasında duruyor. Yalnızca bu düzeltmeyi yayına al: onu `main`'e ekle, `v1.0.1` olarak tag'le, ardından `main`'i ve tag'i `origin`'de yayınla.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix":
        "`main`'de, escaping koduyla birlikte `Fix XSS in comments` commit'i var",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "`develop` branch'indeki feed işinden hiçbir şey `main`'de yok",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "`v1.0.1` tag'i `main`'deki en yeni commit'e işaret ediyor",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin`'de güncellenmiş `main` ve `v1.0.1` tag'i var",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "Sürüm commit'ini düzelt",
    "exam.task.pro-amend-release.brief":
        "`Prepare relase` adlı en yeni commit'inin mesajında bir yazım hatası var ve hâlâ izlenmeyen `CHANGELOG.md` dosyası da bu commit'te eksik. Commit henüz `origin`'e ulaşmadı; bu yüzden yeni bir commit eklemek yerine bu commit'in kendisini düzelt: mesajı `Prepare release` olsun ve changelog'u da içersin. Ardından onu `v3.0.0` adlı açıklamalı bir tag'le işaretle.",
    "exam.task.pro-amend-release.goal.message": "`main`'deki en yeni commit'in adı `Prepare release`",
    "exam.task.pro-amend-release.goal.changelog":
        "`CHANGELOG.md` dosyasını içeriyor ve `package.json` sürümünü hâlâ `3.0.0`'a yükseltiyor",
    "exam.task.pro-amend-release.goal.no-extra": "Fazladan commit yok: hâlâ doğrudan `Add PDF export` üzerinde duruyor",
    "exam.task.pro-amend-release.goal.tag": "Açıklamalı `v3.0.0` tag'i bu commit'e işaret ediyor",
};

export default exam;
