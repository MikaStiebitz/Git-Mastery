// Reflog Rescue minigame.
//
// جای‌نگهدارهایی مثل {hash}، {selector} و {branch} را کامپوننت پر می‌کند. متن داخل `بک‌تیک` به
// شکل کد و چپ‌به‌راست نمایش داده می‌شود تا براکت‌های HEAD@{1} در متن راست‌به‌چپ وارونه نشوند.
// دستورها، گزینه‌ها، هش‌ها، پیام‌های Git و عنوان کامیت‌ها انگلیسی می‌مانند: Git همین‌ها را چاپ می‌کند.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "نجات با Reflog",
    "minigame.reflogRescue.description": "کامیت گم‌شده را با کمترین حرکت ممکن در reflog پیدا کنید و برش گردانید",
    "minigame.reflogRescue.category": "بازیابی",

    "minigame.reflogRescue.intro.pitch":
        "پنج حادثه‌ی Git، پنج کامیت گم‌شده. reflog را بخوانید، با کمترین حرکت ممکن پیدا کنید چه چیزی گم شده و بعد دستوری را انتخاب کنید که آن را برمی‌گرداند.",
    "minigame.reflogRescue.intro.read": "اول بخوانید: پیام‌های reflog بیشتر کامیت‌های گم‌شده را لو می‌دهند.",
    "minigame.reflogRescue.intro.inspect": "بررسی یک ورودی با `git show` یک حرکت خرج دارد. حدس اشتباه هم همین‌طور.",
    "minigame.reflogRescue.intro.rescue":
        "پیدایش کردید؟ دستوری را انتخاب کنید که آن را برمی‌گرداند. نجات سریع و درست یک امتیاز اضافه‌ی کوچک دارد.",
    "minigame.reflogRescue.intro.meta": "{rounds} دور · تا {max} امتیاز",
    "minigame.reflogRescue.intro.path": "مسیر یادگیری: {path}",
    "minigame.reflogRescue.start": "شروع نجات",

    "minigame.reflogRescue.hud.round": "دور {round} از {total}",
    "minigame.reflogRescue.hud.moves": "حرکت‌های این دور: {moves}",
    "minigame.reflogRescue.hud.bonus": "امتیاز سرعت: {seconds} ثانیه باقی مانده",
    "minigame.reflogRescue.hud.score": "امتیاز: {score}",

    "minigame.reflogRescue.reflog": "ورودی‌های reflog",
    "minigame.reflogRescue.entry.inspected": "بررسی‌شده",
    "minigame.reflogRescue.entry.wrong": "کامیت گم‌شده نیست",
    "minigame.reflogRescue.entry.found": "کامیت گم‌شده",
    "minigame.reflogRescue.console.idle":
        "یک ورودی انتخاب کنید. بررسی‌اش کنید، یا اگر از قبل می‌دانید، مستقیم همان را اعلام کنید.",
    "minigame.reflogRescue.console.ready": "{selector} انتخاب شده است. بررسی آن یک حرکت خرج دارد.",
    "minigame.reflogRescue.console.announce": "{selector} بررسی شد: «{subject}»، {date}، {summary}.",
    "minigame.reflogRescue.action.inspect": "بررسی {selector} با git show. یک حرکت خرج دارد.",
    "minigame.reflogRescue.action.cost": "+1 حرکت",
    "minigame.reflogRescue.action.shown": "نمایش داده شد",
    "minigame.reflogRescue.action.pick": "کامیت گم‌شده همین است",
    "minigame.reflogRescue.wrongPick": "{selector} نیست.",

    "minigame.reflogRescue.why.current": "HEAD همین حالا روی {hash} است، پس گم نشده است.",
    "minigame.reflogRescue.why.reachable": "{hash} هنوز روی {branch} است، پس آنجا چیزی گم نشده.",
    "minigame.reflogRescue.why.rewritten":
        "{hash} نسخه‌ی قدیمی کامیتی است که ریبیس آن را به شکل {copy} دوباره اعمال کرد. تغییراتش هنوز روی {branch} هست.",

    "minigame.reflogRescue.found.title": "پیدا شد: {selector} همان کامیت گم‌شده است.",
    "minigame.reflogRescue.found.perfect": "مستقیم از reflog، بدون حتی یک حرکت هدررفته.",
    "minigame.reflogRescue.found.moves": "با {moves} حرکت پیدا شد.",
    "minigame.reflogRescue.rescue.question": "کدام دستور آن را برمی‌گرداند؟",
    "minigame.reflogRescue.rescue.right": "نجات یافت!",
    "minigame.reflogRescue.rescue.wrong": "این دستور نجاتش نمی‌دهد.",
    "minigame.reflogRescue.rescue.answer": "راه نجات:",
    "minigame.reflogRescue.points": "+{points} امتیاز",
    "minigame.reflogRescue.score.base": "{points} پایه",
    "minigame.reflogRescue.score.moves": "{points} حرکت اضافه",
    "minigame.reflogRescue.score.wrong": "{points} دستور اشتباه",
    "minigame.reflogRescue.score.floor": "{points} حداقل",
    "minigame.reflogRescue.score.speed": "{points} امتیاز سرعت",
    "minigame.reflogRescue.next": "حادثه‌ی بعدی",
    "minigame.reflogRescue.toResults": "دیدن نتایج",

    "minigame.reflogRescue.results.title": "گزارش نجات",
    "minigame.reflogRescue.results.outOf": "از {max} امتیاز",
    "minigame.reflogRescue.results.moves.one": "1 حرکت",
    "minigame.reflogRescue.results.moves.other": "{moves} حرکت",
    "minigame.reflogRescue.results.rescued": "نجات یافت",
    "minigame.reflogRescue.results.missed": "دستور اشتباه",
    "minigame.reflogRescue.verdict.flawless":
        "بی‌نقص. هر کامیت را مستقیم از reflog پیدا کردید و با دستور درست برگرداندید.",
    "minigame.reflogRescue.verdict.solid": "نجات محکمی بود. چند بیراهه رفتید، اما راهتان را در reflog بلدید.",
    "minigame.reflogRescue.verdict.learning":
        "هر بیراهه چیزی از reflog یادتان می‌دهد. دوباره بازی کنید و پیش از بررسی، پیام‌ها را بخوانید.",

    "minigame.reflogRescue.graph.lost":
        "گراف کامیت: کامیت گم‌شده کنار {branch} آویزان است و هیچ چیزی به آن اشاره نمی‌کند.",
    "minigame.reflogRescue.graph.rescued.extend": "گراف کامیت: {branch} جلو رفته و حالا روی کامیت نجات‌یافته است.",
    "minigame.reflogRescue.graph.rescued.move":
        "گراف کامیت: {branch} به کنار و روی کامیت نجات‌یافته رفته است و نوک قبلی‌اش آویزان مانده است.",
    "minigame.reflogRescue.graph.rescued.copy":
        "گراف کامیت: یک کپی از کامیت گم‌شده، {copy}، نوک تازه‌ی {branch} است. نسخه‌ی اصلی همچنان آویزان است.",
    "minigame.reflogRescue.graph.rescued.branch":
        "گراف کامیت: شاخه‌ی تازه‌ی {branch} کامیت نجات‌یافته را نگه می‌دارد و HEAD همان‌جا که بود می‌ماند.",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "یک HEAD~ زیادی",
    "minigame.reflogRescue.s.resetTooFar.story":
        "می‌خواستید کامیت دیباگتان را با `git reset --hard HEAD~1` حذف کنید، اما `HEAD~2` تایپ کردید. فرم پرداختی که تازه تمامش کرده بودید هم همراهش رفت.",
    "minigame.reflogRescue.s.resetTooFar.goal": "«Add payment form» را پیدا کنید.",
    "minigame.reflogRescue.s.resetTooFar.why.debug":
        "{hash} همان کامیت دیباگی است که می‌خواستید از شرش خلاص شوید. بگذارید گم بماند.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "شاخه‌ی `main` به فرم پرداخت برمی‌گردد و کامیت دیباگی که نمی‌خواستید، همچنان حذف‌شده می‌ماند.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "این کامیت دیباگ را هم برمی‌گرداند، چون `HEAD@{1}` همان کامیت دیباگ است. دقیقاً به نقطه‌ی شروع برمی‌گشتید.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert` یک کامیت جدید اضافه می‌کند که «Update checkout copy» را خنثی می‌کند. چیزی برنمی‌گردد.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "کامیت را روی یک HEAD جداشده می‌دیدید، اما `main` همچنان به کامیت اشتباه اشاره می‌کرد.",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "حذف پیش از ادغام",
    "minigame.reflogRescue.s.deletedBranch.story":
        "هنگام مرتب‌کردن، `feature/search` را با `git branch -D` به‌زور حذف کردید. هرگز ادغام نشده بود: دو کامیت از کار روی جست‌وجو از بین رفته است.",
    "minigame.reflogRescue.s.deletedBranch.goal":
        "نوک `feature/search` را پیدا کنید، یعنی آخرین کامیتی که رویش ثبت کردید.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} روی `feature/search` بود، اما نوک آن نیست. اگر آن را نجات دهید، «Add search filters» گم می‌ماند.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip": "شاخه دقیقاً همان‌جایی که بود برمی‌گردد، با هر دو کامیت.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "این یک شاخه‌ی تازه روی `main` می‌سازد، بدون هیچ‌کدام از کارهای جست‌وجو.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "این `main` را روی کار ادغام‌نشده‌ی جست‌وجو می‌کشد و «Bump version to 2.3.1» را دور می‌ریزد.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "نزدیک بود، اما `0b8c5d2` کامیت قدیمی‌تر است. شاخه بدون «Add search filters» برمی‌گشت.",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "amend حریص",
    "minigame.reflogRescue.s.greedyAmend.story":
        "می‌خواستید بازنشانی رمز عبور را به شکل یک کامیت جدید ثبت کنید، اما `git commit --amend` تایپ کردید. کامیت «Add login form» شما بلعیده شد.",
    "minigame.reflogRescue.s.greedyAmend.goal": "«Add login form» را همان‌طور که پیش از amend بود پیدا کنید.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} کامیت amend شده است، همانی که الان دارید. به نسخه‌ی پیش از amend نیاز دارید.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "شاخه‌ی `auth` به کامیت فرم ورود برمی‌گردد و بازنشانی رمز عبور در stage می‌ماند، آماده برای کامیت خودش.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "فرم ورود برمی‌گردد، اما `--hard` تغییرات بازنشانی رمز عبور را دور می‌ریزد.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert": "این کل کامیت amend شده را خنثی می‌کند، فرم ورود هم با آن.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "amend دوباره فقط کامیت را یک بار دیگر بازنویسی می‌کند. نسخه‌ی اصلی گم می‌ماند.",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "یک خط اضافه",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "هنگام `git rebase -i origin/main` یک خط بیشتر از فهرست کارها پاک کردید. ریبیس بی‌صدا تمام شد و «Add CSV export» ناپدید شده است.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "کامیت اصلی «Add CSV export» را پیدا کنید.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick` کامیت حذف‌شده را به‌صورت یک کامیت تازه روی `report` دوباره اعمال می‌کند، انگار هرگز آن خط را پاک نکرده‌اید.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "ریبیس از قبل تمام شده، پس چیزی برای لغو نیست. Git فقط جواب می‌دهد `No rebase in progress?`.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "این `report` را به کامیت خروجی CSV از پیش از ریبیس برمی‌گرداند: ریبیس و «Add chart legend» از بین می‌روند.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` کامیتی را که روی شاخه‌ی شماست خنثی می‌کند، اما خروجی CSV اصلاً روی `report` نیست. چیزی برای خنثی‌کردن نیست و چیزی هم برنمی‌گردد.",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "جامانده روی HEAD جداشده",
    "minigame.reflogRescue.s.detachedHead.story":
        "برای آزمایش یک hotfix، تگ `v2.0.0` را checkout کردید و اصلاح را همان‌جا کامیت کردید. بعد `git switch main` هشدار داد که یک کامیت را جا می‌گذارید. آن را نخواندید.",
    "minigame.reflogRescue.s.detachedHead.goal": "کامیتی را پیدا کنید که وقتی HEAD جدا بود ثبت کردید.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "یک شاخه به اصلاح نام می‌دهد تا دوباره گم نشود. هشدار خود Git هم دقیقاً همین را پیشنهاد می‌کند.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "این از `main` منشعب می‌شود، جایی که الان هستید، نه از اصلاح شما.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "اصلاح را دوباره می‌بینید، اما روی HEAD جداشده. هنوز هیچ شاخه‌ای آن را نگه نمی‌دارد.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "این `main` را به `v2.0.0` به‌علاوه‌ی اصلاح برمی‌گرداند و هر چه بعد از آن تگ آمده را دور می‌ریزد.",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "ریست از سر ترس",
    "minigame.reflogRescue.s.undoneMerge.story":
        "`feature/invoices` را در `main` ادغام کردید و شاخه را حذف کردید. یک تست شکست خورد، ترسیدید و `git reset --hard HEAD~1` را اجرا کردید. تست فقط ناپایدار بود و حالا ادغام از بین رفته است.",
    "minigame.reflogRescue.s.undoneMerge.goal": "کامیت ادغام را پیدا کنید.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} کاری روی شاخه‌ی حذف‌شده‌ی `feature/invoices` بود. نجات آن شاخه را برمی‌گرداند، نه ادغامی را که لغو کردید.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "شاخه‌ی `main` دوباره به ادغام اشاره می‌کند و همه‌ی کامیت‌های فاکتور سر جایشان برمی‌گردند.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "شاخه حذف شده است، پس Git جواب می‌دهد `not something we can merge`.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert` «Fix tax rounding» را با یک کامیت جدید خنثی می‌کند. ادغام گم می‌ماند.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "cherry-pick یک کامیت ادغام بدون `-m` شکست می‌خورد، و حتی با آن هم به‌جای ادغام واقعی یک کپی تخت می‌گیرید.",
};

export default reflogRescue;
