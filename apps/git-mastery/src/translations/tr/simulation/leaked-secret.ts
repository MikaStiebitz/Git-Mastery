const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Commit'te live key",
    "sim.leakedSecret.teaser":
        "Az kalsın ödeme sisteminin live key'ini GitHub'a push'luyordum. Commit'lerimden birinin içinde 🙈",

    "sim.leakedSecret.intro1": "Hey, bir saniye gelebilir misin? Push'lamadan önce bir göz daha lazım 😬",
    "sim.leakedSecret.intro2":
        "Payment webhook'um hazır, iki commit. Son bir kez baktım ve işte orada: `.env` dosyam config commit'inde. Hem de ödeme sağlayıcısının live key'iyle.",
    "sim.leakedSecret.intro3":
        "Henüz hiçbir şey push'lanmadı. Key'i commit'lerimden çıkarabilir misin, ben de branch'i push'layıp PR'ı açayım? Key GitHub'a düşerse hemen ödeme sağlayıcısına iptal ettirmem lazım.",

    "sim.leakedSecret.q.pushed": "GitHub'a giden bir şey oldu mu?",
    "sim.leakedSecret.a.pushed":
        "Yok, tam `git push` demeden durdum. Öyle de kalması lazım: key bir kere GitHub'a çıktı mı, bir dakikalığına bile olsa, herkese açık sayılır. O zaman iptal ettirip her yerde değiştirmem gerekir, bunu da Jonas'a açıklamak hiç istemem.",
    "sim.leakedSecret.q.env": "`.env` dosyasını silsek olmaz mı?",
    "sim.leakedSecret.a.env":
        "Sakın! `.env` olmadan uygulama benim laptopumda ayağa kalkmıyor, içinde veritabanım ve test için key var. Sadece asla Git'e girmemesi lazım.",
    "sim.leakedSecret.q.commits": "İki commit'in tek commit olsa sorun olur mu?",
    "sim.leakedSecret.a.commits":
        "Key daha önemli. Ama yapabilirsen iki tane kalsın: Jonas commit commit review yapıyor, config ile webhook da iki ayrı şey.",

    "sim.leakedSecret.hint1":
        "Key iki commit'imden eski olanında. `.env` dosyasını silen yeni bir commit işe yaramaz, eskisi push'la yine gider. O commit'in kendisini değiştirmemiz lazım. Hiçbir şey push'lanmadı, yani bunu yapabiliriz.",
    "sim.leakedSecret.hint2":
        "Bildiğim iki yol var: `git rebase -i HEAD~2`, eski bir commit'i `edit` diye işaretlersen orada durur, sen de onu orada değiştirirsin. Ya da `git reset --soft HEAD~2` iki commit'i de söker, sen de yeniden commit'lersin. İki durumda da `git rm --cached .env` dosyayı Git'ten çıkarır ama diskimde bırakır.",
    "sim.leakedSecret.hint3":
        "Key commit'lerimden çıktı. Şimdi `.env` dosyasının `.gitignore` içine girmesi lazım ki bir daha gizlice sızmasın: `nano .gitignore`, bir `.env` satırı ekle, sonra `git add .gitignore` ve commit'le. Ardından `git push -u origin feature/payment-webhook`. GitHub'a bir şey gösteren sadece push, o yüzden en sona kalıyor.",
    "sim.leakedSecret.hint4":
        "Hepsi bir arada: `git rebase -i HEAD~2` ve “Add payment provider config” satırının önündeki `pick` kelimesini `edit` yap. Git orada durunca: `git rm --cached .env`, `nano .gitignore` (`.env` ekle), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`. Sonra `git push -u origin feature/payment-webhook`. Rebase eski commit'i sanki `.env` hiç içinde olmamış gibi yeniden yazar, webhook commit'ini de üstüne tekrar uygular.",

    "sim.leakedSecret.goal.key": "Key artık laptopumdaki hiçbir commit'te yok, eski bir commit'te bile",
    "sim.leakedSecret.goal.work": "Branch'imde config'im ve webhook'um hâlâ duruyor, sadece `.env` olmadan",
    "sim.leakedSecret.goal.ignore": "`.env`, commit'lenmiş `.gitignore` içinde, yani bu bir daha olamaz",
    "sim.leakedSecret.goal.env": "Lokal `.env` dosyam laptopumda hiç değişmeden kalıyor, Git de onu görmezden geliyor",
    "sim.leakedSecret.goal.pushed": "Branch her şeyiyle GitHub'da, PR'ı açabilirim",
    "sim.leakedSecret.bonus": "İki commit'im mesajlarıyla birlikte iki commit olarak kalıyor, sadece `.env` olmadan",

    "sim.leakedSecret.r.workGone": "Dur, config'im ve webhook'um nerede? Ne branch'te var ne de dosyalarımda 😰",
    "sim.leakedSecret.r.envGone":
        "Bir dakika, lokal `.env` dosyama ne oldu? O olmadan uygulama ayağa kalkmıyor 😟 Aynen eskisi gibi lazım, sadece Git'te olmasın.",
    "sim.leakedSecret.r.removedOnTop":
        "Hmm, ama key bir önceki commit'te hâlâ duruyor. Şimdi push'larsam yine GitHub'a çıkar, sadece bir commit aşağıda.",
    "sim.leakedSecret.r.keyElsewhere":
        "Branch'im artık temiz. Ama buradaki başka bir branch ya da tag'de key'li eski commit'ler hâlâ duruyor. Bir `git push --all` ve key yine dışarıda. Onlardan da kurtulabilir miyiz?",
    "sim.leakedSecret.r.ignoredButTracked":
        "Dur, `.env` artık `.gitignore` içinde ama hâlâ commit'te mi?! `.gitignore` tam da bunun için sanıyordum. Yoksa sadece Git'in henüz tanımadığı dosyalar için mi geçerli?",
    "sim.leakedSecret.r.nano": "Bu terminalde o yok. Ben zaten dosyaları hep `nano` ile düzenliyorum.",
    "sim.leakedSecret.r.filterRepo":
        "O, zaten GitHub'a çıkmış geçmiş için ağır top. Bize gerek yok: henüz hiçbir şey push'lanmadı, sadece benim iki lokal commit'im var.",
    "sim.leakedSecret.r.look":
        "Önce bakman iyi fikir. `.env`, eski olan “Add payment provider config” commit'inde. Ondan sonraki webhook commit'i sorunsuz.",

    "sim.leakedSecret.f.keyOnGitHub.line1": "Hayır… key artık GitHub'da. 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "Temizlemek artık işe yaramaz. Hemen ödeme sağlayıcısını arayıp iptal ettirmem lazım.",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "Push sadece en son commit'i değil, branch'teki her commit'i gönderir. Eski bir commit'te key durduğu sürece, dosyayı silen bir commit bunu hiç değiştirmez. Bir secret GitHub'a çıktığı anda sızmış sayılır: botlar yeni push'ları dakikalar içinde key için tarar, clone'lar, fork'lar ve cache'ler de hiçbir geçmiş yeniden yazımının ulaşamayacağı kopyalar tutar. Yani onu push'tan önce commit'lerden çıkar, bunun için çok geç olduysa da iptal et.",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "Önce sağlayıcıda key'i iptal et ve yenisini oluştur, o da sadece lokal `.env` dosyasına ya da takımın secret store'una girsin. Sonra temizlik: branch'i `.env` olmadan yeniden yaz (geçmişin derinlerindeyse `git filter-repo` kullan), force push'la ve GitHub desteğinden cache'lenmiş görünümleri temizlemelerini iste. Eski key'in nerede kullanıldığını sağlayıcının log'larından kontrol et ve takıma ne olduğunu anlat.",

    "sim.leakedSecret.outro1": "Push'landı, key'den eser yok 🙌 PR'ı hemen açıyorum.",
    "sim.leakedSecret.outro2":
        "`.env` de `.gitignore` içinde olduğuna göre, bu başka kimsenin de başına gelmez. Çok sağ ol!",

    "sim.leakedSecret.debrief.summary":
        "Aylin'in live ödeme key'ini içeren `.env` dosyası config commit'ine sızmıştı, webhook commit'i de onun üstündeydi. Dosyayı silen bir commit işe yaramazdı: push bütün geçmişi gönderir, eski commit de key'i yine GitHub'a taşırdı. Henüz hiçbir şey push'lanmadığı için o commit'in kendisi `.env` olmadan yeniden yazılabildi, `.gitignore` da artık onu kalıcı olarak dışarıda tutuyor.",
    "sim.leakedSecret.debrief.note.edit": "“Add payment provider config” önüne `edit` yaz",
    "sim.leakedSecret.debrief.note.ignore": "`.env` satırını ekle",
    "sim.leakedSecret.debrief.tip":
        "Push'lamak üzere olduğun şeye bak (`git log -p` ya da `git show --stat`), `.env` dosyasını da ilk commit'ten önce `.gitignore` içine koy. Push'lanmamış geçmiş yeniden yazılabilir. Bir secret push'landıysa önce iptal et, sonra temizle. GitHub'ın push protection'ına da güvenme: sadece bilinen key formatlarını tanır.",
};

export default leakedSecret;
