/**
 * Classroom mode, teacher screens: the class list, the level picker, progress and settings.
 * Translated from `../en/classroomTeacher.ts`; keep the keys identical.
 */
const classroomTeacher = {
    // Shared
    "classroom.teacher.cancel": "لغو",
    "classroom.teacher.close": "بستن",
    "classroom.teacher.students.one": "{count} دانش‌آموز",
    "classroom.teacher.students.other": "{count} دانش‌آموز",
    "classroom.teacher.levels.one": "{count} مرحله",
    "classroom.teacher.levels.other": "{count} مرحله",
    "classroom.teacher.joinOpen": "عضوگیری باز",
    "classroom.teacher.joinClosed": "عضوگیری بسته",
    "classroom.teacher.due": "مهلت تا {date}",
    "classroom.teacher.duePast": "مهلت تا {date} بود",

    // The list of classes
    "classroom.teacher.hub.title": "کلاس‌های تو",
    "classroom.teacher.hub.new": "کلاس جدید",
    "classroom.teacher.hub.refresh": "به‌روزرسانی فهرست",
    "classroom.teacher.hub.limit": "{count} از {max} کلاس استفاده شده. هر حساب می‌تواند حداکثر {max} کلاس داشته باشد.",
    "classroom.teacher.hub.limitReached":
        "{count} از {max} کلاس را داری، یعنی بیشترین تعدادی که یک حساب می‌تواند داشته باشد. برای ساختن کلاس جدید، اول یکی را حذف کن.",

    // Before the first class
    "classroom.teacher.first.title": "اولین کلاست را راه بینداز",
    "classroom.teacher.first.lead":
        "فقط سه قدم تا دانش‌آموزانت در مرورگر با Git واقعی کار کنند و پیشرفتشان همین‌جا به دستت برسد.",
    "classroom.teacher.first.step.create": "یک کلاس بساز",
    "classroom.teacher.first.step.createHint":
        "نامی رویش بگذار که دانش‌آموزانت بشناسند، مثل «علوم کامپیوتر دهم ب». می‌توانی با یک دوره‌ی کامل شروع کنی.",
    "classroom.teacher.first.step.levels": "مرحله‌ها را انتخاب کن",
    "classroom.teacher.first.step.levelsHint":
        "مرحله‌ها را از هر بخشی به برنامه‌ات بکش، به همان ترتیبی که می‌خواهی بازی شوند.",
    "classroom.teacher.first.step.share": "کد را به اشتراک بگذار",
    "classroom.teacher.first.step.shareHint":
        "دانش‌آموزان با کد کلاس یا لینک دعوت و با حساب خودشان عضو می‌شوند. پیشرفتشان را همین‌جا می‌بینی.",
    "classroom.teacher.first.cta": "ساخت اولین کلاس",

    // New class dialog
    "classroom.teacher.create.title": "کلاس جدید",
    "classroom.teacher.create.description":
        "نامی برایش بگذار و نقطه‌ی شروع برنامه را انتخاب کن. مرحله‌های دقیق را در قدم بعد انتخاب می‌کنی.",
    "classroom.teacher.create.startFrom": "شروع از",
    "classroom.teacher.create.empty": "برنامه‌ی خالی",
    "classroom.teacher.create.emptyHint": "همه‌ی مرحله‌ها را خودت انتخاب کن.",
    "classroom.teacher.create.courseLevels.one": "کل دوره: {count} مرحله",
    "classroom.teacher.create.courseLevels.other": "کل دوره: {count} مرحله",
    "classroom.teacher.create.submit": "ساخت کلاس",

    // Form fields
    "classroom.teacher.field.name": "نام کلاس",
    "classroom.teacher.field.namePlaceholder": "مثلاً علوم کامپیوتر دهم ب",
    "classroom.teacher.field.note": "یادداشت برای دانش‌آموزان",
    "classroom.teacher.field.notePlaceholder": "مثلاً بخش اول را تا جلسه‌ی شنبه تمام کنید.",
    "classroom.teacher.field.noteHint": "بالای صفحه‌ی کلاس نمایش داده می‌شود. اختیاری.",
    "classroom.teacher.field.due": "مهلت",
    "classroom.teacher.field.dueClear": "حذف مهلت",
    "classroom.teacher.field.dueHint":
        "اختیاری. دانش‌آموزان آن را در صفحه‌ی کلاس می‌بینند؛ با گذشتن مهلت چیزی قفل نمی‌شود.",
    "classroom.teacher.field.dueHintSet": "مهلت تا پایان همان روز: {date}.",
    "classroom.teacher.field.sequential": "مرحله‌ها به ترتیب باز شوند",
    "classroom.teacher.field.sequentialHint":
        "هر مرحله وقتی باز می‌شود که مرحله‌ی قبلی تمام شده باشد. خاموش: دانش‌آموزان مرحله‌ها را به هر ترتیبی بازی می‌کنند.",
    "classroom.teacher.field.joinOpen": "پذیرش دانش‌آموز جدید",
    "classroom.teacher.field.joinOpenHint":
        "خاموش: کد برای تازه‌واردها دیگر کار نمی‌کند. دانش‌آموزانی که از قبل در کلاس هستند، می‌مانند.",

    // The class page
    "classroom.teacher.back": "همه‌ی کلاس‌ها",
    "classroom.teacher.preview": "نمای دانش‌آموز",
    "classroom.teacher.sequentialChip": "به ترتیب",
    "classroom.teacher.tabsLabel": "قسمت‌های کلاس",
    "classroom.teacher.tab.progress": "پیشرفت",
    "classroom.teacher.tab.levels": "مرحله‌ها",
    "classroom.teacher.tab.settings": "تنظیمات",
    "classroom.teacher.tab.unsaved": "(تغییرات ذخیره‌نشده)",
    "classroom.teacher.leave.title": "بدون ذخیره خارج می‌شوی؟",
    "classroom.teacher.leave.body": "بعضی از تغییرات این صفحه هنوز ذخیره نشده‌اند. اگر الان خارج شوی، از دست می‌روند.",
    "classroom.teacher.leave.confirm": "خروج بدون ذخیره",

    // Inviting
    "classroom.teacher.invite.label": "دعوت از دانش‌آموزان",
    "classroom.teacher.invite.codeLabel": "کد کلاس",
    "classroom.teacher.invite.copyCode": "کپی کد",
    "classroom.teacher.invite.copyLink": "کپی لینک دعوت",
    "classroom.teacher.invite.codeCopied": "کد کپی شد.",
    "classroom.teacher.invite.linkCopied": "لینک دعوت کپی شد.",
    "classroom.teacher.invite.copyFailed": "کپی نشد. کد را انتخاب کن و دستی کپی کن.",

    // Progress
    "classroom.teacher.progress.emptyTitle": "هنوز کسی نیامده",
    "classroom.teacher.progress.emptyLead":
        "کد را روی تخته بنویس یا لینک را برای همه بفرست. دانش‌آموزان با حساب خودشان عضو می‌شوند و هر کس عضو شود، همین‌جا نمایش داده می‌شود.",
    "classroom.teacher.progress.closedHint": "عضوگیری بسته است، پس کد فعلاً کار نمی‌کند.",
    "classroom.teacher.progress.openSettings": "در تنظیمات بازش کن",
    "classroom.teacher.progress.noLevelsHint": "کلاس هنوز مرحله‌ای ندارد.",
    "classroom.teacher.progress.pickLevels": "انتخاب مرحله‌ها",
    "classroom.teacher.progress.noLevelsTitle": "هنوز مرحله‌ای نیست",
    "classroom.teacher.progress.noLevelsLead":
        "اول مرحله‌های این کلاس را انتخاب کن. بعد این صفحه نشان می‌دهد چه کسی کدام مرحله را تمام کرده است.",
    "classroom.teacher.progress.sortLabel": "مرتب‌سازی دانش‌آموزان",
    "classroom.teacher.progress.sort.name": "بر اساس نام",
    "classroom.teacher.progress.sort.progress": "بر اساس پیشرفت",
    "classroom.teacher.progress.refresh": "به‌روزرسانی",
    "classroom.teacher.progress.refreshed": "پیشرفت به‌روز شد.",
    "classroom.teacher.progress.updated": "به‌روزرسانی: {time}",
    "classroom.teacher.legend.done": "تمام‌شده",
    "classroom.teacher.legend.open": "تمام‌نشده",
    "classroom.teacher.legend.head": "در حال بازی",
    "classroom.teacher.legend.stars": "ستاره‌های گرفته‌شده",
    "classroom.teacher.matrix.student": "دانش‌آموز",
    "classroom.teacher.matrix.column": "{level} ({ref}): {done} از {total} دانش‌آموز آن را تمام کرده‌اند",
    "classroom.teacher.matrix.studentLabel": "{name}: {done} از {total} مرحله تمام شده · {active}. نمایش جزئیات",
    "classroom.teacher.matrix.active": "آخرین فعالیت {time}",
    "classroom.teacher.matrix.neverActive": "هنوز در این کلاس فعالیتی نداشته",
    "classroom.teacher.matrix.cellDone": "تمام‌شده در {date}، {stars}",
    "classroom.teacher.matrix.cellOpen": "هنوز تمام نشده",
    "classroom.teacher.matrix.cellHead": "در حال بازی (HEAD)",

    // One student
    "classroom.teacher.student.joined": "عضو از {date}",
    "classroom.teacher.student.done": "{done} از {total} مرحله تمام شده",
    "classroom.teacher.student.stars": "{stars} از {max} ستاره",
    "classroom.teacher.student.progressLabel": "مرحله‌های تمام‌شده",
    "classroom.teacher.student.current": "در حال بازی: {level}",
    "classroom.teacher.student.listLabel": "مرحله‌های کلاس",
    "classroom.teacher.student.remove": "حذف از کلاس",
    "classroom.teacher.student.removeQuestion": "{name} از «{class}» حذف شود؟",
    "classroom.teacher.student.removeHint":
        "دسترسی‌اش به این کلاس همان لحظه قطع می‌شود. حساب و پیشرفت خودش در بازی باقی می‌ماند و تا وقتی عضوگیری باز است، می‌تواند با کد برگردد.",
    "classroom.teacher.student.removeConfirm": "حذف",
    "classroom.teacher.student.removed": "{name} دیگر در کلاس نیست.",

    // The level library
    "classroom.teacher.library.title": "بانک مرحله‌ها",
    "classroom.teacher.library.hintWide": "یک مرحله را به برنامه بکش، یا + را بزن تا به انتهای آن اضافه شود.",
    "classroom.teacher.library.hintNarrow": "برای افزودن یک مرحله به انتهای برنامه، + را بزن.",
    "classroom.teacher.library.search": "جستجوی مرحله‌ها",
    "classroom.teacher.library.searchPlaceholder": "جستجو، مثلاً ادغام یا intro/3",
    "classroom.teacher.library.clearSearch": "پاک کردن جستجو",
    "classroom.teacher.library.results.one": "{count} مرحله پیدا شد",
    "classroom.teacher.library.results.other": "{count} مرحله پیدا شد",
    "classroom.teacher.library.noMatch": "مرحله‌ای با «{query}» پیدا نشد.",
    "classroom.teacher.library.coverage": "{done} از {total} مرحله در برنامه",
    "classroom.teacher.library.addStage": "افزودن همه",
    "classroom.teacher.library.addStageLabel": "افزودن همه‌ی مرحله‌های {stage} به برنامه",
    "classroom.teacher.library.stageAllIn": "همه‌ی مرحله‌های {stage} در برنامه هستند",
    "classroom.teacher.library.toggle": "گنجاندن «{level}» در برنامه",
    "classroom.teacher.library.add": "افزودن به برنامه",
    "classroom.teacher.library.inPlan": "در برنامه است. برای برداشتنش دوباره بزن.",
    "classroom.teacher.library.done": "تمام",

    // The class plan
    "classroom.teacher.plan.title": "برنامه‌ی کلاس",
    "classroom.teacher.plan.countLabel": "{count} از حداکثر {max} مرحله",
    "classroom.teacher.plan.hintSequential":
        "دانش‌آموزان مرحله‌ها را به همین ترتیب بازی می‌کنند و هر مرحله، مرحله‌ی بعدی را باز می‌کند.",
    "classroom.teacher.plan.hintFree":
        "دانش‌آموزان مرحله‌ها را به همین ترتیب می‌بینند، اما می‌توانند به هر ترتیبی بازی‌شان کنند.",
    "classroom.teacher.plan.addLevels": "افزودن مرحله‌ها",
    "classroom.teacher.plan.clear": "پاک کردن",
    "classroom.teacher.plan.clearTitle": "برنامه پاک شود؟",
    "classroom.teacher.plan.clearBody.one":
        "با این کار تنها مرحله‌ی برنامه برداشته می‌شود. تا «ذخیره» را نزنی چیزی ذخیره نمی‌شود، پس هنوز می‌توانی از این تغییر صرف‌نظر کنی.",
    "classroom.teacher.plan.clearBody.other":
        "با این کار هر {count} مرحله از برنامه برداشته می‌شوند. تا «ذخیره» را نزنی چیزی ذخیره نمی‌شود، پس هنوز می‌توانی از این تغییر صرف‌نظر کنی.",
    "classroom.teacher.plan.clearConfirm": "پاک کردن برنامه",
    "classroom.teacher.plan.cleared": "برنامه پاک شد.",
    "classroom.teacher.plan.emptyTitle": "برنامه خالی است",
    "classroom.teacher.plan.emptyWide": "مرحله‌ها را از بانک مرحله‌ها به اینجا بکش، یا + کنار یکی را بزن.",
    "classroom.teacher.plan.emptyNarrow": "«افزودن مرحله‌ها» را بزن تا از همه‌ی بخش‌ها انتخاب کنی.",
    "classroom.teacher.plan.full": "برنامه پر است: هر کلاس می‌تواند حداکثر ۱۲۰ مرحله داشته باشد.",
    "classroom.teacher.plan.inPlan.one": "{count} مرحله در برنامه",
    "classroom.teacher.plan.inPlan.other": "{count} مرحله در برنامه",
    "classroom.teacher.plan.handle": "جابه‌جایی {level}، جایگاه {position} از {total}",
    "classroom.teacher.plan.handleRole": "دستگیره‌ی جابه‌جایی",
    "classroom.teacher.plan.moveUp": "بردن {level} به بالا",
    "classroom.teacher.plan.moveDown": "بردن {level} به پایین",
    "classroom.teacher.plan.remove": "حذف {level} از برنامه",
    "classroom.teacher.plan.added": "{level} در جایگاه {position} اضافه شد.",
    "classroom.teacher.plan.removed": "{level} از برنامه حذف شد.",
    "classroom.teacher.plan.moved": "{level} به جایگاه {position} از {total} منتقل شد.",
    "classroom.teacher.plan.stageAdded.one": "{count} مرحله از {stage} اضافه شد.",
    "classroom.teacher.plan.stageAdded.other": "{count} مرحله از {stage} اضافه شد.",
    "classroom.teacher.plan.saved": "برنامه ذخیره شد. دانش‌آموزان دفعه‌ی بعد که کلاس را باز کنند، آن را می‌بینند.",
    "classroom.teacher.plan.discarded": "از تغییرات صرف‌نظر شد.",

    // The save bar
    "classroom.teacher.savebar.label": "تغییرات ذخیره‌نشده",
    "classroom.teacher.savebar.unsaved": "تغییرات ذخیره‌نشده",
    "classroom.teacher.savebar.added": "{count} اضافه شد",
    "classroom.teacher.savebar.removed": "{count} حذف شد",
    "classroom.teacher.savebar.reordered": "ترتیب عوض شد",
    "classroom.teacher.savebar.save": "ذخیره",
    "classroom.teacher.savebar.discard": "صرف‌نظر",

    // Drag and drop, read out by screen readers
    "classroom.teacher.dnd.instructions":
        "برای جابه‌جا کردن یک مرحله، کلید Space یا Enter را بزن تا برداشته شود. با کلیدهای جهت‌نمای بالا و پایین جابه‌جایش کن، با Space یا Enter رهایش کن و با Escape لغو کن.",
    "classroom.teacher.dnd.pickedUp": "{level} برداشته شد. در جایگاه {position} از {total} است.",
    "classroom.teacher.dnd.pickedUpLibrary": "{level} از بانک مرحله‌ها برداشته شد.",
    "classroom.teacher.dnd.over": "{level} اکنون در جایگاه {position} از {total} است.",
    "classroom.teacher.dnd.overLibrary": "{level} نزدیک جایگاه {position} اضافه می‌شود.",
    "classroom.teacher.dnd.outside": "{level} دیگر روی برنامه نیست.",
    "classroom.teacher.dnd.dropped": "{level} در جایگاه {position} از {total} رها شد.",
    "classroom.teacher.dnd.added": "{level} به برنامه اضافه شد.",
    "classroom.teacher.dnd.notAdded": "{level} اضافه نشد.",
    "classroom.teacher.dnd.cancelled": "جابه‌جایی لغو شد. {level} به جایگاه {position} برگشت.",

    // Settings
    "classroom.teacher.settings.title": "تنظیمات کلاس",
    "classroom.teacher.settings.save": "ذخیره‌ی تغییرات",
    "classroom.teacher.settings.saved": "تنظیمات ذخیره شد.",
    "classroom.teacher.settings.discarded": "از تغییرات صرف‌نظر شد.",
    "classroom.teacher.settings.graphTitle": "گراف کامیت",
    "classroom.teacher.settings.graphLead":
        "در کنار ترمینال، بازی مخزن را به شکل گرافی از کامیت‌ها و شاخه‌ها رسم می‌کند. این همان کمک بصری است: دانش‌آموزان می‌بینند هر دستور چه می‌کند.",
    "classroom.teacher.settings.graphVisible": "نمایش گراف کامیت",
    "classroom.teacher.settings.graphVisibleHint":
        "خاموش: دانش‌آموزان مرحله‌های این کلاس را فقط با ترمینال بازی می‌کنند.",
    "classroom.teacher.settings.graphInteractive": "دانش‌آموزان بتوانند با کلیک و کشیدن روی گراف کار کنند",
    "classroom.teacher.settings.graphInteractiveHint":
        "خاموش: گراف فقط تصویری است که با هر دستور به‌روز می‌شود و از روی آن نمی‌شود چیزی اجرا کرد.",
    "classroom.teacher.settings.graphInteractiveNeedsGraph":
        "فقط وقتی گراف نمایش داده می‌شود کاربرد دارد. اول «نمایش گراف کامیت» را روشن کن.",
    "classroom.teacher.settings.visualTitle": "حالت بصری",
    "classroom.teacher.settings.visualLead":
        "علاوه بر تایپ کردن، بازیکن می‌تواند «بصری» را انتخاب کند: دستورها را به شکل کارت بازی می‌کند و واکنش گراف را می‌بیند. برای یادگیری مفید است، اما می‌شود بدون فکر کردن هم فقط با کلیک از یک مرحله گذشت.",
    "classroom.teacher.settings.visualMode": "دانش‌آموزان بتوانند با کارت‌ها (بصری) بازی کنند",
    "classroom.teacher.settings.visualModeHint":
        "خاموش: مرحله‌های این کلاس در ترمینال بازی می‌شوند و گزینهٔ «بصری» نمایش داده نمی‌شود.",
    "classroom.teacher.settings.visualModeNeedsGraph":
        "حالت بصری روی گراف بنا شده است، پس تا وقتی گراف پنهان است خاموش می‌ماند. اول «نمایش گراف کامیت» را روشن کن.",
    "classroom.teacher.danger.title": "غیرقابل بازگشت",
    "classroom.teacher.danger.codeTitle": "کد کلاس جدید",
    "classroom.teacher.danger.codeHint":
        "کد و لینک دعوت تازه‌ای می‌سازد. کد و لینک قبلی فوراً از کار می‌افتند؛ دانش‌آموزانی که در کلاس هستند، می‌مانند.",
    "classroom.teacher.danger.codeAction": "کد جدید",
    "classroom.teacher.danger.codeConfirmTitle": "کد کلاس جدید ساخته شود؟",
    "classroom.teacher.danger.codeConfirmBody":
        "{code} و لینک دعوتش همین حالا از کار می‌افتند. دانش‌آموزانی که در کلاس هستند، در آن می‌مانند.",
    "classroom.teacher.danger.codeConfirm": "ساخت کد جدید",
    "classroom.teacher.danger.codeDone": "کد کلاس جدید: {code}. کد قبلی دیگر کار نمی‌کند.",
    "classroom.teacher.danger.deleteTitle": "حذف کلاس",
    "classroom.teacher.danger.deleteHint":
        "کلاس را همراه با برنامه و فهرست اعضایش حذف می‌کند. دانش‌آموزانت حساب و پیشرفت خودشان را نگه می‌دارند.",
    "classroom.teacher.danger.deleteAction": "حذف کلاس",
    "classroom.teacher.danger.deleteConfirmTitle": "«{name}» حذف شود؟",
    "classroom.teacher.danger.deleteConfirmBody":
        "کلاس و برنامه‌اش برای همیشه پاک می‌شوند و همه‌ی دانش‌آموزانش دسترسی‌شان را از دست می‌دهند. پیشرفت خودشان در بازی برایشان می‌ماند.",
    "classroom.teacher.danger.deleteType": "برای تأیید، نام کلاس را بنویس: «{name}»",
    "classroom.teacher.danger.deleteConfirm": "حذف همیشگی",
};

export default classroomTeacher;
