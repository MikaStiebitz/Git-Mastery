const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Pull request'te çakışma",
    "sim.mergeConflict.teaser": "Pull request'imde çakışmalar var ve müşteri demosu kapıda. Yardım eder misin? 😬",

    "sim.mergeConflict.intro1":
        "Selam, bir saniyen var mı? Müşteri demosu birazdan, banner PR'ım da bir türlü merge olmuyor 😬",
    "sim.mergeConflict.intro2":
        "GitHub “This branch has conflicts that must be resolved” diyor. Ben de fetch edip `origin/main` branch'ini kendi branch'ime merge ettim, şimdi de Git CONFLICT diyor. Terminale bir bak.",
    "sim.mergeConflict.intro3":
        "Ben başlığı değiştirirken Tim de main'de banner'a bir kupon linki eklemiş. İkisi de lazım. Merge'ü bitirip `feature/new-banner` branch'imi tekrar GitHub'a push'layabilir misin?",

    "sim.mergeConflict.q.result": "Banner sonunda nasıl görünmeli?",
    "sim.mergeConflict.a.result":
        "En üstte benim yeni başlığım, hemen altında Tim'in kupon linki. Müşteri demoda ikisini de görmek istiyor. Sadece eski “Welcome to Lumo” gidebilir.",
    "sim.mergeConflict.q.branch": "Senin branch'inde başka çalışan var mı?",
    "sim.mergeConflict.a.branch":
        "Yok, `feature/new-banner` sadece benim. Tim ve Jonas sadece pull request'i review ediyor. Üzerinde bir şeyi yeniden yazman gerekirse, çekinme.",
    "sim.mergeConflict.q.main": "Direkt main'e koysak olmaz mı?",
    "sim.mergeConflict.a.main":
        "Olmaz, main korumalı. Her şey pull request üzerinden giriyor, Jonas için bile. GitHub ancak branch'imde main'deki her şey olduğunda merge etmeme izin veriyor.",

    "sim.mergeConflict.hint1":
        "Tim'in değişiklikleri yine benim branch'imden çıktı. Bir şeyi çözebilmemiz için önce onların geri gelmesi lazım: `git merge origin/main` merge'ü, çakışmasıyla birlikte yeniden başlatır.",
    "sim.mergeConflict.hint2":
        "Git yan yana iki satır arasında seçim yapamadı, o yüzden iki versiyonu da `src/banner.js` dosyasına, `<<<<<<<` ile `>>>>>>>` arasına yazdı. `nano src/banner.js` ile aç, benim başlığımı ve Tim'in kupon linkini tut, eski başlığı ve üç marker satırını sil.",
    "sim.mergeConflict.hint3":
        "Dosya artık doğru ama Git bunu henüz bilmiyor. `git add src/banner.js` çakışmayı çözüldü olarak işaretler, `git commit` (ya da `git merge --continue`) merge'ü bitirir, `git push` da pull request'i günceller. Rebase'den sonraysa `git rebase --continue`, ardından `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "Hepsi sırayla: `nano src/banner.js` (benim başlığım ve Tim'in linki, marker yok), `git add src/banner.js`, `git merge --continue`, `git push`.",

    "sim.mergeConflict.goal.merged":
        "Merge tamamlandı: branch'imde main'in en güncel hali, Tim'in commit'i dahil, ve benim bütün çalışmam var",
    "sim.mergeConflict.goal.banner":
        "Banner'da benim yeni başlığım ve Tim'in kupon linki var, çakışma marker'ı yok ve başka hiçbir şey kaybolmadı",
    "sim.mergeConflict.goal.pushed": "Branch'im GitHub'da, pull request merge edilebilir",
    "sim.mergeConflict.bonus":
        "İçinde `<<<<<<<` olan hiçbir commit GitHub'a ulaşmıyor. Geçen sefer canlı siteye kadar gitmişlerdi 🙈",

    "sim.mergeConflict.r.markersCommitted1": "Dur, şu `<<<<<<<` satırları hâlâ commit'in içinde! 😱",
    "sim.mergeConflict.r.markersCommitted2":
        "Geçen sefer canlı siteye kadar gitmişlerdi. Orada kalmamaları lazım, cidden.",
    "sim.mergeConflict.r.couponLost":
        "Hmm, şimdi de kupon linki gitti. İkisi de lazım: benim başlığım ve Tim'in linki!",
    "sim.mergeConflict.r.headlineLost":
        "Dur, şimdi de benim yeni başlığım gitti 😅 İkisi de lazım: benim başlığım ve Tim'in linki.",
    "sim.mergeConflict.r.twoHeadlines":
        "Marker'lar gitti, süper. Ama şimdi iki başlık var: eski “Welcome to Lumo” gitmeli.",
    "sim.mergeConflict.r.notMarked": "Ama dosya hazır… Bunu Git'e bir şekilde söylememiz mi gerekiyor?",
    "sim.mergeConflict.r.mergeUndone":
        "Tamam, her şey merge'den önceki haline döndü. Ama merge olmadan demoda yeni banner da yok 😅",
    "sim.mergeConflict.r.status":
        "“both modified”: yani Tim de ben de `banner.js` dosyasını değiştirmişiz. Geri kalanını Git zaten kendisi mi merge etti?",
    "sim.mergeConflict.r.pushMain":
        "main direkt bir şey kabul etmiyor, korumalı. Benim değişikliklerim `feature/new-banner` üzerinden gidiyor, gerisini pull request hallediyor.",
    "sim.mergeConflict.r.editor":
        "Bu laptopta öyle bir şey kurulu değil. Ben dosyaları direkt `nano` ile ya da “Dosyalar” sekmesinde düzenliyorum.",

    "sim.mergeConflict.outro1": "GitHub “This branch has no conflicts with the base branch” diyor ✅",
    "sim.mergeConflict.outro2": "Hemen merge ediyorum. Başlık da kupon da demoda. Çok teşekkürler!",

    "sim.mergeConflict.debrief.summary":
        "Sofia kendi branch'inde banner başlığını değiştirirken Tim de main'de hemen alttaki satıra bir kupon linki ekledi. Git farklı yerlerdeki değişiklikleri kendisi birleştirir (stylesheet ve Lena'nın newsletter fix'i tek kelime etmeden geçti), ama yan yana satırlardaki değişiklikler bir insana ihtiyaç duyar. İki değişiklik de kaldı, `git add` çakışmayı çözüldü olarak işaretledi, bir merge commit işi bitirdi ve push, pull request'i main'le güncel hale getirdi.",
    "sim.mergeConflict.debrief.note.resolve": "yeni başlığı da kupon linkini de koru, conflict işaretlerini sil",
    "sim.mergeConflict.debrief.tip":
        "Çakışma bir hata değil, Git'in sana sorduğu bir soru: sonuçta hangi satırlar olmalı? İki tarafı da oku, iki kişinin de ne demek istediğini koru ve bütün marker satırlarını sil. `git add` yapmadan önce dosyada bir kez daha `<<<<<<<` ara: Git bunu senin yerine kontrol etmez.",
};

export default mergeConflict;
