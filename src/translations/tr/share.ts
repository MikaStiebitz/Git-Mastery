/**
 * Share cards: the share dialog, the text drawn on the card image, and the captions that go with it.
 * Placeholders in braces are filled in by lib/share/shareCard.ts.
 */
const share = {
    // Entry points
    "share.button": "Paylaş",
    "share.button.level": "Bu seviyeyi paylaş",
    "share.button.progress": "İlerlemeni paylaş",
    "share.button.result": "Skorunu paylaş",

    // Dialog
    "share.dialog.title.level": "Bu seviyeyle hava at",
    "share.dialog.title.progress": "İlerlemeni paylaş",
    "share.dialog.title.certificate": "Sertifikanı paylaş",
    "share.dialog.title.minigame": "Skorunu paylaş",
    "share.dialog.description.level":
        "Bağlantı doğrudan bu seviyeyi açar, böylece arkadaşların da kendileri deneyebilir.",
    "share.dialog.description.default": "Bağlantı GitMastery'yi açar: gerçek Git komutları, tarayıcıda ve ücretsiz.",
    "share.format.label": "Format",
    "share.format.landscape": "Geniş",
    "share.format.square": "Kare",
    "share.format.story": "Hikâye",
    "share.format.certificate": "Sertifika",
    "share.format.hint.landscape": "X, LinkedIn",
    "share.format.hint.square": "Gönderiler",
    "share.format.hint.story": "Hikâyeler",
    "share.format.hint.certificate": "A4",
    "share.preview.alt": "Paylaşım kartı: {text}",
    "share.preview.loading": "Kartın çiziliyor…",
    "share.preview.error": "Kart çizilemedi.",
    "share.preview.retry": "Tekrar dene",
    "share.caption.label": "Açıklama",
    "share.action.native": "Paylaş…",
    "share.action.download": "Görseli indir",
    "share.action.copyImage": "Görseli kopyala",
    "share.action.copyLink": "Bağlantıyı kopyala",
    "share.action.copyText": "Metni kopyala",
    "share.action.platform": "{platform} üzerinden paylaş",
    "share.platforms.label": "Şurada paylaş",
    "share.tip":
        "Web siteleri sosyal ağlara yalnızca bağlantı iletebilir. Görseli kopyala ya da indir, sonra gönderine ekle.",
    "share.status.imageCopied": "Görsel kopyalandı. Gönderine yapıştır.",
    "share.status.linkCopied": "Bağlantı kopyalandı.",
    "share.status.textCopied": "Açıklama ve bağlantı kopyalandı.",
    "share.status.downloaded": "Görsel kaydedildi.",
    "share.status.copyFailed": "Burada kopyalama engelli. Bunun yerine görseli indir.",
    "share.status.shareFailed": "Burada paylaşım olmadı. Bunun yerine görseli indir ya da kopyala.",
    "share.status.cardUpdated": "Kart güncellendi. Önizlemeye bak ve tekrar dene.",
    "share.status.platformCopied": "Görsel kopyalandı. {platform} gönderine yapıştır.",
    "share.status.platformDownload": "Görsel kaydedildi. {platform} gönderine ekle.",

    // Text on the card image
    "share.card.levelKicker": "Seviye {level} · {stage}",
    "share.card.stars1": "Tamamlandı",
    "share.card.stars2": "Temiz iş",
    "share.card.stars3": "Kusursuz",
    "share.card.levelCleared": "Seviye tamam",
    "share.card.stageCleared": "Bölüm tamam",
    "share.card.challenge": "Sen de geçebilir misin?",
    "share.card.progressKicker": "Git yolculuğum · {difficulty}",
    "share.card.levels": "Seviye",
    "share.card.stars": "Yıldız",
    "share.card.points": "Puan",
    "share.card.stages": "Bölüm",
    "share.card.courseComplete": "Kurs tamamlandı",
    "share.card.certified": "Sertifikalı",
    "share.card.arcade": "Arcade",
    "share.card.score": "Skor",
    "share.card.best": "En iyi",
    "share.card.bestScore": "En iyi {score}",
    "share.card.newBest": "Yeni rekor",
    "share.card.beatMyScore": "Skorumu geç bakalım",
    "share.card.tagline": "Git'i oynayarak öğren",
    "share.card.footer": "Gerçek Git komutları, tarayıcında ücretsiz",

    // Captions
    "share.text.level": "GitMastery'de “{level}” seviyesini geçtim ({stage}) {stars} Sen de geçebilir misin?",
    "share.text.levelPerfect":
        "“{level}” seviyesini kusursuz geçtim ({stage}) {stars} Tek bir hatalı komut bile yok. Sıra sende:",
    "share.text.progress":
        "{levels} Git seviyesi geçtim, rütbem {rank}, {stars} ★ topladım. GitMastery'de Git'i oynayarak öğreniyorum:",
    "share.text.certificate":
        "GitMastery {course} kursunu tamamladım: {levels} uygulamalı seviye, hepsi gerçek Git komutlarıyla. 🎓",
    "share.text.minigame": "GitMastery'de {game} oyununda {score} puan yaptım. Bunu geç bakalım:",
    "share.text.minigameBest": "Yeni rekor: GitMastery'de {game} oyununda {score} puan. Bunu geç bakalım:",

    // Minigame results
    "share.result.title": "Oyun bitti",
    "share.result.score": "Skorun",
    "share.result.best": "En iyi: {score}",
    "share.result.newBest": "Yeni rekor!",
    "share.result.coins": "+{coins} coin",
} as const;

export default share;
