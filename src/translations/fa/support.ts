/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "از GitMastery خوشت می‌آید؟",
    "support.nudge.body.early":
        "تا حالا {count} مرحله را حل کرده‌ای، بدون تبلیغ، بدون حساب کاربری و بدون پرداخت اجباری. دامنه، سرورها و توسعه هنوز پول و وقت می‌خواهند و یک توسعه‌دهنده تنها آن‌ها را به دوش می‌کشد. تنها چیزی که GitMastery را رایگان نگه می‌دارد حمایت مالی است.",
    "support.nudge.body.late":
        "{count} مرحله حل شد، عالی! برای اینکه GitMastery برای همه رایگان بماند، دامنه، سرورها و مرحله‌های تازه به پشتیبانی نیاز دارند. ماهی یک قهوه هم پروژه را سرپا نگه می‌دارد.",
    "support.nudge.later": "بعداً یادآوری کن",
    "support.nudge.already": "من قبلاً حمایت کرده‌ام",
    "support.nudge.note": "به یادگیری ادامه بده: چه حمایت کنی چه نکنی، همه‌چیز رایگان می‌ماند.",

    // The small ask under a solved level
    "support.card.title": "GitMastery فقط با حامیان رایگان می‌ماند",
    "support.card.body":
        "هزینهٔ دامنه، سرورها و مرحله‌های تازه فقط از راه حمایت مالی پرداخت می‌شود. ماهی یک قهوه کافی است.",
    "support.card.dismiss": "بستن",

    // What a supporter gets
    "support.perks.title": "هدیهٔ تشکر برای تو",
    "support.perks.note": "فقط ظاهری: همه یکسان یاد می‌گیرند و چیزی پشت حمایت مالی قفل نیست.",
    "support.perk.theme": "ترمینال باریستا، ظاهری ویژه برای ترمینال (در منوی پوستهٔ ترمینال)",
    "support.perk.command": "یک دستور مخفی ترمینال: `coffee`",
    "support.perk.badge": "یک قلب پر در نوار بالا و پایان یادآوری‌ها",

    // The code field
    "support.redeem.toggle": "کد حامی دارم",
    "support.redeem.label": "کد حامی",
    "support.redeem.submit": "ثبت کد",
    "support.redeem.checking": "در حال بررسی…",
    "support.redeem.hint": "کد را در پیام تشکر پس از حمایت مالی دریافت می‌کنی.",
    "support.redeem.error.invalid": "این کد درست نیست. آن را کامل و بدون فاصله در دو سر جای‌گذاری کن.",
    "support.redeem.error.unsupported":
        "این کد از نسخهٔ فعلی برنامه جدیدتر است. صفحه را دوباره بارگذاری کن و دوباره امتحان کن.",
    "support.redeem.error.storage": "مرورگرت به این صفحه اجازهٔ ذخیره‌کردن نمی‌دهد (حالت خصوصی؟).",

    // What a supporter sees in the dialog
    "support.thanks.title": "ممنون!",
    "support.thanks.title.named": "ممنون، {name}!",
    "support.thanks.lead": "تو GitMastery را برای همه رایگان نگه می‌داری. این‌ها مال توست:",
    "support.thanks.more": "می‌خواهی بیشتر کمک کنی؟",
    "support.thanks.forget": "خروج از حالت حامی در این دستگاه",

    // Elsewhere
    "support.theme.hint": "هدیهٔ تشکر برای حامیان",
    "support.badge.label": "حامی، ممنون!",
} as const;

export default support;
