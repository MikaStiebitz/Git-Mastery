/**
 * Classroom mode: the hub, joining a class, the student's class page, roles and errors.
 * Translated from `../en/classroom.ts`; keep the keys identical.
 * Teacher-only screens live in `classroomTeacher.ts` (keys `classroom.teacher.*`).
 */
const classroom = {
    // Roles, chosen at registration
    "classroom.role.label": "اینجا یاد می‌گیری یا درس می‌دهی؟",
    "classroom.account.teacherTitle": "حساب کاربری معلم",
    "classroom.account.teacherDescription":
        "رایگان است و ایمیل نمی‌خواهد. با آن کلاس می‌سازی و می‌بینی هر دانش‌آموز تا کجا پیش رفته است.",
    "classroom.account.studentTitle": "حساب کاربری‌ات برای کلاس",
    "classroom.account.studentDescription":
        "رایگان است و ایمیل نمی‌خواهد. هر چه تا حالا روی این دستگاه بازی کرده‌ای، به حسابت منتقل می‌شود.",
    "classroom.role.student": "یاد می‌گیرم",
    "classroom.role.studentHint": "مرحله‌ها را بازی کن و با یک کد به کلاس معلمت بپیوند.",
    "classroom.role.teacher": "درس می‌دهم",
    "classroom.role.teacherHint": "با هر مرحله‌ای که بخواهی کلاس بساز و پیشرفت تک‌تک دانش‌آموزان را دنبال کن.",
    "classroom.role.required": "انتخاب کن که یاد می‌گیری یا درس می‌دهی.",
    "classroom.role.nameStudent": "دانش‌آموز",
    "classroom.role.nameTeacher": "معلم",

    // Errors from the classroom API
    "classroom.error.not_teacher": "فقط حساب‌های معلم می‌توانند کلاس بسازند و مدیریت کنند.",
    "classroom.error.not_student":
        "حساب‌های معلم نمی‌توانند به کلاس بپیوندند. اول در تنظیمات حساب، نقشت را به دانش‌آموز تغییر بده.",
    "classroom.error.invalid_name": "برای کلاس نامی تا ۶۰ نویسه انتخاب کن.",
    "classroom.error.invalid_note": "یادداشت برای دانش‌آموزان نباید بیشتر از ۵۰۰ نویسه باشد.",
    "classroom.error.invalid_due": "تاریخ این مهلت معتبر نیست.",
    "classroom.error.unknown_level": "یکی از مرحله‌ها دیگر وجود ندارد. صفحه را دوباره بارگذاری کن و باز امتحان کن.",
    "classroom.error.too_many_levels": "هر کلاس می‌تواند حداکثر ۱۲۰ مرحله داشته باشد.",
    "classroom.error.too_many_classes": "به سقف تعداد کلاس‌ها برای یک حساب رسیده‌ای.",
    "classroom.error.class_not_found": "کلاسی با این کد پیدا نکردیم. ببین غلط تایپی نداشته باشد.",
    "classroom.error.class_closed": "این کلاس فعلاً دانش‌آموز تازه نمی‌پذیرد. از معلمت بخواه عضوگیری را باز کند.",
    "classroom.error.class_full": "این کلاس پر است.",
    "classroom.error.invalid_code": "کد کلاس ۸ حرف و رقم دارد، مثل ABCD-EF23.",
    "classroom.error.member_not_found": "این دانش‌آموز دیگر در کلاس نیست.",
    "classroom.error.owns_classes": "پیش از تغییر به حساب دانش‌آموز، کلاس‌هایت را حذف کن.",
    "classroom.error.member_of_classes": "پیش از تغییر به حساب معلم، از کلاس‌هایت خارج شو.",
    "classroom.error.rate_limited": "تلاش‌های بیش از حد. یک دقیقه صبر کن و دوباره امتحان کن.",
    "classroom.error.network_error": "دسترسی به سرور ممکن نیست. اتصالت را بررسی کن و دوباره امتحان کن.",
    "classroom.error.storage_quota_exhausted": "ذخیره‌سازی برای امروز متوقف شده است. بعداً دوباره امتحان کن.",
    "classroom.error.unauthorized": "از حساب خارج شده‌ای. برای ادامه دوباره وارد شو.",
    "classroom.error.accounts_disabled": "کلاس درس در این نسخه از سایت در دسترس نیست.",
    "classroom.error.unknown": "مشکلی پیش آمد. دوباره امتحان کن.",

    // Navigation
    "classroom.nav": "کلاس درس",

    // Shared
    "classroom.hub.title": "کلاس درس",
    "classroom.disabled": "کلاس درس به حساب کاربری نیاز دارد و این نسخه از سایت حساب کاربری ندارد.",
    "classroom.loading": "در حال بارگذاری…",
    "classroom.retry": "دوباره تلاش کن",
    "classroom.signIn": "ورود",
    "classroom.levelCount.one": "{count} مرحله",
    "classroom.levelCount.other": "{count} مرحله",

    // Hub
    "classroom.hub.leadSignedOut":
        "Git را با همین بازی درس بده: مرحله‌ها را انتخاب کن، کد کلاس را بفرست و ببین هر دانش‌آموز تا کجا پیش رفته است.",
    "classroom.hub.leadTeacher": "کلاس‌هایت و اینکه دانش‌آموزانت در هر کدام تا کجا پیش رفته‌اند.",
    "classroom.hub.leadStudent": "کلاس‌هایی که عضوشان هستی و جایی برای کد کلاس بعدی‌ات.",

    // Explainer for visitors who are signed out
    "classroom.intro.title": "کلاس چطور کار می‌کند",
    "classroom.intro.build": "معلم کلاس را می‌سازد",
    "classroom.intro.buildHint":
        "مرحله‌های دلخواه از هر بخشی، به همان ترتیبی که قرار است درس داده شوند. هر کلاس کد عضویت مخصوص خودش را دارد.",
    "classroom.intro.join": "دانش‌آموزان با کد عضو می‌شوند",
    "classroom.intro.joinHint":
        "یک حساب دانش‌آموز رایگان می‌سازند و کد را وارد می‌کنند، یا لینک دعوت را باز می‌کنند که آن‌ها را مستقیم به کلاس می‌برد.",
    "classroom.intro.play": "همه بازی می‌کنند و معلم پیگیری می‌کند",
    "classroom.intro.playHint":
        "دانش‌آموزان مرحله‌های کلاس را در همین بازی حل می‌کنند. با همگام‌سازی پیشرفت، معلم می‌بیند چه کسی کدام مرحله را تمام کرده و چند ستاره گرفته است.",
    "classroom.intro.teacherCta": "ساخت حساب معلم",
    "classroom.intro.studentCta": "کد کلاس دارم",
    "classroom.intro.free": "حساب کاربری رایگان است و ایمیل نمی‌خواهد. از قبل حساب داری؟",
    "classroom.intro.signIn": "ورود",

    // The student's hub
    "classroom.student.firstTitle": "به کلاست بپیوند",
    "classroom.student.firstLead":
        "معلمت یک کد کلاس مثل ABCD-EF23 دارد، یا لینکی که تو را مستقیم به کلاس می‌برد. کد را اینجا وارد کن.",
    "classroom.student.noClassYet": "هنوز در کلاسی نیستی؟ باز هم می‌توانی همه‌ی مرحله‌ها را بازی کنی.",
    "classroom.student.playAnyway": "رفتن به مرحله‌ها",
    "classroom.student.classesTitle": "کلاس‌های تو",
    "classroom.student.refresh": "به‌روزرسانی کلاس‌ها",
    "classroom.student.joinAnother": "پیوستن به کلاسی دیگر",
    "classroom.student.joinAnotherHint": "از معلمی کد تازه گرفته‌ای؟ اینجا واردش کن.",
    "classroom.student.limit":
        "هر حساب می‌تواند حداکثر عضو {max} کلاس باشد. برای پیوستن به کلاسی دیگر، از یکی خارج شو.",
    "classroom.student.done": "کامل شد",
    "classroom.student.next": "بعدی:",
    "classroom.student.continue": "ادامه",
    "classroom.student.continueIn": "ادامه در {class}",
    "classroom.student.progressLabel": "پیشرفت در {class}",

    // The class code field
    "classroom.join.codeLabel": "کد کلاس",
    "classroom.join.codeHint": "۸ حرف و رقم. لازم نیست حروف را بزرگ بنویسی یا خط تیره بگذاری.",
    "classroom.join.lookalike":
        "کد کلاس هرگز I، L، O، 0 یا 1 ندارد. ببین نویسه‌ای را با نویسه‌ی شبیهش اشتباه نگرفته باشی.",
    "classroom.join.action": "پیوستن",
    "classroom.join.joining": "در حال پیوستن…",
    "classroom.join.joined": "عضو شدی",
    "classroom.join.findClass": "پیدا کردن کلاس",

    // The invite page
    "classroom.join.title": "پیوستن به کلاس",
    "classroom.join.manualLead": "کد کلاسی را که معلمت به تو داده وارد کن.",
    "classroom.join.badLink": "کد این لینک کامل نیست. آن را با کدی که معلمت داده مقایسه کن.",
    "classroom.join.lead": "به این کلاس دعوت شده‌ای. بپیوند تا مرحله‌هایی را که معلمت برایش انتخاب کرده بازی کنی.",
    "classroom.join.privacy":
        "معلمت فقط نام کاربری‌ات و پیشرفتت در مرحله‌های کلاس را می‌بیند، نه چیز دیگری. دانش‌آموزان دیگر هم اصلاً تو را نمی‌بینند.",
    "classroom.join.register": "ساخت حساب و پیوستن",
    "classroom.join.signIn": "ورود و پیوستن",
    "classroom.join.accountNote": "حساب کاربری رایگان است و ایمیل نمی‌خواهد. همین که وارد شوی، به کلاس می‌پیوندی.",
    "classroom.join.joinClass": "پیوستن به کلاس",
    "classroom.join.asUser": "به‌عنوان {name} عضو می‌شوی.",
    "classroom.join.notYou": "تو نیستی؟",
    "classroom.join.closedNotice":
        "این کلاس فعلاً دانش‌آموز تازه نمی‌پذیرد. اگر از قبل عضوش هستی، می‌توانی همین‌جا بازش کنی.",
    "classroom.join.openClass": "باز کردن کلاس",
    "classroom.join.signInOpen": "ورود و باز کردن",
    "classroom.join.signedInAs": "با نام {name} وارد شده‌ای.",
    "classroom.join.notMember":
        "این حساب عضو کلاس نیست و کلاس فعلاً دانش‌آموز تازه نمی‌پذیرد. از معلمت بخواه عضوگیری را باز کند.",
    "classroom.join.teacherTitle": "حساب‌های معلم نمی‌توانند به کلاس بپیوندند",
    "classroom.join.teacherBody":
        "با حساب معلم وارد شده‌ای. برای پیوستن به‌عنوان دانش‌آموز، با یک حساب دانش‌آموز وارد شو یا نقش این حساب را در تنظیمات حساب تغییر بده.",
    "classroom.join.accountSettings": "تنظیمات حساب",
    "classroom.join.toClasses": "کلاس‌های تو",
    "classroom.join.unknownTitle": "کلاسی با این کد وجود ندارد",

    // The class page
    "classroom.class.back": "همه‌ی کلاس‌ها",
    "classroom.class.teacher": "معلم: {name}",
    "classroom.class.noteFrom": "یادداشتی از {name}",
    "classroom.class.progress.one": "{done} از {count} مرحله تمام شده",
    "classroom.class.progress.other": "{done} از {count} مرحله تمام شده",
    "classroom.class.continue": "ادامه: {level}",
    "classroom.class.pending": "معلمت پیشرفت تازه را بعد از همگام‌سازی می‌بیند.",
    "classroom.class.emptyTitle": "هنوز مرحله‌ای نیست",
    "classroom.class.emptyBody":
        "معلمت هنوز مرحله‌ای به این کلاس اضافه نکرده است. وقتی اضافه کند، همین‌جا می‌بینی‌شان.",
    "classroom.class.levelsTitle": "مرحله‌ها",
    "classroom.class.sequentialHint": "به ترتیب: هر مرحله وقتی باز می‌شود که مرحله‌ی قبلی‌اش تمام شده باشد.",
    "classroom.class.graphHidden": "معلمت گراف کامیت را برای این کلاس خاموش کرده است، پس فقط در ترمینال کار می‌کنی.",
    "classroom.class.graphViewOnly":
        "معلمت گراف این کلاس را فقط برای تماشا گذاشته است: نشان می‌دهد چه اتفاقی می‌افتد، اما نمی‌توانی از روی آن دستوری اجرا کنی.",
    "classroom.class.visualOff":
        "معلمت حالت بصری را برای این کلاس خاموش کرده است، پس مرحله‌ها را در ترمینال بازی می‌کنی.",

    // Level states on the class page, read out after the level's name
    "classroom.rail.done": "تمام شده، {stars} از ۳ ستاره",
    "classroom.rail.next": "نوبت بعدی",
    "classroom.rail.open": "باز",
    "classroom.rail.locked": "قفل است تا مرحله‌ی قبلی تمام شود",

    // Every class level cleared
    "classroom.complete.title": "کلاس را تمام کردی",
    "classroom.complete.body.one": "تنها مرحله‌ی {class} را تمام کردی. آفرین!",
    "classroom.complete.body.other": "هر {count} مرحله‌ی {class} را تمام کردی. آفرین!",
    "classroom.complete.stars": "{stars} از {max} ستاره",

    // Leaving a class
    "classroom.leave.label": "خروج از این کلاس",
    "classroom.leave.action": "خروج از کلاس",
    "classroom.leave.title": "از «{class}» خارج می‌شوی؟",
    "classroom.leave.body":
        "معلمت دیگر پیشرفتت را نمی‌بیند. خود پیشرفت برای تو می‌ماند و با کد کلاس هر وقت بخواهی می‌توانی برگردی.",
    "classroom.leave.confirm": "خروج",
    "classroom.leave.stay": "می‌مانم",

    // A teacher previewing their own class
    "classroom.preview.banner": "نمای دانش‌آموز: کلاست را همان‌طور می‌بینی که دانش‌آموزان می‌بینند، با پیشرفت خودت.",
    "classroom.preview.back": "بازگشت به نمای معلم",
    "classroom.preview.chip": "پیش‌نمایش",

    // Missing class, signed out
    "classroom.missing.title": "کلاس پیدا نشد",
    "classroom.missing.body":
        "این کلاس دیگر وجود ندارد، یا حساب تو عضو آن نیست. اگر کد داری، می‌توانی از صفحه‌ی کلاس درس به آن بپیوندی.",
    "classroom.missing.back": "رفتن به کلاس درس",
    "classroom.signedOut.title": "برای دیدن این کلاس وارد شو",
    "classroom.signedOut.body":
        "کلاس‌ها به حساب کاربری وابسته‌اند. با حسابی وارد شو که با آن عضو شدی، یا حسابی که با آن درس می‌دهی.",

    // The class strip above a level
    "classroom.banner.label": "کلاس",
    "classroom.banner.position": "مرحله‌ی {index} از {total}",
    "classroom.banner.back": "بازگشت به کلاس",
    "classroom.banner.dismiss": "ادامه بدون کلاس",

    // Deadlines
    "classroom.due.upcoming": "مهلت تا {date}",
    "classroom.due.soon": "مهلت تا {when}",
    "classroom.due.overdue": "مهلت تا {date} بود",

    // Role in the account settings
    "classroom.role.title": "نقش",
    "classroom.role.switchToTeacher": "تغییر نقش به معلم",
    "classroom.role.switchToStudent": "تغییر نقش به دانش‌آموز",
    "classroom.role.confirmTeacher":
        "به‌عنوان معلم می‌توانی کلاس بسازی و پیشرفت دانش‌آموزانت را دنبال کنی. در این حالت خودت نمی‌توانی به کلاسی بپیوندی. هر وقت بخواهی می‌توانی برگردی.",
    "classroom.role.confirmStudent":
        "به‌عنوان دانش‌آموز می‌توانی با کد به کلاس‌ها بپیوندی. هر وقت بخواهی می‌توانی برگردی.",
    "classroom.role.confirmAction": "بله، تغییر بده",
    "classroom.role.switched": "نقش تغییر کرد: {role}.",
    "classroom.role.openClasses": "رفتن به کلاس‌هایت",
};

export default classroom;
