const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "کامیت مستقیم روی main",
    "sim.wrongBranch.teaser": "حواسم نبود مستقیم روی main کامیت کردم، حالا GitHub پوشم رو قبول نمی‌کنه 😅",

    "sim.wrongBranch.intro1": "سلام، یه دقیقه وقت داری؟ فکر کنم یه چیزی رو خراب کردم 😅",
    "sim.wrongBranch.intro2":
        "فیکسم واسه فرم خبرنامه تموم شده، دو تا کامیته. ولی وقتی پوش می‌کنم GitHub قبول نمی‌کنه. یه نگاه به ترمینال بنداز.",
    "sim.wrongBranch.intro3":
        "Jonas امروز صبح گفت اینجا هیچی مستقیم نمی‌ره روی main، همه‌چی باید از طریق یه برنچ و یه پول ریکوئست بره. می‌تونی دو تا کامیتم رو ببری روی `fix/newsletter-form` و اون برنچ رو پوش کنی؟",

    "sim.wrongBranch.q.pushed": "چیزی رفته روی GitHub؟",
    "sim.wrongBranch.a.pushed": "نه، پوش رد شد. پس اون دو تا کامیت فقط همین‌جا روی لپ‌تاپ منن.",
    "sim.wrongBranch.q.why": "چرا GitHub ردش می‌کنه؟",
    "sim.wrongBranch.a.why":
        "main ما محافظت‌شده‌ست: همه‌چی باید از طریق پول ریکوئست بیاد تو، که اول یکی ریویوش کنه. حتی Jonas هم نمی‌تونه مستقیم روی main پوش کنه.",
    "sim.wrongBranch.q.keep": "می‌خوای کامیت‌ها رو نگه داری؟",
    "sim.wrongBranch.a.keep": "آره، حتماً! ولیدیشن درست کار می‌کنه. فقط جاش روی main نیست.",

    "sim.wrongBranch.hint1":
        "یکی بهم گفته بود برنچ فقط یه برچسبه که روی یه کامیت چسبیده. می‌شه یه برچسب جدید بچسبونیم روی آخرین کامیتم؟ یه چیزی مثل `git branch fix/newsletter-form`.",
    "sim.wrongBranch.hint2":
        "کامیت‌هام الان روی برنچ امنن. main من باید دوباره دقیقاً مثل main روی GitHub بشه، و `origin/main` همون چیزیه که GitHub داره: وقتی روی main هستی، `git reset --hard origin/main`.",
    "sim.wrongBranch.hint3":
        "حالا فقط مونده برنچ بره بالا. بار اول Git باید بدونه برنچ مال کجاست: `git push -u origin fix/newsletter-form`. اون `-u` این رو برای دفعه‌های بعد یادش می‌مونه.",
    "sim.wrongBranch.hint4":
        "کل کار به ترتیب: `git branch fix/newsletter-form` (ذخیره)، `git reset --hard origin/main` (تمیز کردن main)، `git push -u origin fix/newsletter-form` (پوش).",

    "sim.wrongBranch.goal.branch": "دو تا کامیتم روی برنچی به اسم `fix/newsletter-form` هستن",
    "sim.wrongBranch.goal.main": "main من دوباره با GitHub یکیه و هیچی از کارای من روش نمونده",
    "sim.wrongBranch.goal.pushed": "برنچ روی GitHub هست، که بتونم پول ریکوئست رو باز کنم",
    "sim.wrongBranch.bonus": "کامیت‌هام هیچ‌وقت گم نمی‌شن، حتی برای یه لحظه",

    "sim.wrongBranch.r.lost1": "صبر کن… دو تا کامیتم کجا رفتن؟! 😰",
    "sim.wrongBranch.r.lost2": "تو رو خدا بگو از دست نرفتن.",
    "sim.wrongBranch.r.recovered": "اوف، برگشتن! چطوری پیداشون کردی؟",
    "sim.wrongBranch.r.pushMainAgain": "دیدی؟ منم دقیقاً همینو گرفتم. main هیچی رو مستقیم قبول نمی‌کنه.",
    "sim.wrongBranch.r.upstreamMismatch":
        "آها، چون این برنچ قبلاً main بوده، هنوز به `origin/main` وصله. Git می‌خواد بدونه حالا باید کجا بره.",
    "sim.wrongBranch.r.status":
        "«Your branch is ahead of 'origin/main' by 2 commits»: اینا همون دو تا کامیت منن دیگه، نه؟",
    "sim.wrongBranch.r.log": "آره، دو تای بالایی مال منن. بقیه‌ش مال تیمه.",
    "sim.wrongBranch.r.wrongName":
        "اِ، برنچ ساخته شد! ولی Jonas گفته اسم برنچ‌های فیکس اینجا همیشه با `fix/…` شروع می‌شه. می‌شه اسمش رو عوض کنی به `fix/newsletter-form`؟",
    "sim.wrongBranch.r.branchCreated": "آخ جون، برنچ ساخته شد! ولی main هنوز کامیت‌های منو داره، نه؟",
    "sim.wrongBranch.r.mainClean": "خب، main هم دوباره تمیز شد. حالا فقط مونده بره بالا؟",

    "sim.wrongBranch.outro1": "رفت بالا! همین الان پول ریکوئست رو باز می‌کنم.",
    "sim.wrongBranch.outro2": "مرسی، واقعاً روزمو نجات دادی 🙌",

    "sim.wrongBranch.debrief.summary":
        "دو تا کامیت Lena مشکلی نداشتن، فقط روی main لوکالش بودن، و GitHub روی main فقط از طریق پول ریکوئست چیزی قبول می‌کنه. برنچ فقط یه اشاره‌گر به یه کامیته، پس لازم نبود چیزی کپی بشه: یه برنچ جدید به کار Lena اشاره کرد، main برگشت به `origin/main` و برنچ رفت روی GitHub.",
    "sim.wrongBranch.debrief.tip":
        "اول ذخیره کن، بعد ریست کن. تا وقتی یه برنچ به کارت اشاره می‌کنه، `git reset --hard` نمی‌تونه گمش کنه. و اگه یه وقت گم شد، `git reflog` هر کامیتی رو که HEAD روش بوده یادشه.",
};

export default wrongBranch;
