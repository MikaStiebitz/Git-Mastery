const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "Direkt main'e commit atılmış",
    "sim.wrongBranch.teaser": "Yanlışlıkla direkt main'e commit attım, şimdi de GitHub push'umu reddediyor 😅",

    "sim.wrongBranch.intro1": "Selam, bir dakikan var mı? Sanırım bir şeyi bozdum 😅",
    "sim.wrongBranch.intro2":
        "Newsletter formunun fix'i hazır, iki commit. Ama push'layınca GitHub hayır diyor. Terminale bir bak.",
    "sim.wrongBranch.intro3":
        "Jonas bu sabah dedi ki burada hiçbir şey direkt main'e gitmiyor, her şey bir branch ve pull request üzerinden geçiyor. İki commit'imi `fix/newsletter-form` branch'ine taşıyıp o branch'i push'lar mısın?",

    "sim.wrongBranch.q.pushed": "GitHub'a bir şey gitti mi?",
    "sim.wrongBranch.a.pushed": "Hayır, push reddedildi. Yani iki commit sadece burada, benim laptopumda var.",
    "sim.wrongBranch.q.why": "GitHub neden reddediyor?",
    "sim.wrongBranch.a.why":
        "Bizim main korumalı: her şeyin pull request üzerinden gelmesi lazım, önce biri review etsin diye. Jonas bile main'e direkt push'layamıyor.",
    "sim.wrongBranch.q.keep": "Commit'ler kalsın mı?",
    "sim.wrongBranch.a.keep": "Evet, kesinlikle! Validasyon çalışıyor. Sadece main'de olmaması lazım.",

    "sim.wrongBranch.hint1":
        "Biri bana branch'in aslında bir commit'e yapıştırılmış bir etiket olduğunu söylemişti. Son commit'ime yeni bir etiket yapıştırabilir miyiz? `git branch fix/newsletter-form` gibi bir şey.",
    "sim.wrongBranch.hint2":
        "Commit'lerim artık branch'te güvende. Benim main'im yine GitHub'dakiyle birebir aynı olmalı, `origin/main` de GitHub'daki hali: main'deyken `git reset --hard origin/main`.",
    "sim.wrongBranch.hint3":
        "Şimdi sadece branch'i push'lamak kaldı. İlk seferde Git'in onun nereye ait olduğunu bilmesi gerekiyor: `git push -u origin fix/newsletter-form`. `-u` bunu bir dahaki sefer için aklında tutar.",
    "sim.wrongBranch.hint4":
        "Hepsi sırayla: `git branch fix/newsletter-form` (güvene al), `git reset --hard origin/main` (main'i temizle), `git push -u origin fix/newsletter-form` (push'la).",

    "sim.wrongBranch.goal.branch": "İki commit'im `fix/newsletter-form` adlı bir branch'te",
    "sim.wrongBranch.goal.main": "Benim main'im yine GitHub'dakiyle aynı, üzerinde benden bir şey kalmadı",
    "sim.wrongBranch.goal.pushed": "Branch GitHub'da, pull request'i açabilirim",
    "sim.wrongBranch.bonus": "Commit'lerim bir an bile kaybolmuyor",

    "sim.wrongBranch.r.lost1": "Dur… iki commit'im nereye gitti?! 😰",
    "sim.wrongBranch.r.lost2": "Ne olur kaybolmadıklarını söyle.",
    "sim.wrongBranch.r.recovered": "Oh be, geri geldiler! Nasıl buldun onları?",
    "sim.wrongBranch.r.pushMainAgain": "Gördün mü? Bende de aynen bu çıkmıştı. main direkt hiçbir şey kabul etmiyor.",
    "sim.wrongBranch.r.upstreamMismatch":
        "Haa, branch önceden main olduğu için upstream'i hâlâ `origin/main`. Git şimdi nereye gitmesi gerektiğini bilmek istiyor.",
    "sim.wrongBranch.r.status":
        "“Your branch is ahead of 'origin/main' by 2 commits”: bunlar benim iki commit'im, değil mi?",
    "sim.wrongBranch.r.log": "Evet, en üstteki iki tanesi benim. Gerisi takımdan.",
    "sim.wrongBranch.r.wrongName":
        "Aa, branch orada! Yalnız Jonas, fix branch'lerinin adının hep `fix/…` diye başladığını söylemişti. Adını `fix/newsletter-form` olarak değiştirebilir misin?",
    "sim.wrongBranch.r.branchCreated": "Süper, branch orada! Ama main'de hâlâ benim commit'lerim var, değil mi?",
    "sim.wrongBranch.r.mainClean": "main de yine temiz. Şimdi sadece push'lamak mı kaldı?",

    "sim.wrongBranch.outro1": "Geldi! Hemen pull request'i açıyorum.",
    "sim.wrongBranch.outro2": "Sağ ol, gerçekten günümü kurtardın 🙌",

    "sim.wrongBranch.debrief.summary":
        "Lena'nın iki commit'inde bir sorun yoktu, sadece yerel main'indeydiler ve GitHub main'e yalnızca pull request üzerinden bir şey kabul ediyor. Branch, bir commit'i gösteren bir işaretçiden ibaret, bu yüzden hiçbir şeyin kopyalanması gerekmedi: yeni bir branch onun çalışmasını gösterdi, main tekrar `origin/main` ile aynı yere çekildi ve branch GitHub'a gitti.",
    "sim.wrongBranch.debrief.tip":
        "Önce güvene al, sonra reset at. Bir branch çalışmanı gösterdiği sürece `git reset --hard` onu yok edemez. Bir gün olur da kaybolursa, `git reflog` HEAD'in üzerinde bulunduğu her commit'i hatırlar.",
};

export default wrongBranch;
