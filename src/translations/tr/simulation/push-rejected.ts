const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push reddedildi",
    "sim.pushRejected.teaser":
        "GitHub push'umu reddetti, ben de sadece eve gitmek istiyorum. Alt tarafı bir commit! 😩",

    "sim.pushRejected.intro1":
        "Selam, bir saniyen var mı? `/login` için rate limiting hazır. Bir commit, sonra kaçıyorum.",
    "sim.pushRejected.intro2":
        "Ama `git push` geçmiyor, “fetch first” gibi bir şey diyor. Aylin bu sabah main'e push'ladı, ondan mı acaba?",
    "sim.pushRejected.intro3":
        "Commit'imi main'e alabilir misin? Yalnız force push olmasın lütfen. Jonas'ın bu konuda hiç şakası yok 😅",

    "sim.pushRejected.q.rules": "Burada main için kurallar var mı?",
    "sim.pushRejected.a.rules":
        "Küçük şeyler pull request olmadan direkt main'e gidiyor. Jonas main'i dümdüz bir çizgi olarak istiyor, yani elimizden geldiğince merge commit yok. Bir de main'e asla force push yok: herkes oradan pull çekiyor.",
    "sim.pushRejected.q.pr": "Bu bir pull request üzerinden mi gitmeli?",
    "sim.pushRejected.a.pr":
        "Yok, lumo-api'de öyle değil. Küçük değişiklikler direkt main'e gidiyor, sorun yok. Ayrı bir branch orada öylece kalakalır.",
    "sim.pushRejected.q.aylin": "Aylin ne push'ladı?",
    "sim.pushRejected.a.aylin":
        "Payment tarafıyla ilgili şeyler, bu sabah kanala yazmıştı. Login'le hiç alakası yok, yani benim değişikliğime karışmaz herhalde.",

    "sim.pushRejected.hint1":
        "Git “fetch first” dedi. Yani GitHub'da bende henüz olmayan commit'ler var. Önce onları alabilir miyiz, benimkini kaybetmeden?",
    "sim.pushRejected.hint2":
        "`git pull` tam da bunun için: GitHub'daki commit'leri çeker ve benimkiyle birleştirir. `--rebase` ile merge commit oluşmak yerine benim commit'im en üste gider, Jonas'ın sevdiği gibi.",
    "sim.pushRejected.hint3":
        "Benim main'imde artık GitHub'daki her şey var, üstüne de benim commit'im. Bu da GitHub için düz bir fast-forward demek: `git push`. Biri yine daha hızlı davrandıysa, bir kez daha `git pull --rebase` ve `git push`.",
    "sim.pushRejected.hint4":
        "Hepsi bir arada: `git pull --rebase` (GitHub'daki commit'ler gelir, benimki en üste), sonra `git push`. Yine mi reddedildi? Demek ki biri arada push'lamış: tekrar `git pull --rebase` ve `git push`, kaç kere gerekirse. main'de asla `--force` yok.",

    "sim.pushRejected.goal.team": "Push'um takımın `main` branch'ine koyduğu her şeyi, tam yazdıkları gibi koruyor",
    "sim.pushRejected.goal.pushed": "Rate limiting'im GitHub'da, `main` üzerinde",
    "sim.pushRejected.goal.synced": "Benim `main` branch'im yine GitHub'dakiyle aynı, fazlalık kalmadı",
    "sim.pushRejected.bonus": "Jonas `main` branch'ini merge commit olmadan istiyor: dümdüz bir çizgi",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: main'e hızlı bir hotfix push'ladım, CORS checkout'u engelliyordu. Araya girdiğim için kusura bakmayın.",

    "sim.pushRejected.r.leaseSaved":
        "Hmm, `--force-with-lease` reddetti: GitHub'da hiç fetch etmediğimiz commit'ler var. İyi ki, düz bir `--force` onları silip süpürürdü.",
    "sim.pushRejected.r.rejectedAgain":
        "Yine mi?! 😩 Ha dur, Jonas az önce bir hotfix push'lamış. Tabii, tam da şimdi.",
    "sim.pushRejected.r.malikGone":
        "Dur… benim rate limiting'im nereye gitti?! 😰 Lütfen Git'in onu hâlâ bir yerde tuttuğunu söyle.",
    "sim.pushRejected.r.aylinUndone":
        "Bir dakika: şu an stage'de olanlar Aylin'in payment değişikliklerini geri alır. Benim commit'imin onun dosyalarına dokunmaması lazım!",
    "sim.pushRejected.r.forcedOk":
        "Tamam, bu sefer oldu, çünkü hiçbir şeyin üzerine yazılmadı. Ama lütfen main'de `--force` alışkanlık olmasın. Bir saniye sonra olsa birinin emeği gitmişti.",
    "sim.pushRejected.r.mergeCommit":
        "Hmm, bir merge commit. Jonas bunları main'de pek sevmez… Onsuz yapabilir miyiz? Şart değil ama.",
    "sim.pushRejected.r.malikBack": "Oh be, geri geldi. Böyle korkutma beni 😅",
    "sim.pushRejected.r.otherBranch":
        "Ayrı bir branch mi? lumo-api'de küçük işler için pull request açmıyoruz. Bunun direkt `main` branch'ine gitmesi lazım.",
    "sim.pushRejected.r.fetchedAgain": "Önce GitHub'dan son hali çekmen iyi oldu. Jonas az önce bizden önce davrandı.",
    "sim.pushRejected.r.config": "Git config'ime dokunma lütfen 😄 Bu seferlik elle yapalım.",
    "sim.pushRejected.r.look":
        "Bana normal görünüyor: dün pull çektiğim şeyin üstünde benim commit'im. GitHub'ın derdi ne o zaman?",

    "sim.pushRejected.f.aylinLost.line1": "Dur. Aylin'in commit'leri GitHub'da main'den gitmiş mi?! 😱",
    "sim.pushRejected.f.aylinLost.line2": "Pull çektiği anda fark eder. Jonas da ondan önce fark eder.",
    "sim.pushRejected.f.aylinLost.explanation":
        "Force push, GitHub'daki branch'i senin versiyonunla değiştirir ve sadece GitHub'da olan her commit düpedüz atılır. Burada bunlar Aylin'in payment değişiklikleriydi. Şimdi pull çeken herkes onlarsız bir main alıyor, onları zaten almış olanlar da artık GitHub'la uyuşmayan bir geçmişle baş başa kalıyor. Takımların paylaşılan branch'lerde force push'u yasaklamasının sebebi bu: önce entegre et (`git pull --rebase`), sonra normal şekilde push'la.",
    "sim.pushRejected.f.aylinLost.rescue":
        "Hiçbir şey kalıcı olarak kaybolmadı: Aylin'in iki commit'i hâlâ kendi laptopunda. Başka biri pull çekmeden hemen ona ve takıma haber ver. Sonra Aylin `git fetch`, `git rebase origin/main` ve `git push` çalıştırır: commit'leri yeni main'in üstüne geri gelir, bir force push daha gerekmeden. `git pull --rebase` değil: commit'lerin daha önce GitHub'da olduğunu hatırlar, onları bilerek silinmiş sayar ve onun laptopundan da atar.",
    "sim.pushRejected.f.jonasLost.line1":
        "Dur. Jonas az önce bir hotfix push'ladığını yazmıştı… şimdi o main'den gitmiş mi?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "O, checkout'un CORS fix'iydi. Checkout yine bozuldu.",
    "sim.pushRejected.f.jonasLost.explanation":
        "Force push, GitHub'daki `main` branch'ini orada ne olursa olsun senin versiyonunla değiştirir. Jonas hotfix'ini saniyeler önce push'lamıştı, o da düpedüz atıldı ve checkout yine bozuldu. Kimsenin paylaşılan bir branch'e force push yapmamasının sebebi bu: bir saniye önce neyin geldiğini göremezsin. Normal bir push reddedilir ve hotfix'i korurdu: o zaman bir kez daha pull çeker ve tekrar push'larsın.",
    "sim.pushRejected.f.jonasLost.rescue":
        "Hotfix hâlâ Jonas'ın laptopunda, yani kalıcı olarak kaybolmadı. Kimse pull çekmeden hemen ona haber ver. O `git fetch`, `git rebase origin/main` ve `git push` çalıştırır, fix de bir force push daha gerekmeden main'in üstüne geri gelir. `git pull --rebase` değil: hotfix'in daha önce GitHub'da olduğunu hatırlar, onu bilerek silinmiş sayar ve onun laptopundan da atar.",

    "sim.pushRejected.outro1": "Geçti! Rate limiting main'de, canlıda 🎉",
    "sim.pushRejected.outro2": "Aylin'in ve Jonas'ın her şeyi de hâlâ yerinde. Sağ ol, ben kaçtım 👋",

    "sim.pushRejected.debrief.summary":
        "Bozuk bir şey yoktu. Aylin, Malik'te henüz olmayan iki commit'i main'e push'lamıştı ve GitHub, zaten sahip olduğu commit'leri silecek her push'u reddeder. Onun commit'lerini alıp Malik'inkini en üste koymak, push'unu bir fast-forward'a çevirdi. Sonra Jonas araya bir hotfix push'ladı, aynı şey bir kez daha oldu ve aynı çözüm bir kez daha işe yaradı.",
    "sim.pushRejected.debrief.tip":
        "“Rejected, fetch first” bir şeyin bozulduğu değil, birinin senden hızlı davrandığı anlamına gelir. Pull çek, sonra tekrar push'la, kaç kere gerekirse. `git pull --rebase` commit'lerini en üste koyar ve main'i dümdüz tutar; güncel Git, ayrışmış branch'lerde sen merge mi rebase mi diye seçim yapana kadar düz bir `git pull` bile çalıştırmaz. Ve paylaşılan bir branch'e asla `--force` yapma: bir saniye önce neyin push'landığını göremezsin.",
};

export default pushRejected;
