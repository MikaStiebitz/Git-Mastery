/** Classroom mode, teacher screens. Translated from `../en/classroomTeacher.ts`; keep the keys identical. */
const classroomTeacher = {
    // Shared
    "classroom.teacher.cancel": "İptal",
    "classroom.teacher.close": "Kapat",
    "classroom.teacher.students.one": "{count} öğrenci",
    "classroom.teacher.students.other": "{count} öğrenci",
    "classroom.teacher.levels.one": "{count} seviye",
    "classroom.teacher.levels.other": "{count} seviye",
    "classroom.teacher.joinOpen": "Katılım açık",
    "classroom.teacher.joinClosed": "Katılım kapalı",
    "classroom.teacher.due": "Son tarih: {date}",
    "classroom.teacher.duePast": "Son tarih geçti: {date}",

    // The list of classes
    "classroom.teacher.hub.title": "Sınıfların",
    "classroom.teacher.hub.new": "Yeni sınıf",
    "classroom.teacher.hub.refresh": "Listeyi yenile",
    "classroom.teacher.hub.limit": "{count}/{max} sınıf kullanılıyor. Bir hesapta en fazla {max} sınıf olabilir.",
    "classroom.teacher.hub.limitReached":
        "{count}/{max} sınıfla hesap sınırına ulaştın. Yeni bir sınıfa yer açmak için birini sil.",

    // Before the first class
    "classroom.teacher.first.title": "İlk sınıfını kur",
    "classroom.teacher.first.lead":
        "Üç adımda öğrencilerin tarayıcıda gerçek Git komutlarıyla oynamaya başlar; ilerlemeleri de burada görünür.",
    "classroom.teacher.first.step.create": "Sınıf oluştur",
    "classroom.teacher.first.step.createHint":
        "Öğrencilerinin tanıyacağı bir ad ver, örneğin “10-B Bilişim”. İstersen bütün bir kursla başlayabilirsin.",
    "classroom.teacher.first.step.levels": "Seviyeleri seç",
    "classroom.teacher.first.step.levelsHint":
        "İstediğin bölümlerden seviyeleri, oynanacakları sırayla planına sürükle.",
    "classroom.teacher.first.step.share": "Kodu paylaş",
    "classroom.teacher.first.step.shareHint":
        "Öğrenciler kendi hesaplarıyla, sınıf kodu ya da davet bağlantısı üzerinden katılır. İlerlemelerini burada görürsün.",
    "classroom.teacher.first.cta": "İlk sınıfını oluştur",

    // New class dialog
    "classroom.teacher.create.title": "Yeni sınıf",
    "classroom.teacher.create.description":
        "Bir ad ver ve planın nereden başlayacağını seç. Seviyeleri tek tek bir sonraki adımda seçeceksin.",
    "classroom.teacher.create.startFrom": "Başlangıç noktası",
    "classroom.teacher.create.empty": "Boş plan",
    "classroom.teacher.create.emptyHint": "Her seviyeyi kendin seç.",
    "classroom.teacher.create.courseLevels.one": "Kursun tamamı: {count} seviye",
    "classroom.teacher.create.courseLevels.other": "Kursun tamamı: {count} seviye",
    "classroom.teacher.create.submit": "Sınıfı oluştur",

    // Form fields
    "classroom.teacher.field.name": "Sınıf adı",
    "classroom.teacher.field.namePlaceholder": "örn. 10-B Bilişim",
    "classroom.teacher.field.note": "Öğrencilere not",
    "classroom.teacher.field.notePlaceholder": "örn. Cuma dersinden önce ilk bölümü bitirin.",
    "classroom.teacher.field.noteHint": "Sınıf sayfasının en üstünde görünür. İsteğe bağlı.",
    "classroom.teacher.field.due": "Son tarih",
    "classroom.teacher.field.dueClear": "Son tarihi kaldır",
    "classroom.teacher.field.dueHint":
        "İsteğe bağlı. Öğrenciler bunu sınıf sayfasında görür; tarih geçince hiçbir şey kilitlenmez.",
    "classroom.teacher.field.dueHintSet": "Son tarih: {date}, gün sonu.",
    "classroom.teacher.field.sequential": "Seviyeleri sırayla aç",
    "classroom.teacher.field.sequentialHint":
        "Her seviye, bir önceki tamamlanınca açılır. Kapalıysa öğrenciler seviyeleri istedikleri sırayla oynar.",
    "classroom.teacher.field.joinOpen": "Yeni öğrenci kabul et",
    "classroom.teacher.field.joinOpenHint":
        "Kapalıysa kod yeni katılmak isteyenler için çalışmaz. Sınıftaki öğrenciler sınıfta kalır.",

    // The class page
    "classroom.teacher.back": "Tüm sınıflar",
    "classroom.teacher.preview": "Öğrenci görünümü",
    "classroom.teacher.sequentialChip": "Sırayla",
    "classroom.teacher.tabsLabel": "Sınıf sekmeleri",
    "classroom.teacher.tab.progress": "İlerleme",
    "classroom.teacher.tab.levels": "Seviyeler",
    "classroom.teacher.tab.settings": "Ayarlar",
    "classroom.teacher.tab.unsaved": "(kaydedilmemiş değişiklikler)",
    "classroom.teacher.leave.title": "Kaydetmeden çıkılsın mı?",
    "classroom.teacher.leave.body": "Bu sayfadaki bazı değişiklikler henüz kaydedilmedi. Şimdi çıkarsan kaybolurlar.",
    "classroom.teacher.leave.confirm": "Kaydetmeden çık",

    // Inviting
    "classroom.teacher.invite.label": "Öğrencileri davet et",
    "classroom.teacher.invite.codeLabel": "Sınıf kodu",
    "classroom.teacher.invite.copyCode": "Kodu kopyala",
    "classroom.teacher.invite.copyLink": "Davet bağlantısını kopyala",
    "classroom.teacher.invite.codeCopied": "Kod kopyalandı.",
    "classroom.teacher.invite.linkCopied": "Davet bağlantısı kopyalandı.",
    "classroom.teacher.invite.copyFailed": "Kopyalanamadı. Kodu seçip elle kopyala.",

    // Progress
    "classroom.teacher.progress.emptyTitle": "Henüz kimse yok",
    "classroom.teacher.progress.emptyLead":
        "Kodu tahtaya yaz ya da bağlantıyı paylaş. Öğrenciler kendi hesaplarıyla katılır ve her biri burada görünür.",
    "classroom.teacher.progress.closedHint": "Katılım kapalı, bu yüzden kod henüz çalışmıyor.",
    "classroom.teacher.progress.openSettings": "Ayarlar'dan aç",
    "classroom.teacher.progress.noLevelsHint": "Sınıfta henüz seviye yok.",
    "classroom.teacher.progress.pickLevels": "Seviyeleri seç",
    "classroom.teacher.progress.noLevelsTitle": "Henüz seviye yok",
    "classroom.teacher.progress.noLevelsLead":
        "Önce bu sınıfın seviyelerini seç. Ardından bu sayfa kimin hangi seviyeyi tamamladığını gösterir.",
    "classroom.teacher.progress.sortLabel": "Öğrencileri sırala",
    "classroom.teacher.progress.sort.name": "Ada göre",
    "classroom.teacher.progress.sort.progress": "İlerlemeye göre",
    "classroom.teacher.progress.refresh": "Yenile",
    "classroom.teacher.progress.refreshed": "İlerleme güncellendi.",
    "classroom.teacher.progress.updated": "Güncellendi: {time}",
    "classroom.teacher.legend.done": "Tamamlandı",
    "classroom.teacher.legend.open": "Henüz değil",
    "classroom.teacher.legend.head": "Şu an oynuyor",
    "classroom.teacher.legend.stars": "Kazanılan yıldızlar",
    "classroom.teacher.matrix.student": "Öğrenci",
    "classroom.teacher.matrix.column": "{level} ({ref}): {total} öğrenciden {done} kişi tamamladı",
    "classroom.teacher.matrix.studentLabel":
        "{name}: {total} seviyeden {done} tanesini tamamladı · {active}. Ayrıntıları göster",
    "classroom.teacher.matrix.active": "Son etkinlik: {time}",
    "classroom.teacher.matrix.neverActive": "Bu sınıfta henüz etkinlik yok",
    "classroom.teacher.matrix.cellDone": "{date} tarihinde tamamlandı, {stars}",
    "classroom.teacher.matrix.cellOpen": "henüz tamamlanmadı",
    "classroom.teacher.matrix.cellHead": "şu an oynuyor (HEAD)",

    // One student
    "classroom.teacher.student.joined": "{date} tarihinde katıldı",
    "classroom.teacher.student.done": "{done}/{total} seviye tamamlandı",
    "classroom.teacher.student.stars": "{max} yıldızdan {stars}",
    "classroom.teacher.student.progressLabel": "Tamamlanan seviyeler",
    "classroom.teacher.student.current": "Şu an oynuyor: {level}",
    "classroom.teacher.student.listLabel": "Sınıfın seviyeleri",
    "classroom.teacher.student.remove": "Sınıftan çıkar",
    "classroom.teacher.student.removeQuestion": "{name}, “{class}” sınıfından çıkarılsın mı?",
    "classroom.teacher.student.removeHint":
        "Bu sınıfa erişimini hemen kaybeder. Hesabı ve kendi oyun ilerlemesi kalır; katılım açık olduğu sürece kodla geri dönebilir.",
    "classroom.teacher.student.removeConfirm": "Çıkar",
    "classroom.teacher.student.removed": "{name} artık sınıfta değil.",

    // The level library
    "classroom.teacher.library.title": "Seviye kütüphanesi",
    "classroom.teacher.library.hintWide": "Bir seviyeyi plana sürükle ya da sona eklemek için + düğmesine bas.",
    "classroom.teacher.library.hintNarrow": "Bir seviyeyi planın sonuna eklemek için + düğmesine bas.",
    "classroom.teacher.library.search": "Seviyelerde ara",
    "classroom.teacher.library.searchPlaceholder": "Ara, örn. merge ya da intro/3",
    "classroom.teacher.library.clearSearch": "Aramayı temizle",
    "classroom.teacher.library.results.one": "{count} seviye bulundu",
    "classroom.teacher.library.results.other": "{count} seviye bulundu",
    "classroom.teacher.library.noMatch": "“{query}” ile eşleşen seviye yok.",
    "classroom.teacher.library.coverage": "{done}/{total} seviye planda",
    "classroom.teacher.library.addStage": "Tümünü ekle",
    "classroom.teacher.library.addStageLabel": "{stage} bölümündeki tüm seviyeleri plana ekle",
    "classroom.teacher.library.stageAllIn": "{stage} bölümündeki tüm seviyeler planda",
    "classroom.teacher.library.toggle": "“{level}” seviyesini plana dahil et",
    "classroom.teacher.library.add": "Plana ekle",
    "classroom.teacher.library.inPlan": "Planda. Çıkarmak için tekrar bas.",
    "classroom.teacher.library.done": "Tamam",

    // The class plan
    "classroom.teacher.plan.title": "Sınıf planı",
    "classroom.teacher.plan.countLabel": "{count} seviye (en fazla {max})",
    "classroom.teacher.plan.hintSequential":
        "Öğrenciler seviyeleri bu sırayla oynar; her biri bir sonrakinin kilidini açar.",
    "classroom.teacher.plan.hintFree": "Öğrenciler seviyeleri bu sırayla görür ama istedikleri sırayla oynayabilir.",
    "classroom.teacher.plan.addLevels": "Seviye ekle",
    "classroom.teacher.plan.clear": "Temizle",
    "classroom.teacher.plan.clearTitle": "Plan temizlensin mi?",
    "classroom.teacher.plan.clearBody.one":
        "Bu işlem plandaki tek seviyeyi çıkarır. Kaydet düğmesine basana kadar hiçbir şey kaydedilmez, yani hâlâ vazgeçebilirsin.",
    "classroom.teacher.plan.clearBody.other":
        "Bu işlem plandaki {count} seviyenin hepsini çıkarır. Kaydet düğmesine basana kadar hiçbir şey kaydedilmez, yani hâlâ vazgeçebilirsin.",
    "classroom.teacher.plan.clearConfirm": "Planı temizle",
    "classroom.teacher.plan.cleared": "Plan temizlendi.",
    "classroom.teacher.plan.emptyTitle": "Plan boş",
    "classroom.teacher.plan.emptyWide":
        "Kütüphaneden seviyeleri buraya sürükle ya da bir seviyenin yanındaki + düğmesine bas.",
    "classroom.teacher.plan.emptyNarrow": "Tüm bölümlerden seçmek için “Seviye ekle” düğmesine bas.",
    "classroom.teacher.plan.full": "Plan dolu: bir sınıfta en fazla 120 seviye olabilir.",
    "classroom.teacher.plan.inPlan.one": "Planda {count} seviye",
    "classroom.teacher.plan.inPlan.other": "Planda {count} seviye",
    "classroom.teacher.plan.handle": "{level} seviyesini taşı ({total} içinden {position}. sırada)",
    "classroom.teacher.plan.handleRole": "sürükleme tutamacı",
    "classroom.teacher.plan.moveUp": "{level} seviyesini yukarı taşı",
    "classroom.teacher.plan.moveDown": "{level} seviyesini aşağı taşı",
    "classroom.teacher.plan.remove": "{level} seviyesini plandan çıkar",
    "classroom.teacher.plan.added": "{level}, {position}. sıraya eklendi.",
    "classroom.teacher.plan.removed": "{level} plandan çıkarıldı.",
    "classroom.teacher.plan.moved": "{level}, {total} içinden {position}. sıraya taşındı.",
    "classroom.teacher.plan.stageAdded.one": "{stage} bölümünden {count} seviye eklendi.",
    "classroom.teacher.plan.stageAdded.other": "{stage} bölümünden {count} seviye eklendi.",
    "classroom.teacher.plan.saved": "Plan kaydedildi. Öğrenciler yeni planı, sınıfı bir sonraki açışlarında görecek.",
    "classroom.teacher.plan.discarded": "Değişiklikler geri alındı.",

    // The save bar
    "classroom.teacher.savebar.label": "Kaydedilmemiş değişiklikler",
    "classroom.teacher.savebar.unsaved": "Kaydedilmemiş değişiklikler",
    "classroom.teacher.savebar.added": "{count} eklendi",
    "classroom.teacher.savebar.removed": "{count} çıkarıldı",
    "classroom.teacher.savebar.reordered": "sıra değişti",
    "classroom.teacher.savebar.save": "Kaydet",
    "classroom.teacher.savebar.discard": "Vazgeç",

    // Drag and drop, read out by screen readers
    "classroom.teacher.dnd.instructions":
        "Bir seviyenin sırasını değiştirmek için Boşluk ya da Enter tuşuyla onu al. Yukarı ve aşağı ok tuşlarıyla taşı, Boşluk ya da Enter ile bırak; iptal etmek için Esc tuşuna bas.",
    "classroom.teacher.dnd.pickedUp": "{level} alındı. Şu an {total} içinden {position}. sırada.",
    "classroom.teacher.dnd.pickedUpLibrary": "{level} kütüphaneden alındı.",
    "classroom.teacher.dnd.over": "{level} şimdi {total} içinden {position}. sırada.",
    "classroom.teacher.dnd.overLibrary": "{level} yaklaşık {position}. sıraya eklenecek.",
    "classroom.teacher.dnd.outside": "{level} artık planın üzerinde değil.",
    "classroom.teacher.dnd.dropped": "{level}, {total} içinden {position}. sıraya bırakıldı.",
    "classroom.teacher.dnd.added": "{level} plana eklendi.",
    "classroom.teacher.dnd.notAdded": "{level} eklenmedi.",
    "classroom.teacher.dnd.cancelled": "Taşıma iptal edildi. {level} yeniden {position}. sırada.",

    // Settings
    "classroom.teacher.settings.title": "Sınıf ayarları",
    "classroom.teacher.settings.save": "Değişiklikleri kaydet",
    "classroom.teacher.settings.saved": "Ayarlar kaydedildi.",
    "classroom.teacher.settings.discarded": "Değişiklikler geri alındı.",
    "classroom.teacher.settings.graphTitle": "Commit grafiği",
    "classroom.teacher.settings.graphLead":
        "Oyun, terminalin yanında repository'yi commit'lerden ve branch'lerden oluşan bir grafik olarak çizer. Bu görsel bir yardımcıdır: öğrenciler her komutun ne yaptığını görür.",
    "classroom.teacher.settings.graphVisible": "Commit grafiğini göster",
    "classroom.teacher.settings.graphVisibleHint":
        "Kapalıysa öğrenciler bu sınıfın seviyelerini yalnızca terminalle oynar.",
    "classroom.teacher.settings.graphInteractive": "Öğrenciler grafikte tıklayıp sürükleyerek çalışabilir",
    "classroom.teacher.settings.graphInteractiveHint":
        "Kapalıysa grafik her komutla güncellenen bir resim olarak kalır; ondan hiçbir şey çalıştırılamaz.",
    "classroom.teacher.settings.graphInteractiveNeedsGraph":
        "Yalnızca grafik gösterilirken geçerlidir. Önce “Commit grafiğini göster” seçeneğini aç.",
    "classroom.teacher.settings.visualTitle": "Görsel mod",
    "classroom.teacher.settings.visualLead":
        "Yazmanın yanında oyuncular “Görsel”i seçebilir: komutları kart olarak oynar ve grafiğin nasıl tepki verdiğini izler. Öğrenmeye yardımcı olur, ama düşünmeden tıklayarak bir seviyeyi geçmek de mümkün olur.",
    "classroom.teacher.settings.visualMode": "Öğrenciler kartlarla oynayabilir (Görsel)",
    "classroom.teacher.settings.visualModeHint":
        "Kapalıysa bu sınıfın seviyeleri terminalde oynanır ve “Görsel” seçeneği sunulmaz.",
    "classroom.teacher.settings.visualModeNeedsGraph":
        "Görsel mod grafiğe dayanır, bu yüzden grafik gizliyken kapalıdır. Önce “Commit grafiğini göster” seçeneğini aç.",
    "classroom.teacher.danger.title": "Geri alınamaz işlemler",
    "classroom.teacher.danger.codeTitle": "Yeni sınıf kodu",
    "classroom.teacher.danger.codeHint":
        "Yeni bir kod ve davet bağlantısı oluşturur. Eskileri hemen geçersiz olur; sınıftaki öğrenciler sınıfta kalır.",
    "classroom.teacher.danger.codeAction": "Yeni kod",
    "classroom.teacher.danger.codeConfirmTitle": "Yeni sınıf kodu oluşturulsun mu?",
    "classroom.teacher.danger.codeConfirmBody":
        "{code} kodu ve davet bağlantısı hemen geçersiz olur. Zaten sınıfta olan öğrenciler sınıfta kalır.",
    "classroom.teacher.danger.codeConfirm": "Yeni kod oluştur",
    "classroom.teacher.danger.codeDone": "Yeni sınıf kodu: {code}. Eskisi artık çalışmıyor.",
    "classroom.teacher.danger.deleteTitle": "Sınıfı sil",
    "classroom.teacher.danger.deleteHint":
        "Sınıfı, planını ve üye listesini siler. Öğrencilerin hesapları ve kendi ilerlemeleri olduğu gibi kalır.",
    "classroom.teacher.danger.deleteAction": "Sınıfı sil",
    "classroom.teacher.danger.deleteConfirmTitle": "“{name}” silinsin mi?",
    "classroom.teacher.danger.deleteConfirmBody":
        "Sınıf ve planı kalıcı olarak silinir, sınıftaki her öğrenci erişimini kaybeder. Kendi oyun ilerlemeleri ise onlarda kalır.",
    "classroom.teacher.danger.deleteType": "Onaylamak için sınıfın adını yaz: “{name}”",
    "classroom.teacher.danger.deleteConfirm": "Kalıcı olarak sil",
};

export default classroomTeacher;
