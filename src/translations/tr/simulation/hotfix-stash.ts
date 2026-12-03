const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Feature yarıdayken hotfix",
    "sim.hotfixStash.teaser":
        "Site fiyatları `19.9 €` diye gösteriyor, fix tek satır, ama Git main'e geçmeme bile izin vermiyor. Wishlist'im de yarım 😬",

    "sim.hotfixStash.intro1":
        "Selam, bir dakikan var mı? Acil 😬 Sitede fiyatlar `19.9 €` gibi görünüyor, destek ekibine şimdiden üç ticket düştü.",
    "sim.hotfixStash.intro2":
        "Bug `src/price.js` dosyasında: `toFixed(1)` yerine `toFixed(2)` olması lazım. lumo-shop'ta direkt `main` branch'ine push'luyoruz, force push asla yok, main'e giden her push da otomatik deploy oluyor.",
    "sim.hotfixStash.intro3":
        "Sorun şu: `feature/wishlist` üzerinde wishlist'in tam ortasındayım ve Git main'e geçmeme izin vermiyor. Wishlist değişikliklerimi commit'lemedim ve kesinlikle kaybolmamaları lazım. Fix'i canlıya alıp sonra wishlist'imi bana geri verebilir misin?",

    "sim.hotfixStash.q.commit": "Direkt commit atsan olmaz mı?",
    "sim.hotfixStash.a.commit":
        "Pek istemem. Yarım kaldı, daha çalışmıyor bile. History'mde bozuk bir commit istemiyorum, kendi branch'imde bile. İşimiz bitince her şey tam şimdiki gibi olsun: değişmiş ama commit'lenmemiş.",
    "sim.hotfixStash.q.main": "main'e neler girebilir?",
    "sim.hotfixStash.a.main":
        "Sadece fix, en iyisi tek küçük bir commit olarak: sorun çıkarırsa tam olarak onu revert'leriz. main'e giren her şey bir dakika sonra canlıda. Bir de force push yok: main canlıdaki hali ve herkes onun üstüne çalışıyor.",
    "sim.hotfixStash.q.ship": "Wishlist ne zaman canlıya çıkıyor?",
    "sim.hotfixStash.a.ship":
        "İki hafta sonra, sprint sonunda. O zamana kadar tek bir satırı bile canlıya çıkmıyor. Yani fix benim branch'imi bekleyemez, tek başına çıkması lazım.",

    "sim.hotfixStash.hint1":
        "Yarım işler için bir çekmece yok muydu? `git stash` masayı boşaltıyor, `-u` ile de Git'in henüz takip etmediği `wishlist.css` dosyasını alıyor. Ondan sonra `git switch main` çalışır.",
    "sim.hotfixStash.hint2":
        "main'deyken: satırı `nano src/price.js` ile düzelt, sonra `git commit -am \"Fix: show prices with two decimals\"` ve `git push`. `-a` sadece Git'in zaten takip ettiği dosyaları alır, yani wishlist'ten hiçbir şey hotfix'e sızamaz.",
    "sim.hotfixStash.hint3":
        "Fix canlıda! Şimdi `git switch feature/wishlist` ile geri dön, sonra `git stash pop`: değişikliklerimi dosyalara geri koyar ve stash'ten siler. Eğer bunun yerine bir commit'e girdilerse, `git reset HEAD~1` commit'i geri alır ve dosyalara dokunmaz.",
    "sim.hotfixStash.hint4":
        'Baştan sona: `git stash -u` (masayı boşalt), `git switch main`, `nano src/price.js` (düzelt), `git commit -am "Fix: show prices with two decimals"`, `git push` (deploy), `git switch feature/wishlist`, `git stash pop` (wishlist geri gelir).',

    "sim.hotfixStash.goal.fix": "Fix canlıda: GitHub'daki `main` fiyatları iki ondalık basamakla gösteriyor",
    "sim.hotfixStash.goal.clean": "Hotfix'le birlikte wishlist'imden hiçbir şey canlıya gitmedi",
    "sim.hotfixStash.goal.back":
        "Sonunda yine `feature/wishlist` üzerindeyim, değişikliklerim tam bıraktığım gibi ve commit'lenmemiş",
    "sim.hotfixStash.bonus": "Hotfix, sadece `src/price.js` dosyasını değiştiren tek bir commit",

    "sim.hotfixStash.r.stylesInHotfix":
        "Dur dur: hotfix'te `wishlist.css` mi var? O wishlist'e ait, canlıya çıkmaması lazım!",
    "sim.hotfixStash.r.workOnMain":
        "Ee, yarım wishlist'im main'de mi? Onun yeri orası değil, benim branch'imde olması lazım.",
    "sim.hotfixStash.r.fixOnFeature":
        "Hmm, şimdi fix benim wishlist commit'lerimin üstünde duruyor. Onlar ancak iki hafta sonra canlıya çıkacak!",
    "sim.hotfixStash.r.whereIsMyWork": "Dur, wishlist'im nerede?! Yarım günüm o! 😰",
    "sim.hotfixStash.r.workBack": "Oh be, işte orada. Tam bıraktığım gibi.",
    "sim.hotfixStash.r.wipCommitted":
        "Yarım kodum artık bir commit oldu 😬 O commit'i geri alıp değişikliklerimi dosyalarda bırakabilir misin?",
    "sim.hotfixStash.r.deployed":
        "Deploy çalışıyor… `19.9 €` yerine `19.90 €` 🎉 Şimdi bir tek wishlist'imin geri gelmesi lazım.",
    "sim.hotfixStash.r.switchRefused": "Gördün mü? Bana da hep tam bunu söylüyor.",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, güzel fikir! Ama buradaki Git'te o yok. Onun yerine benim işleri stash'e park edelim.",
    "sim.hotfixStash.r.editor": "Hızlı düzenlemeler için hep `nano` kullanıyorum, burada başka bir şey kurulu değil.",
    "sim.hotfixStash.r.status":
        "Evet: `wishlist.js` yarı yarıya yeniden yazılmış, `wishlist.css` yepyeni. Bütün öğleden sonram bu.",

    "sim.hotfixStash.f.mainRewritten.line1": "Dur, GitHub'daki main az önce commit mi kaybetti?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "Deploy da şu an tam olarak onu build ediyor…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "Force push, GitHub'daki `main` branch'ini senin versiyonunla değiştirir ve onda olmayan her commit'i atar. Burada main otomatik deploy ediliyor, yani site o commit'ler olmadan canlıya çıktı, daha önce pull çeken herkesin elinde de artık uyuşmayan bir geçmiş var. Hotfix her zaman en üste eklenen yeni bir commit'tir ve force olmadan push'lanır. Yanlışlıkla bir şey araya girdiyse de başka bir commit onu tekrar çıkarır.",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "Atılan commit'ler bu laptopta hâlâ duruyor: `git reflog` onları gösterir, push da eski id'yi yazdırdı. Onları geri merge'le (`git merge <old-id>`) ve normal şekilde push'la, böylece main bir force push daha gerekmeden yine her şeye sahip olur. Bir de kimse pull çekmeden önce takım kanalına haber ver.",
    "sim.hotfixStash.f.workLost.line1": "Wishlist'im… gitti. Ne stash'te, ne bir commit'te, hiçbir yerde yok. 😶",
    "sim.hotfixStash.f.workLost.line2": "Bütün günüm oydu.",
    "sim.hotfixStash.f.workLost.explanation":
        "Commit'lenmemiş değişiklikler tek bir yerde durur: diskteki dosyalarda. `switch -f`, `checkout -f`, `restore` ve `reset --hard` onların üzerine sormadan yazar, `git stash drop` ya da `clear` da bir stash'i daha kimse pop'lamadan çöpe atar. Git hiç saklamadığı bir şeyi geri getiremez. İşi önce `git stash -u` ile (ya da bir commit'le) park et, sonra ait olduğu branch'te pop'la.",
    "sim.hotfixStash.f.workLost.rescue":
        "Önce Git'in dışına bak: birçok editör her dosyanın yerel bir geçmişini tutar (VS Code: Timeline, JetBrains: Local History). Drop'lanmış bir stash bir süre daha durur: `Dropped … (<id>)` satırı onun id'sini gösterir, `git stash apply <id>` de onu geri getirir. Hiç stash'lenmemiş, stage'e alınmamış ya da commit'lenmemiş değişikliklerin yeniden yazılması gerekir.",

    "sim.hotfixStash.outro1": "Deploy tamamlandı: her yerde yine `19.90 €` 🎉",
    "sim.hotfixStash.outro2":
        "Wishlist'im de tam bıraktığım yerde, commit'lenmemiş bile. Öğleden sonramı kurtardın, sağ ol!",

    "sim.hotfixStash.debrief.summary":
        "Kenji'nin yarım wishlist'i commit'lenmemiş değişikliklerdi ve bunlar hiçbir branch'e ait değildir: Git yapabildiğinde onları yanında taşır (yeni `wishlist.css`), üzerlerine yazması gerekeceğinde ise branch değiştirmeyi reddeder (main'de olmayan `wishlist.js`). `git stash -u` ikisini de kenara koydu, main tek satırlık hotfix'ini tek başına aldı ve Kenji'nin branch'ine dönünce `git stash pop` her şeyi olduğu gibi geri getirdi.",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` yerine tekrar `toFixed(2)`",
    "sim.hotfixStash.debrief.tip":
        "Commit'lenmemiş iş bir branch'te değil, senin masanda durur. Acil bir iş için branch değiştirmeden önce: `git stash -u` (`-u` yeni dosyaları da alır), sonra aynı branch'te `git stash pop`. Hotfix'leri `git commit -a` ile commit'le ya da dosyaları tek tek adıyla belirt, çünkü `git add .` ortada ne varsa süpürüp alır. Gerçek bir işte `git worktree add ../hotfix main` sana ikinci bir checkout da verir, masan da tam olduğu gibi kalır.",
};

export default hotfixStash;
