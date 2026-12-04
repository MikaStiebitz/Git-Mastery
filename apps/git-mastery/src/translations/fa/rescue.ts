/**
 * The emergency finder ("Help, I …"). Key scheme: see src/lib/rescue/keys.ts.
 *
 * Every `phrase` continues the sentence started by `rescue.prefix`, so the page can print
 * "کمک!" in the marquee face and the rest in reading type. Every step note belongs to the
 * command above it; commands themselves live in src/lib/rescue/situations.ts and are never
 * translated.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "نجات Git",
    "rescue.prefix": "کمک!",
    "rescue.intro":
        "گرفتاری‌های واقعی Git و دستورهایی که شما را از آن‌ها بیرون می‌آورند. هر راه‌حل روی Git واقعی اجرا و امتحان شده است و بیشترشان شما را مستقیم به مرحله‌ای می‌برند که در آن می‌توانید تمرینش کنید.",
    "rescue.searchLabel": "بنویسید چه اتفاقی افتاد یا پیام خطا را اینجا بچسبانید",
    "rescue.searchHint": "به زبان خودتان توضیح دهید یا چیزی را که Git چاپ کرد بچسبانید.",
    "rescue.searchShortcut": "با زدن / از هر جای سایت جست‌وجو کنید.",
    "rescue.count": "{count} راه‌حل",
    "rescue.results": "{count} نتیجه",
    "rescue.resultsOne": "یک نتیجه",
    "rescue.noResultsStatus": "نتیجه‌ای پیدا نشد",
    "rescue.clear": "پاک کردن جست‌وجو",
    "rescue.categoriesLabel": "رفتن به یک موضوع",
    "rescue.emptyTitle": "نتیجه‌ای برای «{query}» پیدا نشد",
    "rescue.emptyText":
        "کلمات کمتر یا متفاوتی را امتحان کنید، یا دقیقاً همان خطی را که Git چاپ کرد بچسبانید. پیام‌های خطا اغلب سریع‌ترین راه رسیدن به جواب‌اند.",
    "rescue.showAll": "نمایش همهٔ راه‌حل‌ها",
    "rescue.suggest": "یک گرفتاری را در GitHub پیشنهاد دهید",
    "rescue.missing": "گرفتاری شما در فهرست نیست؟",
    "rescue.back": "همهٔ راه‌حل‌ها",
    "rescue.gitSays": "آنچه Git می‌گوید",
    "rescue.fixTitle": "راه‌حل",
    "rescue.whyTitle": "چرا این روش جواب می‌دهد",
    "rescue.relatedTitle": "اغلب بعدش پیش می‌آید",
    "rescue.practiceTitle": "بی‌خطر تمرینش کنید",
    "rescue.practiceText": "دستورهای این راه‌حل را در یک مرحله تمرین کنید؛ آنجا هر چه خراب کنید واقعی نیست.",
    "rescue.practiceButton": "مرحله را بازی کنید",
    "rescue.playgroundTitle": "در محوطهٔ بازی امتحانش کنید",
    "rescue.playgroundText":
        "همین وضعیت را در یک مخزن آزمایشی بسازید و راه‌حل را آن‌قدر اجرا کنید تا برایتان عادی شود. هیچ‌چیز آنجا واقعی نیست.",
    "rescue.playgroundButton": "باز کردن محوطهٔ بازی",
    "rescue.copy": "کپی",
    "rescue.copied": "کپی شد",
    "rescue.copyFailed": "کپی نشد",
    "rescue.examplesHint": "فقط یک نمونه است. آن را با مقدار خودتان جایگزین کنید.",
    "rescue.danger.discards": "تغییرات کامیت‌نشده را دور می‌ریزد",
    "rescue.danger.rewrites": "تاریخچهٔ push‌شده را بازنویسی می‌کند",
    "rescue.variant.local": "هنوز push نشده",
    "rescue.variant.pushed": "قبلاً push شده",

    // Categories
    "rescue.category.setup": "شروع کار",
    "rescue.category.commits": "کامیت‌ها",
    "rescue.category.undo": "لغو و بازیابی",
    "rescue.category.conflicts": "تعارض‌ها",
    "rescue.category.branches": "شاخه‌ها و HEAD",
    "rescue.category.remote": "push و pull",
    "rescue.category.history": "کارآگاه‌بازی",

    // Before/after graph
    "rescue.graph.title": "چه بر سر تاریخچهٔ شما می‌آید",
    "rescue.graph.before": "قبل",
    "rescue.graph.after": "بعد",
    "rescue.graph.points": "{ref} به {commit} اشاره می‌کند.",
    "rescue.graph.headOn": "HEAD روی {branch} است.",
    "rescue.graph.detached": "HEAD به‌صورت جدا (detached) روی {commit} است.",
    "rescue.graph.new": "کامیت جدید: {commits}.",
    "rescue.graph.gone": "دیگر روی هیچ شاخه‌ای نیست، اما هنوز در reflog هست: {commits}.",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "با خطای «not a git repository» روبه‌رو شدم",
    "rescue.not-a-git-repository.summary":
        "Git در این پوشه و هیچ‌کدام از پوشه‌های بالاترش مخزنی پیدا نمی‌کند. تقریباً همیشه فقط یک `cd` با راه‌حل فاصله دارید.",
    "rescue.not-a-git-repository.why":
        "Git اول در پوشهٔ فعلی و بعد در تک‌تک پوشه‌های والد دنبال یک پوشهٔ مخفی `.git` می‌گردد. اگر چنین پوشه‌ای نباشد، با همین پیام دست می‌کشد. بعد از `git clone`، مخزن داخل پوشهٔ تازه‌ای است که clone ساخته، پس اول با `cd` وارد آن شوید. فقط اگر پروژه واقعاً تازه است `git init` را اجرا کنید، و هرگز در پوشهٔ خانگی‌تان: این کار کل پوشهٔ خانگی شما را به یک مخزن غول‌پیکر تبدیل می‌کند.",
    "rescue.not-a-git-repository.terms":
        "پوشه اشتباه, فولدر اشتباه, دایرکتوری, مخزن پیدا نمی‌شود, ریپو, ریپازیتوری, گیت اینیت, کلون, not a git repo",
    "rescue.not-a-git-repository.default.1":
        "به پوشه‌ای بروید که پروژه‌تان در آن است. بعد از `git clone`، این همان پوشه‌ای است که clone تازه ساخته.",
    "rescue.not-a-git-repository.default.2":
        "حالا کار می‌کند. اگر باز هم خطا داد، `ls -a` باید اینجا یک پوشهٔ `.git` نشان دهد.",

    "rescue.author-identity-unknown.phrase": "موقع کامیت با پیام «Please tell me who you are» روبه‌رو شدم",
    "rescue.author-identity-unknown.summary":
        "هر کامیت نام نویسنده‌اش را ثبت می‌کند و Git هنوز شما را نمی‌شناسد. دو خط config مشکل را برای همیشه حل می‌کند.",
    "rescue.author-identity-unknown.why":
        "Git در هر کامیت یک نام و یک ایمیل می‌نویسد و حاضر نیست آن‌ها را حدس بزند. اگر آن‌ها را با `--global` تنظیم کنید، یک بار برای همهٔ مخزن‌های این کامپیوتر ذخیره می‌شوند. اگر `--global` را ننویسید، هویتی متفاوت فقط برای یک مخزن تنظیم می‌کنید، مثلاً ایمیل کاری در یک پروژهٔ کاری. از ایمیلی استفاده کنید که سرویس میزبان Git شما می‌شناسد تا کامیت‌هایتان به حساب کاربری‌تان وصل شوند.",
    "rescue.author-identity-unknown.terms":
        "نام, ایمیل, هویت, کانفیگ, تنظیم نام کاربری, اولین کامیت, user.name, user.email, who are you",
    "rescue.author-identity-unknown.default.1": "نام شما، همان‌طور که باید روی هر کامیت دیده شود.",
    "rescue.author-identity-unknown.default.2":
        "ایمیل حساب GitHub یا GitLab خود را بنویسید تا کامیت‌هایتان به نام خودتان نمایش داده شوند.",
    "rescue.author-identity-unknown.default.3":
        "دستور کامیتی را که خطا داده بود دوباره اجرا کنید. این بار انجام می‌شود.",

    "rescue.stuck-in-editor.phrase": "بعد از git commit در Vim گیر افتاده‌ام",
    "rescue.stuck-in-editor.summary":
        "دستور `git commit` بدون `-m` یک ویرایشگر باز می‌کند که اغلب Vim است. اینجا می‌بینید چطور کامیت را ذخیره یا لغو کنید و چطور دیگر هیچ‌وقت آنجا گیر نیفتید.",
    "rescue.stuck-in-editor.why":
        'بدون پیام، Git ویرایشگر پیش‌فرض شما را باز می‌کند تا پیامی بنویسید، و در بسیاری از سیستم‌ها این ویرایشگر Vim است. Vim در حالتی باز می‌شود که در آن هر چه تایپ کنید به متن اضافه نمی‌شود، و برای همین حس می‌کنید گیر افتاده‌اید. دفعهٔ بعد پیام را همان اول با `git commit -m "message"` بدهید، یا یک بار برای همیشه ویرایشگر پیش‌فرض را به ویرایشگری ساده‌تر تغییر دهید: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "فقط `:cq` با اطمینان لغو می‌کند. دستور `:q!` یک git commit ساده را لغو می‌کند چون پیام هنوز خالی است، اما برای amend، merge، revert یا rebase، Git از قبل پیامی را نوشته است، پس `:q!` با همان پیام کار را ادامه می‌دهد. بعد از merge، `:cq` فقط کامیت را متوقف می‌کند: بعد از آن `git merge --abort` خود merge را برمی‌گرداند. بعد از revert، `git reset --merge` همین کار را می‌کند.",
    "rescue.stuck-in-editor.terms":
        "خروج از vim, بستن vim, ویم, گیر کردن در ویرایشگر, نمی‌توانم تایپ کنم, ذخیره پیام کامیت, wq, esc, exit vim",
    "rescue.stuck-in-editor.save.label": "ذخیرهٔ کامیت",
    "rescue.stuck-in-editor.save.1": "شما را از هر حالتی که در آن هستید بیرون می‌آورد. دو بار زدنش هم ضرری ندارد.",
    "rescue.stuck-in-editor.save.2":
        "حالت درج (Insert). پیام کامیت را در خط اول که خالی است بنویسید، بالای خط‌هایی که با `#` شروع می‌شوند.",
    "rescue.stuck-in-editor.save.3": "برگشت به حالت عادی (normal).",
    "rescue.stuck-in-editor.save.4": "ذخیره و خروج. Git کامیت را با پیام شما ثبت می‌کند.",
    "rescue.stuck-in-editor.cancel.label": "لغو کامیت",
    "rescue.stuck-in-editor.cancel.1": "اول به حالت عادی (normal) برگردید.",
    "rescue.stuck-in-editor.cancel.2":
        "با خطا خارج می‌شود، پس Git کامیت را لغو می‌کند. تغییراتی که stage کرده‌اید stage‌شده باقی می‌مانند.",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "روی شاخهٔ اشتباه کامیت کردم",
    "rescue.committed-to-wrong-branch.summary":
        "کامیتتان به‌جای شاخهٔ feature خودتان روی main ثبت شد. بدون از دست دادن چیزی آن را منتقل کنید.",
    "rescue.committed-to-wrong-branch.why":
        "شاخه فقط برچسبی است که به یک کامیت اشاره می‌کند. خود کامیت سالم است، فقط برچسب اشتباهی رویش خورده. پس برچسب درست را رویش می‌گذارید (یا یک شاخهٔ کاملاً تازه، یا یک کپی از آن روی شاخه‌ای که از قبل هست) و بعد main را یک کامیت عقب می‌برید. در این مسیر چیزی پاک نمی‌شود.",
    "rescue.committed-to-wrong-branch.warning":
        "فقط برای کامیت‌هایی که هنوز push نکرده‌اید. اگر main روی مخزن راه‌دور از قبل این کامیت را دارد، به‌جای این کار آن را روی main با revert خنثی کنید و با cherry-pick به شاخهٔ خودتان بیاورید.",
    "rescue.committed-to-wrong-branch.terms":
        "شاخه اشتباه, برنچ اشتباه, کامیت روی main, کامیت روی master, انتقال کامیت, جابجایی کامیت به شاخه دیگر, wrong branch, cherry-pick",
    "rescue.committed-to-wrong-branch.new-branch.label": "انتقال به یک شاخهٔ جدید",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "شاخه را درست همین‌جا که هستید می‌سازد و به آن می‌رود. کامیتتان حالا روی آن است و تغییرات کامیت‌نشده هم همراهتان می‌آیند.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "main را بدون دست زدن به فایل‌هایتان یک کامیت عقب می‌برد. سه کامیت اشتباه دارید؟ از `HEAD~3` استفاده کنید.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "انتقال به یک شاخهٔ موجود",
    "rescue.committed-to-wrong-branch.existing-branch.1": "به شاخه‌ای بروید که کامیت باید روی آن باشد.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "جدیدترین کامیت main را روی این شاخه کپی می‌کند. اگر تعارض پیش آمد: فایل را درست کنید، آن را `git add` کنید و بعد `git cherry-pick --continue` را اجرا کنید. تا وقتی چیزی stage شده باشد، Git این کار را رد می‌کند: اول `git stash` را اجرا کنید و در پایانِ کار `git stash pop` را.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "برگشت به main.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "main را یک کامیت عقب می‌برد. برخلاف `--hard`، گزینهٔ `--keep` به‌جای بازنویسی تغییرات کامیت‌نشده متوقف می‌شود.",

    "rescue.typo-in-commit-message.phrase": "پیام آخرین کامیتم غلط تایپی دارد",
    "rescue.typo-in-commit-message.summary":
        "پیام آخرین کامیتتان را با یک دستور اصلاح کنید و بدانید چه وقت push کردن این تغییر بی‌خطر است.",
    "rescue.typo-in-commit-message.why":
        "کامیت‌ها قابل ویرایش نیستند، پس `--amend` یک کامیت تازه با همان تغییرات و پیام جدید شما می‌سازد و آن را جای کامیت قبلی می‌گذارد. برای همین هش عوض می‌شود. اگر هنوز کسی کامیت قبلی را ندارد، کسی متوجه نمی‌شود. اگر آن را push کرده‌اید، مخزن راه‌دور هنوز کامیت قبلی را دارد؛ برای همین به force push نیاز دارید، و به همین دلیل هم فقط باید این کار را روی شاخه‌ای انجام دهید که کس دیگری روی آن کار نمی‌کند.",
    "rescue.typo-in-commit-message.terms":
        "پیام کامیت, غلط تایپی, اصلاح پیام کامیت, تغییر پیام کامیت, ویرایش پیام, کامیت مسیج, amend, reword",
    "rescue.typo-in-commit-message.local.1":
        "آخرین کامیت را با کپی‌ای که پیام جدید دارد جایگزین می‌کند. هر چیزی که stage کرده‌اید هم وارد آن می‌شود، پس اول نگاهی به `git status` بیندازید.",
    "rescue.typo-in-commit-message.pushed.1": "همان راه‌حلِ پیش از push: یک کپی اصلاح‌شده از کامیت.",
    "rescue.typo-in-commit-message.pushed.2":
        "شاخهٔ راه‌دور را بازنویسی می‌کند، اما اگر هم‌تیمی‌تان چیزی push کرده باشد که شما هنوز ندیده‌اید، از این کار خودداری می‌کند. فقط روی شاخهٔ خودتان: روی شاخهٔ مشترک، با همان غلط تایپی کنار بیایید.",

    "rescue.forgot-file-in-commit.phrase": "یادم رفت فایلی را به آخرین کامیتم اضافه کنم",
    "rescue.forgot-file-in-commit.summary":
        "فایل جاافتاده را به کامیتی که همین الان ساختید اضافه کنید، یا اگر آن را push کرده‌اید، یک کامیت دوم بعد از آن بسازید.",
    "rescue.forgot-file-in-commit.why":
        "گزینهٔ `--amend` آخرین کامیت شما را با کامیت تازه‌ای جایگزین می‌کند که هر چه الان stage شده را در خود دارد، و `--no-edit` پیام را نگه می‌دارد. چون کامیت جایگزین می‌شود، این کار را فقط پیش از push انجام دهید. وقتی ممکن است دیگران آن را داشته باشند، یک کامیت تکمیلی کوچک راه‌حل صادقانه و بی‌خطر است.",
    "rescue.forgot-file-in-commit.terms":
        "فایل جاافتاده, فایل جا ماند, یادم رفت فایل, اضافه کردن به کامیت قبلی, آمند, amend, no-edit",
    "rescue.forgot-file-in-commit.local.1": "فایلی را که فراموش کرده بودید stage کنید.",
    "rescue.forgot-file-in-commit.local.2":
        "آن را در آخرین کامیت جا می‌دهد و پیام را نگه می‌دارد. هر چیز دیگری هم که stage شده وارد آن می‌شود.",
    "rescue.forgot-file-in-commit.pushed.1": "فایلی را که فراموش کرده بودید stage کنید.",
    "rescue.forgot-file-in-commit.pushed.2": "یک کامیت تکمیلی کوچک. چیزی بازنویسی نمی‌شود.",
    "rescue.forgot-file-in-commit.pushed.3": "یک push معمولی، بی‌خطر روی هر شاخه‌ای.",

    "rescue.squash-commits.phrase": "تعداد زیادی کامیت کوچک ساختم و می‌خواهم آن‌ها را squash کنم",
    "rescue.squash-commits.summary":
        "پیش از آنکه کسی شاخه‌تان را بازبینی کند، «wip»، «fix typo» و «wip 2» را به یک کامیت تمیز تبدیل کنید.",
    "rescue.squash-commits.why":
        'در rebase تعاملی (interactive)، آخرین کامیت‌های شما یکی‌یکی دوباره اجرا می‌شوند و شما برای هرکدام تصمیم می‌گیرید. دستور `squash` یک کامیت را با کامیت بالایی‌اش یکی می‌کند، برای همین خط اول باید `pick` بماند. یک میان‌بر بدون ویرایشگر هم هست: `git reset --soft HEAD~3` و بعد `git commit -m "Add login form"` سه کامیت آخر را به یک کامیت تبدیل می‌کند.',
    "rescue.squash-commits.warning":
        "این کار کامیت‌ها را بازنویسی می‌کند. اگر آن‌ها را push کرده‌اید، با `git push --force-with-lease` دوباره push کنید، و فقط روی شاخهٔ خودتان.",
    "rescue.squash-commits.terms":
        "اسکواش, squash, یکی کردن کامیت‌ها, ترکیب کامیت‌ها, ادغام چند کامیت, تمیز کردن تاریخچه, کامیت‌های زیاد, rebase -i, fixup",
    "rescue.squash-commits.default.1":
        "سه کامیت آخرتان را در ویرایشگر باز می‌کند، قدیمی‌ترین در بالا. برای تعداد بیشتر یا کمتر، عدد دیگری بگذارید.",
    "rescue.squash-commits.default.2":
        "خط اول را `pick` نگه دارید. در بقیهٔ خط‌ها `pick` را به `squash` (یا فقط `s`) تغییر دهید. ذخیره کنید و ببندید.",
    "rescue.squash-commits.default.3":
        "Git یک بار دیگر ویرایشگر را با همهٔ پیام‌ها باز می‌کند. یک پیام خوب بنویسید، ذخیره کنید و ببندید. تمام.",

    "rescue.committed-a-secret.phrase": "یک رمز عبور یا کلید API را کامیت کردم",
    "rescue.committed-a-secret.summary":
        "اول آن رمز یا کلید را باطل کنید، بعد آن را از تاریخچه‌تان بیرون بیاورید. اینکه چه کاری لازم است بستگی دارد به اینکه push کرده‌اید یا نه.",
    "rescue.committed-a-secret.why":
        "حذف فایل در یک کامیت جدید کافی نیست: همهٔ کامیت‌های قدیمی‌تر هنوز آن را دارند. برای همین راه‌حل یا آخرین کامیت را بازنویسی می‌کند (پیش از push) یا همهٔ کامیت‌ها را (بعد از push). اما بازنویسی تاریخچه چیزی را که عمومی شده پس نمی‌گیرد: کلون‌ها، فورک‌ها و ربات‌هایی که کامیت‌های جدید را برای پیدا کردن کلید می‌گردند ممکن است از قبل آن را داشته باشند. راه‌حل واقعی باطل کردن کلید است؛ پاک‌سازی تاریخچه فقط جلوی پخش بیشترش را می‌گیرد.",
    "rescue.committed-a-secret.warning":
        "اول کلید را باطل کنید یا رمز عبور را عوض کنید. وقتی push شد، آن را عمومی فرض کنید، حتی بعد از پاک کردن تاریخچه.",
    "rescue.committed-a-secret.terms":
        "رمز عبور, پسورد, کلید api, توکن, اطلاعات محرمانه, فایل env, لو رفتن کلید, نشت پسورد, حذف از تاریخچه, secret",
    "rescue.committed-a-secret.local.1":
        "اگر کوچک‌ترین احتمالی هست که رمز یا کلید از کامپیوترتان بیرون رفته باشد، در هر صورت آن را باطل کنید یا عوضش کنید.",
    "rescue.committed-a-secret.local.2": "فایل را از Git بیرون می‌آورد، اما روی دیسکتان نگه می‌دارد.",
    "rescue.committed-a-secret.local.3":
        "فایل را در یک خط جداگانه به `.gitignore` اضافه می‌کند تا Git از این به بعد آن را نادیده بگیرد.",
    "rescue.committed-a-secret.local.4": "قانون تازهٔ ignore را stage کنید.",
    "rescue.committed-a-secret.local.5":
        "آخرین کامیت را بدون آن فایل بازنویسی می‌کند. فقط وقتی کافی است که فایل با همان کامیت وارد شده باشد: `git log --oneline -- .env` باید دقیقاً یک کامیت نشان دهد، همان کامیتی که `git log --oneline -1` نشان می‌دهد.",
    "rescue.committed-a-secret.pushed.1":
        "همین حالا کلید را باطل کنید و یک کلید جدید بسازید. ربات‌ها ظرف چند دقیقه مخزن‌های عمومی را برای پیدا کردن کلید می‌گردند.",
    "rescue.committed-a-secret.pushed.2":
        "ابزار filter-repo فقط روی یک کلون تازه کار می‌کند، پس یکی بسازید. پوشهٔ فعلی‌تان به‌عنوان پشتیبان دست‌نخورده می‌ماند.",
    "rescue.committed-a-secret.pushed.3": "از اینجا به بعد در کلون تازه کار کنید.",
    "rescue.committed-a-secret.pushed.4":
        "فایل را از همهٔ کامیت‌ها حذف می‌کند. `git filter-repo` ابزاری جداگانه است (`pip install git-filter-repo`). این ابزار remote به نام `origin` را عمداً حذف می‌کند.",
    "rescue.committed-a-secret.pushed.5": "مخزن راه‌دور را دوباره وصل کنید.",
    "rescue.committed-a-secret.pushed.6":
        "همهٔ شاخه‌های مخزن راه‌دور را با تاریخچهٔ پاک‌شده بازنویسی می‌کند. برای شاخه‌های محافظت‌شده، یک ادمین باید اجازهٔ این کار را بدهد.",
    "rescue.committed-a-secret.pushed.7": "همین کار برای تگ‌ها.",
    "rescue.committed-a-secret.pushed.8":
        "همهٔ اعضای تیم دوباره clone می‌کنند، وگرنه یک کلون قدیمی فایل را برمی‌گرداند. فایل `.env` خود را در کلون جدید کپی کنید و آن را به `.gitignore` اضافه کنید.",

    "rescue.committed-ignored-file.phrase": "فایلی را کامیت کردم که باید نادیده گرفته می‌شد",
    "rescue.committed-ignored-file.summary":
        "پوشهٔ `node_modules`، خروجی build یا لاگ‌ها سر از Git درآورده‌اند. ردیابی‌شان را متوقف کنید، بی‌آنکه از دیسکتان پاک شوند.",
    "rescue.committed-ignored-file.why":
        "فایل `.gitignore` فقط جلوی ردیابی شدن فایل‌های جدید را می‌گیرد. فایلی که Git از قبل ردیابی می‌کند، با قانون ignore یا بدون آن، ردیابی‌شده می‌ماند. `git rm --cached` آن را از Git حذف می‌کند اما نه از دیسک شما، و قانون ignore از آن به بعد بیرون نگهش می‌دارد. کامیت‌های قدیمی‌تر هنوز آن را دارند، که برای خروجی build اشکالی ندارد. اما برای اطلاعات محرمانه اشکال دارد: راهنمای مربوط به رمزهای کامیت‌شده را ببینید.",
    "rescue.committed-ignored-file.terms":
        "node_modules, پوشه build, dist, gitignore کار نمی‌کند, گیت ایگنور, حذف از ردیابی, untrack, فایل‌های حجیم, نادیده گرفتن فایل",
    "rescue.committed-ignored-file.default.1": "پوشه را در یک خط جداگانه به `.gitignore` اضافه می‌کند.",
    "rescue.committed-ignored-file.default.2": "ردیابی آن را متوقف می‌کند. فایل‌ها روی دیسکتان می‌مانند.",
    "rescue.committed-ignored-file.default.3": "قانون تازهٔ ignore را stage کنید، وگرنه جزو این اصلاح نمی‌شود.",
    "rescue.committed-ignored-file.default.4":
        "حذف را کامیت کنید. حواستان باشد: وقتی هم‌تیمی‌ها این را pull کنند، Git پوشه را روی کامپیوتر آن‌ها هم پاک می‌کند و باید دوباره `npm install` را اجرا کنند.",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "می‌خواهم آخرین کامیتم را لغو کنم ولی تغییراتش بماند",
    "rescue.undo-last-commit.summary":
        "آخرین کامیت را پس بگیرید و همهٔ تغییراتش را نگه دارید تا اصلاحشان کنید و دوباره کامیت کنید.",
    "rescue.undo-last-commit.why":
        "دستور `reset --soft` فقط شاخه را یک کامیت عقب می‌برد. فایل‌ها و ناحیهٔ staging دقیقاً همان‌طور که بودند می‌مانند، پس تغییرات آن کامیت حالا دوباره stage شده‌اند. وقتی کامیتی push شد، عقب بردن شاخه زیر پای همهٔ کسانی را که آن را دارند خالی می‌کند. در عوض `revert` یک کامیت جدید اضافه می‌کند که آن را خنثی می‌کند، و `cherry-pick --no-commit` تغییرات را به فضای کاری‌تان برمی‌گرداند تا رویشان کار را ادامه دهید.",
    "rescue.undo-last-commit.terms":
        "لغو کامیت, برگرداندن کامیت, پس گرفتن کامیت, نگه داشتن تغییرات, uncommit, soft reset, ریست سافت, undo commit",
    "rescue.undo-last-commit.local.1":
        "کامیت از شاخه برداشته شده و همهٔ تغییراتش دوباره stage شده‌اند. ویرایش کنید و هر وقت آماده بودید کامیت کنید.",
    "rescue.undo-last-commit.pushed.1":
        "کامیتی اضافه می‌کند که آخرین کامیت را خنثی می‌کند، بی‌آنکه چیزی از آنچه تیمتان دارد بازنویسی شود.",
    "rescue.undo-last-commit.pushed.2": "خنثی‌سازی را با بقیه به اشتراک بگذارید.",
    "rescue.undo-last-commit.pushed.3":
        "هش کامیتی را که revert کردید بگذارید: تغییراتش به‌صورت کار stage‌شده برمی‌گردند تا بتوانید ادامه دهید.",

    "rescue.throw-away-last-commit.phrase": "می‌خواهم آخرین کامیتم را کاملاً دور بریزم",
    "rescue.throw-away-last-commit.summary":
        "آخرین کامیت و تغییراتش را پاک کنید، یا اگر push کرده‌اید، آن را با یک کامیت جدید خنثی کنید.",
    "rescue.throw-away-last-commit.why":
        "دستور `reset --hard` شاخه را عقب می‌برد و همهٔ فایل‌های ردیابی‌شده را مطابق آن بازنشانی می‌کند. کامیت فوراً از بین نمی‌رود: اگر نظرتان عوض شد، `git reflog` تا مدتی هنوز می‌تواند پیدایش کند. اما ماجرای ویرایش‌های کامیت‌نشده در فایل‌های ردیابی‌شده فرق می‌کند: آن‌ها برای همیشه از دست می‌روند. به فایل‌های ردیابی‌نشده دست زده نمی‌شود. بعد از push، `revert` راه بی‌خطر است: کامیت در تاریخچه می‌ماند و یک کامیت جدید اثرش را خنثی می‌کند.",
    "rescue.throw-away-last-commit.terms":
        "حذف کامیت, پاک کردن کامیت, دور ریختن کامیت, برگشت به کامیت قبل, hard reset, ریست هارد, drop commit",
    "rescue.throw-away-last-commit.local.1":
        "آخرین کامیت را حذف می‌کند و همهٔ فایل‌های ردیابی‌شده را بازنشانی می‌کند. کامیت تا مدتی در `git reflog` پیدا می‌شود؛ تغییرات کامیت‌نشده نه.",
    "rescue.throw-away-last-commit.pushed.1":
        "کامیتی اضافه می‌کند که آخرین کامیت را خنثی می‌کند. تاریخچه دست‌نخورده می‌ماند.",
    "rescue.throw-away-last-commit.pushed.2": "خنثی‌سازی را با بقیه به اشتراک بگذارید.",

    "rescue.undo-pushed-commit.phrase": "کامیتی را push کردم که همه‌چیز را خراب کرد",
    "rescue.undo-pushed-commit.summary":
        "یک کامیت push‌شده را با `git revert` بی‌خطر خنثی کنید، بی‌آنکه تاریخچه‌ای را که تیمتان pull کرده بازنویسی کنید.",
    "rescue.undo-pushed-commit.why":
        "دستور `revert` چیزی را پاک نمی‌کند. یک کامیت جدید می‌سازد که دقیقاً برعکسِ کامیت خراب عمل می‌کند، پس همه به‌سادگی می‌توانند آن را pull کنند. به همین دلیل روش درست برای خنثی کردن هر چیزی است که از قبل به اشتراک گذاشته شده. می‌توانید هر کامیتی را revert کنید، نه فقط آخرین را. و اگر بعداً دوباره به آن تغییر نیاز داشتید، خودِ revert را revert کنید.",
    "rescue.undo-pushed-commit.terms":
        "خراب شدن production, رول‌بک, rollback, لغو push, برگرداندن کامیت پوش شده, دیپلوی خراب, ریورت, revert",
    "rescue.undo-pushed-commit.default.1": "کامیتی را که همه‌چیز را خراب کرد پیدا کنید و هش آن را کپی کنید.",
    "rescue.undo-pushed-commit.default.2":
        "کامیت جدیدی می‌سازد که دقیقاً همان یکی را خنثی می‌کند. اگر تعارض پیش آمد: فایل را درست کنید، آن را `git add` کنید و بعد `git revert --continue` را اجرا کنید. برای کامیت ادغام (merge commit)، `-m 1` را اضافه کنید.",
    "rescue.undo-pushed-commit.default.3": "اصلاح را بفرستید. یک push معمولی، بدون هیچ force.",

    "rescue.lost-commits-after-reset.phrase": "بعد از git reset --hard کامیت‌هایم را گم کردم",
    "rescue.lost-commits-after-reset.summary":
        "کامیت‌ها از بین نرفته‌اند. reflog هر جایی را که HEAD بوده به خاطر دارد، پس می‌توانید مستقیم به همان‌جا برگردید.",
    "rescue.lost-commits-after-reset.why":
        "یک کامیت فقط وقتی واقعاً پاک می‌شود که دیگر چیزی به آن اشاره نکند و Git پاک‌سازی کند، که هفته‌ها طول می‌کشد. تا آن موقع reflog، دفترچهٔ خاطرات Git از جاهایی که HEAD بوده، هنوز آن را فهرست می‌کند. لحظهٔ پیش از reset را پیدا کنید و شاخه‌تان را به آنجا برگردانید. درست بعد از reset اشتباه، `git reset --hard ORIG_HEAD` هم شما را به همان‌جا می‌برد. تغییرات کامیت‌نشده‌ای که `reset --hard` دور ریخت هیچ‌وقت وارد کامیتی نشده‌اند، پس reflog نمی‌تواند آن‌ها را برگرداند.",
    "rescue.lost-commits-after-reset.terms":
        "کامیت‌های گم شده, بازیابی کامیت, لغو reset, کامیت‌ها ناپدید شدند, کامیتم پرید, ریفلاگ, reflog, ریست هارد, undo reset",
    "rescue.lost-commits-after-reset.default.1":
        "هر جایی را که HEAD بوده فهرست می‌کند، جدیدترین در بالا. خطی را که درست زیر «reset: moving to HEAD~2» است پیدا کنید و هش آن را کپی کنید.",
    "rescue.lost-commits-after-reset.default.2":
        "شاخه‌تان را به همان‌جا برمی‌گرداند. اگر از reset به بعد کاری نکرده‌اید، `HEAD@{1}` هم به‌جای هش کار می‌کند.",

    "rescue.deleted-a-branch.phrase": "شاخه‌ای را پاک کردم که هنوز لازمش داشتم",
    "rescue.deleted-a-branch.summary":
        "پاک کردن شاخه فقط برچسب را پاک می‌کند. آن را دوباره روی آخرین کامیتش بگذارید تا همه‌چیز برگردد.",
    "rescue.deleted-a-branch.why":
        "شاخه فقط یک اسم برای یک کامیت است. دستور `git branch -D` اسم را حذف می‌کند، اما کامیت‌ها تا هفته‌ها در مخزن می‌مانند. Git حتی موقع پاک کردن شاخه، هش آخرین کامیت را چاپ کرد. اگر آن خط از صفحه بالا رفته، reflog آن را دارد. و اگر شاخه قبلاً push شده بود، `git switch feature/login` به‌سادگی آن را از روی مخزن راه‌دور دوباره می‌سازد.",
    "rescue.deleted-a-branch.terms":
        "شاخه پاک شده, برنچ حذف شد, برگرداندن شاخه, بازیابی شاخه, ریکاوری برنچ, لغو حذف, branch -D, delete branch",
    "rescue.deleted-a-branch.default.1":
        "فقط وقتی لازم است که هش از صفحه بالا رفته باشد. آخرین کامیت شاخه در خطی است که درست زیر «checkout: moving from feature/login to …» قرار دارد، نه در خود آن خط.",
    "rescue.deleted-a-branch.default.2":
        "شاخه را روی آن کامیت دوباره می‌سازد، با همان هشی که Git موقع پاک کردن شاخه چاپ کرد.",

    "rescue.discard-local-changes.phrase": "می‌خواهم تغییراتم در یک فایل را دور بریزم",
    "rescue.discard-local-changes.summary":
        "یک فایل را به همان حالتی که در آخرین کامیتتان بود برگردانید و از نو شروع کنید، برای یک فایل یا همهٔ آن‌ها.",
    "rescue.discard-local-changes.why":
        "دستور `git restore` فایل را از ناحیهٔ staging برمی‌گرداند، که با آخرین کامیت شما یکی است مگر اینکه چیزی stage کرده باشید. تغییر را stage کرده‌اید؟ در این صورت `git restore --staged --worktree index.html` تا خود آخرین کامیت برمی‌گردد. دستور `git restore .` همین کار را برای همهٔ فایل‌های ردیابی‌شده می‌کند. هیچ‌کدام از این‌ها به فایل‌های جدید و ردیابی‌نشده دست نمی‌زند: `git clean -nd` آن‌ها را فهرست می‌کند و `git clean -fd` پاکشان می‌کند.",
    "rescue.discard-local-changes.terms":
        "دور ریختن تغییرات, لغو تغییرات, برگرداندن فایل, ریست فایل, از نو شروع کردن, discard, restore, checkout فایل",
    "rescue.discard-local-changes.default.1":
        "ویرایش‌های stage‌نشدهٔ شما در این فایل را دور می‌ریزد. ویرایش‌هایی که هیچ‌وقت کامیت نشده‌اند راه برگشتی ندارند.",

    "rescue.staged-wrong-file.phrase": "یک فایل را اشتباهی stage کردم",
    "rescue.staged-wrong-file.summary": "یک فایل را از کامیت بعدی بیرون بیاورید، بی‌آنکه به محتوایش دست بزنید.",
    "rescue.staged-wrong-file.why":
        "وقتی فایلی را stage می‌کنید، فقط آن را در فهرست کامیت بعدی می‌گذارید. گزینهٔ `restore --staged` آن را دوباره از این فهرست برمی‌دارد و به ویرایش‌هایتان کاری ندارد. در یک مخزن کاملاً تازه که هنوز هیچ کامیتی ندارد، به‌جایش از `git rm --cached secrets.txt` استفاده کنید، چون هنوز آخرین کامیتی وجود ندارد که بشود از آن بازیابی کرد.",
    "rescue.staged-wrong-file.terms":
        "آن‌استیج, unstage, خارج کردن از استیج, لغو git add, اشتباهی add کردم, ناحیه staging, ایندکس, index",
    "rescue.staged-wrong-file.default.1":
        "فایل را از stage بیرون می‌آورد. تغییراتتان در آن دقیقاً همان‌طور که هستند می‌مانند.",

    "rescue.deleted-a-file.phrase": "یک فایل را اشتباهی پاک کردم",
    "rescue.deleted-a-file.summary":
        "یک فایل پاک‌شده را از Git برگردانید، چه یک دقیقه پیش پاکش کرده باشید چه در کامیتی در هفتهٔ گذشته.",
    "rescue.deleted-a-file.why":
        "اگر فایلی حتی یک بار کامیت شده باشد، Git هنوز همهٔ نسخه‌های کامیت‌شدهٔ آن را دارد. اگر حذف هنوز کامیت نشده، فایل را از آخرین کامیتتان برگردانید. اگر کامیت شده، کامیتی را که آن را حذف کرد پیدا کنید و نسخهٔ پیش از همان کامیت را بردارید: `~1` یعنی یک کامیت قبل‌تر. فایلی که هیچ‌وقت کامیت نشده هرگز در Git نبوده، پس Git نمی‌تواند آن را برگرداند.",
    "rescue.deleted-a-file.terms":
        "فایل پاک شده, فایلم پرید, بازیابی فایل, برگرداندن فایل, ریستور فایل, حذف تصادفی, rm اشتباهی, restore",
    "rescue.deleted-a-file.uncommitted.label": "هنوز کامیت نشده",
    "rescue.deleted-a-file.uncommitted.1":
        "فایل را از آخرین کامیتتان برمی‌گرداند، چه آن را با `rm` پاک کرده باشید چه با `git rm`.",
    "rescue.deleted-a-file.committed.label": "حذف هم کامیت شده",
    "rescue.deleted-a-file.committed.1":
        "جدیدترین خط همان کامیتی است که فایل را حذف کرد. `--` را نگه دارید: فایل دیگر وجود ندارد، پس Git باید بداند که این یک مسیر است.",
    "rescue.deleted-a-file.committed.2": "فایل را به همان شکلی که یک کامیت پیش از حذف بود برمی‌گرداند.",
    "rescue.deleted-a-file.committed.3": "دوباره آن را stage کنید.",
    "rescue.deleted-a-file.committed.4": "و آن را دوباره در تاریخچه کامیت کنید.",

    "rescue.merged-wrong-branch.phrase": "شاخهٔ اشتباه را merge کردم",
    "rescue.merged-wrong-branch.summary": "ادغامی را که قصدش را نداشتید لغو کنید، چه پیش از push چه بعد از آن.",
    "rescue.merged-wrong-branch.why":
        "Git پیش از هر ادغام، جایی را که شاخه‌تان بود با نام `ORIG_HEAD` ذخیره می‌کند، پس با reset به آن، ادغام یک‌جا لغو می‌شود. این کار را فوراً انجام دهید: reset، rebase یا pull بعدی `ORIG_HEAD` را بازنویسی می‌کند. بعد از push، به‌جای آن کامیت ادغام را revert کنید. فقط یک نکته: Git از آن به بعد آن شاخه را ادغام‌شده حساب می‌کند، پس اگر بعداً واقعاً خواستید واردش کنید، اول خودِ revert را revert کنید.",
    "rescue.merged-wrong-branch.terms":
        "لغو merge, لغو ادغام, مرج اشتباه, ادغام اشتباه, ادغام تصادفی, revert merge, merge commit, ORIG_HEAD",
    "rescue.merged-wrong-branch.local.1":
        "شاخه‌تان را به جایی که پیش از ادغام بود برمی‌گرداند. تغییرات کامیت‌نشده در فایل‌های ردیابی‌شده را هم بازنشانی می‌کند.",
    "rescue.merged-wrong-branch.pushed.1":
        "در اینجا `a1b2c3d` همان کامیت ادغام است. گزینهٔ `-m 1` می‌گوید کدام طرف نگه داشته شود: شاخه‌ای که در آن ادغام کردید.",
    "rescue.merged-wrong-branch.pushed.2": "خنثی‌سازی را با بقیه به اشتراک بگذارید.",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "با تعارض ادغام (merge conflict) روبه‌رو شدم",
    "rescue.merge-conflict.summary":
        "هر دو شاخه خط‌های یکسانی را تغییر داده‌اند و Git می‌خواهد شما تصمیم بگیرید. در چهار قدم حلش کنید، یا از ادغام منصرف شوید.",
    "rescue.merge-conflict.why":
        "Git هر چه را بتواند خودش ادغام می‌کند. فقط جایی که هر دو طرف خط‌های یکسانی را تغییر داده‌اند متوقف می‌شود و هر دو نسخه را بین `<<<<<<<`، `=======` و `>>>>>>>` در فایل می‌نویسد. شما انتخاب می‌کنید چه بماند، `git add` به Git می‌گوید تکلیف فایل روشن شده، و کامیت ادغام را کامل می‌کند. در این مدت چیزی از دست نمی‌رود و `git merge --abort` هر لحظه شما را به نقطهٔ شروع برمی‌گرداند.",
    "rescue.merge-conflict.terms":
        "کانفلیکت, تعارض, مرج کانفلیکت, نشانگرهای تعارض, حل تعارض, both modified, merge failed, لغو merge, conflict",
    "rescue.merge-conflict.resolve.label": "حلش می‌کنم",
    "rescue.merge-conflict.resolve.1": "فایل‌های دارای تعارض را زیر «both modified» فهرست می‌کند.",
    "rescue.merge-conflict.resolve.2":
        "تک‌تک این فایل‌ها را باز کنید. بین `<<<<<<<` و `>>>>>>>` هر دو نسخه را می‌بینید: آنچه را باید بماند نگه دارید و سه خط نشانگر را پاک کنید.",
    "rescue.merge-conflict.resolve.3": "فایل را حل‌شده علامت می‌زند. برای هر فایل دارای تعارض تکرار کنید.",
    "rescue.merge-conflict.resolve.4": "ادغام را با پیام آمادهٔ Git کامل می‌کند، بدون باز کردن ویرایشگر.",
    "rescue.merge-conflict.abort.label": "منصرف شدم",
    "rescue.merge-conflict.abort.1":
        "ادغام را لغو می‌کند و همه‌چیز را به حالت قبل برمی‌گرداند. بقیهٔ تغییرات کامیت‌نشده‌تان سالم می‌مانند.",

    "rescue.rebase-conflict.phrase": "وسط یک rebase با تعارض گیر کرده‌ام",
    "rescue.rebase-conflict.summary": "یک rebase به‌خاطر تعارض نیمه‌کاره متوقف شد. تمامش کنید، یا به حالت قبل برگردید.",
    "rescue.rebase-conflict.why":
        "در rebase، کامیت‌های شما یکی‌یکی روی شاخهٔ دیگری دوباره اجرا می‌شوند و Git روی هر کامیتی که تعارض داشته باشد مکث می‌کند. برای همین ممکن است لازم شود بیش از یک بار حل کنید، add کنید و ادامه دهید. حواستان باشد: در rebase جای دو طرف نسبت به merge برعکس است. طرف `HEAD` شاخه‌ای است که دارید روی آن rebase می‌کنید، و تغییر خودتان طرف دیگر است. تا وقتی آخرین کامیت هم اعمال نشده، `git rebase --abort` همیشه در دسترس است.",
    "rescue.rebase-conflict.terms":
        "گیر کردن در rebase, ریبیس, تعارض ریبیس, ادامه rebase, لغو rebase, could not apply, rebase conflict, rebase --continue",
    "rescue.rebase-conflict.resolve.label": "حلش می‌کنم",
    "rescue.rebase-conflict.resolve.1":
        "فایل‌های دارای تعارض را درست کنید. دقت کنید: در rebase، طرف `HEAD` شاخه‌ای است که روی آن rebase می‌کنید، و کامیت شما طرف دیگر است.",
    "rescue.rebase-conflict.resolve.2": "فایل را حل‌شده علامت می‌زند.",
    "rescue.rebase-conflict.resolve.3":
        "با کامیت‌های باقی‌مانده ادامه می‌دهد. اگر ویرایشگر برای پیام باز شد، ذخیره کنید و ببندید. برای هر کامیتی که تعارض دارد تکرار کنید.",
    "rescue.rebase-conflict.abort.label": "منصرف شدم",
    "rescue.rebase-conflict.abort.1": "شاخه‌تان دقیقاً به جایی که پیش از rebase بود برمی‌گردد.",

    "rescue.local-changes-would-be-overwritten.phrase": "به‌خاطر تغییرات محلی‌ام نمی‌توانم شاخه را عوض کنم",
    "rescue.local-changes-would-be-overwritten.summary":
        "اگر با عوض کردن شاخه کار کامیت‌نشده‌تان از دست برود، Git این کار را نمی‌کند. آن را کنار بگذارید، شاخه را عوض کنید و بعداً برش گردانید.",
    "rescue.local-changes-would-be-overwritten.why":
        "عوض کردن شاخه فایل‌های شما را بازنویسی می‌کند، و اگر این کار ویرایش‌هایی را از بین ببرد که هیچ جای دیگری وجود ندارند، Git از انجامش خودداری می‌کند. دستور `git stash` این ویرایش‌ها را به یک قفسه منتقل می‌کند و فضای کاری را تمیز باقی می‌گذارد. دستور `git stash` ساده فقط فایل‌های ردیابی‌شده را برمی‌دارد: اگر Git به‌جای آن از فایل‌های ردیابی‌نشده شکایت کرد، از `git stash -u` استفاده کنید. اگر stash را روی شاخهٔ دیگری pop کنید ممکن است تعارض پیش بیاید؛ در آن صورت Git آن stash را نگه می‌دارد، پس چیزی از دست نمی‌رود.",
    "rescue.local-changes-would-be-overwritten.terms":
        "نمی‌توانم شاخه عوض کنم, سوییچ نمی‌شود, استش, stash کردن, تغییرات کامیت نشده, خطای checkout, would be overwritten, switch branch error",
    "rescue.local-changes-would-be-overwritten.default.1":
        "تغییرات کامیت‌نشده‌تان را روی قفسه می‌گذارد. حالا فضای کاری تمیز است.",
    "rescue.local-changes-would-be-overwritten.default.2": "حالا عوض کردن شاخه انجام می‌شود.",
    "rescue.local-changes-would-be-overwritten.default.3": "بعداً، وقتی به شاخهٔ خودتان برگشتید …",
    "rescue.local-changes-would-be-overwritten.default.4": "… تغییرات را دوباره از قفسه بردارید.",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "در وضعیت «detached HEAD» هستم",
    "rescue.detached-head.summary":
        "HEAD به‌جای یک شاخه به یک کامیت اشاره می‌کند. کارهایتان را روی یک شاخهٔ جدید نگه دارید، یا خیلی ساده برگردید.",
    "rescue.detached-head.why":
        "معمولاً HEAD به یک شاخه اشاره می‌کند و هر کامیت جدید آن شاخه را جلو می‌برد. وقتی مستقیماً یک کامیت را checkout می‌کنید، HEAD به خود آن کامیت اشاره می‌کند: روی هیچ شاخه‌ای نیستید. می‌توانید اطراف را بگردید و حتی کامیت کنید، اما وقتی از آنجا بروید چیزی آن کامیت‌ها را نگه نمی‌دارد. ساختن یک شاخه به آن‌ها اسمی می‌دهد که نگهشان می‌دارد.",
    "rescue.detached-head.terms":
        "دیتچ, هد جدا, جدا شدن HEAD, روی هیچ شاخه‌ای نیستم, بدون شاخه, checkout کامیت, detached, HEAD detached at",
    "rescue.detached-head.keep.label": "کارهایم را نگه می‌دارم",
    "rescue.detached-head.keep.1":
        "درست همین‌جا که هستید یک شاخه می‌سازد. هر چه در حالت detached کامیت کرده‌اید حالا روی آن در امان است.",
    "rescue.detached-head.leave.label": "فقط برمی‌گردم",
    "rescue.detached-head.leave.1":
        "برگشت به main. Git دربارهٔ کامیت‌هایی که جا می‌گذارید هشدار می‌دهد و هششان را چاپ می‌کند، پس هنوز می‌توانید با `git branch <name> <hash>` نجاتشان دهید.",

    "rescue.branch-behind-main.phrase": "باید آخرین نسخهٔ main را به شاخهٔ feature خودم بیاورم",
    "rescue.branch-behind-main.summary":
        "تا شما کار می‌کردید، main جلو رفت. کامیت‌های جدیدش را با rebase یا merge به شاخه‌تان بیاورید.",
    "rescue.branch-behind-main.why":
        "در هر دو روش، شاخهٔ شما در نهایت همه‌چیزِ main را دارد. روش rebase کامیت‌های شما را روی جدیدترین main دوباره اجرا می‌کند؛ این کار تاریخچه‌ای صاف می‌دهد اما کامیت‌های جدید می‌سازد، پس شاخه‌ای که قبلاً push کرده‌اید به force push نیاز دارد. روش merge یک کامیت ادغام اضافه می‌کند و چیزی را بازنویسی نمی‌کند، و وقتی دیگران روی همان شاخه کار می‌کنند، انتخاب بی‌خطر همین است.",
    "rescue.branch-behind-main.terms":
        "به‌روزرسانی شاخه, آپدیت برنچ, همگام‌سازی با main, عقب‌تر از main, شاخه قدیمی شده, rebase روی main, merge کردن main, sync",
    "rescue.branch-behind-main.rebase.label": "با rebase",
    "rescue.branch-behind-main.rebase.1": "مطمئن شوید روی شاخهٔ feature خودتان هستید.",
    "rescue.branch-behind-main.rebase.2": "جدیدترین کامیت‌ها را از مخزن راه‌دور می‌گیرد، بدون تغییر فایل‌هایتان.",
    "rescue.branch-behind-main.rebase.3":
        "کامیت‌هایتان را روی آخرین نسخهٔ main دوباره اجرا می‌کند. تعارض دارید؟ راهنمای تعارض در rebase را ببینید.",
    "rescue.branch-behind-main.rebase.4":
        "فقط اگر شاخه را قبلاً push کرده بودید. اینجا به پیشنهاد Git برای pull توجه نکنید: نسخه‌های قدیمی را دوباره قاطی می‌کند. اگر در این فاصله هم‌تیمی‌تان چیزی روی این شاخه push کرده باشد، `--force-if-includes` باز هم جلوی push را می‌گیرد.",
    "rescue.branch-behind-main.merge.label": "با merge",
    "rescue.branch-behind-main.merge.1": "مطمئن شوید روی شاخهٔ feature خودتان هستید.",
    "rescue.branch-behind-main.merge.2": "جدیدترین کامیت‌ها را از مخزن راه‌دور می‌گیرد، بدون تغییر فایل‌هایتان.",
    "rescue.branch-behind-main.merge.3":
        "کامیت‌های جدید main را با یک کامیت ادغام وارد شاخه‌تان می‌کند. روی شاخه‌های مشترک بی‌خطر است.",

    "rescue.wrong-branch-name.phrase": "اسم شاخه‌ام را اشتباه گذاشتم",
    "rescue.wrong-branch-name.summary":
        "نام یک شاخه را به‌صورت محلی عوض کنید، و اگر آن را push کرده‌اید، روی مخزن راه‌دور هم.",
    "rescue.wrong-branch-name.why":
        "تغییر نام فقط برچسب را عوض می‌کند. کامیت‌ها و تاریخچه همان می‌مانند. روی مخزن راه‌دور چیزی به اسم تغییر نام وجود ندارد، پس نام جدید را push می‌کنید و نام قدیمی را حذف می‌کنید. گزینهٔ `-u` مهم است: بعد از تغییر نام، شاخه هنوز نام قدیمی روی مخزن راه‌دور را دنبال می‌کند، و `git push` ساده تا وقتی شاخه را به نام جدید وصل نکنید، از push خودداری می‌کند.",
    "rescue.wrong-branch-name.terms":
        "تغییر نام شاخه, اسم شاخه غلط, عوض کردن اسم برنچ, غلط تایپی در نام شاخه, ری‌نیم, rename branch, branch -m",
    "rescue.wrong-branch-name.local.1":
        "نام شاخه‌ای را که روی آن هستید عوض می‌کند. برای شاخه‌ای دیگر: `git branch -m old-name new-name`.",
    "rescue.wrong-branch-name.pushed.1": "اول نام آن را به‌صورت محلی عوض کنید.",
    "rescue.wrong-branch-name.pushed.2":
        "نام جدید را push می‌کند و آن را upstream قرار می‌دهد، تا `git push` ساده دوباره کار کند.",
    "rescue.wrong-branch-name.pushed.3":
        "نام قدیمی را از مخزن راه‌دور حذف می‌کند. در GitHub این کار pull requestهای باز آن شاخه را می‌بندد، پس اگر PR باز دارید، به‌جای این کار نام شاخه را در خود GitHub عوض کنید.",

    "rescue.tagged-wrong-commit.phrase": "روی کامیت اشتباه تگ گذاشتم",
    "rescue.tagged-wrong-commit.summary": "یک تگ را به کامیت درست منتقل کنید، هم به‌صورت محلی و هم روی مخزن راه‌دور.",
    "rescue.tagged-wrong-commit.why":
        'تگ‌ها قرار است سر جایشان بمانند، پس Git بی‌سروصدا هیچ تگی را جابه‌جا نمی‌کند. آن را حذف می‌کنید و دوباره می‌سازید. تگ قدیمی توضیح‌دار (annotated) و با پیام بود؟ آن را با `git tag -a v1.0 a1b2c3d -m "Release 1.0"` دوباره بسازید. هم‌تیمی‌هایی که تگ قدیمی را از قبل fetch کرده‌اند، تا وقتی `git fetch --tags --force` را اجرا نکنند همان را نگه می‌دارند.',
    "rescue.tagged-wrong-commit.terms":
        "جابجایی تگ, تگ اشتباه, حذف تگ, تگ ریلیز, برچسب نسخه, retag, move tag, tag already exists",
    "rescue.tagged-wrong-commit.local.1": "تگ را حذف می‌کند. Git چاپ می‌کند که به کدام کامیت اشاره می‌کرد.",
    "rescue.tagged-wrong-commit.local.2": "تگ را دوباره، این بار روی کامیت درست، می‌سازد.",
    "rescue.tagged-wrong-commit.pushed.1": "تگ را به‌صورت محلی حذف می‌کند.",
    "rescue.tagged-wrong-commit.pushed.2": "آن را دوباره روی کامیت درست می‌سازد.",
    "rescue.tagged-wrong-commit.pushed.3": "تگ قدیمی را از مخزن راه‌دور حذف می‌کند.",
    "rescue.tagged-wrong-commit.pushed.4": "تگ اصلاح‌شده را push می‌کند.",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "push من رد شد",
    "rescue.push-rejected.summary":
        "کسی پیش از شما push کرده. کامیت‌هایتان را روی کامیت‌های او بگذارید و دوباره push کنید، بدون force.",
    "rescue.push-rejected.why":
        "Git فقط وقتی push را می‌پذیرد که روی چیزی بنا شده باشد که مخزن راه‌دور از قبل دارد. کامیت‌های جدید یک هم‌تیمی در شاخهٔ شما نیستند، پس push شما آن‌ها را پاک می‌کرد، و Git اجازه نمی‌دهد. دستور `pull --rebase` کامیت‌های او را می‌گیرد و کامیت‌های شما را رویشان دوباره اجرا می‌کند؛ بعد از آن push شما یک قدم سادهٔ رو به جلوست. تغییرات کامیت‌نشده دارید؟ `--autostash` را اضافه کنید.",
    "rescue.push-rejected.warning":
        "پیام non-fast-forward را درست بعد از amend یا rebase کردن کامیت‌هایی دیدید که قبلاً push کرده بودید؟ در این صورت pull کردن بازنویسی شما را خنثی می‌کند. به‌جای آن روی شاخهٔ خودتان از `git push --force-with-lease` استفاده کنید.",
    "rescue.push-rejected.terms":
        "push رد شد, پوش نمی‌شود, نمی‌توانم push کنم, عقب‌تر از ریموت, rejected, failed to push, fetch first, non-fast-forward",
    "rescue.push-rejected.default.1":
        "کامیت‌های هم‌تیمی‌هایتان را می‌گیرد و کامیت‌های شما را رویشان می‌گذارد. تعارض پیش آمد؟ مثل تعارض‌های rebase حلشان کنید.",
    "rescue.push-rejected.default.2": "حالا push انجام می‌شود.",

    "rescue.no-upstream-branch.phrase": "نمی‌توانم push کنم: «has no upstream branch»",
    "rescue.no-upstream-branch.summary":
        "شاخهٔ جدیدتان هنوز روی مخزن راه‌دور وجود ندارد. یک push با -u آن را می‌سازد و این دو را به هم وصل می‌کند.",
    "rescue.no-upstream-branch.why":
        "یک شاخهٔ محلی جدید هیچ همتایی روی مخزن راه‌دور ندارد، پس `git push` ساده نمی‌داند کجا برود. گزینهٔ `-u` (کوتاه‌شدهٔ `--set-upstream`) شاخه را push می‌کند و این جفت را به خاطر می‌سپارد، و از آن به بعد push و pull بدون آرگومان کار می‌کنند. از Git 2.37 به بعد می‌توانید این کار را خودکار کنید: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms":
        "آپستریم, upstream, set upstream, اولین push, پوش شاخه جدید, شاخه ردیاب, tracking branch, no upstream",
    "rescue.no-upstream-branch.default.1":
        "شاخه را push می‌کند و `origin/feature/login` را upstream آن قرار می‌دهد. از این به بعد `git push` و `git pull` ساده بی‌دردسر کار می‌کنند.",

    "rescue.pull-divergent-branches.phrase": "نمی‌توانم pull کنم: «You have divergent branches»",
    "rescue.pull-divergent-branches.summary":
        "هم شما و هم مخزن راه‌دور کامیت‌های جدید دارید و Git می‌خواهد بداند چطور آن‌ها را ترکیب کند. یک بار انتخاب کنید و دیگر این پیام را نمی‌بینید.",
    "rescue.pull-divergent-branches.why":
        "وقتی هر دو طرف جلو رفته‌اند، pull می‌تواند آن‌ها را merge کند یا کامیت‌های شما را رویشان دوباره اجرا کند. نسخه‌های جدید Git دیگر بی‌صدا یکی را انتخاب نمی‌کنند و به‌جایش از شما می‌پرسند. با rebase تاریخچه یک خط صاف می‌ماند؛ با merge هر کامیت دقیقاً همان‌طور که بود می‌ماند. هر دو خوب‌اند؛ مهم این است که آگاهانه انتخاب کنید.",
    "rescue.pull-divergent-branches.terms":
        "شاخه‌های واگرا, پول نمی‌شود, نمی‌توانم pull کنم, divergent branches, reconcile, pull rebase, pull merge, fast-forward only, pull.rebase",
    "rescue.pull-divergent-branches.default.1":
        "کامیت‌های محلی‌تان را روی کامیت‌های مخزن راه‌دور دوباره اجرا می‌کند: تاریخچه‌ای صاف، بدون کامیت ادغام.",
    "rescue.pull-divergent-branches.default.2":
        "اختیاری: آن را پیش‌فرض کنید تا دیگر هرگز این پیام را نبینید. merge را ترجیح می‌دهید؟ به‌جای `true` از `false` استفاده کنید.",

    "rescue.unrelated-histories.phrase": "با خطای «refusing to merge unrelated histories» روبه‌رو شدم",
    "rescue.unrelated-histories.summary":
        "مخزن محلی شما و مخزن راه‌دور جداگانه شروع شده‌اند، معمولاً با یک README که در GitHub ساخته شده. یک بار آن‌ها را به هم وصل کنید.",
    "rescue.unrelated-histories.why":
        "این دو تاریخچه هیچ کامیت مشترکی ندارند، پس Git به‌طور پیش‌فرض از ادغامشان خودداری می‌کند تا شما را از ترکیب اشتباهی دو پروژهٔ بی‌ربط حفظ کند. وقتی واقعاً پروژه یکی است، این گزینه اجازهٔ ادغام را یک بار می‌دهد. اگر هر دو طرف فایلی با نام یکسان داشته باشند، مثل README.md، آن تعارض را مثل هر تعارض دیگری حل کنید.",
    "rescue.unrelated-histories.terms":
        "تاریخچه‌های نامرتبط, مخزن جدید, ریپو جدید در گیت‌هاب, اولین push, ریدمی, readme, unrelated histories, allow-unrelated-histories",
    "rescue.unrelated-histories.default.1":
        "تاریخچهٔ مخزن راه‌دور را، که اغلب فقط یک README است، با تاریخچهٔ شما ادغام می‌کند. گزینهٔ `--no-rebase` باعث می‌شود این کار، صرف‌نظر از تنظیمات pull، یک merge باشد.",
    "rescue.unrelated-histories.default.2": "تاریخچهٔ ترکیب‌شده را push می‌کند و main را به origin/main وصل می‌کند.",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "نمی‌دانم کدام کامیت برنامه را خراب کرد",
    "rescue.find-breaking-commit.summary":
        "بگذارید Git با جست‌وجوی دودویی کامیت مقصر را پیدا کند: فقط چند تست، حتی میان صدها کامیت.",
    "rescue.find-breaking-commit.why":
        "دستور bisect با هر جواب، بازهٔ مشکوک را نصف می‌کند. بین یک کامیت سالم و یک کامیت خراب که ۱۰۰ کامیت با هم فاصله دارند، حدود هفت بار تست می‌کنید. با هر تستی که بتوانید اجرا کنید کار می‌کند، مثلاً باز کردن برنامه یا اجرای یک اسکریپت. `git bisect run npm test` حتی تست کردن را هم برایتان انجام می‌دهد.",
    "rescue.find-breaking-commit.terms":
        "کدام کامیت خراب کرد, باگ از کجا آمد, رگرسیون, پیدا کردن باگ, جست‌وجوی دودویی, بایسکت, bisect, اولین کامیت خراب",
    "rescue.find-breaking-commit.default.1": "جست‌وجو را شروع می‌کند.",
    "rescue.find-breaking-commit.default.2": "کامیتی که روی آن هستید خراب است.",
    "rescue.find-breaking-commit.default.3": "این یکی هنوز کار می‌کرد. Git کامیتی را در میانهٔ این دو checkout می‌کند.",
    "rescue.find-breaking-commit.default.4":
        "برنامه را تست کنید، بعد با `git bisect good` یا `git bisect bad` جواب دهید. آن‌قدر تکرار کنید تا Git اولین کامیت خراب را اعلام کند.",
    "rescue.find-breaking-commit.default.5": "جست‌وجو را تمام می‌کند و شما را به نقطهٔ شروع برمی‌گرداند.",

    "rescue.who-changed-this-line.phrase": "باید بفهمم چه کسی این خط را تغییر داد و چرا",
    "rescue.who-changed-this-line.summary":
        "کامیتِ پشت هر خط کد را پیدا کنید، همراه با نویسنده، تاریخ و دلیلی که آن خط نوشته شد.",
    "rescue.who-changed-this-line.why":
        "دستور blame کنار هر خط، کامیتی را که آخرین بار به آن دست زده نشان می‌دهد. پیام و diff آن کامیت معمولاً دلیلش را می‌گوید. برای دنبال کردن یک خط در همهٔ تغییراتش، نه فقط آخرین تغییر، از `git log -L 10,20:index.html` استفاده کنید. و گزینهٔ `-w` باعث می‌شود blame کامیت‌هایی را که فقط فاصله‌های خالی (whitespace) را تغییر داده‌اند نادیده بگیرد.",
    "rescue.who-changed-this-line.terms":
        "بلیم, blame, چه کسی این را نوشت, کی این کد را تغییر داد, نویسنده خط, تاریخچه خط, annotate, git log -L",
    "rescue.who-changed-this-line.default.1": "کامیت، نویسنده و تاریخ را برای خط‌های ۱۰ تا ۲۰ نشان می‌دهد.",
    "rescue.who-changed-this-line.default.2":
        "پیام و diff کامل آن کامیت را نشان می‌دهد. اگر blame یک `^` در ابتدای هش چاپ کرد، آن را حذف کنید.",
};

export default rescue;
