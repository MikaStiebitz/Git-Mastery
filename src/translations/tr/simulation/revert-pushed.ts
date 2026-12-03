const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Canlıda bozuldu",
    "sim.revertPushed.teaser":
        "Checkout canlıda bozuk, ben de incident call'dan çıkamıyorum. Laptopuma geçebilir misin? 🔥",

    "sim.revertPushed.intro1":
        "Bir dakikan var mı? Dünkü deploy'dan beri canlıda checkout bozuk: sepet toplamı sadece son ürünün fiyatını gösteriyor 🔥",
    "sim.revertPushed.intro2":
        "Ben incident call'dayım, laptopumu sen al. Bence `src/cart.js` içinde bir şey var, ama bakmaya vaktim olmadı.",
    "sim.revertPushed.intro3":
        "`main` push'landı ve herkes pull çekti, yani geçmişi yeniden yazmak yok, force push da yok. main'e giden her push deploy oluyor: bozan commit'i bul ve fix'i çıkar, ama yanında başka hiçbir şeyi götürmeden.",

    "sim.revertPushed.q.pushed": "Dünden beri pull çeken oldu mu?",
    "sim.revertPushed.a.pushed":
        "Herkes çekti. Dünkü deploy'la çıktı, bütün takım da o zamandan beri main'i pull'ladı. Yani ne yaparsak üstüne yapacağız: kimsenin geçmişi yeniden yazılmayacak.",
    "sim.revertPushed.q.coupons": "Kesinlikle bozulmaması gereken bir şey var mı?",
    "sim.revertPushed.a.coupons":
        "Tim'in kupon kodları. Bu sabah canlıya çıktılar, marketing de `WELCOME10` ile newsletter'ı çoktan gönderdi. Onlar çalışmazsa sıradaki incident o olur.",
    "sim.revertPushed.q.rollback": "Deploy'u rollback yapsak olmaz mı?",
    "sim.revertPushed.a.rollback":
        "Bizim deploy, `main` üzerinde ne varsa o, rollback butonu yok. Düne dönersek bu sabahki işler de yayından kalkar. main'i düzelt, canlı da bir dakika sonra arkasından gelir.",

    "sim.revertPushed.hint1":
        "Toplam sadece son ürünü sayıyor ve dünkü deploy'la başladı. Dünkü commit'lerden hangisi `src/cart.js` dosyasını değiştirdi, nasıl değiştirdi? O tek commit'i bulup sadece onu geri alalım.",
    "sim.revertPushed.hint2":
        "`git log -p -- src/cart.js` ya da `git blame src/cart.js` kimin hangi satırı değiştirdiğini gösterir. Zaten push'lanmış bir commit'i geri almak için de `git revert` var: tam tersini yapan yeni bir commit ekler, sonrasındaki her şey yerinde kalır.",
    "sim.revertPushed.hint3":
        "“Simplify cart total” commit'inin id'siyle `git revert`, tam olarak benim o tek satırımı geri alır, Tim'in kupon satırları kalır. Sonra düz bir `git push`: sadece üstüne bir commit ekliyor, yani force olmadan geçer ve fix'i deploy eder.",
    "sim.revertPushed.hint4":
        "Baştan sona: `git log -p -- src/cart.js` (bul), `git revert <id>` (yeni bir commit, benimkinin tam tersi), `git push` (deploy). Daha önceki bir deneme zaten GitHub'daysa onu da `git revert` ile geri al. Benim `main` branch'im geriye kaydıysa önce `git reset --hard origin/main`. Sonunda benim `main` branch'im GitHub'dakiyle birebir aynı olmalı.",

    "sim.revertPushed.goal.history": "Herkesin pull çektiği geçmiş olduğu gibi kalıyor: fix en üste geliyor",
    "sim.revertPushed.goal.fixed": "GitHub'da sepet yine her ürünü topluyor, Tim'in kuponları da hâlâ çalışıyor",
    "sim.revertPushed.goal.synced": "Buradaki `main` branch'imde de fix var ve GitHub'la aynı, fazlalık kalmadı",
    "sim.revertPushed.bonus": "Temiz bir revert: benimkini geri alan tek bir yeni commit, başka hiçbir şey yok",

    "sim.revertPushed.r.couponsLive": "Ee, kuponlara biri mi dokundu? `WELCOME10` bir dakikadır prod'da çalışmıyor 😳",
    "sim.revertPushed.r.mainLostCommits":
        "Hmm, benim `main` branch'imde artık dünden beri GitHub'da olan commit'ler eksik. Onları oradan ancak force push ile silebilirsin, o da kesinlikle olmaz.",
    "sim.revertPushed.r.couponsGone":
        "Toplam yine tutuyor, tamam. Ama şimdi de Tim'in kuponları gitti! Bu sadece benim satırım değil, dosyanın dünkü hali komple.",
    "sim.revertPushed.r.culprit": "İşte: `total +=` yerine `total =`. Yazarı da… ben. Harika 🤦",
    "sim.revertPushed.r.forced":
        "Geçti, ama lütfen main'de `--force` yok, tesadüfen hiçbir şey kaybolmasa bile. Üste eklenen yeni bir commit düz bir `git push` ile gider.",
    "sim.revertPushed.r.bisectRun":
        "Bu laptopta `bisect run` için test script'i yok. Commit'leri elle `good` ya da `bad` diye işaretle: `src/cart.js` dosyasına bir bakış yeter.",
    "sim.revertPushed.r.editor":
        "Bu laptopta sadece `nano` var, kusura bakma. Bir şey değiştirmek istersen `nano src/cart.js`.",
    "sim.revertPushed.r.look": "İyi, önce bir bak. Ben bir saattir Git'e değil, dashboard'lara bakıyorum.",

    "sim.revertPushed.f.historyRewritten.line1":
        "Dur. GitHub'daki `main` branch'inde herkesin pull çektiği geçmiş artık yok 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "Üstelik bu da deploy oldu. Artık kimsenin laptopu GitHub'la uyuşmuyor, telefonum da şimdiden titremeye başladı.",
    "sim.revertPushed.f.historyRewritten.explanation":
        "`main` paylaşılıyordu: deploy edilmişti, bütün takım pull çekmişti, Tim, Malik ve Aylin de üstüne iş yapmıştı. Onu GitHub'da yeniden yazmak (bir reset ya da rebase, artı force push) herkesteki geçmişi başka bir geçmişle değiştirir. Atılan commit'ler canlıdan anında kaybolur, herkesin bir sonraki pull'u da artık var olmayan bir geçmişle boğuşur: çift commit'ler, conflict'ler ya da eski versiyonu force push ile geri yükleyen biri. Push'lanmış bir hata, üste eklenen yeni bir commit'le geri alınır: `git revert`.",
    "sim.revertPushed.f.historyRewritten.rescue":
        "Orada ne varsa hızlıca aynen geri koy: main'in eski ucu senin reflog'unda duruyor (`git reflog`, reset'ten hemen önceki satır). `git push --force-with-lease origin <old-id>:main` onu geri getirir. Takım kanalına hemen haber ver ki arada kimse yeniden yazılmış versiyonu pull çekmesin ya da üstüne push'lamasın. Sonra doğru şekilde yap: bozuk commit'i `git revert` ile geri al ve normal şekilde push'la.",

    "sim.revertPushed.outro1": "Deploy tamam, sepet yine her ürünü topluyor ✅ Tim'in kuponları da hâlâ çalışıyor.",
    "sim.revertPushed.outro2":
        "Incident dokümanına yazıyorum: sebep “Simplify cart total” (benim 🙈), üste yeni bir commit'le düzeltildi, hiçbir şey yeniden yazılmadı. Sağ ol!",

    "sim.revertPushed.debrief.summary":
        "Jonas'ın “Simplify cart total” commit'i `total = total + …` satırını `total = …` yapmıştı, bu yüzden döngü sadece son ürünün fiyatını tutuyordu. Commit deploy edilmiş ve herkes onu pull çekmişti, bu sabah da Tim'in kupon kodları aynı dosyaya, birkaç satır öteye girdi. `git revert` tam olarak o satırı geri alan yeni bir commit ekledi: kuponlar yerinde kaldı ve kimsenin geçmişi değişmedi.",
    "sim.revertPushed.debrief.note.id": "log'daki “Simplify cart total” commit'inin id'si",
    "sim.revertPushed.debrief.tip":
        "Push'lanmış demek paylaşılmış demek: onu yeni bir commit'le geri al (`git revert`), asla geçmişi yeniden yazarak değil. Bir de dosyayı değil, commit'i revert'le: bir dosyanın eski kopyası, o zamandan beri içinde değişen her şeyi çöpe atar.",
};

export default revertPushed;
