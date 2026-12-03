/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain = {
    "graph.explain.failed": "{command} انجام نشد، پس چیزی تغییر نکرد. ترمینال دلیلش را به شما می‌گوید.",
    "graph.explain.init":
        "یک مخزن خالی ساختید: HEAD از همین حالا به {branch} اشاره می‌کند، شاخه‌ای که با اولین کامیت شما ساخته می‌شود.",
    "graph.explain.clone.one":
        "مخزن را با {count} کامیتش کلون کردید: روی {branch} کار می‌کنید و {remote} به یاد دارد مخزن راه دور در چه وضعیتی است.",
    "graph.explain.clone.other":
        "مخزن را با همهٔ {count} کامیتش کلون کردید: روی {branch} کار می‌کنید و {remote} به یاد دارد مخزن راه دور در چه وضعیتی است.",

    // Conflicts: Git stopped and waits for you.
    "graph.explain.conflict.merge.one":
        "تعارض ادغام در {file}: Git ادغام را متوقف کرد. فایل را درست کنید، آن را استیج کنید، سپس با {command} ادغام را تمام کنید.",
    "graph.explain.conflict.merge.other":
        "تعارض‌های ادغام در {count} فایل: Git ادغام را متوقف کرد. آن‌ها را درست کنید، استیج کنید، سپس با {command} ادغام را تمام کنید.",
    "graph.explain.conflict.rebase.one":
        "ریبیس به تعارضی در {file} برخورد و متوقف شد: فایل را درست کنید، آن را استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.rebase.other":
        "ریبیس به تعارض‌هایی در {count} فایل برخورد و متوقف شد: آن‌ها را درست کنید، استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.cherryPick.one":
        "عملیات cherry-pick به تعارضی در {file} برخورد و متوقف شد: فایل را درست کنید، آن را استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.cherryPick.other":
        "عملیات cherry-pick به تعارض‌هایی در {count} فایل برخورد و متوقف شد: آن‌ها را درست کنید، استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.revert.one":
        "عملیات revert به تعارضی در {file} برخورد و متوقف شد: فایل را درست کنید، آن را استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.revert.other":
        "عملیات revert به تعارض‌هایی در {count} فایل برخورد و متوقف شد: آن‌ها را درست کنید، استیج کنید، سپس با {command} ادامه دهید.",
    "graph.explain.conflict.stash.one":
        "تعارض در {file} هنگام اعمال stash: فایل را درست کنید و آن را استیج کنید. مورد stash نگه داشته شد، پس چیزی از دست نرفته است.",
    "graph.explain.conflict.stash.other":
        "تعارض در {count} فایل هنگام اعمال stash: آن‌ها را درست کنید و استیج کنید. مورد stash نگه داشته شد، پس چیزی از دست نرفته است.",
    "graph.explain.conflict.one":
        "تعارض در {file}: فایل را درست کنید، سپس آن را استیج کنید تا تعارض حل‌شده علامت بخورد.",
    "graph.explain.conflict.other":
        "تعارض در {count} فایل: آن‌ها را درست کنید، سپس استیج کنید تا تعارض‌ها حل‌شده علامت بخورند.",

    // Operations that started or ended.
    "graph.explain.rebaseTodo":
        "ریبیس تعاملی شروع شد: در فهرست کارها (todo) برای هر کامیت یکی از pick، reword، edit، squash، fixup یا drop را انتخاب کنید، سپس ذخیره کنید.",
    "graph.explain.abort.merge": "ادغام لغو شد: {branch} و فایل‌های شما به همان حالت پیش از ادغام برگشتند.",
    "graph.explain.abort.rebase": "ریبیس لغو شد: {branch} به {commit} برگشت، انگار ریبیسی اتفاق نیفتاده است.",
    "graph.explain.abort.cherryPick":
        "عملیات cherry-pick لغو شد: {branch} به {commit} برگشت، انگار هرگز آن را شروع نکرده بودید.",
    "graph.explain.abort.revert":
        "عملیات revert لغو شد: {branch} به {commit} برگشت، انگار هرگز آن را شروع نکرده بودید.",
    "graph.explain.abort.bisect": "جستجوی bisect تمام شد: HEAD به {commit} برگشت، درست همان‌جایی که شروع کرده بودید.",
    "graph.explain.abort.quit":
        "Git عملیات نیمه‌تمام را فراموش کرد، اما HEAD، شاخه‌ها و فایل‌های شما را دقیقاً همان‌طور که هستند نگه داشت.",
    "graph.explain.abort.skip":
        "آن کامیت نادیده گرفته شد: Git تغییراتش را کنار گذاشت و کار را تمام کرد. بقیهٔ چیزها همان‌طور که بودند می‌مانند.",
    "graph.explain.other.bisectStart":
        "جستجوی bisect شروع شد: یک کامیت سالم و یک کامیت خراب را علامت بزنید تا Git کامیت‌های بین آن‌ها را برای آزمایش شما checkout کند.",

    // New commits.
    "graph.explain.initialCommit":
        "اولین کامیت شما {commit}: شاخهٔ {branch} حالا وجود دارد و به آن اشاره می‌کند، و HEAD روی {branch} است.",
    "graph.explain.commit.one": "کامیت تازهٔ {commit} روی {branch}: شاخه از {from} به {to} رفت و HEAD هم همراهش آمد.",
    "graph.explain.commit.other": "{count} کامیت تازه روی {branch}: شاخه از {from} به {to} رفت و HEAD هم همراهش آمد.",
    "graph.explain.commit.rewritten":
        "کامیت تازهٔ {commit} جای آخرین کامیت {branch} را می‌گیرد: شاخه حالا به‌جای {from} به آن اشاره می‌کند.",
    "graph.explain.detachedCommit.one":
        "کامیت تازهٔ {commit} روی HEAD جدا از شاخه: هیچ شاخه‌ای به آن اشاره نمی‌کند، پس پیش از رفتن به جای دیگر با {command} یک شاخه بسازید.",
    "graph.explain.detachedCommit.other":
        "{count} کامیت تازه روی HEAD جدا از شاخه: هیچ شاخه‌ای به آن‌ها اشاره نمی‌کند، پس پیش از رفتن به جای دیگر با {command} یک شاخه بسازید.",
    "graph.explain.detachedCommit.rebase":
        "کامیت تازهٔ {commit} در حالی که ریبیس متوقف است: {command} آن را به شاخهٔ ریبیس‌شده می‌برد.",
    "graph.explain.amend":
        "اصلاح شد (amend): {new} روی {branch} جای {old} را می‌گیرد. یک کامیت هرگز تغییر نمی‌کند، پس Git کامیت تازه‌ای با شناسهٔ جدید ساخت.",
    "graph.explain.merge":
        "کامیت ادغام {commit} تغییرات {source} را وارد {branch} می‌کند: این کامیت دو والد دارد، {first} و {second}.",
    "graph.explain.merge.octopus": "ادغام octopus {commit}: {count} مسیر تاریخچه در یک کامیت واحد به {branch} پیوستند.",
    "graph.explain.merge.pending":
        "ادغام آماده است اما هنوز کامیت نشده: تغییرات ادغام‌شده استیج شده‌اند و {command} ادغام را تمام می‌کند.",
    "graph.explain.cherryPick.one":
        "{source} با cherry-pick کپی شد: {commit} روی {branch} یک کپی با همان تغییرات اما شناسهٔ جدید است.",
    "graph.explain.cherryPick.other":
        "{count} کامیت با cherry-pick روی {branch} کپی شدند: هر کدام یک کپی با همان تغییرات اما شناسهٔ جدید است.",
    "graph.explain.cherryPick.unknown":
        "عملیات cherry-pick انجام شد: {commit} روی {branch} تغییرات انتخاب‌شده را به‌شکل کامیتی تازه با شناسهٔ جدید می‌آورد.",
    "graph.explain.cherryPick.empty":
        "عملیات cherry-pick متوقف شد: {branch} این تغییرات را از قبل دارد، پس کپی خالی می‌شد. با {first} از آن بگذرید، یا با {second} آن را در هر حال نگه دارید.",
    "graph.explain.revert.one":
        "{source} خنثی شد (revert): کامیت تازهٔ {commit} تغییرات آن را برمی‌گرداند. تاریخچه دست‌نخورده می‌ماند و چیزی حذف نشد.",
    "graph.explain.revert.other":
        "{count} کامیت تازه روی {branch} تغییرات قبلی را خنثی می‌کنند. تاریخچه دست‌نخورده می‌ماند و چیزی حذف نشد.",
    "graph.explain.revert.unknown":
        "کامیت تازهٔ {commit} روی {branch} یک کامیت قبلی را خنثی می‌کند. تاریخچه دست‌نخورده می‌ماند و چیزی حذف نشد.",
    "graph.explain.revert.empty":
        "عملیات revert متوقف شد: آن تغییرات روی {branch} از قبل خنثی شده‌اند، پس کامیت تازه خالی می‌شد. با {first} از آن بگذرید، یا با {second} آن را در هر حال نگه دارید.",
    "graph.explain.revert.pending":
        "عملیات revert آماده است اما هنوز کامیت نشده: تغییراتی که کامیت را خنثی می‌کنند استیج شده‌اند و {command} آن‌ها را ثبت می‌کند.",

    // Moving the branch you are on.
    "graph.explain.fastForward":
        "پیش‌روی سریع (fast-forward): {branch} به‌سادگی از {from} به {to} جلو رفت. به کامیت تازه‌ای نیازی نبود.",
    "graph.explain.rebase.one":
        "{branch} روی {onto} ریبیس شد: کامیتش به‌شکل یک کپی با شناسهٔ جدید دوباره اعمال شد و نسخهٔ اصلی جا می‌ماند.",
    "graph.explain.rebase.other":
        "{branch} روی {onto} ریبیس شد: {count} کامیتش به‌شکل کپی‌هایی با شناسه‌های جدید دوباره اعمال شدند و نسخه‌های اصلی جا می‌مانند.",
    "graph.explain.rebase.root.one":
        "{branch} از ریشه‌اش ریبیس شد: کامیتش به‌شکل یک کپی با شناسهٔ جدید دوباره اعمال شد و نسخهٔ اصلی جا می‌ماند.",
    "graph.explain.rebase.root.other":
        "{branch} از ریشه‌اش ریبیس شد: هر {count} کامیتش به‌شکل کپی‌هایی با شناسه‌های جدید دوباره اعمال شدند و نسخه‌های اصلی جا می‌مانند.",
    "graph.explain.rebase.none":
        "ریبیس انجام شد: کامیتی برای اعمال دوباره نماند، پس {branch} حالا مستقیم به {to} اشاره می‌کند.",
    "graph.explain.rebase.paused":
        "ریبیس روی {commit} با HEAD جدا از شاخه متوقف شد: هر چه لازم است تغییر دهید، سپس با {command} ادامه دهید.",
    "graph.explain.rebase.unchanged":
        "ریبیس انجام شد: همهٔ کامیت‌ها دقیقاً همان‌طور که بودند ماندند، پس {branch} هنوز به {commit} اشاره می‌کند و تاریخچه تغییری نکرد.",
    "graph.explain.reset.soft.none":
        "ریست soft: {branch} از {from} به {to} رفت. تغییرات بین آن‌ها استیج شده‌اند و هیچ کامیتی از دست نرفت.",
    "graph.explain.reset.soft.one":
        "ریست soft: {branch} از {from} به {to} رفت و تغییرات بین آن‌ها استیج شده‌اند. {count} کامیت حالا دسترس‌ناپذیر است، اما reflog هنوز آن را دارد.",
    "graph.explain.reset.soft.other":
        "ریست soft: {branch} از {from} به {to} رفت و تغییرات بین آن‌ها استیج شده‌اند. {count} کامیت حالا دسترس‌ناپذیرند، اما reflog هنوز آن‌ها را دارد.",
    "graph.explain.reset.mixed.none":
        "ریست: {branch} از {from} به {to} رفت. تغییرات بین آن‌ها هنوز در فایل‌های شما هستند، فقط استیج نشده‌اند. هیچ کامیتی از دست نرفت.",
    "graph.explain.reset.mixed.one":
        "ریست: {branch} از {from} به {to} رفت و تغییرات بین آن‌ها، بدون استیج، در فایل‌های شما هستند. {count} کامیت حالا دسترس‌ناپذیر است، اما reflog هنوز آن را دارد.",
    "graph.explain.reset.mixed.other":
        "ریست: {branch} از {from} به {to} رفت و تغییرات بین آن‌ها، بدون استیج، در فایل‌های شما هستند. {count} کامیت حالا دسترس‌ناپذیرند، اما reflog هنوز آن‌ها را دارد.",
    "graph.explain.reset.hard.none":
        "ریست hard: {branch} از {from} به {to} رفت و فایل‌های شما حالا دقیقاً با آن یکی هستند. هیچ کامیتی از دست نرفت.",
    "graph.explain.reset.hard.one":
        "ریست hard: {branch} از {from} به {to} رفت و فایل‌های شما دقیقاً با آن یکی هستند. {count} کامیت حالا دسترس‌ناپذیر است و فقط reflog هنوز آن را دارد.",
    "graph.explain.reset.hard.other":
        "ریست hard: {branch} از {from} به {to} رفت و فایل‌های شما دقیقاً با آن یکی هستند. {count} کامیت حالا دسترس‌ناپذیرند و فقط reflog هنوز آن‌ها را دارد.",
    "graph.explain.reset.none": "{branch} بدون کامیت تازه از {from} به {to} رفت. هیچ کامیتی از دست نرفت.",
    "graph.explain.reset.one":
        "{branch} بدون کامیت تازه از {from} به {to} رفت. {count} کامیت حالا دسترس‌ناپذیر است، اما reflog هنوز آن را دارد.",
    "graph.explain.reset.other":
        "{branch} بدون کامیت تازه از {from} به {to} رفت. {count} کامیت حالا دسترس‌ناپذیرند، اما reflog هنوز آن‌ها را دارد.",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "{count} کامیت با pull دریافت شد: {branch} هنوز وجود نداشت، پس Git آن را روی {to} ساخت، مطابق با {remote}.",
    "graph.explain.pull.unborn.other":
        "{count} کامیت با pull دریافت شدند: {branch} هنوز وجود نداشت، پس Git آن را روی {to} ساخت، مطابق با {remote}.",
    "graph.explain.pull.merge":
        "عملیات pull انجام شد: Git {remote} را fetch کرد و آن را با کامیت ادغام تازهٔ {commit} در {branch} ادغام کرد.",
    "graph.explain.pull.ff.one":
        "{count} کامیت با pull دریافت شد: Git {remote} را fetch کرد و {branch} را با fast-forward از {from} به {to} جلو برد.",
    "graph.explain.pull.ff.other":
        "{count} کامیت با pull دریافت شدند: Git {remote} را fetch کرد و {branch} را با fast-forward از {from} به {to} جلو برد.",
    "graph.explain.pull.rebase.one":
        "عملیات pull با ریبیس انجام شد: Git {remote} را fetch کرد و کامیت شما را به‌شکل یک کپی با شناسهٔ جدید روی آن دوباره اعمال کرد.",
    "graph.explain.pull.rebase.other":
        "عملیات pull با ریبیس انجام شد: Git {remote} را fetch کرد و {count} کامیت شما را به‌شکل کپی‌هایی با شناسه‌های جدید روی آن دوباره اعمال کرد.",
    "graph.explain.pull.rebase.none":
        "عملیات pull با ریبیس انجام شد: {remote} تغییرات شما را از قبل داشت، پس {branch} حالا به‌سادگی به {to} اشاره می‌کند.",
    "graph.explain.fetch.one":
        "{count} کامیت تازه fetch شد: {remote} حالا به {to} اشاره می‌کند. شاخه‌های خود شما جابه‌جا نشدند.",
    "graph.explain.fetch.other":
        "{count} کامیت تازه fetch شدند: {remote} حالا به {to} اشاره می‌کند. شاخه‌های خود شما جابه‌جا نشدند.",
    "graph.explain.fetch.none":
        "عملیات fetch انجام شد: {remote} حالا به {to} اشاره می‌کند و کامیت تازه‌ای لازم نبود. شاخه‌های خود شما جابه‌جا نشدند.",
    "graph.explain.fetch.pruned":
        "{remote} حذف شد: آن شاخه دیگر در مخزن راه دور وجود ندارد، پس Git شاخهٔ ردیاب راه دور آن را هم حذف کرد.",
    "graph.explain.push": "{branch} push شد: مخزن راه دور حالا کامیت‌های شما را دارد و {remote} از {from} به {to} رفت.",
    "graph.explain.push.new":
        "{branch} برای اولین بار push شد: مخزن راه دور حالا آن را دارد و {remote} به {to} اشاره می‌کند.",
    "graph.explain.push.force":
        "{branch} با force-push فرستاده شد: {remote} از {from} به {to} پرید و وضعیت قبلی شاخه در مخزن راه دور بازنویسی شد.",
    "graph.explain.push.delete":
        "شاخه در مخزن راه دور حذف شد: {remote} دیگر وجود ندارد و شاخه‌های محلی شما دست‌نخورده‌اند.",
    "graph.explain.push.many":
        "{count} شاخه push شد: شاخه‌های ردیاب راه دور آن‌ها حالا با شاخه‌های محلی شما یکی هستند.",
    "graph.explain.other.remoteConfig":
        "تنظیمات یک مخزن راه دور را تغییر دادید، پس Git شاخه‌های ردیاب راه دور آن را هم به‌روز کرد. در خود مخزن راه دور چیزی تغییر نکرد.",

    // Branches, HEAD and tags.
    "graph.explain.createSwitch":
        "شاخهٔ تازهٔ {branch} روی {commit}، و شما روی آن هستید: فقط یک نام تازه است و هیچ کامیتی کپی نشد.",
    "graph.explain.branchCreate":
        "شاخهٔ تازهٔ {branch} روی {commit}: فقط یک نام تازه است و هیچ کامیتی کپی نشد. HEAD همان‌جا که بود می‌ماند.",
    "graph.explain.switch":
        "به {branch} رفتید: HEAD حالا به آن اشاره می‌کند و فایل‌های شما وضعیت {commit} را نشان می‌دهند.",
    "graph.explain.switch.same":
        "به {branch} رفتید: روی همان کامیت {commit} است، پس فقط HEAD تغییر کرد و فایل‌های شما همان‌طور ماندند.",
    "graph.explain.switch.unborn":
        "HEAD حالا به {branch} اشاره می‌کند که هنوز هیچ کامیتی ندارد: کامیت بعدی شما آن را می‌سازد.",
    "graph.explain.switch.forced":
        "به {branch} رفتید و آن را از {from} به {to} بردید: HEAD و فایل‌های شما هم دنبالش آمدند.",
    "graph.explain.switch.lost.one":
        "به {branch} رفتید و {commit} را جا گذاشتید: هیچ شاخه‌ای به آن نمی‌رسد، پس حالا دسترس‌ناپذیر است. البته reflog هنوز آن را دارد.",
    "graph.explain.switch.lost.other":
        "به {branch} رفتید و {count} کامیت را جا گذاشتید: هیچ شاخه‌ای به آن‌ها نمی‌رسد، پس حالا دسترس‌ناپذیرند. البته reflog هنوز آن‌ها را دارد.",
    "graph.explain.detach":
        "HEAD حالا روی {commit} جدا از شاخه است: شما روی یک کامیت هستید، نه یک شاخه، پس کامیت‌های تازه به هیچ شاخه‌ای تعلق نخواهند داشت.",
    "graph.explain.detach.move":
        "HEAD از {from} به {to} رفت و هنوز جدا از شاخه است: هیچ شاخه‌ای همراه آن جابه‌جا نمی‌شود.",
    "graph.explain.detach.move.lost.one":
        "HEAD از {from} به {to} رفت و {commit} را جا گذاشت: هیچ شاخه‌ای به آن نمی‌رسد، پس حالا دسترس‌ناپذیر است. البته reflog هنوز آن را دارد.",
    "graph.explain.detach.move.lost.other":
        "HEAD از {from} به {to} رفت و {count} کامیت را جا گذاشت: هیچ شاخه‌ای به آن‌ها نمی‌رسد، پس حالا دسترس‌ناپذیرند. البته reflog هنوز آن‌ها را دارد.",
    "graph.explain.detach.bisect":
        "Git در جستجوی bisect کامیت {commit} را برای شما checkout کرد: آن را آزمایش کنید، سپس با {first} یا {second} علامتش بزنید.",
    "graph.explain.branchForce":
        "{branch} بدون checkout شدن از {from} به {to} رفت: شاخه فقط نامی است که می‌توانید آن را به هر جایی ببرید.",
    "graph.explain.branchForce.lost.one":
        "{branch} بدون checkout شدن از {from} به {to} رفت. {count} کامیت حالا دسترس‌ناپذیر است، اما reflog هنوز آن را دارد.",
    "graph.explain.branchForce.lost.other":
        "{branch} بدون checkout شدن از {from} به {to} رفت. {count} کامیت حالا دسترس‌ناپذیرند، اما reflog هنوز آن‌ها را دارد.",
    "graph.explain.branchDelete": "شاخهٔ {branch} حذف شد: فقط نامش از بین رفت و کامیت‌هایش هنوز در دسترس‌اند.",
    "graph.explain.branchDelete.lost.one":
        "شاخهٔ {branch} حذف شد و همراه آن تنها راه رسیدن به {commit} هم از بین رفت: آن کامیت حالا دسترس‌ناپذیر است.",
    "graph.explain.branchDelete.lost.other":
        "شاخهٔ {branch} حذف شد: {count} کامیت حالا دسترس‌ناپذیرند، چون دیگر هیچ شاخه یا برچسبی به آن‌ها نمی‌رسد.",
    "graph.explain.branchDelete.remote":
        "شاخهٔ ردیاب راه دور {remote} حذف شد: فقط نسخهٔ محلی آن نام از بین رفت و شاخه در مخزن راه دور دست‌نخورده است.",
    "graph.explain.branchRename": "نام {old} حالا {new} است: هنوز همان کامیت {commit}، فقط نام عوض شد.",
    "graph.explain.tagCreate":
        "برچسب {tag} حالا {commit} را علامت می‌زند: برخلاف شاخه، وقتی کامیت می‌کنید سر جایش می‌ماند.",
    "graph.explain.tagCreate.moved":
        "برچسب {tag} از {from} برداشته شد و حالا {to} را علامت می‌زند: برچسب‌ها معمولاً هرگز جابه‌جا نمی‌شوند، پس این کار باید به‌اجبار انجام می‌شد.",
    "graph.explain.tagDelete": "برچسب {tag} حذف شد: خود کامیت {commit} دست‌نخورده است.",
    "graph.explain.tagDelete.lost.one":
        "برچسب {tag} حذف شد: تنها راه رسیدن به {commit} بود، پس آن کامیت حالا دسترس‌ناپذیر است.",
    "graph.explain.tagDelete.lost.other":
        "برچسب {tag} حذف شد: هیچ چیز دیگری به {count} کامیت آن نمی‌رسد، پس حالا دسترس‌ناپذیرند.",

    // The stash.
    "graph.explain.stashPush":
        "تغییرات کامیت‌نشدهٔ شما با stash کنار گذاشته شدند و فایل‌هایتان دوباره تمیز است. {command} آن‌ها را برمی‌گرداند.",
    "graph.explain.stashPop": "تغییرات stash‌شدهٔ شما به فایل‌هایتان برگشتند و مورد stash آن‌ها حذف شد.",
    "graph.explain.stashPop.apply": "تغییرات stash‌شدهٔ شما به فایل‌هایتان برگشتند و آن مورد در stash هم باقی می‌ماند.",
    "graph.explain.stashDrop.one": "یک مورد stash حذف شد: تغییرات داخل آن از بین رفتند.",
    "graph.explain.stashDrop.other": "{count} مورد stash حذف شدند: تغییرات داخل آن‌ها از بین رفتند.",

    // The staging area and the working tree.
    "graph.explain.stage.one":
        "{file} حالا استیج شده است: در کامیت بعدی شما قرار می‌گیرد. تاریخچه هنوز تغییری نکرده است.",
    "graph.explain.stage.other":
        "{count} فایل حالا استیج شده‌اند: در کامیت بعدی شما قرار می‌گیرند. تاریخچه هنوز تغییری نکرده است.",
    "graph.explain.stage.removed.one":
        "حذف {file} استیج شده است: کامیت بعدی شما دیگر این فایل را ندارد، اما کامیت‌های قبلی هنوز آن را دارند.",
    "graph.explain.stage.removed.other":
        "حذف {count} فایل استیج شده است: کامیت بعدی شما دیگر آن‌ها را ندارد، اما کامیت‌های قبلی هنوز آن‌ها را دارند.",
    "graph.explain.unstage.one":
        "{file} دیگر استیج‌شده نیست: تغییرات شما هنوز در فایل هستند، فقط در کامیت بعدی قرار نمی‌گیرند.",
    "graph.explain.unstage.other":
        "{count} فایل دیگر استیج‌شده نیستند: تغییرات شما هنوز در فایل‌ها هستند، فقط در کامیت بعدی قرار نمی‌گیرند.",
    "graph.explain.discard.one":
        "تغییرات شما در {file} دور ریخته شد: فایل به آخرین نسخهٔ استیج‌شده یا کامیت‌شده‌اش برگشت. راهی برای بازگرداندن نیست.",
    "graph.explain.discard.other":
        "تغییرات شما در {count} فایل دور ریخته شد: فایل‌ها به آخرین نسخهٔ استیج‌شده یا کامیت‌شده‌شان برگشتند. راهی برای بازگرداندن نیست.",
    "graph.explain.worktree.one":
        "{file} در پوشهٔ کاری شما تغییر کرد: Git آن را می‌بیند، اما هنوز چیزی استیج یا کامیت نشده است.",
    "graph.explain.worktree.other":
        "{count} فایل در پوشهٔ کاری شما تغییر کردند: Git آن‌ها را می‌بیند، اما هنوز چیزی استیج یا کامیت نشده است.",
    "graph.explain.worktree.new.one":
        "{file} یک فایل جدید در پوشهٔ کاری شماست: Git آن را می‌بیند، اما تا وقتی آن را استیج نکنید ردیابی‌اش نمی‌کند.",
    "graph.explain.worktree.new.other":
        "{count} فایل جدید در پوشهٔ کاری شما هست: Git آن‌ها را می‌بیند، اما تا وقتی آن‌ها را استیج نکنید ردیابی‌شان نمی‌کند.",
    "graph.explain.worktree.unchanged":
        "{command} چیزی را که Git می‌بیند تغییر نداد: همان فایل‌های قبلی تغییریافته به حساب می‌آیند و تاریخچه دست‌نخورده است.",

    // Nothing to see, or nothing we have a sentence for.
    "graph.explain.readOnly": "{command} فقط نگاه می‌کند: چیزی را به شما نشان داد و هیچ چیزی را در مخزن تغییر نداد.",
    "graph.explain.readOnly.noop":
        "چیزی تغییر نکرد: {command} کامیت‌ها، شاخه‌ها و فایل‌ها را دقیقاً همان‌طور که بودند باقی گذاشت.",
    "graph.explain.readOnly.nothing": "چیزی تغییر نکرد: کامیت‌ها، شاخه‌ها و فایل‌ها دقیقاً همان‌طور هستند که بودند.",
    "graph.explain.other": "فرمان شما مخزن را تغییر داد: فهرست زیر دقیقاً نشان می‌دهد چه چیزی جابه‌جا شد.",
    "graph.explain.unstage.removed.one":
        "{file} دیگر با کامیت بعدی شما حذف نمی‌شود. فایل روی دیسک هنوز نیست، پس حالا یک تغییر استیج‌نشده به حساب می‌آید.",
    "graph.explain.unstage.removed.other":
        "{count} فایل دیگر با کامیت بعدی شما حذف نمی‌شوند. فایل‌ها روی دیسک هنوز نیستند، پس حالا تغییر استیج‌نشده به حساب می‌آیند.",
    "graph.explain.unstage.tracked.one":
        "{file} دوباره ردیابی می‌شود: کامیت بعدی شما آن را به‌جای حذف نگه می‌دارد و فایل روی دیسک تغییری نکرد.",
    "graph.explain.unstage.tracked.other":
        "{count} فایل دوباره ردیابی می‌شوند: کامیت بعدی شما آن‌ها را به‌جای حذف نگه می‌دارد و فایل‌ها روی دیسک تغییری نکردند.",
    "graph.explain.deleted.one":
        "{file} حذف شد: Git هرگز آن را ردیابی نکرده بود، پس هیچ کامیتی نسخه‌ای از آن ندارد. راهی برای بازگرداندن نیست.",
    "graph.explain.deleted.other":
        "{count} فایل ردیابی‌نشده حذف شدند: Git هرگز آن‌ها را ردیابی نکرده بود، پس هیچ کامیتی نسخه‌ای از آن‌ها ندارد. راهی برای بازگرداندن نیست.",
    "graph.explain.patch.stage":
        "{command} تغییراتی را که انتخاب کردید استیج کرد: در کامیت بعدی شما قرار می‌گیرند. آنچه رد کردید در فایل‌هایتان استیج‌نشده می‌ماند.",
    "graph.explain.patch.unstage":
        "{command} تغییراتی را که انتخاب کردید از ناحیهٔ استیج بیرون آورد: در فایل‌هایتان می‌مانند، فقط در کامیت بعدی نیستند.",
    "graph.explain.patch.discard":
        "{command} تغییراتی را که انتخاب کردید دور ریخت: برای همیشه از فایل‌هایتان رفتند. آنچه رد کردید هنوز هست.",
    "graph.explain.cd":
        "حالا در {folder} هستید: از اینجا فرمان‌های Git روی این مخزن کار می‌کنند. کامیت‌ها، شاخه‌ها و فایل‌ها تغییری نکردند.",
    "graph.explain.cd.moved":
        "ترمینال به {folder} رفت. فرمان‌های Git فقط درون یک مخزن کار می‌کنند و چیزی در مخزن تغییر نکرد.",
    "graph.explain.cd.noRepo": "حالا در {folder} هستید. هنوز مخزنی وجود ندارد: {command} همین‌جا یکی می‌سازد.",
};

export default graphExplain;
