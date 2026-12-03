const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "Bir commit'i geri aldım, üçü gitti",
    "sim.lostCommits.teaser": "Sadece son commit'imi geri almak istemiştim. Şimdi üçü birden gitti 😱",

    "sim.lostCommits.intro1": "Selam! Bir dakikan var mı? Galiba az önce bütün sabahımı sildim 😬",
    "sim.lostCommits.intro2":
        "`feature/dark-mode` üzerinde üç commit'im vardı. Sonuncusu, yani neon accent rengi, berbat görünüyordu, ben de `git reset --hard HEAD~1` çalıştırdım. Editörümde hiçbir şey değişmedi, bir daha çalıştırdım. Garanti olsun diye bir kez daha.",
    "sim.lostCommits.intro3":
        "Şimdi log'a bakınca hiç başlamamışım gibi duruyor. Stack Overflow'a göre `{command}` bir reset'i geri alıyormuş, ama bugün anlamadığım hiçbir şeyi yazmıyorum. Toggle'ımı ve koyu renkleri geri getirebilir misin? Sadece neon geri gelmesin.",

    "sim.lostCommits.q.pushed": "Branch'i push'ladın mı?",
    "sim.lostCommits.a.pushed":
        "Hayır, sadece bu laptopta var. Başka kimsede yok, pull request'i design review'dan sonra açacaktım.",
    "sim.lostCommits.q.intent": "Aslında ne yapmak istemiştin?",
    "sim.lostCommits.a.intent":
        "Sadece neon commit'ini atıp ondan önceki ikisini tutmak. Toggle da koyu yüzeyler de güzel, bir tek o neon yeşilin gitmesi lazım.",
    "sim.lostCommits.q.urgent": "Acil mi?",
    "sim.lostCommits.a.urgent":
        "Biraz: design review bu öğleden sonra, orada dark mode'u göstermek istiyordum. Neon olmadan ama lütfen 🙈",

    "sim.lostCommits.hint1":
        "Bir yerde okumuştum: Git commit'leri hemen silmiyormuş, sadece göstermeyi bırakıyormuş. Bir de HEAD'in yaptığı her şeyin bir çeşit günlüğünü tutuyormuş. Benim üç commit'im hâlâ orada olabilir mi?",
    "sim.lostCommits.hint2":
        "`git reflog` işte o günlük: HEAD'in her hareketi, en yenisi en üstte. Üç reset'imin ve neonun altında `commit: Add dark surface colors` var, yani branch'imin neondan hemen önceki hali. O satırın başındaki id ile `git reset --hard <id>` branch'i tam oraya geri koyar, toggle da altında durduğu için onunla birlikte gelir.",
    "sim.lostCommits.hint3":
        "İki iyi commit de geri geldi! Şimdi branch'in `Add dark surface colors` ile bitmesi lazım, değişmiş dosya da kalmamalı. Neon hâlâ en üstte mi? `git reset --hard HEAD~1`, ama bu sefer sadece bir kez: branch başka kimsede yok, yani neon düpedüz yok olabilir. Dosyalar değişmiş görünüyor mu? Arkasına hiçbir şey yazmadan `git reset --hard`, onları tekrar commit'teki hale getirir.",
    "sim.lostCommits.hint4":
        "Baştan sona: `git reflog`, `commit: Add dark surface colors` satırını bul, sonra o satırın başındaki id ile `git reset --hard <id>`. Git “detached HEAD” derse önce `git switch feature/dark-mode`, sonra reset. Ardından `git status` temiz olduğunu söyler, `git log` da benim iki iyi commit'imle biter.",

    "sim.lostCommits.goal.back": "İki iyi commit'im yine `feature/dark-mode` üzerinde",
    "sim.lostCommits.goal.neonGone": "Sadece neon gitti: branch'im checkout edilmiş, tam neondan hemen önceki haliyle",
    "sim.lostCommits.bonus":
        "Ekstra bir geri alma commit'i yok: branch hiç push'lanmadı, yani neon düpedüz yok olabilir",

    "sim.lostCommits.r.revert":
        "Bu da olur! Ama branch hiç push'lanmadı. Neonu geri alan ekstra bir commit'e gerçekten ihtiyacımız var mı?",
    "sim.lostCommits.r.detached": "Dur, “detached HEAD” yazıyor. Şimdi bir yerden koptum mu? Kötü bir şey mi bu? 😅",
    "sim.lostCommits.r.filesChanged": "Hmm, dosyalarım neden değişmiş görünüyor? Hiçbir şeye dokunmadım.",
    "sim.lostCommits.r.oneBack": "Biri geri geldi! 🎉 Ama `Add dark surface colors` hâlâ yok…",
    "sim.lostCommits.r.goneAgain":
        "Dur, şimdi her şey yine gitti 😵 Her adım başka bir yere düşüyor. Bir sonrakinden önce bir bakabilir miyiz?",
    "sim.lostCommits.r.allBack": "Üçü de geri geldi!! Şimdi sadece neon kaldı, bu sefer dikkatli.",
    "sim.lostCommits.r.reflog": "Dur, Git yaptığım her şeyi not mu etmiş?! Böyle bir şey var mı? 😮",
    "sim.lostCommits.r.look": "Gördün mü? Üç commit'imden eser yok. Bir commit “gittiğinde” nereye gidiyor ki?",
    "sim.lostCommits.r.noSuchTool": "O benim laptopta yok galiba. Burada sadece Git var, düzenlemek için de nano.",

    "sim.lostCommits.outro1":
        "Toggle geri geldi, koyu yüzeyler geri geldi, neon gitti. Design review'a tam zamanında 🌙",
    "sim.lostCommits.outro2":
        "Bir de `git reflog` post-it olarak ekranıma yapışıyor. Bir dahaki sefere aynı şeyi üç kez yazmadan önce bakacağım.",

    "sim.lostCommits.debrief.summary":
        "Her `git reset --hard HEAD~1` işe yaradı: her biri `feature/dark-mode` branch'ini bir commit geri aldı (editör sadece yeniden yüklenmemişti), ta ki branch tekrar `main` ile aynı yere gelene kadar. Commit'ler hiç silinmemişti. `git reflog` HEAD'in bulunduğu her yeri listeler, bu yüzden branch'in neondan hemen önceki haline dönmek tek bir `git reset --hard` uzaklıktaydı. Stack Overflow'daki komut ise üç reset'in sadece sonuncusunu geri alırdı.",
    "sim.lostCommits.debrief.tip":
        "Commit'ler kaybolmuş gibi göründüğünde, başka bir şey yazmadan önce `git reflog` çıktısını oku: HEAD'in bulunduğu her yeri listeler, oradan alınan bir id ile `git reset --hard` seni geri götürür. Reflog komutlarını körü körüne kopyalama: numaralar her adımda kayar, satırın başındaki id ise kaymaz. Bir de reset sadece sende olan geçmiş içindir; bir branch push'landıktan sonra onun yerine revert kullan.",
};

export default lostCommits;
