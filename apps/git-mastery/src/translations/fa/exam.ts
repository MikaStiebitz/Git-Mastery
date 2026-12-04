// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam = {
    "exam.title": "آزمون نهایی",

    // Briefing
    "exam.briefing.lead": "چهار موقعیت واقعی Git، یک زمان‌سنج، بدون راهنمایی. قبول شوید و گواهینامه مال شماست.",
    "exam.rules.time.title": "{minutes} دقیقه",
    "exam.rules.time.body":
        "یک زمان‌سنج برای کل آزمون. اگر صفحه را دوباره بارگذاری کنید یا از آن خارج شوید، زمان‌سنج متوقف نمی‌شود.",
    "exam.rules.tasks.title": "{count} مسئله",
    "exam.rules.tasks.body": "از هر بخش دوره یکی. هر وقت خواستید بین آن‌ها جابه‌جا شوید.",
    "exam.rules.hints.title": "بدون راهنمایی",
    "exam.rules.hints.body": "نه دکمهٔ راهنمایی، نه چک‌لیستی که خودبه‌خود تیک بخورد، نه حالت بصری. فقط شما و ترمینال.",
    "exam.rules.pass.title": "قبولی با {passMark} از {count}",
    "exam.rules.pass.body":
        "هر مسئله به محض اینکه مخزن به وضعیت درست برسد حساب می‌شود. هر راهی که Git واقعی بپذیرد، قابل قبول است.",
    "exam.start": "شروع آزمون",
    "exam.locked.title": "پس از آخرین سطح باز می‌شود",
    "exam.locked.body": "ابتدا همهٔ سطوح این دوره را تکمیل کنید. تاکنون {done} از {total} سطح را تکمیل کرده‌اید.",
    "exam.locked.cta": "ادامهٔ دوره",
    "exam.backToCourse": "بازگشت به دوره",
    "exam.best.passed": "قبولی در {date} · بهترین نتیجه: {solved} از {total}",
    "exam.best.notPassed": "بهترین نتیجه تاکنون: {solved} از {total} مسئله · تعداد تلاش‌ها: {attempts}",
    "exam.grandfathered":
        "گواهینامهٔ شما پیش از راه‌اندازی آزمون صادر شده و همچنان معتبر است. اگر در آزمون قبول شوید، این قبولی هم به گواهینامه‌تان اضافه می‌شود.",
    "exam.rail.label": "مسیر شما تا گواهینامه",
    "exam.rail.certificate": "گواهینامه",
    "exam.rail.stageDone": "{done} از {total} سطح",

    // Running
    "exam.hud.tasks": "مسئله‌های آزمون",
    "exam.hud.taskButton": "مسئلهٔ {n}: {title}، {state}",
    "exam.hud.solved": "حل‌شده",
    "exam.hud.open": "حل‌نشده",
    "exam.hud.progress": "{solved} از {total} حل‌شده · قبولی با {passMark}",
    "exam.clock.label": "زمان باقی‌مانده",
    "exam.clock.lastMinute": "دقیقهٔ آخر",
    "exam.clock.announceFive": "5 دقیقه باقی مانده است.",
    "exam.clock.announceOne": "1 دقیقه باقی مانده است.",
    "exam.submit": "تحویل",
    "exam.task.counter": "مسئلهٔ {n} از {total}",
    "exam.task.goals": "هدف",
    "exam.task.solvedTitle": "حل شد",
    "exam.task.solvedBody": "مخزن به همان وضعیتی رسیده که باید. این مسئله حساب می‌شود.",
    "exam.task.next": "مسئلهٔ بعدی",
    "exam.task.reset": "شروع دوبارهٔ مسئله",
    "exam.task.tabTask": "مسئله",
    "exam.task.tabGraph": "گراف",
    "exam.task.keepsState":
        "هر مسئله مخزن خودش را دارد. وقتی بین مسئله‌ها جابه‌جا می‌شوید یا صفحه را دوباره بارگذاری می‌کنید، مخزن همان‌طور که رهایش کرده‌اید باقی می‌ماند.",
    "exam.reset.title": "این مسئله از نو شروع شود؟",
    "exam.reset.body": "مخزن آن کاملاً به حالت اول برمی‌گردد. زمان‌سنج متوقف نمی‌شود.",
    "exam.reset.confirm": "شروع دوبارهٔ مسئله",
    "exam.keepWorking": "ادامهٔ کار",
    "exam.submitDialog.title": "آزمون را همین حالا تحویل می‌دهید؟",
    "exam.submitDialog.pass": "{solved} از {total} مسئله را حل کرده‌اید. همین برای قبولی کافی است.",
    "exam.submitDialog.fail": "{solved} از {total} مسئله را حل کرده‌اید. برای قبولی به {passMark} مسئله نیاز دارید.",
    "exam.announce.solved": "مسئلهٔ {n} حل شد.",
    "exam.terminal.intro": "آزمون نهایی · مسئلهٔ {n}: {title}",
    "exam.terminal.solved": "✓ مسئله حل شد. حتی اگر اینجا به تایپ کردن ادامه دهید، حساب می‌شود.",
    "exam.terminal.noHints": "اینجا خبری از راهنمایی نیست. به محض اینکه مخزن درست شود، مسئله حل می‌شود.",
    "exam.terminal.noNext": "در آزمون 'next' وجود ندارد. از بالا مسئلهٔ دیگری را انتخاب کنید یا آزمون را تحویل دهید.",
    "exam.terminal.opening": "در حال باز کردن {file} در ویرایشگر...",
    "exam.terminal.unlocked": "🎓 آزمون نهایی باز شد: {count} مسئله، {minutes} دقیقه، بدون راهنمایی.",
    "exam.terminal.redirecting": "در حال هدایت به صفحهٔ معرفی آزمون...",

    // Results
    "exam.result.passed": "قبول شدید!",
    "exam.result.failed": "هنوز قبول نشده‌اید",
    "exam.result.passedBody": "{solved} از {total} مسئله را در {time} حل کردید. گواهینامهٔ شما باز شد.",
    "exam.result.failedBody":
        "{solved} از {total} مسئله را حل کردید. برای قبولی به {passMark} مسئله نیاز دارید و هر تلاش جدید ترکیب تازه‌ای از مسئله‌ها دارد.",
    "exam.result.timeout": "زمان تمام شد.",
    "exam.result.score": "مسئله‌های حل‌شده",
    "exam.result.time": "زمان صرف‌شده",
    "exam.result.taskSolved": "حل‌شده",
    "exam.result.taskMissed": "حل‌نشده",
    "exam.result.getCertificate": "دریافت گواهینامه",
    "exam.result.retry": "شروع یک تلاش تازه",
    "exam.result.practice": "تمرین سطوح",

    // Certificates and the stage map
    "exam.certificate.pending": "در انتظار آزمون نهایی",
    "exam.certificate.pendingBody": "همهٔ سطوح تکمیل شد. برای باز کردن این گواهینامه، در آزمون نهایی قبول شوید.",
    "exam.certificate.take": "شرکت در آزمون نهایی",
    "exam.certificate.passed": "قبولی در آزمون · {solved}/{total}",
    "exam.map.facts": "{minutes} دقیقه · {count} مسئله · بدون راهنمایی",
    "exam.map.locked": "پس از تکمیل همهٔ سطوح بالا باز می‌شود ({done} از {total}).",
    "exam.map.ready": "همهٔ سطوح تکمیل شده‌اند. فقط یک قدم دیگر تا گواهینامهٔ شما مانده است.",
    "exam.map.passed":
        "با {solved} از {total} مسئله قبول شدید. هر وقت خواستید دوباره شرکت کنید و رکورد زمانی‌تان را بشکنید.",
    "exam.map.grandfathered":
        "گواهینامهٔ شما همچنان معتبر است. در آزمون قبول شوید تا این قبولی هم به گواهینامه اضافه شود.",
    "exam.map.open": "ورود به آزمون",
    "exam.map.passedChip": "قبول",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "اولین کامیت شما",
    "exam.task.beginner-first-commit.brief":
        "سایت نمونه‌کار Robin، یعنی `index.html` و `style.css`، هنوز تحت کنترل نسخه نیست. پوشه را به یک مخزن Git تبدیل کنید و هر دو فایل را در اولین کامیت روی `main` ثبت کنید.",
    "exam.task.beginner-first-commit.goal.repo": "پوشه یک مخزن Git روی شاخهٔ `main` است",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` و `style.css` روی `main` کامیت شده‌اند",
    "exam.task.beginner-first-commit.goal.clean": "هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "فقط کار آماده را کامیت کنید",
    "exam.task.beginner-partial-commit.brief":
        "تغییرتان در `src/app.js` (حالا موارد خالی در فهرست کارها نادیده گرفته می‌شوند) تمام شده است، اما `src/experiment.js` آزمایشی نیمه‌کاره است. تغییر تمام‌شده را روی `main` کامیت کنید، اما آزمایش را بدون اینکه از دست برود، از همهٔ کامیت‌ها بیرون نگه دارید.",
    "exam.task.beginner-partial-commit.goal.app": "تغییر تمام‌شده در `src/app.js` روی `main` کامیت شده است",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js` در هیچ کامیتی روی `main` نیست، اما هنوز در دایرکتوری کاری شما وجود دارد",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "جابه‌جایی یادداشت‌های تیم",
    "exam.task.beginner-rename-file.brief":
        "یادداشت‌های تیم در `notes.txt` باید به‌صورت Markdown در پوشهٔ `docs` باشند. فایل را بدون تغییر محتوایش به `docs/notes.md` منتقل کنید و این جابه‌جایی را روی `main` کامیت کنید.",
    "exam.task.beginner-rename-file.goal.moved": "`docs/notes.md` با محتوای اصلی روی `main` کامیت شده است",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` دیگر بخشی از `main` نیست",
    "exam.task.beginner-rename-file.goal.clean": "هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "حذف یک فایل لاگ ناخواسته",
    "exam.task.beginner-remove-file.brief":
        "یکی از هم‌تیمی‌ها `debug.log` را اشتباهی کامیت کرده است و فایل‌های لاگ جایی در مخزن ندارند. آن را با یک کامیت از `main` حذف کنید، از دیسک خودتان هم پاکش کنید و همهٔ فایل‌های دیگر را نگه دارید.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` دیگر بخشی از `main` نیست",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` دیگر در دایرکتوری کاری شما وجود ندارد",
    "exam.task.beginner-remove-file.goal.others":
        "`README.md`، `package.json` و `src/server.js` هنوز کامیت‌شده باقی مانده‌اند",
    "exam.task.beginner-remove-file.goal.clean": "هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "شروع یک شاخهٔ ویژگی",
    "exam.task.beginner-feature-branch.brief":
        "یک صفحهٔ تماس به نام `contact.html` ساخته‌اید، اما هنوز برای `main` آماده نیست. آن را روی یک شاخهٔ جدید به نام `feature/contact` کامیت کنید و `main` را دقیقاً همان‌جا که هست رها کنید.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html` روی شاخهٔ `feature/contact` کامیت شده است",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` هنوز به همان کامیت قبلی اشاره می‌کند",
    "exam.task.beginner-feature-branch.goal.clean": "هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "پاک‌سازی شاخه‌های قدیمی",
    "exam.task.beginner-branch-cleanup.brief":
        "وقت خانه‌تکانی است: `feature/old-header` در `main` ادغام شده و ایدهٔ `experiment/dark-mode` برای همیشه کنار گذاشته شده است. هر دو شاخه را حذف کنید، اما `feature/search` را که هنوز رویش کار می‌شود نگه دارید و `main` را همان‌طور که هست رها کنید.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "شاخهٔ ادغام‌شدهٔ `feature/old-header` حذف شده است",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` حذف شده و هیچ شاخهٔ دیگری کامیت آن را در خود ندارد",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` هنوز وجود دارد و تغییری نکرده است",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` تغییری نکرده است",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "شاخه‌تان را منتشر کنید",
    "exam.task.beginner-publish-branch.brief":
        "دو کامیت شما روی `feature/login` فقط روی دستگاه خودتان وجود دارند و آخرین اصلاحتان در `src/login.js` هنوز حتی کامیت هم نشده است. یکی از هم‌تیمی‌ها می‌خواهد همه را بازبینی کند: همه‌چیز را با نام `feature/login` به `origin` برسانید و کاری کنید که شاخهٔ محلی‌تان `origin/feature/login` را دنبال کند.",
    "exam.task.beginner-publish-branch.goal.fix": "اصلاح `src/login.js` روی `feature/login` کامیت شده است",
    "exam.task.beginner-publish-branch.goal.pushed":
        "`origin` شاخهٔ `feature/login` را دارد و با شاخهٔ محلی شما همگام است",
    "exam.task.beginner-publish-branch.goal.tracking":
        "شاخهٔ `feature/login` محلی شما `origin/feature/login` را دنبال می‌کند",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "اتصال به GitHub",
    "exam.task.beginner-connect-remote.brief":
        "نمونه‌کار شما تا امروز فقط روی لپ‌تاپتان بوده است. تازه یک مخزن خالی در `https://github.com/robin/portfolio.git` ساخته‌اید: آن را با نام `origin` ثبت کنید، `main` را به آنجا ببرید و کاری کنید که `main` محلی‌تان `origin/main` را دنبال کند.",
    "exam.task.beginner-connect-remote.goal.remote":
        "یک remote به نام `origin` به `https://github.com/robin/portfolio.git` اشاره می‌کند",
    "exam.task.beginner-connect-remote.goal.pushed": "`origin` شاخهٔ `main` را دارد و با `main` محلی شما همگام است",
    "exam.task.beginner-connect-remote.goal.tracking": "`main` محلی شما `origin/main` را دنبال می‌کند",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "ادغام با تعارض",
    "exam.task.advanced-merge-conflict.brief":
        "شاخهٔ `feature/pricing` قیمت پلن Pro را به `$12 / month` افزایش می‌دهد، در حالی که در `main` درست یک خط بالاتر، عنوان جدید `Plans for growing teams` اضافه شده است. `feature/pricing` را به `main` بیاورید، طوری که `pricing.html` عنوانِ `main` را نگه دارد و فقط قیمت جدید را نشان دهد.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main` کامیت `Raise Pro price to $12` از `feature/pricing` را در خود دارد",
    "exam.task.advanced-merge-conflict.goal.content":
        "`pricing.html` روی `main`: عنوانِ `main`، فقط قیمت `$12 / month`، بدون نشانگرهای تعارض",
    "exam.task.advanced-merge-conflict.goal.finished":
        "هیچ ادغام، ریبیس یا عملیات دیگری در Git نیمه‌کاره رها نشده و هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "تکمیل یک ادغام متوقف‌شده",
    "exam.task.advanced-finish-merge.brief":
        'ادغام `hotfix/timeout` در `main` با یک تعارض در `config.json` متوقف شده است. آن را تمام کنید، طوری که `config.json` روی `main` یک JSON معتبر باشد که `"timeout": 30` را از hotfix و مقدار جدید `"retries": 3` را از `main` دارد و بقیهٔ تنظیماتش بدون تغییر مانده است.',
    "exam.task.advanced-finish-merge.goal.merged": "`main` کامیتِ `hotfix/timeout` را در خود دارد",
    "exam.task.advanced-finish-merge.goal.config":
        '`config.json` روی `main`: JSON معتبر، `"timeout": 30`، `"retries": 3`، بقیهٔ تنظیمات دست‌نخورده',
    "exam.task.advanced-finish-merge.goal.finished":
        "هیچ ادغام، ریبیس یا عملیات دیگری در Git نیمه‌کاره رها نشده و هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "لغو یک کامیت پوش‌شده",
    "exam.task.advanced-revert-public.brief":
        "جدیدترین کامیت روی `main`، یعنی `Enable experimental cache`، قبلاً به `origin` رسیده و محیط تولید را از کار انداخته است. دقیقاً همان تغییراتی را که این کامیت ایجاد کرده لغو کنید، بدون اینکه تاریخچهٔ منتشرشده را بازنویسی کنید، و این اصلاح را به `origin/main` هم برسانید.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` هنوز در تاریخچهٔ `main` وجود دارد",
    "exam.task.advanced-revert-public.goal.undone":
        "`experimentalCache` روی `main` دوباره `false` است و `src/cache.js` دیگر وجود ندارد",
    "exam.task.advanced-revert-public.goal.health": "اندپوینت `/health` از کامیتِ قبل از آن هنوز روی `main` وجود دارد",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` هم این لغو را دارد و به همان کامیتی اشاره می‌کند که `main` اشاره می‌کند",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "حذف اطلاعات محرمانهٔ کامیت‌شده",
    "exam.task.advanced-undo-local-commit.brief":
        "جدیدترین کامیت شما روی `main` هنوز پوش نشده، اما علاوه بر تغییر مورد نظر در `src/app.js`، فایل `secrets.env` را هم با خود برداشته است. کاری کنید که هیچ کامیتی روی `main` شامل `secrets.env` نباشد و Git دیگر آن را ردیابی نکند، اما تغییر `src/app.js` همچنان کامیت‌شده بماند و خود فایل هم روی دیسک شما باقی بماند.",
    "exam.task.advanced-undo-local-commit.goal.no-secret": "هیچ کامیتی در تاریخچهٔ `main` شامل `secrets.env` نیست",
    "exam.task.advanced-undo-local-commit.goal.change":
        "تغییر مربوط به تلاش مجدد در `src/app.js` روی `main` کامیت شده است",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` هنوز روی دیسک شماست، اما نه استیج شده و نه Git آن را ردیابی می‌کند",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "یک اصلاح سریع در میانهٔ کار",
    "exam.task.advanced-stash-hotfix.brief":
        "روی `feature/profile` وسط کار روی `src/profile.js` هستید که کسی متوجه عنوان `Instalation` در `README.md` روی `main` می‌شود. آن را با یک کامیت روی `main` به `Installation` اصلاح کنید و بعد از همان جایی که بودید ادامه دهید: دوباره روی `feature/profile`، با کار ناتمامی که هنوز کامیت نشده است (اگر یک ورودی stash باقی بماند، اشکالی ندارد).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`README.md` روی `main` عبارت `Installation` را دارد و بدون کار شما روی `src/profile.js` کامیت شده است",
    "exam.task.advanced-stash-hotfix.goal.back":
        "دوباره روی `feature/profile` هستید و این شاخه هنوز به همان کامیت اشاره می‌کند",
    "exam.task.advanced-stash-hotfix.goal.work":
        "کار ناتمام شما روی `src/profile.js` دوباره در درخت کاری است و کامیت نشده است",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "انتخاب stash درست",
    "exam.task.advanced-stash-apply-branch.brief":
        "در stash شما دو ورودی وجود دارد: `search filter` با کار روی `src/search.js`، و `debug logging` که بالای آن قرار دارد. کار فیلتر جست‌وجو را روی شاخهٔ جدیدی به نام `feature/search-filter` کامیت کنید، `main` را همان‌طور که هست رها کنید و لاگ‌گیری دیباگ را برای بعد در stash نگه دارید.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "کار فیلتر جست‌وجو روی `feature/search-filter` کامیت شده است، بدون لاگ‌گیری دیباگ",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` هنوز به همان کامیت اشاره می‌کند",
    "exam.task.advanced-stash-apply-branch.goal.clean": "هیچ چیز کامیت‌نشده‌ای در درخت کاری باقی نمانده است",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "تغییرات `debug logging` هنوز در stash هستند",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "اول به‌روز شوید، بعد پوش کنید",
    "exam.task.advanced-pull-before-push.brief":
        "کامیت `Add coupon support to cart` شما روی `main` هنوز پوش نشده و در همین فاصله یکی از همکارانتان `Validate shipping address` را به `origin/main` پوش کرده است. کامیت خود را به `origin/main` برسانید، بدون اینکه کامیت او از دست برود، طوری که در پایان `main` و `origin/main` هر دو روی یک کامیت باشند.",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main` تغییر کوپن شما را دارد و `Validate shipping address` را هم همچنان دارد",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` و `origin/main` هر دو به یک کامیت اشاره می‌کنند",
    "exam.task.advanced-pull-before-push.goal.finished":
        "هیچ ادغام، ریبیس یا عملیات دیگری در Git نیمه‌کاره رها نشده و هیچ چیز کامیت‌نشده‌ای باقی نمانده است",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "انتشار نسخهٔ 2.0",
    "exam.task.advanced-release-tag.brief":
        "تیم QA شاخهٔ `release/2.0` را تأیید کرده است. حالا منتشرش کنید: همه‌چیزِ `release/2.0` به `main` می‌رود (که در این فاصله یک اصلاح مخصوص خودش هم گرفته است)، تگ `v2.0.0` آخرین کامیتِ `main` را پس از این کار مشخص می‌کند و در پایان شاخهٔ release حذف می‌شود.",
    "exam.task.advanced-release-tag.goal.merged":
        "همه‌چیزِ `release/2.0` روی `main` است و `main` هیچ‌یک از کامیت‌های خودش را از دست نداده است",
    "exam.task.advanced-release-tag.goal.tagged": "تگ `v2.0.0` به آخرین کامیت `main` اشاره می‌کند",
    "exam.task.advanced-release-tag.goal.deleted": "شاخهٔ `release/2.0` دیگر وجود ندارد",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "به‌روزرسانی یک شاخهٔ ویژگی",
    "exam.task.pro-rebase-onto-main.brief":
        "در حالی که روی `feature/api` کار می‌کردید، یکی از همکارانتان دو کامیت به `main` روی `origin` اضافه کرد و `main` محلی شما هنوز آن‌ها را ندارد. `main` محلی خود را به‌روز کنید، سپس `feature/api` را با تاریخچه‌ای خطی روی آن قرار دهید و هر دو کامیت خودتان را نگه دارید.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "`main` محلی شما نسبت به `main` روی `origin` به‌روز است",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api` بر پایهٔ دو کامیت جدید همکارتان بنا شده است",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` تاریخچه‌ای خطی و بدون کامیت ادغام دارد",
    "exam.task.pro-rebase-onto-main.goal.commits": "هر دو کامیت شما همراه با تغییراتشان هنوز روی `feature/api` هستند",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "به‌روزرسانی یک شاخه با وجود تعارض",
    "exam.task.pro-rebase-conflict.brief":
        "شاخهٔ `main` در `src/config.js` تنظیم جدید `retries` را گرفته است، درست در همان خطی که شاخهٔ شما، `feature/currency`، تنظیم `currency` را اضافه کرده است. شاخهٔ خود را با تاریخچه‌ای خطی روی `main` فعلی قرار دهید، هر دو تنظیم و هر دو کامیت خود را نگه دارید و هیچ کاری را نیمه‌کاره رها نکنید.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "`feature/currency` با تاریخچه‌ای خطی بر پایهٔ `main` فعلی بنا شده است",
    "exam.task.pro-rebase-conflict.goal.commits": "هر دو کامیت شما هنوز روی `feature/currency` هستند",
    "exam.task.pro-rebase-conflict.goal.config":
        'روی `feature/currency`، فایل `src/config.js` شامل `retries: 3` و `currency: "EUR"` است، بدون نشانگرهای تعارض',
    "exam.task.pro-rebase-conflict.goal.finished": "هیچ چیز نیمه‌کاره یا کامیت‌نشده‌ای باقی نمانده است",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "مرتب کردن یک شاخهٔ شلوغ",
    "exam.task.pro-squash-wip.brief":
        "پیش از بازبینی، `feature/checkout` را مرتب کنید: چهار کامیت آن (یک کامیت واقعی، دو کامیت WIP و یک اصلاح غلط تایپی) باید به یک کامیت واحد با نام `Add checkout page` تبدیل شوند که روی `main` قرار بگیرد. فایل‌ها باید دقیقاً همان‌طور که الان هستند بمانند.",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout` دقیقاً یک کامیت از `main` جلوتر است",
    "exam.task.pro-squash-wip.goal.subject": "نام آن کامیت `Add checkout page` است",
    "exam.task.pro-squash-wip.goal.content": "فایل‌های روی `feature/checkout` دقیقاً مثل قبل هستند",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "حذف یک کامیت از تاریخچه",
    "exam.task.pro-drop-commit.brief":
        "کامیت وسطی روی `feature/reports`، یعنی `Add debug logging`، اشتباه بود. پیش از اینکه Pull Request را باز کنید، آن را طوری از شاخه حذف کنید که انگار هرگز وجود نداشته است، و دو کامیت دیگر را همراه با کدشان نگه دارید.",
    "exam.task.pro-drop-commit.goal.no-commit": "تاریخچهٔ `feature/reports` دیگر شامل `Add debug logging` نیست",
    "exam.task.pro-drop-commit.goal.no-code":
        "هیچ اثری از `src/debug.js` یا فراخوانی‌های دیباگ روی شاخه باقی نمانده است",
    "exam.task.pro-drop-commit.goal.kept":
        "`Add monthly report` و `Export report as CSV` همراه با کدشان هنوز سر جایشان هستند",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "نجات یک کامیت گم‌شده",
    "exam.task.pro-reflog-rescue.brief":
        "دیروز کامیت `Add payment validation` شما به‌اشتباه دور ریخته شد: دیگر هیچ شاخه‌ای به آن اشاره نمی‌کند و از آن موقع `Document setup steps` را هم کامیت کرده‌اید. کامیت گم‌شده را به `main` برگردانید، بدون اینکه کامیت جدیدتر از دست برود.",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` دوباره کامیت `Add payment validation` را در خود دارد",
    "exam.task.pro-reflog-rescue.goal.code": "`src/payment.js` روی `main` دوباره تابع `validateCard` را دارد",
    "exam.task.pro-reflog-rescue.goal.kept": "`Document setup steps` و تغییراتش در `README.md` هنوز روی `main` هستند",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "بازگرداندن یک شاخهٔ حذف‌شده",
    "exam.task.pro-restore-deleted-branch.brief":
        "شاخهٔ `feature/search` را به‌اشتباه حذف کردید و بعد `main` را به‌روز کردید. این شاخه هیچ‌وقت به `origin` نرسیده بود، پس دو کامیتش هیچ جای دیگری وجود ندارند. آن را دقیقاً به همان شکلی که بود، با آخرین کامیتش `Rank title matches first`، برگردانید، این بار روی `origin` از آن نسخهٔ پشتیبان بگیرید و `main` را همان‌طور که هست رها کنید.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` دوباره وجود دارد و به `Rank title matches first` اشاره می‌کند",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "`origin` شاخهٔ `feature/search` را روی همان کامیت دارد",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` تغییری نکرده است",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "فقط hotfix را منتشر کنید",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "اصلاح امنیتی `Fix XSS in comments` روی `develop` بین دو کامیتِ یک ویژگی ناتمام برای فید قرار دارد. فقط همین اصلاح را منتشر کنید: آن را روی `main` بیاورید، با `v1.0.1` تگش بزنید و `main` و تگ را روی `origin` منتشر کنید.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix": "`main` کامیت `Fix XSS in comments` را همراه با کد escaping آن دارد",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "هیچ‌یک از کارهای مربوط به فید در `develop` روی `main` نیست",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "تگ `v1.0.1` به جدیدترین کامیت روی `main` اشاره می‌کند",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin` نسخهٔ به‌روزشدهٔ `main` و تگ `v1.0.1` را دارد",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "اصلاح کامیت انتشار",
    "exam.task.pro-amend-release.brief":
        "جدیدترین کامیت شما، `Prepare relase`، یک غلط تایپی دارد و `CHANGELOG.md` هم در آن نیست؛ این فایل هنوز ردیابی‌نشده است. این کامیت هنوز به `origin` نرسیده، پس به‌جای افزودن یک کامیت دیگر، خودِ همین کامیت را اصلاح کنید: با پیام `Prepare release` و همراه با changelog. سپس آن را با یک تگ حاشیه‌دار `v3.0.0` مشخص کنید.",
    "exam.task.pro-amend-release.goal.message": "جدیدترین کامیت روی `main` نامش `Prepare release` است",
    "exam.task.pro-amend-release.goal.changelog":
        "این کامیت شامل `CHANGELOG.md` است و همچنان نسخهٔ `package.json` را به `3.0.0` می‌رساند",
    "exam.task.pro-amend-release.goal.no-extra":
        "کامیت اضافه‌ای در کار نیست: این کامیت همچنان مستقیماً روی `Add PDF export` قرار دارد",
    "exam.task.pro-amend-release.goal.tag": "یک تگ حاشیه‌دار `v3.0.0` به این کامیت اشاره می‌کند",
};

export default exam;
