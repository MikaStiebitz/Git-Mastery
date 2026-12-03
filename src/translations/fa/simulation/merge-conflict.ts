const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "کانفلیکت توی پول ریکوئست",
    "sim.mergeConflict.teaser": "پول ریکوئستم کانفلیکت داره و دموی مشتری هم نزدیکه. کمکم می‌کنی؟ 😬",

    "sim.mergeConflict.intro1": "سلام، یه لحظه وقت داری؟ دموی مشتری نزدیکه و PR بنرم مرج نمی‌شه 😬",
    "sim.mergeConflict.intro2":
        "GitHub می‌گه «This branch has conflicts that must be resolved». منم فچ کردم و `origin/main` رو توی برنچم مرج کردم، حالا Git می‌گه CONFLICT. یه نگاه به ترمینال بنداز.",
    "sim.mergeConflict.intro3":
        "وقتی من داشتم تیتر رو عوض می‌کردم، Tim روی main یه لینک کوپن به بنر اضافه کرد. من هر دوش رو لازم دارم. می‌تونی مرج رو تموم کنی و برنچم `feature/new-banner` رو دوباره بفرستی روی GitHub؟",

    "sim.mergeConflict.q.result": "آخرش بنر باید چه شکلی باشه؟",
    "sim.mergeConflict.a.result":
        "تیتر جدید من بالا، لینک کوپن Tim درست زیرش. مشتری می‌خواد توی دمو هر دوش رو ببینه. فقط اون «Welcome to Lumo» قدیمی باید بره.",
    "sim.mergeConflict.q.branch": "کس دیگه‌ای هم روی برنچت کار می‌کنه؟",
    "sim.mergeConflict.a.branch":
        "نه، `feature/new-banner` فقط مال منه. Tim و Jonas فقط پول ریکوئست رو ریویو می‌کنن. اگه لازمه چیزی رو روش بازنویسی کنی، راحت باش.",
    "sim.mergeConflict.q.main": "نمی‌شه همین‌طوری مستقیم بذاریمش روی main؟",
    "sim.mergeConflict.a.main":
        "نه، main محافظت‌شده‌ست. همه‌چی از طریق پول ریکوئست می‌ره تو، حتی واسه Jonas. GitHub فقط وقتی می‌ذاره مرج کنم که برنچم همه‌ی تغییرات main رو داشته باشه.",

    "sim.mergeConflict.hint1":
        "تغییرات Tim دوباره از برنچم بیرون رفتن. قبل از این‌که بتونیم چیزی رو حل کنیم، باید برگردن تو: `git merge origin/main` مرج رو دوباره شروع می‌کنه، کانفلیکتش هم باهاش.",
    "sim.mergeConflict.hint2":
        "Git نتونست بین دو تا خط کنار هم یکی رو انتخاب کنه، واسه همین هر دو نسخه رو نوشته توی `src/banner.js`، بین `<<<<<<<` و `>>>>>>>`. با `nano src/banner.js` بازش کن، تیتر من و لینک کوپن Tim رو نگه دار، و تیتر قدیمی و اون سه تا خط مارکر رو پاک کن.",
    "sim.mergeConflict.hint3":
        "فایل الان درسته، ولی Git هنوز اینو نمی‌دونه. `git add src/banner.js` کانفلیکت رو حل‌شده علامت می‌زنه، `git commit` (یا `git merge --continue`) مرج رو تموم می‌کنه، و `git push` پول ریکوئست رو آپدیت می‌کنه. اگه ریبیس کرده باشی، `git rebase --continue` و بعد `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "کل کار به ترتیب: `nano src/banner.js` (تیتر من و لینک Tim، بدون مارکر)، `git add src/banner.js`، `git merge --continue`، `git push`.",

    "sim.mergeConflict.goal.merged":
        "مرج تموم شده: برنچم آخرین نسخه‌ی main رو داره، با کامیت Tim، و همه‌ی کارای من هم توشه",
    "sim.mergeConflict.goal.banner":
        "بنر تیتر جدید من و لینک کوپن Tim رو داره، هیچ مارکر کانفلیکتی نمونده و چیز دیگه‌ای هم از دست نرفته",
    "sim.mergeConflict.goal.pushed": "برنچم روی GitHub هست، که پول ریکوئست بتونه مرج بشه",
    "sim.mergeConflict.bonus":
        "هیچ کامیتی که توش `<<<<<<<` باشه به GitHub نمی‌رسه. دفعه‌ی قبل سر از سایت لایو درآوردن 🙈",

    "sim.mergeConflict.r.markersCommitted1": "صبر کن، اون خط‌های `<<<<<<<` هنوز توی کامیتن! 😱",
    "sim.mergeConflict.r.markersCommitted2": "دفعه‌ی قبل سر از سایت لایو درآوردن. واقعاً نباید اونجا بمونن.",
    "sim.mergeConflict.r.couponLost": "هوم، حالا لینک کوپن پرید. من هر دوش رو لازم دارم، هم تیتر خودم هم لینک Tim!",
    "sim.mergeConflict.r.headlineLost":
        "صبر کن، حالا تیتر جدیدم پرید 😅 هر دوش رو لازم دارم، هم تیتر خودم هم لینک Tim.",
    "sim.mergeConflict.r.twoHeadlines":
        "مارکرها رفتن، عالیه. ولی الان دو تا تیتر داریم: اون «Welcome to Lumo» قدیمی باید بره.",
    "sim.mergeConflict.r.notMarked": "ولی فایل که درست شده… باید یه جوری به Git بگیم؟",
    "sim.mergeConflict.r.mergeUndone":
        "باشه، همه‌چی برگشت به قبل از مرج. ولی بدون مرج، توی دمو خبری از بنر جدید نیست 😅",
    "sim.mergeConflict.r.status":
        "«both modified»: یعنی من و Tim هر دومون `banner.js` رو تغییر دادیم. بقیه‌ش رو هم Git خودش مرج کرده؟",
    "sim.mergeConflict.r.pushMain":
        "main هیچی رو مستقیم قبول نمی‌کنه، محافظت‌شده‌ست. تغییرات من روی `feature/new-banner` می‌رن بالا، بقیه‌ش با پول ریکوئست.",
    "sim.mergeConflict.r.editor":
        "روی این لپ‌تاپ همچین چیزی راه ننداختیم. من فایل‌ها رو با `nano` یا توی تب «فایل‌ها» ادیت می‌کنم.",

    "sim.mergeConflict.outro1": "GitHub می‌گه «This branch has no conflicts with the base branch» ✅",
    "sim.mergeConflict.outro2": "همین الان مرج می‌کنم. تیتر و کوپن، هر دو توی دمو. مرسی، دمت گرم!",

    "sim.mergeConflict.debrief.summary":
        "وقتی Sofia داشت تیتر بنر رو روی برنچ خودش عوض می‌کرد، Tim روی main یه لینک کوپن اضافه کرد، درست توی خط زیرش. Git تغییراتی رو که جاهای مختلف هستن خودش مرج می‌کنه (استایل‌شیت و فیکس خبرنامه‌ی Lena بی‌سروصدا رد شدن)، ولی تغییرات روی خط‌های کنار هم یه آدم لازم دارن. هر دو تغییر موندن، `git add` کانفلیکت رو حل‌شده علامت زد، یه مرج کامیت کار رو تموم کرد و پوش، پول ریکوئست رو با main به‌روز کرد.",
    "sim.mergeConflict.debrief.note.resolve": "هر دو رو نگه دار، تیتر جدید و لینک کوپن، و مارکرهای کانفلیکت رو پاک کن",
    "sim.mergeConflict.debrief.tip":
        "کانفلیکت خطا نیست، Git داره ازت یه سؤال می‌پرسه: کدوم خط‌ها باید توی نتیجه باشن؟ هر دو طرف رو بخون، چیزی رو که هر دو نفر منظورشون بوده نگه دار و همه‌ی خط‌های مارکر رو پاک کن. قبل از `git add` یه بار دیگه فایل رو دنبال `<<<<<<<` بگرد: Git این رو برات چک نمی‌کنه.",
};

export default mergeConflict;
