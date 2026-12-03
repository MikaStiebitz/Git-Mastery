const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "پوش رد شد",
    "sim.pushRejected.teaser": "GitHub پوشم رو رد کرد، منم فقط می‌خوام برم خونه. یه دونه کامیته! 😩",

    "sim.pushRejected.intro1":
        "سلام، یه لحظه وقت داری؟ rate limiting برای `/login` رو تموم کردم. یه کامیته، بعدش دیگه رفتم خونه.",
    "sim.pushRejected.intro2":
        "ولی `git push` نمی‌ره، یه چیزی درباره‌ی «fetch first» می‌گه. Aylin امروز صبح روی main پوش کرده، به خاطر اونه؟",
    "sim.pushRejected.intro3":
        "می‌تونی کامیتم رو برسونی روی main؟ فقط تو رو خدا فورس پوش نه. این تنها قانونیه که Jonas سرش شوخی نداره 😅",

    "sim.pushRejected.q.rules": "اینجا برای main قانون خاصی دارین؟",
    "sim.pushRejected.a.rules":
        "کارای کوچیک مستقیم می‌رن روی main، بدون پول ریکوئست. Jonas می‌خواد main یه خط صاف باشه، پس تا جایی که بشه مرج کامیت نمی‌زنیم. و هیچ‌وقت روی main فورس پوش نکن: همه ازش پول می‌کنن.",
    "sim.pushRejected.q.pr": "این باید از طریق پول ریکوئست بره؟",
    "sim.pushRejected.a.pr":
        "نه، توی lumo-api نه. تغییرای کوچیک مستقیم می‌رن روی main، مشکلی نیست. یه برنچ جدا فقط همون‌جا می‌مونه و خاک می‌خوره.",
    "sim.pushRejected.q.aylin": "Aylin چی پوش کرده؟",
    "sim.pushRejected.a.aylin":
        "چیزای مربوط به پرداخت، امروز صبح توی کانال گذاشتش. هیچ ربطی به لاگین نداره، پس نباید با تغییر من تداخل داشته باشه.",

    "sim.pushRejected.hint1":
        "Git گفت «fetch first». پس GitHub کامیت‌هایی داره که من هنوز ندارم. می‌شه اول اونا رو بیاریم، بدون این‌که کامیت خودم از دست بره؟",
    "sim.pushRejected.hint2":
        "کار `git pull` دقیقاً همینه: کامیت‌های GitHub رو می‌گیره و با مال من یکی می‌کنه. با `--rebase` کامیت من می‌ره روی اونا، به جای این‌که یه مرج کامیت ساخته بشه، همون‌طوری که Jonas دوست داره.",
    "sim.pushRejected.hint3":
        "الان main من هر چی GitHub داره رو داره، به‌علاوه‌ی کامیت من روش. پس برای GitHub یه fast-forward ساده‌ست: `git push`. اگه باز یکی زودتر پوش کرده بود، دوباره `git pull --rebase` و `git push`.",
    "sim.pushRejected.hint4":
        "کل کار: `git pull --rebase` (کامیت‌های GitHub میان، مال من می‌ره روشون)، بعد `git push`. باز رد شد؟ یعنی یکی این وسط پوش کرده: دوباره `git pull --rebase` و `git push`، هر چند بار که لازم شد. هیچ‌وقت `--force` روی main نزن.",

    "sim.pushRejected.goal.team": "پوش من هر چی تیم روی `main` گذاشته رو دقیقاً همون‌طوری که نوشتن نگه می‌داره",
    "sim.pushRejected.goal.pushed": "کد rate limiting من روی `main` توی GitHub هست",
    "sim.pushRejected.goal.synced": "`main` من دوباره با GitHub یکی شده و چیز اضافه‌ای نمونده",
    "sim.pushRejected.bonus": "Jonas می‌خواد `main` مرج کامیت نداشته باشه: یه خط صاف",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: یه هات‌فیکس سریع روی main پوش کردم، CORS جلوی صفحه‌ی چک‌اوت رو گرفته بود. ببخشید که پریدم وسط.",

    "sim.pushRejected.r.leaseSaved":
        "اِ، `--force-with-lease` قبول نکرد: GitHub کامیت‌هایی داره که ما هیچ‌وقت فچ نکردیم. چه خوب، یه `--force` معمولی همه‌شون رو پاک می‌کرد.",
    "sim.pushRejected.r.rejectedAgain": "باز؟! 😩 آها صبر کن، Jonas همین الان یه هات‌فیکس پوش کرده. معلومه دیگه.",
    "sim.pushRejected.r.malikGone": "صبر کن… rate limiting من کجا رفت؟! 😰 تو رو خدا بگو Git هنوز یه جایی نگهش داشته.",
    "sim.pushRejected.r.aylinUndone":
        "وایسا: چیزی که الان استیج شده، تغییرات پرداخت Aylin رو برمی‌گردونه. کامیت من نباید به فایل‌های اون دست بزنه!",
    "sim.pushRejected.r.forcedOk":
        "باشه، جواب داد، چون این دفعه چیزی بازنویسی نشد. ولی لطفاً به `--force` روی main عادت نکن. یه ثانیه دیرتر بود، کار یه نفر دیگه پریده بود.",
    "sim.pushRejected.r.mergeCommit":
        "هوم، یه مرج کامیت. Jonas از اینا روی main خوشش نمیاد… می‌شه بدونش انجامش بدیم؟ البته اجباری نیست.",
    "sim.pushRejected.r.malikBack": "اوف، برگشت. این‌جوری منو نترسون 😅",
    "sim.pushRejected.r.otherBranch":
        "یه برنچ جدا؟ توی lumo-api برای کارای کوچیک پول ریکوئست نمی‌زنیم. باید بره روی خود `main`.",
    "sim.pushRejected.r.fetchedAgain": "خوب شد که اول آخرین تغییرات رو از GitHub گرفتی. Jonas همین الان ازمون جلو زد.",
    "sim.pushRejected.r.config": "لطفاً به کانفیگ Git من دست نزن 😄 این دفعه دستی انجامش بدیم.",
    "sim.pushRejected.r.look": "به نظرم که عادیه: کامیت من روی چیزیه که دیروز پول کردم. پس مشکل GitHub چیه؟",

    "sim.pushRejected.f.aylinLost.line1": "صبر کن. کامیت‌های Aylin از main روی GitHub پریدن؟! 😱",
    "sim.pushRejected.f.aylinLost.line2": "همین که پول کنه می‌فهمه. Jonas هم قبل از اون می‌فهمه.",
    "sim.pushRejected.f.aylinLost.explanation":
        "فورس پوش برنچ روی GitHub رو با نسخه‌ی تو عوض می‌کنه و هر کامیتی که فقط GitHub داشت، همین‌طوری حذف می‌شه. اینجا اون کامیت‌ها تغییرات پرداخت Aylin بودن. هر کی الان پول کنه یه main بدون اونا می‌گیره، و هر کی از قبل داشتشون، می‌مونه با یه تاریخچه که دیگه با GitHub جور نیست. واسه همینه که تیم‌ها فورس پوش روی برنچ‌های مشترک رو ممنوع می‌کنن: اول تغییرات بقیه رو بیار (`git pull --rebase`)، بعد عادی پوش کن.",
    "sim.pushRejected.f.aylinLost.rescue":
        "هیچی برای همیشه از دست نرفته: دو تا کامیت Aylin هنوز روی لپ‌تاپ خودش هست. سریع به خودش و تیم خبر بده، قبل از این‌که کس دیگه‌ای پول کنه. بعد Aylin `git fetch`، `git rebase origin/main` و `git push` رو اجرا می‌کنه: کامیت‌هاش دوباره می‌رن روی main جدید، بدون یه فورس پوش دیگه. `git pull --rebase` نه: یادش می‌مونه که این کامیت‌ها قبلاً روی GitHub بودن، فکر می‌کنه عمداً حذف شدن و از لپ‌تاپ خودش هم پاکشون می‌کنه.",
    "sim.pushRejected.f.jonasLost.line1":
        "صبر کن. Jonas همین الان نوشت یه هات‌فیکس پوش کرده… حالا از روی main پریده؟! 😱",
    "sim.pushRejected.f.jonasLost.line2": "اون فیکس CORS برای چک‌اوت بود. چک‌اوت دوباره خراب شد.",
    "sim.pushRejected.f.jonasLost.explanation":
        "فورس پوش، `main` روی GitHub رو با نسخه‌ی تو عوض می‌کنه، مهم نیست اونجا چی باشه. Jonas چند ثانیه قبلش هات‌فیکسش رو پوش کرده بود، پس همین‌طوری حذف شد و چک‌اوت دوباره خراب شد. واسه همینه که هیچ‌کس روی برنچ مشترک فورس پوش نمی‌کنه: نمی‌تونی ببینی یه ثانیه پیش چی رسیده. یه پوش معمولی رد می‌شد و هات‌فیکس سالم می‌موند: بعدش یه بار دیگه پول می‌کنی و دوباره پوش می‌کنی.",
    "sim.pushRejected.f.jonasLost.rescue":
        "هات‌فیکس Jonas هنوز روی لپ‌تاپ خودش هست، پس برای همیشه از دست نرفته. سریع بهش خبر بده، قبل از این‌که کسی پول کنه. اون `git fetch`، `git rebase origin/main` و `git push` رو اجرا می‌کنه و فیکس دوباره برمی‌گرده روی main، بدون یه فورس پوش دیگه. `git pull --rebase` نه: یادش می‌مونه که هات‌فیکس قبلاً روی GitHub بوده، فکر می‌کنه عمداً حذف شده و از لپ‌تاپ خودش هم پاکش می‌کنه.",

    "sim.pushRejected.outro1": "رفت بالا! rate limiting الان روی main لایوه 🎉",
    "sim.pushRejected.outro2": "همه‌ی تغییرات Aylin و Jonas هم سر جاشه. مرسی، من دیگه رفتم خونه 👋",

    "sim.pushRejected.debrief.summary":
        "هیچی خراب نبود. Aylin دو تا کامیت روی main پوش کرده بود که Malik هنوز نداشتشون، و GitHub هر پوشی رو که باعث بشه کامیت‌هایی که از قبل داره حذف بشن، رد می‌کنه. آوردن کامیت‌های Aylin و گذاشتن کامیت Malik روی اونا، پوشش رو تبدیل کرد به یه fast-forward. بعد Jonas این وسط یه هات‌فیکس پوش کرد، پس یه بار دیگه همین اتفاق افتاد و همون راه‌حل یه بار دیگه جواب داد.",
    "sim.pushRejected.debrief.tip":
        "«Rejected, fetch first» یعنی یکی زودتر از تو پوش کرده، نه این‌که چیزی خراب شده. پول کن، بعد دوباره پوش کن، هر چند بار که لازم شد. `git pull --rebase` کامیت‌هات رو می‌ذاره بالای بقیه و main رو یه خط صاف نگه می‌داره؛ Git جدید وقتی برنچ‌ها از هم جدا شده باشن، حتی یه `git pull` ساده رو هم اجرا نمی‌کنه تا وقتی بین merge و rebase یکی رو انتخاب کنی. و هیچ‌وقت روی یه برنچ مشترک `--force` نزن: نمی‌تونی ببینی یه ثانیه پیش چی پوش شده.",
};

export default pushRejected;
