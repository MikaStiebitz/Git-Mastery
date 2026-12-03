/** Classroom mode. Translated from `../en/classroom.ts`; keep the keys identical. */
const classroom = {
    // Roles, chosen at registration
    "classroom.role.label": "Buraya ne için geldin?",
    "classroom.account.teacherTitle": "Öğretmen hesabın",
    "classroom.account.teacherDescription":
        "Ücretsiz ve e-posta gerektirmez. Bu hesapla sınıflar oluşturur, her öğrencinin ne kadar ilerlediğini görürsün.",
    "classroom.account.studentTitle": "Sınıf için hesabın",
    "classroom.account.studentDescription":
        "Ücretsiz ve e-posta gerektirmez. Bu cihazda şimdiye kadar oynadığın her şey hesabına taşınır.",
    "classroom.role.student": "Öğreniyorum",
    "classroom.role.studentHint": "Seviyeleri oyna ve öğretmeninin sınıfına bir kodla katıl.",
    "classroom.role.teacher": "Öğretiyorum",
    "classroom.role.teacherHint": "İstediğin seviyelerden bir sınıf oluştur ve her öğrencinin ilerlemesini takip et.",
    "classroom.role.required": "Öğreniyor musun, öğretiyor musun? Birini seç.",
    "classroom.role.nameStudent": "Öğrenci",
    "classroom.role.nameTeacher": "Öğretmen",

    // Errors from the classroom API
    "classroom.error.not_teacher": "Sınıf oluşturup yönetmek yalnızca öğretmen hesaplarıyla mümkün.",
    "classroom.error.not_student":
        "Öğretmen hesapları sınıflara katılamaz. Önce hesap ayarlarından rolünü öğrenci olarak değiştir.",
    "classroom.error.invalid_name": "Sınıfa en fazla 60 karakterlik bir ad ver.",
    "classroom.error.invalid_note": "Öğrencilere bırakılan not en fazla 500 karakter olabilir.",
    "classroom.error.invalid_due": "Bu son tarih geçerli bir tarih değil.",
    "classroom.error.unknown_level": "Seviyelerden biri artık yok. Sayfayı yenileyip tekrar dene.",
    "classroom.error.too_many_levels": "Bir sınıfta en fazla 120 seviye olabilir.",
    "classroom.error.too_many_classes": "Bir hesabın açabileceği sınıf sınırına ulaştın.",
    "classroom.error.class_not_found": "Bu koda ait bir sınıf bulamadık. Yazım hatası olup olmadığına bak.",
    "classroom.error.class_closed":
        "Bu sınıf şu anda yeni öğrenci kabul etmiyor. Öğretmeninden katılımı açmasını iste.",
    "classroom.error.class_full": "Bu sınıf dolu.",
    "classroom.error.invalid_code": "Sınıf kodu 8 harf ve rakamdan oluşur, örneğin ABCD-EF23.",
    "classroom.error.member_not_found": "Bu öğrenci artık sınıfta değil.",
    "classroom.error.owns_classes": "Öğrenci hesabına geçmeden önce sınıflarını sil.",
    "classroom.error.member_of_classes": "Öğretmen hesabına geçmeden önce sınıflarından ayrıl.",
    "classroom.error.rate_limited": "Çok fazla deneme yapıldı. Bir dakika bekleyip tekrar dene.",
    "classroom.error.network_error": "Sunucuya ulaşılamıyor. Bağlantını kontrol edip tekrar dene.",
    "classroom.error.storage_quota_exhausted": "Kaydetme bugünlük duraklatıldı. Daha sonra tekrar dene.",
    "classroom.error.unauthorized": "Oturumun kapandı. Devam etmek için tekrar giriş yap.",
    "classroom.error.accounts_disabled": "Sitenin bu sürümünde sınıflar kullanılamıyor.",
    "classroom.error.unknown": "Bir şeyler ters gitti. Tekrar dene.",

    // Navigation
    "classroom.nav": "Sınıflar",

    // Shared
    "classroom.hub.title": "Sınıflar",
    "classroom.disabled": "Sınıflar hesap gerektirir, sitenin bu sürümünde ise hesap yok.",
    "classroom.loading": "Yükleniyor…",
    "classroom.retry": "Tekrar dene",
    "classroom.signIn": "Giriş yap",
    "classroom.levelCount.one": "{count} seviye",
    "classroom.levelCount.other": "{count} seviye",

    // Hub
    "classroom.hub.leadSignedOut":
        "Git'i gerçek oyunla öğret: seviyeleri seç, kodu paylaş ve her öğrencinin nereye kadar geldiğini gör.",
    "classroom.hub.leadTeacher": "Sınıfların ve öğrencilerinin bu sınıflardaki ilerlemesi.",
    "classroom.hub.leadStudent": "Katıldığın sınıflar ve yeni bir sınıf kodu girebileceğin alan.",

    // Explainer for visitors who are signed out
    "classroom.intro.title": "Sınıf nasıl işler?",
    "classroom.intro.build": "Öğretmen sınıfı oluşturur",
    "classroom.intro.buildHint":
        "Herhangi bir bölümden istediği seviyeleri, işlenecekleri sırayla seçer. Sınıfın kendine ait bir katılım kodu olur.",
    "classroom.intro.join": "Öğrenciler kodla katılır",
    "classroom.intro.joinHint":
        "Ücretsiz bir öğrenci hesabı açıp kodu yazarlar ya da onları doğrudan sınıfa götüren davet bağlantısını açarlar.",
    "classroom.intro.play": "Herkes oynar, öğretmen takip eder",
    "classroom.intro.playHint":
        "Öğrenciler sınıfın seviyelerini gerçek oyunda oynar. İlerleme eşitlendikçe öğretmen kimin neyi bitirdiğini yıldızlarıyla birlikte görür.",
    "classroom.intro.teacherCta": "Öğretmen hesabı oluştur",
    "classroom.intro.studentCta": "Sınıf kodum var",
    "classroom.intro.free": "Hesaplar ücretsizdir ve e-posta gerektirmez. Zaten hesabın var mı?",
    "classroom.intro.signIn": "Giriş yap",

    // The student's hub
    "classroom.student.firstTitle": "Sınıfına katıl",
    "classroom.student.firstLead":
        "Öğretmeninde ABCD-EF23 gibi bir sınıf kodu ya da seni doğrudan sınıfa götüren bir bağlantı var. Kodu buraya yaz.",
    "classroom.student.noClassYet": "Bir sınıfta değil misin? Tüm seviyeleri yine de oynayabilirsin.",
    "classroom.student.playAnyway": "Seviyelere git",
    "classroom.student.classesTitle": "Sınıfların",
    "classroom.student.refresh": "Sınıflarını yenile",
    "classroom.student.joinAnother": "Başka bir sınıfa katıl",
    "classroom.student.joinAnotherHint": "Bir öğretmenden yeni bir kod mu aldın? Buraya yaz.",
    "classroom.student.limit": "Bir hesap en fazla {max} sınıfta olabilir. Yenisine katılmak için birinden ayrıl.",
    "classroom.student.done": "Hepsi tamamlandı",
    "classroom.student.next": "Sıradaki:",
    "classroom.student.continue": "Devam et",
    "classroom.student.continueIn": "Devam et: {class}",
    "classroom.student.progressLabel": "İlerleme: {class}",

    // The class code field
    "classroom.join.codeLabel": "Sınıf kodu",
    "classroom.join.codeHint": "8 harf ve rakam. Büyük harfler ve tire kendiliğinden ayarlanır.",
    "classroom.join.lookalike":
        "Sınıf kodlarında I, L, O, 0 ve 1 bulunmaz. Benzer görünen bir karakter yazmış olabilirsin.",
    "classroom.join.action": "Katıl",
    "classroom.join.joining": "Katılınıyor…",
    "classroom.join.joined": "Katıldın",
    "classroom.join.findClass": "Sınıfı bul",

    // The invite page
    "classroom.join.title": "Bir sınıfa katıl",
    "classroom.join.manualLead": "Öğretmeninin verdiği sınıf kodunu yaz.",
    "classroom.join.badLink": "Bu bağlantıdaki kod eksik. Öğretmeninin verdiği kodla karşılaştır.",
    "classroom.join.lead": "Bu sınıfa davet edildin. Katıl ve öğretmeninin bu sınıf için seçtiği seviyeleri oyna.",
    "classroom.join.privacy":
        "Öğretmenin kullanıcı adını ve sınıf seviyelerindeki ilerlemeni görür. Başka hiçbir şeyi görmez; diğer öğrenciler ise seni hiç görmez.",
    "classroom.join.register": "Hesap oluştur ve katıl",
    "classroom.join.signIn": "Giriş yap ve katıl",
    "classroom.join.accountNote": "Hesaplar ücretsizdir ve e-posta gerektirmez. Giriş yaptığın anda sınıfa katılırsın.",
    "classroom.join.joinClass": "Sınıfa katıl",
    "classroom.join.asUser": "{name} olarak katılacaksın.",
    "classroom.join.notYou": "Sen değil misin?",
    "classroom.join.closedNotice":
        "Bu sınıf şu anda yeni öğrenci kabul etmiyor. Zaten üyeysen sınıfı buradan yine de açabilirsin.",
    "classroom.join.openClass": "Sınıfı aç",
    "classroom.join.signInOpen": "Giriş yap ve aç",
    "classroom.join.signedInAs": "{name} olarak giriş yaptın.",
    "classroom.join.notMember":
        "Bu hesap sınıfta değil ve sınıf şu anda yeni öğrenci kabul etmiyor. Öğretmeninden katılımı açmasını iste.",
    "classroom.join.teacherTitle": "Öğretmen hesapları sınıflara katılamaz",
    "classroom.join.teacherBody":
        "Bir öğretmen hesabıyla giriş yapmışsın. Öğrenci olarak katılmak için bir öğrenci hesabıyla giriş yap ya da hesap ayarlarından bu hesabın rolünü değiştir.",
    "classroom.join.accountSettings": "Hesap ayarları",
    "classroom.join.toClasses": "Sınıfların",
    "classroom.join.unknownTitle": "Bu koda ait bir sınıf yok",

    // The class page
    "classroom.class.back": "Tüm sınıflar",
    "classroom.class.teacher": "Öğretmen: {name}",
    "classroom.class.noteFrom": "{name} bir not bıraktı",
    "classroom.class.progress.one": "{done}/{count} seviye tamamlandı",
    "classroom.class.progress.other": "{done}/{count} seviye tamamlandı",
    "classroom.class.continue": "Devam et: {level}",
    "classroom.class.pending": "Öğretmenin yeni ilerlemeni eşitlendikten sonra görür.",
    "classroom.class.emptyTitle": "Henüz seviye yok",
    "classroom.class.emptyBody": "Öğretmenin bu sınıfa henüz seviye eklemedi. Eklediğinde burada görünecekler.",
    "classroom.class.levelsTitle": "Seviyeler",
    "classroom.class.sequentialHint": "Sırayla: her seviye, bir öncekini tamamladığında açılır.",
    "classroom.class.graphHidden":
        "Öğretmenin bu sınıfta commit grafiğini kapattı, bu yüzden yalnızca terminalde çalışacaksın.",
    "classroom.class.graphViewOnly":
        "Öğretmenin bu sınıfta grafiği salt izleme moduna aldı: grafik olup biteni gösterir, ama ondan komut çalıştıramazsın.",
    "classroom.class.visualOff":
        "Öğretmenin bu sınıfta görsel modu kapattı, bu yüzden seviyeleri terminalde oynayacaksın.",

    // Level states on the class page, read out after the level's name
    "classroom.rail.done": "tamamlandı, 3 yıldızdan {stars}",
    "classroom.rail.next": "sıradaki",
    "classroom.rail.open": "açık",
    "classroom.rail.locked": "önceki seviye tamamlanana kadar kilitli",

    // Every class level cleared
    "classroom.complete.title": "Sınıf tamamlandı",
    "classroom.complete.body.one": "{class} sınıfındaki tek seviyeyi tamamladın. Harika iş çıkardın!",
    "classroom.complete.body.other": "{class} sınıfındaki {count} seviyenin hepsini tamamladın. Harika iş çıkardın!",
    "classroom.complete.stars": "{max} yıldızdan {stars}",

    // Leaving a class
    "classroom.leave.label": "Bu sınıftan ayrıl",
    "classroom.leave.action": "Sınıftan ayrıl",
    "classroom.leave.title": "“{class}” sınıfından ayrılmak istiyor musun?",
    "classroom.leave.body":
        "Öğretmenin artık ilerlemeni göremez. İlerlemen yine sende kalır ve sınıf koduyla istediğin zaman geri dönebilirsin.",
    "classroom.leave.confirm": "Ayrıl",
    "classroom.leave.stay": "Kal",

    // A teacher previewing their own class
    "classroom.preview.banner": "Öğrenci önizlemesi: sınıfını öğrencilerin gördüğü gibi, kendi ilerlemenle görüyorsun.",
    "classroom.preview.back": "Öğretmen görünümüne dön",
    "classroom.preview.chip": "Önizleme",

    // Missing class, signed out
    "classroom.missing.title": "Sınıf bulunamadı",
    "classroom.missing.body":
        "Bu sınıf artık yok ya da hesabın bu sınıfa dahil değil. Kodun varsa Sınıflar sayfasından katılabilirsin.",
    "classroom.missing.back": "Sınıflar sayfasına git",
    "classroom.signedOut.title": "Bu sınıfı görmek için giriş yap",
    "classroom.signedOut.body": "Sınıflar hesaplara bağlıdır. Sınıfa katıldığın ya da ders verdiğin hesapla giriş yap.",

    // The class strip above a level
    "classroom.banner.label": "Sınıf",
    "classroom.banner.position": "Seviye {index}/{total}",
    "classroom.banner.back": "Sınıfa dön",
    "classroom.banner.dismiss": "Sınıf olmadan devam et",

    // Deadlines
    "classroom.due.upcoming": "Son tarih: {date}",
    "classroom.due.soon": "Son tarih: {when}",
    "classroom.due.overdue": "Son tarih geçti: {date}",

    // Role in the account settings
    "classroom.role.title": "Rol",
    "classroom.role.switchToTeacher": "Öğretmen rolüne geç",
    "classroom.role.switchToStudent": "Öğrenci rolüne geç",
    "classroom.role.confirmTeacher":
        "Öğretmen olarak sınıf oluşturabilir ve öğrencilerinin ilerlemesini takip edebilirsin. Bu durumda kendin sınıflara katılamazsın. İstediğin zaman eski rolüne dönebilirsin.",
    "classroom.role.confirmStudent":
        "Öğrenci olarak sınıflara kodla katılabilirsin. İstediğin zaman eski rolüne dönebilirsin.",
    "classroom.role.confirmAction": "Evet, değiştir",
    "classroom.role.switched": "Rol değiştirildi: {role}.",
    "classroom.role.openClasses": "Sınıflarına git",
};

export default classroom;
