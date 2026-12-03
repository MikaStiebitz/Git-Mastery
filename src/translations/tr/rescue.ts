/**
 * Acil durum bulucu (“İmdat, …”). Anahtar şeması için bkz. src/lib/rescue/keys.ts.
 *
 * Her `phrase`, `rescue.prefix` ile başlayan cümleyi sürdürür; böylece sayfa “İmdat,” kısmını
 * gösterişli yazı tipinde, devamını okuma yazı tipinde basabilir. Her adım notu üstündeki komuta
 * aittir; komutların kendisi src/lib/rescue/situations.ts içinde durur ve asla çevrilmez.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "Git Kurtarma",
    "rescue.prefix": "İmdat,",
    "rescue.intro":
        "Gerçek Git aksilikleri ve seni onlardan kurtaran komutlar. Her çözüm gerçek Git üzerinde çalıştırılarak denendi ve çoğu seni doğrudan onun pratiğini yapabileceğin bir seviyeye götürüyor.",
    "rescue.searchLabel": "Ne olduğunu anlat ya da hata mesajını yapıştır",
    "rescue.searchHint": "Kendi kelimelerinle anlat ya da Git'in yazdığını yapıştır.",
    "rescue.searchShortcut": "Sayfanın neresinde olursan ol, aramak için / tuşuna bas.",
    "rescue.count": "{count} çözüm",
    "rescue.results": "{count} sonuç",
    "rescue.resultsOne": "1 sonuç",
    "rescue.noResultsStatus": "Sonuç yok",
    "rescue.clear": "Aramayı temizle",
    "rescue.categoriesLabel": "Bir konuya atla",
    "rescue.emptyTitle": "“{query}” ile eşleşen bir şey yok",
    "rescue.emptyText":
        "Daha az ya da farklı kelimeler dene veya Git'in yazdığı satırı aynen yapıştır. Hata mesajları çoğu zaman en hızlı yoldur.",
    "rescue.showAll": "Tüm çözümleri göster",
    "rescue.suggest": "GitHub'da bir aksilik öner",
    "rescue.missing": "Başındaki dert burada yok mu?",
    "rescue.back": "Tüm çözümler",
    "rescue.gitSays": "Git ne diyor",
    "rescue.fixTitle": "Çözüm",
    "rescue.whyTitle": "Bu neden işe yarıyor",
    "rescue.relatedTitle": "Çoğu zaman ardından gelenler",
    "rescue.practiceTitle": "Güvenle pratik yap",
    "rescue.practiceText":
        "Bu çözümün arkasındaki komutlarla, bozduğun hiçbir şeyin gerçek olmadığı bir seviyede pratik yap.",
    "rescue.practiceButton": "Seviyeyi oyna",
    "rescue.playgroundTitle": "Playground'da dene",
    "rescue.playgroundText":
        "Durumu bir sandbox repository'sinde yeniden oluştur ve çözümü rutin hâline gelene kadar çalıştır. Oradaki hiçbir şey gerçek değil.",
    "rescue.playgroundButton": "Playground'u aç",
    "rescue.copy": "Kopyala",
    "rescue.copied": "Kopyalandı",
    "rescue.copyFailed": "Kopyalanamadı",
    "rescue.examplesHint": "sadece bir örnek. Yerine kendi değerini yaz.",
    "rescue.danger.discards": "Commit'lenmemiş değişiklikleri siler",
    "rescue.danger.rewrites": "Push'lanmış geçmişi yeniden yazar",
    "rescue.variant.local": "Henüz push'lanmadı",
    "rescue.variant.pushed": "Zaten push'landı",

    // Categories
    "rescue.category.setup": "İlk adımlar",
    "rescue.category.commits": "Commit'ler",
    "rescue.category.undo": "Geri alma ve kurtarma",
    "rescue.category.conflicts": "Çakışmalar",
    "rescue.category.branches": "Branch'ler ve HEAD",
    "rescue.category.remote": "Push ve pull",
    "rescue.category.history": "Dedektiflik",

    // Before/after graph
    "rescue.graph.title": "Geçmişine ne oluyor",
    "rescue.graph.before": "Önce",
    "rescue.graph.after": "Sonra",
    "rescue.graph.points": "{ref}, {commit} commit'ini gösteriyor.",
    "rescue.graph.headOn": "HEAD, {branch} branch'inde.",
    "rescue.graph.detached": "HEAD detached durumda ve doğrudan {commit} commit'ini gösteriyor.",
    "rescue.graph.new": "Yeni commit: {commits}.",
    "rescue.graph.gone": "Artık hiçbir branch'te değil ama hâlâ reflog'da: {commits}.",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "“not a git repository” hatası alıyorum",
    "rescue.not-a-git-repository.summary":
        "Git bu klasörde ya da üstündeki herhangi bir klasörde repository bulamıyor. Sorun neredeyse her zaman tek bir `cd` ile çözülür.",
    "rescue.not-a-git-repository.why":
        "Git önce bulunduğun klasörde, sonra da her üst klasörde gizli bir `.git` klasörü arar. Hiçbirinde bulamazsa bu mesajla pes eder. `git clone` sonrasında repository, clone işleminin oluşturduğu yeni klasörün içindedir; o yüzden önce `cd` ile oraya gir. `git init` komutunu yalnızca proje gerçekten yeniyse çalıştır ve asla home klasöründe çalıştırma: bu, tüm home dizinini tek bir dev repository'ye çevirir.",
    "rescue.not-a-git-repository.terms":
        "yanlış klasör, yanlış dizin, repo bulunamadı, git reposu değil, repository yok, proje klasörü, clone sonrası, klasöre gir, git init",
    "rescue.not-a-git-repository.default.1":
        "Projenin bulunduğu klasöre gir. `git clone` sonrasında bu, clone işleminin az önce oluşturduğu klasördür.",
    "rescue.not-a-git-repository.default.2":
        "Artık çalışıyor. Hâlâ hata veriyorsa `ls -a` burada bir `.git` klasörü göstermeli.",

    "rescue.author-identity-unknown.phrase": "commit atınca “Please tell me who you are” hatası alıyorum",
    "rescue.author-identity-unknown.summary":
        "Her commit bir yazar kaydeder ve Git seninkini henüz bilmiyor. İki config satırı bunu kalıcı olarak çözer.",
    "rescue.author-identity-unknown.why":
        "Git her commit'e bir isim ve bir e-posta yazar ve bunları tahmin etmeyi reddeder. `--global` ile ayarladığında bu bilgiler bu bilgisayardaki tüm repository'ler için bir kez kaydedilir. Yalnızca tek bir repository için farklı bir kimlik istiyorsan `--global` seçeneğini yazma; örneğin iş projesinde iş e-postanı kullanmak için. Git barındırma hizmetinin tanıdığı e-postayı kullan ki commit'lerin hesabınla ilişkilendirilsin.",
    "rescue.author-identity-unknown.terms":
        "isim, e-posta, eposta, mail adresi, kimlik, kullanıcı adı, git config, ilk commit, kurulum, yazar",
    "rescue.author-identity-unknown.default.1": "Her commit'te görünmesini istediğin şekilde adın.",
    "rescue.author-identity-unknown.default.2":
        "GitHub ya da GitLab hesabının e-postasını kullan ki commit'lerin senin adınla görünsün.",
    "rescue.author-identity-unknown.default.3": "Başarısız olan commit komutunu tekrar çalıştır. Artık sorunsuz geçer.",

    "rescue.stuck-in-editor.phrase": "git commit'ten sonra Vim'de takılıp kaldım",
    "rescue.stuck-in-editor.summary":
        "`-m` olmadan `git commit` bir editör açar, çoğu zaman Vim. Commit'i nasıl kaydedeceğin, nasıl iptal edeceğin ve bir daha oraya nasıl düşmeyeceğin burada.",
    "rescue.stuck-in-editor.why":
        'Mesaj vermezsen Git, mesajı yazabilmen için varsayılan editörünü açar ve birçok sistemde bu Vim\'dir. Vim, yazdıklarının metne eklenmediği bir modda başlar; takılıp kalmış gibi hissetmenin sebebi bu. Bir dahaki sefere mesajı doğrudan `git commit -m "message"` ile ver ya da tek seferlik bir ayarla daha kolay bir editöre geç: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "Kesin iptal yalnızca `:cq` ile olur. `:q!` sıradan bir git commit'i iptal eder, çünkü mesaj hâlâ boştur; ama amend, merge, revert ya da rebase sırasında Git mesajı zaten doldurmuş olur, bu yüzden `:q!` işlemi o mesajla sürdürür. Bir merge'den sonra `:cq` yalnızca commit'i durdurur: ardından `git merge --abort` merge'ü geri alır. Bir revert'ten sonra aynı işi `git reset --merge` yapar.",
    "rescue.stuck-in-editor.terms":
        "vim'den çıkış, vimden nasıl çıkılır, editörden çık, editör kapanmıyor, yazamıyorum, commit mesajı kaydetme, takıldım, esc",
    "rescue.stuck-in-editor.save.label": "Commit'i kaydet",
    "rescue.stuck-in-editor.save.1": "Hangi modda olursan ol seni oradan çıkarır. İki kez basmanın zararı yok.",
    "rescue.stuck-in-editor.save.2":
        "Insert modu. Commit mesajını, `#` ile başlayan satırların üstündeki ilk boş satıra yaz.",
    "rescue.stuck-in-editor.save.3": "Normal moda geri dön.",
    "rescue.stuck-in-editor.save.4": "Yaz ve çık. Git commit'i mesajınla kaydeder.",
    "rescue.stuck-in-editor.cancel.label": "Commit'i iptal et",
    "rescue.stuck-in-editor.cancel.1": "Önce normal moda dön.",
    "rescue.stuck-in-editor.cancel.2":
        "Hata koduyla çıkar, bu yüzden Git commit'i iptal eder. Staging'deki değişikliklerin staging'de kalır.",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "yanlış branch'e commit attım",
    "rescue.committed-to-wrong-branch.summary":
        "Commit'in feature branch'in yerine main'e düştü. Hiçbir şey kaybetmeden onu taşı.",
    "rescue.committed-to-wrong-branch.why":
        "Branch, bir commit'i gösteren bir etiketten ibarettir. Commit'in kendisinde sorun yok, sadece üzerinde yanlış etiket var. Bu yüzden ona doğru etiketi koyarsın: ya yepyeni bir branch ya da mevcut bir branch'te bir kopya. Ardından main'i bir commit geri çekersin. Bu sırada hiçbir şey silinmez.",
    "rescue.committed-to-wrong-branch.warning":
        "Yalnızca henüz push'lamadığın commit'ler için. Remote'taki main'de bu commit zaten varsa, bunun yerine onu main üzerinde revert et ve cherry-pick ile kendi branch'ine kopyala.",
    "rescue.committed-to-wrong-branch.terms":
        "yanlış branch, yanlış dal, yanlış dala commit attım, main'e commit attım, master'a commit attım, commit taşıma, commit'i başka branch'e taşı, cherry-pick",
    "rescue.committed-to-wrong-branch.new-branch.label": "Yeni bir branch'e taşı",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "Branch'i tam bulunduğun yerde oluşturur ve ona geçer. Commit'in artık onun üzerinde; commit'lenmemiş değişikliklerin de seninle gelir.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "Dosyalarına dokunmadan main'i bir commit geri çeker. Üç yanlış commit mi var? `HEAD~3` kullan.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "Mevcut bir branch'e taşı",
    "rescue.committed-to-wrong-branch.existing-branch.1": "Commit'in ait olduğu branch'e geç.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "main'deki en yeni commit'i bu branch'e kopyalar. Çakışma olursa: dosyayı düzelt, `git add` ile ekle, sonra `git cherry-pick --continue` çalıştır. Stage'de bir şey varken Git bunu reddeder: önce `git stash`, en sonda da `git stash pop` çalıştır.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "main'e geri dön.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "main'i bir commit geri çeker. `--hard` seçeneğinden farklı olarak `--keep`, commit'lenmemiş değişikliklerin üzerine yazmaz; bunun yerine durur.",

    "rescue.typo-in-commit-message.phrase": "son commit mesajımda yazım hatası yaptım",
    "rescue.typo-in-commit-message.summary":
        "Son commit'inin mesajını tek komutla düzelt ve bu değişikliği push'lamanın ne zaman güvenli olduğunu öğren.",
    "rescue.typo-in-commit-message.why":
        "Commit'ler düzenlenemez; bu yüzden `--amend` aynı değişikliklerle ve yeni mesajınla yeni bir commit oluşturur ve onu eskisinin yerine koyar. Hash'in değişmesinin sebebi bu. Eski commit henüz kimsede yoksa kimse fark etmez. Onu zaten push'ladıysan remote'ta hâlâ eskisi durur. Force push bu yüzden gerekir ve bu yüzden bunu yalnızca başka kimsenin çalışmadığı bir branch'te yapmalısın.",
    "rescue.typo-in-commit-message.terms":
        "commit mesajı, mesajı değiştir, mesajı düzelt, yazım hatası, typo, son commit mesajı, mesaj yanlış, amend",
    "rescue.typo-in-commit-message.local.1":
        "Son commit'i, yeni mesajı taşıyan bir kopyasıyla değiştirir. Staging'e aldığın her şey de commit'e girer, o yüzden önce `git status` ile kontrol et.",
    "rescue.typo-in-commit-message.pushed.1": "Push'lamadan önceki çözümle aynı: commit'in düzeltilmiş bir kopyası.",
    "rescue.typo-in-commit-message.pushed.2":
        "Remote branch'in üzerine yazar, ama bir takım arkadaşın senin görmediğin bir şey push'ladıysa reddeder. Yalnızca kendi branch'inde kullan: paylaşılan bir branch'teysen yazım hatasını olduğu gibi bırak.",

    "rescue.forgot-file-in-commit.phrase": "son commit'ime bir dosya eklemeyi unuttum",
    "rescue.forgot-file-in-commit.summary":
        "Eksik dosyayı az önce attığın commit'e ekle ya da commit zaten push'landıysa ardından ikinci bir commit at.",
    "rescue.forgot-file-in-commit.why":
        "`--amend`, son commit'ini şu anda staging'de olan her şeyi içeren yeni bir commit'le değiştirir; `--no-edit` ise mesajı korur. Commit değiştirildiği için bunu yalnızca push'lamadan önce yap. Başkaları da onu almış olabilirse küçük bir ek commit dürüst ve güvenli çözümdür.",
    "rescue.forgot-file-in-commit.terms":
        "eksik dosya, dosyayı unuttum, unutulan dosya, dosya eklemeyi unuttum, son commit'e dosya ekle, commit'e ekle, amend",
    "rescue.forgot-file-in-commit.local.1": "Unuttuğun dosyayı staging'e al.",
    "rescue.forgot-file-in-commit.local.2":
        "Dosyayı son commit'e katar ve mesajı korur. Staging'deki diğer her şey de commit'e girer.",
    "rescue.forgot-file-in-commit.pushed.1": "Unuttuğun dosyayı staging'e al.",
    "rescue.forgot-file-in-commit.pushed.2": "Küçük bir ek commit. Hiçbir şey yeniden yazılmaz.",
    "rescue.forgot-file-in-commit.pushed.3": "Normal bir push, her branch'te güvenli.",

    "rescue.squash-commits.phrase": "çok fazla küçük commit attım, hepsini squash'lamak istiyorum",
    "rescue.squash-commits.summary":
        "“wip”, “fix typo” ve “wip 2” commit'lerini, branch'in incelenmeden önce tek ve temiz bir commit'e dönüştür.",
    "rescue.squash-commits.why":
        "Etkileşimli rebase son commit'lerini tek tek yeniden oynatır ve her biriyle ne olacağına senin karar vermeni sağlar. `squash` bir commit'i üstündekiyle kaynaştırır; bu yüzden ilk satır `pick` olarak kalmalı. Editörsüz bir kısayol da var: `git reset --soft HEAD~3` ve ardından `git commit -m \"Add login form\"`, son üç commit'i tek bir commit'e dönüştürür.",
    "rescue.squash-commits.warning":
        "Bu, commit'leri yeniden yazar. Onları zaten push'ladıysan `git push --force-with-lease` ile yeniden push'la ve bunu yalnızca kendi branch'inde yap.",
    "rescue.squash-commits.terms":
        "commit birleştirme, commit'leri birleştir, tek commit yap, squash, fixup, geçmişi temizle, çok fazla commit, interaktif rebase, rebase -i",
    "rescue.squash-commits.default.1":
        "Son üç commit'ini, en eskisi en üstte olacak şekilde editörde açar. Daha fazlası ya da daha azı için başka bir sayı kullan.",
    "rescue.squash-commits.default.2":
        "İlk satırı `pick` olarak bırak. Diğer her satırda `pick` kelimesini `squash` (ya da kısaca `s`) yap. Kaydet ve kapat.",
    "rescue.squash-commits.default.3":
        "Git, tüm mesajlarla birlikte editörü bir kez daha açar. Tek ve iyi bir mesaj yaz, kaydet ve kapat. Bu kadar.",

    "rescue.committed-a-secret.phrase": "şifre ya da API anahtarı commit'ledim",
    "rescue.committed-a-secret.summary":
        "Önce sızan şifreyi ya da anahtarı geçersiz kıl, sonra onu geçmişinden çıkar. Ne yapman gerektiği push'layıp push'lamadığına bağlı.",
    "rescue.committed-a-secret.why":
        "Dosyayı yeni bir commit'te silmek yetmez: daha eski her commit onu hâlâ içerir. Bu yüzden çözüm ya son commit'i (push'lamadan önce) ya da tüm commit'leri (push'ladıktan sonra) yeniden yazar. Ama geçmişi yeniden yazmak, herkese açık olmuş bir şeyi geri alamaz: klonlar, fork'lar ve yeni commit'leri anahtar arayarak tarayan botlar onu çoktan almış olabilir. Asıl çözüm anahtarı iptal etmektir; geçmişi temizlemek yalnızca daha fazla yayılmasını engeller.",
    "rescue.committed-a-secret.warning":
        "Önce anahtarı iptal et ya da şifreyi değiştir. Bir kez push'landıysa, geçmişi temizledikten sonra bile onu herkese açık say.",
    "rescue.committed-a-secret.terms":
        "şifre, parola, api key, api anahtarı, token, gizli bilgi, env dosyası, sızdırdım, geçmişten sil, credential",
    "rescue.committed-a-secret.local.1":
        "Bilgisayarından dışarı çıkmış olma ihtimali varsa gizli bilgiyi yine de iptal et ya da yenile.",
    "rescue.committed-a-secret.local.2": "Dosyayı Git'ten çıkarır ama diskinde tutar.",
    "rescue.committed-a-secret.local.3":
        "Dosyayı `.gitignore` dosyasına kendi satırında ekler, böylece Git onu bundan sonra yok sayar.",
    "rescue.committed-a-secret.local.4": "Yeni ignore kuralını staging'e al.",
    "rescue.committed-a-secret.local.5":
        "Son commit'i dosya olmadan yeniden yazar. Yalnızca dosya o commit'le geldiyse yeterlidir: `git log --oneline -- .env` tam olarak bir commit listelemeli ve bu, `git log --oneline -1` komutunun gösterdiği commit olmalı.",
    "rescue.committed-a-secret.pushed.1":
        "Hemen şimdi anahtarı iptal et ve yenisini oluştur. Botlar herkese açık repository'leri dakikalar içinde anahtar arayarak tarar.",
    "rescue.committed-a-secret.pushed.2":
        "filter-repo yalnızca yeni bir klonda çalışır, o yüzden bir tane oluştur. Mevcut klasörün yedek olarak dokunulmadan kalır.",
    "rescue.committed-a-secret.pushed.3": "Buradan sonra yeni klonda çalış.",
    "rescue.committed-a-secret.pushed.4":
        "Dosyayı tüm commit'lerden kaldırır. `git filter-repo` ayrı bir araçtır (`pip install git-filter-repo`). `origin` remote'unu bilerek kaldırır.",
    "rescue.committed-a-secret.pushed.5": "Remote'u yeniden bağla.",
    "rescue.committed-a-secret.pushed.6":
        "Remote'taki tüm branch'lerin üzerine temizlenmiş geçmişi yazar. Korumalı branch'ler için bir yöneticinin buna izin vermesi gerekir.",
    "rescue.committed-a-secret.pushed.7": "Aynısını tag'ler için yapar.",
    "rescue.committed-a-secret.pushed.8":
        "Takımdaki herkes repository'yi yeniden clone'lamalı, yoksa eski bir klon dosyayı geri getirir. `.env` dosyanı yeni klona kopyala ve `.gitignore` dosyasına ekle.",

    "rescue.committed-ignored-file.phrase": "ignore edilmesi gereken bir dosyayı commit'ledim",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, build çıktısı ya da log dosyaları Git'e girdi. Diskinden silmeden Git'in onları izlemesini durdur.",
    "rescue.committed-ignored-file.why":
        "`.gitignore` yalnızca Git'in yeni dosyaları izlemeye başlamasını engeller. Git'in zaten izlediği bir dosya, ignore kuralı olsa da olmasa da izlenmeye devam eder. `git rm --cached` dosyayı Git'ten kaldırır ama diskinden kaldırmaz; ignore kuralı da onu bundan sonra dışarıda tutar. Eski commit'ler onu hâlâ içerir; build çıktısı için bu sorun değil. Gizli bilgiler için ise öyle değil: commit'lenmiş şifrelerle ilgili rehbere bak.",
    "rescue.committed-ignored-file.terms":
        "gitignore çalışmıyor, gitignore işe yaramıyor, node_modules, dist klasörü, build klasörü, izlemeyi bırak, takipten çıkar, büyük dosyalar, untrack",
    "rescue.committed-ignored-file.default.1": "Klasörü `.gitignore` dosyasına kendi satırında ekler.",
    "rescue.committed-ignored-file.default.2": "Klasörün izlenmesini durdurur. Dosyalar diskinde kalır.",
    "rescue.committed-ignored-file.default.3": "Yeni ignore kuralını staging'e al, yoksa çözümün parçası olmaz.",
    "rescue.committed-ignored-file.default.4":
        "Kaldırma işlemini commit'le. Dikkat: takım arkadaşların bunu pull'ladığında Git klasörü onların bilgisayarında da siler, bu yüzden `npm install` komutunu yeniden çalıştırmaları gerekir.",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "son commit'imi geri almak ama değişiklikleri korumak istiyorum",
    "rescue.undo-last-commit.summary":
        "Son commit'i geri al ve içindeki her değişikliği koru; düzeltip yeniden commit'lemeye hazır olsun.",
    "rescue.undo-last-commit.why":
        "`reset --soft` yalnızca branch'i bir commit geri taşır. Dosyaların ve staging alanı tam olarak oldukları gibi kalır; böylece o commit'teki değişiklikler yeniden staging'de olur. Bir commit push'landıktan sonra branch'i geri çekmek, o commit'i zaten almış herkesi zor durumda bırakır. Bunun yerine `revert` onu geri alan yeni bir commit ekler, `cherry-pick --no-commit` de değişiklikleri üzerinde çalışmaya devam etmen için çalışma dizinine geri getirir.",
    "rescue.undo-last-commit.terms":
        "commit geri al, commit'i geri alma, uncommit, değişiklikleri koru, soft reset, son commit'i iptal et, commit'i boz, reset --soft",
    "rescue.undo-last-commit.local.1":
        "Commit branch'ten çıktı ve tüm değişiklikleri yeniden staging'de. Düzenle, hazır olduğunda commit'le.",
    "rescue.undo-last-commit.pushed.1":
        "Takımının zaten sahip olduğu hiçbir şeyi yeniden yazmadan son commit'i geri alan bir commit ekler.",
    "rescue.undo-last-commit.pushed.2": "Geri alma commit'ini paylaş.",
    "rescue.undo-last-commit.pushed.3":
        "Revert ettiğin commit'in hash'ini kullan: değişiklikleri staging'e alınmış olarak geri gelir, böylece devam edebilirsin.",

    "rescue.throw-away-last-commit.phrase": "son commit'imi tamamen çöpe atmak istiyorum",
    "rescue.throw-away-last-commit.summary":
        "Son commit'i ve değişikliklerini sil ya da zaten push'ladıysan yeni bir commit'le geri al.",
    "rescue.throw-away-last-commit.why":
        "`reset --hard` branch'i geri taşır ve izlenen her dosyayı ona uyacak şekilde sıfırlar. Commit hemen yok edilmez: fikrini değiştirirsen `git reflog` onu bir süre daha bulabilir. İzlenen dosyalardaki commit'lenmemiş değişikliklerde ise durum farklı: onlar kalıcı olarak gider. İzlenmeyen dosyalara dokunulmaz. Push'tan sonra güvenli yol `revert`: commit geçmişte kalır ve yeni bir commit onu etkisiz hâle getirir.",
    "rescue.throw-away-last-commit.terms":
        "commit sil, commit'i sil, son commit'i sil, commit'i çöpe at, commit'ten kurtul, commit'i tamamen kaldır, hard reset, reset --hard",
    "rescue.throw-away-last-commit.local.1":
        "Son commit'i siler ve izlenen tüm dosyaları sıfırlar. Commit bir süre daha `git reflog` içinde bulunabilir; commit'lenmemiş değişiklikler bulunamaz.",
    "rescue.throw-away-last-commit.pushed.1": "Son commit'i geri alan bir commit ekler. Geçmiş olduğu gibi kalır.",
    "rescue.throw-away-last-commit.pushed.2": "Geri alma commit'ini paylaş.",

    "rescue.undo-pushed-commit.phrase": "her şeyi bozan bir commit'i push'ladım",
    "rescue.undo-pushed-commit.summary":
        "Takımının zaten pull'ladığı geçmişi yeniden yazmadan, push'lanmış tek bir commit'i `git revert` ile güvenle geri al.",
    "rescue.undo-pushed-commit.why":
        "`revert` hiçbir şey silmez. Kötü commit'in tam tersini yapan yeni bir commit oluşturur, böylece herkes onu rahatça pull'layabilir. Bu da onu zaten paylaşılmış her şey için doğru geri alma yöntemi yapar. Yalnızca sonuncuyu değil, herhangi bir commit'i revert edebilirsin. Değişikliğe ileride yeniden ihtiyacın olursa revert'ü revert et.",
    "rescue.undo-pushed-commit.terms":
        "her şeyi bozdum, production çöktü, prod bozuldu, rollback, geri dön, push'u geri al, kötü deploy, hatalı commit, revert",
    "rescue.undo-pushed-commit.default.1": "İşleri bozan commit'i bul ve hash'ini kopyala.",
    "rescue.undo-pushed-commit.default.2":
        "Tam olarak o commit'i geri alan yeni bir commit oluşturur. Çakışma olursa: dosyayı düzelt, `git add` ile ekle, sonra `git revert --continue` çalıştır. Bir merge commit'i için `-m 1` ekle.",
    "rescue.undo-pushed-commit.default.3": "Düzeltmeyi paylaş. Normal bir push, force gerekmez.",

    "rescue.lost-commits-after-reset.phrase": "git reset --hard sonrası commit'lerimi kaybettim",
    "rescue.lost-commits-after-reset.summary":
        "Kaybolmadılar. Reflog, HEAD'in bulunduğu her yeri hatırlar; böylece hemen geri dönebilirsin.",
    "rescue.lost-commits-after-reset.why":
        "Bir commit ancak artık hiçbir şey onu göstermediğinde ve Git temizlik yaptığında gerçekten silinir; bu da haftalar sürer. O zamana kadar reflog, yani Git'in HEAD'in gittiği her yeri not ettiği günlük, onu hâlâ listeler. Reset'ten hemen önceki anı bul ve branch'ini oraya geri koy. Hatalı reset'in hemen ardından `git reset --hard ORIG_HEAD` da seni oraya götürür. `reset --hard` komutunun sildiği commit'lenmemiş değişiklikler hiçbir zaman bir commit'e girmedi; bu yüzden reflog onları geri getiremez.",
    "rescue.lost-commits-after-reset.terms":
        "kaybolan commit'ler, commit'ler kayboldu, commit'lerim gitti, commit'leri kurtar, reset'i geri al, yanlışlıkla reset attım, reflog, ORIG_HEAD",
    "rescue.lost-commits-after-reset.default.1":
        "HEAD'in bulunduğu her yeri, en yenisi en üstte olacak şekilde listeler. “reset: moving to HEAD~2” satırının hemen altındaki satırı bul ve hash'ini kopyala.",
    "rescue.lost-commits-after-reset.default.2":
        "Branch'ini oraya geri koyar. Reset'ten beri hiçbir şey yapmadıysan hash yerine `HEAD@{1}` da kullanabilirsin.",

    "rescue.deleted-a-branch.phrase": "hâlâ ihtiyacım olan bir branch'i sildim",
    "rescue.deleted-a-branch.summary":
        "Bir branch'i silmek yalnızca etiketi siler. Onu son commit'ine geri koy, her şey yeniden yerinde olsun.",
    "rescue.deleted-a-branch.why":
        "Branch, bir commit'in adından ibarettir. `git branch -D` adı kaldırır ama commit'ler haftalarca repository'de kalır. Git, branch'i silerken son commit'in hash'ini bile yazdırdı. O satır ekrandan kaydıysa reflog'da bulursun. Branch daha önce push'landıysa `git switch feature/login` onu remote'tan kolayca yeniden oluşturur.",
    "rescue.deleted-a-branch.terms":
        "silinen branch, branch sildim, yanlışlıkla branch sildim, branch'i geri getir, branch'i kurtar, dal sildim, silmeyi geri al, branch -D",
    "rescue.deleted-a-branch.default.1":
        "Yalnızca hash ekrandan kaydıysa gerekir. Branch'in son commit'i “checkout: moving from feature/login to …” satırının hemen altındaki satırdadır, o satırın kendisinde değil.",
    "rescue.deleted-a-branch.default.2":
        "Git'in branch'i silerken yazdırdığı hash'i kullanarak branch'i o commit üzerinde yeniden oluşturur.",

    "rescue.discard-local-changes.phrase": "bir dosyadaki değişikliklerimi çöpe atmak istiyorum",
    "rescue.discard-local-changes.summary":
        "Bir dosyayı son commit'indeki hâline geri getir ve baştan başla; tek bir dosya için ya da hepsi için.",
    "rescue.discard-local-changes.why":
        "`git restore` dosyayı staging alanından geri kopyalar; staging'e bir şey almadıysan staging alanı son commit'inle aynıdır. Değişikliği zaten staging'e aldın mı? `git restore --staged --worktree index.html` son commit'e kadar tamamen geri gider. `git restore .` bunu izlenen her dosya için yapar. Yeni, izlenmeyen dosyalara bunların hiçbiri dokunmaz: `git clean -nd` onları listeler, `git clean -fd` ise siler.",
    "rescue.discard-local-changes.terms":
        "değişiklikleri at, değişiklikleri geri al, değişiklikleri sil, dosyayı eski hâline getir, dosyayı sıfırla, baştan başla, son commit'e döndür, discard",
    "rescue.discard-local-changes.default.1":
        "Bu dosyada staging'e almadığın düzenlemeleri çöpe atar. Hiç commit'lenmemiş düzenlemeler için geri dönüş yok.",

    "rescue.staged-wrong-file.phrase": "yanlışlıkla bir dosyayı staging'e aldım",
    "rescue.staged-wrong-file.summary": "İçeriğine dokunmadan bir dosyayı bir sonraki commit'ten çıkar.",
    "rescue.staged-wrong-file.why":
        "Staging'e almak, bir dosyayı yalnızca bir sonraki commit'in listesine koyar. `restore --staged` onu o listeden yeniden çıkarır ve düzenlemelerine dokunmaz. Henüz hiç commit'i olmayan yepyeni bir repository'de bunun yerine `git rm --cached secrets.txt` kullan, çünkü geri yükleme yapılabilecek bir son commit henüz yok.",
    "rescue.staged-wrong-file.terms":
        "unstage, staging'den çıkar, stage'den kaldır, git add'i geri al, yanlışlıkla add yaptım, add geri al, staging alanı, index",
    "rescue.staged-wrong-file.default.1":
        "Dosyayı staging'den çıkarır. Dosyadaki değişikliklerin tam olarak olduğu gibi kalır.",

    "rescue.deleted-a-file.phrase": "yanlışlıkla bir dosyayı sildim",
    "rescue.deleted-a-file.summary":
        "Silinen bir dosyayı Git'ten geri getir; ister bir dakika önce silmiş ol, ister geçen haftaki bir commit'te.",
    "rescue.deleted-a-file.why":
        "Bir dosya bir kez commit'lendiyse Git onun commit'lenmiş her sürümünü hâlâ saklar. Silme işlemi henüz commit'lenmediyse dosyayı son commit'inden geri yükle. Commit'lendiyse onu silen commit'i bul ve sürümü hemen öncesinden al: `~1` bir commit önce demektir. Hiç commit'lenmemiş bir dosya hiçbir zaman Git'te olmadı, bu yüzden Git onu geri getiremez.",
    "rescue.deleted-a-file.terms":
        "silinen dosya, dosyayı geri getir, dosyayı kurtar, dosya kayboldu, dosyayı geri yükle, yanlışlıkla sildim, rm ile sildim, silinen dosyayı kurtarma",
    "rescue.deleted-a-file.uncommitted.label": "Henüz commit'lenmedi",
    "rescue.deleted-a-file.uncommitted.1":
        "Dosyayı ister `rm` ister `git rm` ile silmiş ol, son commit'inden geri getirir.",
    "rescue.deleted-a-file.committed.label": "Silme commit'lendi",
    "rescue.deleted-a-file.committed.1":
        "En yeni satır, dosyayı silen commit'tir. `--` kısmını koru: dosya artık yok, bu yüzden Git'in bunun bir dosya yolu olduğunu bilmesi gerekir.",
    "rescue.deleted-a-file.committed.2": "Dosyayı, silinmeden bir commit önceki hâliyle geri yükler.",
    "rescue.deleted-a-file.committed.3": "Yeniden staging'e al.",
    "rescue.deleted-a-file.committed.4": "Ve onu geçmişe geri commit'le.",

    "rescue.merged-wrong-branch.phrase": "yanlış branch'i merge ettim",
    "rescue.merged-wrong-branch.summary": "İstemeden yaptığın bir merge'ü, push'lamadan önce ya da sonra geri al.",
    "rescue.merged-wrong-branch.why":
        "Git, merge işleminden önce branch'inin nerede olduğunu `ORIG_HEAD` olarak kaydeder; bu yüzden ona reset atmak merge'ü tek hamlede geri alır. Bunu hemen yap: bir sonraki reset, rebase ya da pull `ORIG_HEAD` değerinin üzerine yazar. Push'ladıktan sonra ise bunun yerine merge commit'ini revert et. Yalnız dikkat: Git bundan sonra o branch'i merge edilmiş sayar; ileride onu gerçekten almak istersen önce revert'ü revert et.",
    "rescue.merged-wrong-branch.terms":
        "merge'ü geri al, yanlış merge, merge geri alma, yanlışlıkla merge ettim, birleştirmeyi geri al, merge commit, revert merge, ORIG_HEAD",
    "rescue.merged-wrong-branch.local.1":
        "Branch'ini merge öncesindeki yerine geri koyar. İzlenen dosyalardaki commit'lenmemiş değişiklikleri de sıfırlar.",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` merge commit'idir. `-m 1` hangi tarafın korunacağını söyler: içine merge ettiğin branch.",
    "rescue.merged-wrong-branch.pushed.2": "Geri alma commit'ini paylaş.",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "merge çakışmasıyla karşılaştım",
    "rescue.merge-conflict.summary":
        "İki branch de aynı satırları değiştirdi ve Git kararı sana bırakıyor. Dört adımda çöz ya da vazgeç.",
    "rescue.merge-conflict.why":
        "Git kendi başına birleştirebildiği her şeyi birleştirir. Yalnızca iki tarafın da aynı satırları değiştirdiği yerlerde durur ve iki sürümü de `<<<<<<<`, `=======` ve `>>>>>>>` arasına, dosyanın içine yazar. Neyin kalacağını sen seçersin, `git add` Git'e dosyanın hallolduğunu söyler, commit de merge'ü tamamlar. Bunu yaparken hiçbir şey kaybolmaz ve `git merge --abort` seni her an başa döndürür.",
    "rescue.merge-conflict.terms":
        "çakışma, conflict, merge conflict, çakışma çözme, conflict çözme, çakışma işaretleri, merge başarısız, merge iptal, both modified",
    "rescue.merge-conflict.resolve.label": "Çöz",
    "rescue.merge-conflict.resolve.1": "Çakışan dosyaları “both modified” altında listeler.",
    "rescue.merge-conflict.resolve.2":
        "Bu dosyaların her birini aç. `<<<<<<<` ile `>>>>>>>` arasında iki sürümü de görürsün: kalması gerekeni tut ve üç işaret satırını sil.",
    "rescue.merge-conflict.resolve.3": "Dosyayı çözüldü olarak işaretler. Çakışan her dosya için tekrarla.",
    "rescue.merge-conflict.resolve.4": "Merge'ü, editör açmadan Git'in hazırladığı mesajla tamamlar.",
    "rescue.merge-conflict.abort.label": "Beni buradan çıkar",
    "rescue.merge-conflict.abort.1":
        "Merge'ü iptal eder ve her şeyi eski hâline getirir. Diğer commit'lenmemiş değişikliklerin korunur.",

    "rescue.rebase-conflict.phrase": "çakışmalı bir rebase'in ortasında kaldım",
    "rescue.rebase-conflict.summary":
        "Bir rebase, çakışma yüzünden yarı yolda durdu. Ya bitir ya da her şeyi eski hâline döndür.",
    "rescue.rebase-conflict.why":
        "Rebase, commit'lerini başka bir branch'in üzerinde tek tek yeniden oynatır ve çakışan her birinde durur. Bu yüzden çözme, ekleme ve devam etme adımlarını birden fazla kez yapman gerekebilir. Dikkat: rebase sırasında taraflar merge'e göre yer değiştirir. `HEAD`, üzerine rebase ettiğin branch'tir; senin değişikliğin ise diğer taraftır. Son commit de uygulanana kadar `git rebase --abort` her zaman kullanılabilir.",
    "rescue.rebase-conflict.terms":
        "rebase takıldı, rebase çakışması, rebase conflict, rebase'de kaldım, rebase devam, rebase iptal, rebase'den çık, interaktif rebase çakışma, could not apply",
    "rescue.rebase-conflict.resolve.label": "Çöz",
    "rescue.rebase-conflict.resolve.1":
        "Çakışan dosyaları düzelt. Dikkat: rebase sırasında `HEAD` tarafı üzerine rebase ettiğin branch'tir, senin commit'in ise diğer taraf.",
    "rescue.rebase-conflict.resolve.2": "Dosyayı çözüldü olarak işaretler.",
    "rescue.rebase-conflict.resolve.3":
        "Kalan commit'lerle devam eder. Mesaj için editör açılırsa kaydet ve kapat. Çakışan her commit için tekrarla.",
    "rescue.rebase-conflict.abort.label": "Beni buradan çıkar",
    "rescue.rebase-conflict.abort.1": "Branch'in, rebase başlamadan önceki yerine birebir geri döner.",

    "rescue.local-changes-would-be-overwritten.phrase": "yerel değişikliklerim yüzünden branch değiştiremiyorum",
    "rescue.local-changes-would-be-overwritten.summary":
        "Commit'lenmemiş işin kaybolacaksa Git branch değiştirmez. Onu kenara koy, branch değiştir ve sonra geri getir.",
    "rescue.local-changes-would-be-overwritten.why":
        "Branch değiştirmek dosyalarını yeniden yazar ve Git, başka hiçbir yerde olmayan düzenlemeleri yok edecekse bunu yapmayı reddeder. `git stash` bu düzenlemeleri bir rafa kaldırır ve geride temiz bir çalışma dizini bırakır. Düz `git stash` yalnızca izlenen dosyaları alır: Git bunun yerine izlenmeyen dosyalardan şikâyet ediyorsa `git stash -u` kullan. Farklı bir branch'te pop yapmak çakışmaya yol açabilir; Git o zaman stash'i saklar, yani hiçbir şey kaybolmaz.",
    "rescue.local-changes-would-be-overwritten.terms":
        "branch değiştiremiyorum, branch'e geçemiyorum, checkout hatası, switch hatası, değişiklikleri kenara koy, commit'lenmemiş değişiklikler, stash, would be overwritten",
    "rescue.local-changes-would-be-overwritten.default.1":
        "Commit'lenmemiş değişikliklerini rafa kaldırır. Çalışma dizini artık temiz.",
    "rescue.local-changes-would-be-overwritten.default.2": "Artık branch değiştirebilirsin.",
    "rescue.local-changes-would-be-overwritten.default.3": "Daha sonra, kendi branch'ine döndüğünde …",
    "rescue.local-changes-would-be-overwritten.default.4": "… değişiklikleri raftan indir.",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "“detached HEAD” durumundayım",
    "rescue.detached-head.summary":
        "HEAD bir branch yerine bir commit'i gösteriyor. Yaptıklarını yeni bir branch'te sakla ya da sadece geri dön.",
    "rescue.detached-head.why":
        "Normalde HEAD bir branch'i gösterir ve her yeni commit o branch'i ileri taşır. Bir commit'i doğrudan checkout ettikten sonra HEAD commit'in kendisini gösterir: hiçbir branch'te değilsin. Etrafa bakabilir, hatta commit atabilirsin, ama oradan ayrıldığında bu commit'leri hiçbir şey tutmaz. Bir branch oluşturduğunda onlara, onları tutacak bir isim vermiş olursun.",
    "rescue.detached-head.terms":
        "detached head, head ayrıldı, bağımsız head, kopuk head, hiçbir branch'te değilim, commit'e checkout yaptım, branch'siz commit, HEAD detached at",
    "rescue.detached-head.keep.label": "Yaptıklarımı koru",
    "rescue.detached-head.keep.1":
        "Tam bulunduğun yerde bir branch oluşturur. Detached durumdayken commit'lediğin her şey artık onun üzerinde güvende.",
    "rescue.detached-head.leave.label": "Sadece geri dön",
    "rescue.detached-head.leave.1":
        "main'e geri döndün. Git, geride bıraktığın commit'ler hakkında uyarır ve hash'lerini yazdırır; böylece onları `git branch <name> <hash>` ile hâlâ kurtarabilirsin.",

    "rescue.branch-behind-main.phrase": "en güncel main'i feature branch'ime almam gerekiyor",
    "rescue.branch-behind-main.summary":
        "Sen çalışırken main ilerledi. Onun yeni commit'lerini rebase ya da merge ile kendi branch'ine al.",
    "rescue.branch-behind-main.why":
        "İki yolun sonunda da branch'in main'deki her şeyi içerir. Rebase, commit'lerini en yeni main'in üzerinde yeniden oynatır; bu düz bir geçmiş verir ama yeni commit'ler oluşturur, bu yüzden zaten push'ladığın bir branch force push gerektirir. Merge ise tek bir merge commit'i ekler ve hiçbir şeyi yeniden yazmaz; başkaları da aynı branch'te çalışıyorsa güvenli seçim budur.",
    "rescue.branch-behind-main.terms":
        "branch'i güncelle, branch güncelleme, main ile senkronize et, main'in gerisinde, güncel değil, main'i branch'e al, main'i merge et, rebase main",
    "rescue.branch-behind-main.rebase.label": "Rebase",
    "rescue.branch-behind-main.rebase.1": "Feature branch'inde olduğundan emin ol.",
    "rescue.branch-behind-main.rebase.2": "Dosyalarını değiştirmeden remote'tan en yeni commit'leri getirir.",
    "rescue.branch-behind-main.rebase.3":
        "Commit'lerini en güncel main'in üzerinde yeniden oynatır. Çakışma mı var? Rebase çakışmalarıyla ilgili rehbere bak.",
    "rescue.branch-behind-main.rebase.4":
        "Yalnızca branch'i daha önce push'ladıysan. Git'in burada pull yapmanı öneren ipucunu dinleme: eski kopyaları yeniden içeri karıştırır. Bu arada ekipten biri branch'e push'ladıysa `--force-if-includes` yine de durdurur.",
    "rescue.branch-behind-main.merge.label": "Merge",
    "rescue.branch-behind-main.merge.1": "Feature branch'inde olduğundan emin ol.",
    "rescue.branch-behind-main.merge.2": "Dosyalarını değiştirmeden remote'tan en yeni commit'leri getirir.",
    "rescue.branch-behind-main.merge.3":
        "main'in yeni commit'lerini tek bir merge commit'iyle branch'ine merge eder. Paylaşılan branch'lerde güvenli.",

    "rescue.wrong-branch-name.phrase": "branch'ime yanlış isim verdim",
    "rescue.wrong-branch-name.summary": "Bir branch'i yerelde, zaten push'ladıysan remote'ta da yeniden adlandır.",
    "rescue.wrong-branch-name.why":
        "Yeniden adlandırmak yalnızca etiketi değiştirir. Commit'ler ve geçmiş aynı kalır. Remote'ta yeniden adlandırma diye bir şey yoktur; bu yüzden yeni adı push'lar ve eskisini silersin. `-u` önemli: yeniden adlandırmadan sonra branch hâlâ eski remote adını takip eder ve sen onu yenisine yönlendirene kadar düz `git push` reddeder.",
    "rescue.wrong-branch-name.terms":
        "branch adını değiştir, branch'i yeniden adlandır, branch ismi yanlış, branch isminde yazım hatası, dal adı değiştirme, rename branch, branch -m",
    "rescue.wrong-branch-name.local.1":
        "Üzerinde olduğun branch'i yeniden adlandırır. Başka bir branch için: `git branch -m old-name new-name`.",
    "rescue.wrong-branch-name.pushed.1": "Önce yerelde yeniden adlandır.",
    "rescue.wrong-branch-name.pushed.2":
        "Yeni adı push'lar ve onu upstream yapar, böylece düz `git push` yeniden çalışır.",
    "rescue.wrong-branch-name.pushed.3":
        "Eski adı remote'ta siler. GitHub'da bu, o branch'ten açılmış pull request'leri kapatır; açık bir PR varsa branch'i bunun yerine GitHub üzerinden yeniden adlandır.",

    "rescue.tagged-wrong-commit.phrase": "yanlış commit'e tag koydum",
    "rescue.tagged-wrong-commit.summary": "Bir tag'i yerelde ve remote'ta doğru commit'e taşı.",
    "rescue.tagged-wrong-commit.why":
        "Tag'lerin yerinde durması beklenir, bu yüzden Git bir tag'i sessizce taşımaz. Onu silip yeniden oluşturursun. Eski tag mesajlı, yani annotated bir tag miydi? Onu `git tag -a v1.0 a1b2c3d -m \"Release 1.0\"` ile yeniden oluştur. Eski tag'i zaten fetch etmiş takım arkadaşları, `git fetch --tags --force` çalıştırana kadar eski tag'i görmeye devam eder.",
    "rescue.tagged-wrong-commit.terms":
        "tag taşı, tag'i taşı, yanlış tag, tag sil, yeniden tag'le, sürüm tag'i, release tag, etiket, tag already exists",
    "rescue.tagged-wrong-commit.local.1": "Tag'i siler. Git, tag'in hangi commit'i gösterdiğini yazdırır.",
    "rescue.tagged-wrong-commit.local.2": "Tag'i doğru commit'te yeniden oluşturur.",
    "rescue.tagged-wrong-commit.pushed.1": "Tag'i yerelde siler.",
    "rescue.tagged-wrong-commit.pushed.2": "Onu doğru commit'te yeniden oluşturur.",
    "rescue.tagged-wrong-commit.pushed.3": "Eski tag'i remote'ta siler.",
    "rescue.tagged-wrong-commit.pushed.4": "Düzeltilmiş tag'i push'lar.",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "push'um reddedildi",
    "rescue.push-rejected.summary":
        "Biri senden önce push'ladı. Kendi commit'lerini onunkilerin üstüne koy ve force kullanmadan yeniden push'la.",
    "rescue.push-rejected.why":
        "Git yalnızca remote'ta zaten olanın üstüne eklenen bir push'u kabul eder. Bir takım arkadaşının yeni commit'leri senin branch'inde yok; bu yüzden push'un onları silerdi ve Git buna izin vermez. `pull --rebase` bu commit'leri getirir ve seninkileri üstlerinde yeniden oynatır; ardından push'un basit bir ileri adım olur. Commit'lenmemiş değişikliklerin mi var? `--autostash` ekle.",
    "rescue.push-rejected.warning":
        "Mesaj, push'ladığın commit'leri amend ya da rebase ettikten hemen sonra non-fast-forward mı diyor? O zaman pull yapmak, yeniden yazdığın geçmişi geri alır. Bunun yerine kendi branch'inde `git push --force-with-lease` kullan.",
    "rescue.push-rejected.terms":
        "push reddedildi, push edemiyorum, push yapamıyorum, push hatası, remote'ta yeni commit var, remote'un gerisinde, rejected, fetch first, non-fast-forward",
    "rescue.push-rejected.default.1":
        "Takım arkadaşlarının commit'lerini getirir ve seninkileri üstlerine koyar. Çakışma mı var? Rebase çakışmasındaki gibi çöz.",
    "rescue.push-rejected.default.2": "Artık geçer.",

    "rescue.no-upstream-branch.phrase": "“has no upstream branch” hatası yüzünden push'layamıyorum",
    "rescue.no-upstream-branch.summary":
        "Yeni branch'in henüz remote'ta yok. -u ile tek bir push onu oluşturur ve ikisini birbirine bağlar.",
    "rescue.no-upstream-branch.why":
        "Yeni bir yerel branch'in remote'ta bir eşi yoktur; bu yüzden düz `git push` nereye gideceğini bilemez. `-u` (`--set-upstream` seçeneğinin kısaltması) branch'i push'lar ve eşleşmeyi hatırlar; bundan sonra push ve pull argümansız çalışır. Git 2.37'den beri bunu otomatik hâle getirebilirsin: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms":
        "upstream yok, upstream ayarla, ilk push, yeni branch push, yeni branch'i push'la, push -u, set upstream, tracking branch",
    "rescue.no-upstream-branch.default.1":
        "Branch'i push'lar ve `origin/feature/login` branch'ini onun upstream'i yapar. Bundan sonra düz `git push` ve `git pull` sorunsuz çalışır.",

    "rescue.pull-divergent-branches.phrase": "“You have divergent branches” hatası yüzünden pull'layamıyorum",
    "rescue.pull-divergent-branches.summary":
        "Hem sende hem remote'ta yeni commit'ler var ve Git onları nasıl birleştireceğini bilmek istiyor. Bir kez seçim yap, mesaj bir daha çıkmasın.",
    "rescue.pull-divergent-branches.why":
        "İki taraf da ilerlediğinde bir pull onları merge edebilir ya da senin commit'lerini üste yeniden oynatabilir. Git'in yeni sürümleri bunlardan birini sessizce seçmiyor, sana soruyor. Rebase geçmişi düz bir çizgi olarak tutar; merge ise her commit'i tam olduğu gibi korur. İkisi de olur, önemli olan bilerek seçmek.",
    "rescue.pull-divergent-branches.terms":
        "ayrışmış branch'ler, pull hatası, pull yapamıyorum, pull rebase, pull merge, divergent branches, reconcile, fast-forward only, pull.rebase",
    "rescue.pull-divergent-branches.default.1":
        "Yerel commit'lerini remote'takilerin üstünde yeniden oynatır: düz bir geçmiş, merge commit'i yok.",
    "rescue.pull-divergent-branches.default.2":
        "İsteğe bağlı: bunu varsayılan yap ve mesajı bir daha hiç görme. Merge'ü mü tercih ediyorsun? `true` yerine `false` kullan.",

    "rescue.unrelated-histories.phrase": "“refusing to merge unrelated histories” hatası alıyorum",
    "rescue.unrelated-histories.summary":
        "Yerel repository'n ve remote ayrı ayrı başladı; genelde GitHub'da oluşturulan bir README yüzünden. Onları bir kez birleştir.",
    "rescue.unrelated-histories.why":
        "İki geçmişin ortak hiçbir commit'i yok; bu yüzden Git, seni birbiriyle ilgisi olmayan iki projeyi yanlışlıkla birleştirmekten korumak için varsayılan olarak onları merge etmeyi reddeder. Gerçekten aynı projeyse bu seçenek merge'e bir kereliğine izin verir. İki tarafta da README.md gibi aynı adlı bir dosya varsa o çakışmayı diğerleri gibi çöz.",
    "rescue.unrelated-histories.terms":
        "ilgisiz geçmişler, alakasız geçmiş, yeni repo, ilk push, github'da repo oluşturdum, readme çakışması, pull hatası, unrelated histories, allow-unrelated-histories",
    "rescue.unrelated-histories.default.1":
        "Remote geçmişini, çoğu zaman sadece bir README'yi, seninkine merge eder. `--no-rebase`, pull nasıl yapılandırılmış olursa olsun bunun bir merge olmasını sağlar.",
    "rescue.unrelated-histories.default.2": "Birleştirilmiş geçmişi push'lar ve main'i origin/main'e bağlar.",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "uygulamayı hangi commit'in bozduğunu bilmiyorum",
    "rescue.find-breaking-commit.summary":
        "Suçlu commit'i Git'e ikili aramayla buldur: yüzlerce commit arasında bile bir avuç test yeter.",
    "rescue.find-breaking-commit.why":
        "bisect, verdiğin her cevapla şüpheli aralığı yarıya indirir. İyi ve kötü commit arasında 100 commit varsa yaklaşık yedi kez test edersin. Çalıştırabildiğin her testle işe yarar: uygulamayı açmak, bir script çalıştırmak. `git bisect run npm test` ise test etme işini bile senin yerine yapar.",
    "rescue.find-breaking-commit.terms":
        "hangi commit bozdu, ne zaman bozuldu, hatayı bul, bug bul, regresyon, ikili arama, binary search, ilk kötü commit, bisect",
    "rescue.find-breaking-commit.default.1": "Aramayı başlatır.",
    "rescue.find-breaking-commit.default.2": "Üzerinde olduğun commit bozuk.",
    "rescue.find-breaking-commit.default.3":
        "Bu hâlâ çalışıyordu. Git, ikisinin tam ortasındaki bir commit'i checkout eder.",
    "rescue.find-breaking-commit.default.4":
        "Uygulamayı test et, sonra `git bisect good` ya da `git bisect bad` ile cevap ver. Git ilk kötü commit'i söyleyene kadar tekrarla.",
    "rescue.find-breaking-commit.default.5": "Aramayı bitirir ve seni başladığın yere geri götürür.",

    "rescue.who-changed-this-line.phrase": "bu satırı kimin ve neden değiştirdiğini öğrenmem gerekiyor",
    "rescue.who-changed-this-line.summary":
        "Herhangi bir kod satırının arkasındaki commit'i yazarı, tarihi ve yazılma sebebiyle birlikte bul.",
    "rescue.who-changed-this-line.why":
        "blame her satırı, ona en son dokunan commit'le etiketler. O commit'in mesajı ve diff'i genelde nedenini anlatır. Bir satırı yalnızca son değişikliğinde değil, tüm değişiklikleri boyunca izlemek için `git log -L 10,20:index.html` kullan. `-w` ise blame'in yalnızca boşlukları değiştiren commit'leri atlamasını sağlar.",
    "rescue.who-changed-this-line.terms":
        "kim yazdı, bu satırı kim değiştirdi, kim yaptı, satırın yazarı, satır geçmişi, suçlu kim, blame, annotate",
    "rescue.who-changed-this-line.default.1": "10. ile 20. satırlar arası için commit, yazar ve tarihi gösterir.",
    "rescue.who-changed-this-line.default.2":
        "O commit'in mesajını ve tam diff'ini gösterir. blame hash'in başına bir `^` koyduysa onu sil.",
};

export default rescue;
