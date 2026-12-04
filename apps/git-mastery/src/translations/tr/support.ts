/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "GitMastery'yi beğeniyor musun?",
    "support.nudge.body.early":
        "Şimdiden {count} seviye çözdün; reklam yok, hesap yok, ücretli duvar yok. Alan adı, sunucular ve geliştirme yine de para ve zaman istiyor, bunu da tek bir geliştirici üstleniyor. GitMastery'yi ücretsiz tutan tek şey sponsorluk.",
    "support.nudge.body.late":
        "{count} seviye çözdün, harika! GitMastery'nin herkes için ücretsiz kalması için alan adı, sunucular ve yeni seviyeler desteğe ihtiyaç duyuyor. Ayda bir kahve bile projeyi ayakta tutuyor.",
    "support.nudge.later": "Sonra hatırlat",
    "support.nudge.already": "Zaten destekliyorum",
    "support.nudge.note": "Öğrenmeye devam et: sponsorluk olsa da olmasa da her şey ücretsiz kalır.",

    // The small ask under a solved level
    "support.card.title": "GitMastery yalnızca sponsorlarla ücretsiz kalır",
    "support.card.body":
        "Alan adı, sunucular ve yeni seviyeler yalnızca sponsorlukla ödeniyor. Ayda bir kahve yeterli.",
    "support.card.dismiss": "Kapat",

    // What a supporter gets
    "support.perks.title": "Teşekkür hediyen",
    "support.perks.note": "Tamamen görsel: herkes aynı şeyi öğrenir, hiçbir şey sponsorluğun arkasına kilitlenmez.",
    "support.perk.theme": "Barista terminali, özel bir terminal görünümü (terminalin tema menüsünde)",
    "support.perk.command": "Gizli bir terminal komutu: `coffee`",
    "support.perk.badge": "Üst çubukta dolu bir kalp ve hatırlatmaların sonu",

    // The code field
    "support.redeem.toggle": "Destekçi kodum var",
    "support.redeem.label": "Destekçi kodu",
    "support.redeem.submit": "Kullan",
    "support.redeem.checking": "Kontrol ediliyor…",
    "support.redeem.hint": "Kodu, sponsor olduktan sonra gelen teşekkür mesajında alırsın.",
    "support.redeem.error.invalid": "Bu kod doğru değil. Tamamını, uçlarında boşluk olmadan yapıştır.",
    "support.redeem.error.unsupported": "Bu kod uygulamanın bu sürümünden daha yeni. Sayfayı yenile ve tekrar dene.",
    "support.redeem.error.storage": "Tarayıcın bu sayfanın bir şey kaydetmesine izin vermiyor (gizli mod mu?).",

    // What a supporter sees in the dialog
    "support.thanks.title": "Teşekkürler!",
    "support.thanks.title.named": "Teşekkürler, {name}!",
    "support.thanks.lead": "GitMastery'yi herkes için ücretsiz tutuyorsun. Bunlar senin:",
    "support.thanks.more": "Daha fazla vermek ister misin?",
    "support.thanks.forget": "Bu cihazda destekçi oturumunu kapat",

    // Elsewhere
    "support.theme.hint": "Destekçilere bir teşekkür",
    "support.badge.label": "Destekçi, teşekkürler!",
} as const;

export default support;
