// The living commit graph: explain card, canvas labels, action sheet and drag and drop.
// Sentences that explain a command live in graphExplain.ts, action labels in graphActions.ts.
const graph = {
    // Explain card
    "graph.panel.title": "چه اتفاقی افتاد؟",
    "graph.panel.empty":
        "یک فرمان اجرا کنید، یا HEAD یا نام یک شاخه را روی یک کامیت بکشید. گراف نشان می‌دهد چه چیزی تغییر کرد و چرا.",
    "graph.panel.beforeNote": "مخزن شما پیش از {command} این‌طور بود.",
    "graph.panel.before": "قبل",
    "graph.panel.after": "بعد",
    "graph.panel.viewLabel": "نمایش گراف پیش یا پس از فرمان",
    "graph.panel.replay": "پخش دوبارهٔ تغییر",
    "graph.panel.changes": "چه چیزی تغییر کرد",
    "graph.panel.moreChanges": "نمایش همهٔ تغییرات",
    "graph.panel.toggle": "حالت توضیح",

    // Change chips
    "graph.chip.copyOf": "کپی از",
    "graph.chip.unreachable": "دسترس‌ناپذیر",
    "graph.chip.staged": "استیج‌شده",
    "graph.chip.unstaged": "خارج از استیج",
    "graph.chip.worktree": "تغییریافته",
    "graph.chip.created": "جدید",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "تعارض",

    // Canvas (screen reader names)
    "graph.canvas.label": "گراف کامیت‌ها",
    "graph.canvas.commit": "کامیت {label}، {sha}: {message}",
    "graph.canvas.ghostCommit": "کامیت دسترس‌ناپذیر {label}، {sha}: {message}",
    "graph.canvas.headOn": "HEAD، روی شاخهٔ {branch}",
    "graph.canvas.headAt": "HEAD، جدا از شاخه روی {commit}",
    "graph.canvas.branch": "شاخهٔ {name}، روی {commit}",
    "graph.canvas.tag": "برچسب {name}، روی {commit}",
    "graph.canvas.remote": "شاخهٔ راه دور {name}، روی {commit}",
    "graph.canvas.wasHere": "{name} قبلاً اینجا بود",
    "graph.canvas.copyOf": "کپی {label}",
    "graph.canvas.new": "جدید",

    // The working directory node above HEAD: the next commit once something is staged
    "graph.draft.title": "کامیت بعدی",
    "graph.draft.detail.one": "1 فایل استیج‌شده",
    "graph.draft.detail.other": "{count} فایل استیج‌شده",
    "graph.work.title": "پوشهٔ کاری",
    "graph.work.detail.one": "1 فایل تغییر کرده، هنوز استیج نشده",
    "graph.work.detail.other": "{count} فایل تغییر کرده، هنوز استیج نشده",
    "graph.work.detailNew.one": "1 فایل جدید، هنوز استیج نشده",
    "graph.work.detailNew.other": "{count} فایل جدید، هنوز استیج نشده",
    "graph.work.alsoChanged.one": "و 1 فایل تغییریافتهٔ دیگر",
    "graph.work.alsoChanged.other": "و {count} فایل تغییریافتهٔ دیگر",
    "graph.work.conflicted.one": "1 فایل دارای تعارض",
    "graph.work.conflicted.other": "{count} فایل دارای تعارض",
    "graph.work.state.staged": "استیج‌شده",
    "graph.work.state.changed": "تغییریافته",
    "graph.work.state.new": "جدید",
    "graph.work.state.conflict": "تعارض",

    // What the working directory, HEAD and the empty graph offer (workActions.ts)
    "graph.work.init.label": "ساختن مخزن در اینجا",
    "graph.work.init.hint":
        "این پوشه را به یک مخزن Git تبدیل می‌کند. تاریخچهٔ آن خالی شروع می‌شود و منتظر اولین کامیت می‌ماند.",
    "graph.work.clone.label": "کلون کردن مخزن",
    "graph.work.clone.hint": "کل پروژه را همراه با تاریخچه‌اش در یک پوشهٔ جدید به نام {name} کپی می‌کند.",
    "graph.work.cd.label": "رفتن به {name}",
    "graph.work.cd.hint": "فرمان‌های Git داخل یک مخزن کار می‌کنند: وارد پوشه‌ای شوید که کلون کردید.",
    "graph.work.status.label": "بررسی وضعیت",
    "graph.work.status.hint":
        "شاخهٔ شما را نشان می‌دهد و اینکه کدام فایل‌ها استیج‌شده، تغییریافته یا جدیدند. چیزی را تغییر نمی‌دهد.",
    "graph.work.log.label": "نمایش تاریخچه",
    "graph.work.log.hint": "کامیت‌هایی را که HEAD به آن‌ها می‌رسد فهرست می‌کند، از جدیدترین، هر کدام در یک خط.",
    "graph.work.touch.label": "ساختن یک فایل جدید",
    "graph.work.touch.hint":
        "یک فایل خالی در پوشهٔ کاری شما ظاهر می‌شود. تا وقتی آن را استیج نکنید، Git آن را ردیابی‌نشده (untracked) می‌نامد.",
    "graph.work.add.label": "استیج کردن {file}",
    "graph.work.add.hint":
        "{file} را به همین شکلی که الان هست در ناحیهٔ استیجینگ می‌گذارد: در کامیت بعدی قرار می‌گیرد.",
    "graph.work.addAll.label": "استیج کردن همهٔ تغییرات",
    "graph.work.addAll.hint": "هر {count} فایل تغییریافته را یک‌جا در ناحیهٔ استیجینگ می‌گذارد.",
    "graph.work.commit.label": "کامیت تغییرات استیج‌شده",
    "graph.work.commit.hint":
        "کادر پیام را باز می‌کند، سپس کامیت تازه‌ای روی {branch} ذخیره می‌کند. شاخه تا آن کامیت جلو می‌رود.",
    "graph.work.commit.hintFirst":
        "کادر پیام را باز می‌کند، سپس اولین کامیت شما را ذخیره می‌کند. شاخهٔ {branch} از همان‌جا شروع می‌شود.",
    "graph.work.commit.hintDetached":
        "کادر پیام را باز می‌کند، سپس کامیت تازه‌ای پس از HEAD ذخیره می‌کند. هیچ شاخه‌ای همراه آن جلو نمی‌رود: HEAD جدا از شاخه است.",
    "graph.work.commit.hintMerge":
        "کادر پیام را باز می‌کند و ادغام را تمام می‌کند: یک کامیت ادغام با دو والد روی {branch} قرار می‌گیرد.",
    "graph.work.addPatch.label": "استیج کردن بخش‌هایی از یک فایل",
    "graph.work.addPatch.hint":
        "انتخاب‌گر تکه‌ها را باز می‌کند: تکه به تکه انتخاب کنید کدام ویرایش‌ها در کامیت بعدی قرار بگیرند.",
    "graph.work.mergetool.label": "حل کردن تعارض‌ها",
    "graph.work.mergetool.hint":
        "ویرایشگر تعارض را برای هر فایل دارای تعارض باز می‌کند. با ذخیرهٔ هر فایل، آن فایل حل‌شده علامت می‌خورد و استیج می‌شود.",
    "graph.work.continueRebase.label": "ادامهٔ ریبیس",
    "graph.work.continueRebase.hint":
        "کامیت حل‌شده را ذخیره می‌کند و کامیت بعدی را دوباره اعمال می‌کند. اگر تعارض دیگری پیش بیاید، Git دوباره متوقف می‌شود.",
    "graph.work.continueCherryPick.label": "تمام کردن cherry-pick",
    "graph.work.continueCherryPick.hint": "کامیت کپی‌شده را همراه با حل تعارض شما روی {branch} ذخیره می‌کند.",
    "graph.work.continueRevert.label": "تمام کردن revert",
    "graph.work.continueRevert.hint": "کامیت خنثی‌کننده را همراه با حل تعارض شما روی {branch} ذخیره می‌کند.",
    "graph.work.abortMerge.label": "لغو ادغام",
    "graph.work.abortMerge.hint":
        "ادغام را متوقف می‌کند و شاخه، ناحیهٔ استیجینگ و فایل‌های شما را به همان حالت قبل برمی‌گرداند.",
    "graph.work.abortRebase.label": "لغو ریبیس",
    "graph.work.abortRebase.hint": "ریبیس را متوقف می‌کند: شاخه به همان جایی برمی‌گردد که پیش از شروع ریبیس بود.",
    "graph.work.abortCherryPick.label": "لغو cherry-pick",
    "graph.work.abortCherryPick.hint": "کپی کردن کامیت را متوقف می‌کند و همه چیز را به حالت قبل برمی‌گرداند.",
    "graph.work.abortRevert.label": "لغو revert",
    "graph.work.abortRevert.hint": "عملیات revert را متوقف می‌کند و همه چیز را به حالت قبل برمی‌گرداند.",
    "graph.work.diff.label": "نمایش تغییرات",
    "graph.work.diff.hint": "ویرایش‌هایی را که هنوز استیج نشده‌اند، خط به خط فهرست می‌کند.",
    "graph.work.diffStaged.label": "نمایش آنچه استیج شده",
    "graph.work.diffStaged.hint": "تغییراتی را فهرست می‌کند که کامیت بعدی در بر خواهد داشت.",
    "graph.work.unstage.label": "خارج کردن {file} از استیج",
    "graph.work.unstage.hint": "{file} را از کامیت بعدی بیرون می‌آورد. ویرایش‌های شما در فایل می‌مانند.",
    "graph.work.discard.label": "دور ریختن ویرایش‌های {file}",
    "graph.work.discard.hint":
        "آخرین نسخهٔ ذخیره‌شدهٔ {file} را برمی‌گرداند. ویرایش‌هایی که استیج نشده‌اند برای همیشه از بین می‌روند.",
    "graph.start.title": "از اینجا امتحان کنید",

    // Action sheet
    "graph.menu.close": "بستن",
    "graph.menu.empty": "فعلاً اینجا کاری برای انجام نیست.",
    "graph.menu.confirm": "برای اجرا دوباره بزنید",
    "graph.menu.danger": "تاریخچه را تغییر می‌دهد",
    "graph.menu.run": "اجرا",
    "graph.menu.branchName": "نام شاخه",
    "graph.menu.tagName": "نام برچسب",
    "graph.menu.branchNamePlaceholder": "مثلاً feature-login",
    "graph.menu.tagNamePlaceholder": "مثلاً v1.0",
    "graph.menu.fileName": "نام فایل",
    "graph.menu.fileNamePlaceholder": "مثلاً notes.txt",
    "graph.menu.name.invalid": "Git این نام را مجاز نمی‌داند.",
    "graph.menu.name.taken": "این نام از قبل وجود دارد.",
    "graph.menu.name.invalidFile": "از حروف، اعداد، نقطه و خط تیره استفاده کنید، و برای پوشه‌ها از /.",
    "graph.menu.name.takenFile": "فایلی با این نام از قبل وجود دارد.",
    "graph.menu.locked": "اقدام‌های داخل گراف در این جلسه غیرفعال‌اند. فرمان‌ها را در ترمینال تایپ کنید.",
    "graph.menu.mergeCommit": "ادغام",
    "graph.menu.branchAt": "به {commit} اشاره می‌کند.",
    "graph.menu.branchCurrent": "به {commit} اشاره می‌کند. شما روی همین شاخه هستید.",
    "graph.menu.headOn": "شما روی {branch} هستید.",
    "graph.menu.headDetached": "جدا از شاخه، روی {commit}: با کامیت کردن هیچ شاخه‌ای جابه‌جا نمی‌شود.",
    "graph.menu.dropHint": "با رها کردن چه اتفاقی بیفتد؟",

    // Drag and drop
    "graph.drag.hint": "آن را روی یک کامیت یا شاخه رها کنید",
    "graph.drag.notHere": "اینجا کاری نمی‌شود کرد",
    "graph.drag.choices.one": "1 گزینه: برای انتخاب رها کنید",
    "graph.drag.choices.other": "{count} گزینه: برای انتخاب رها کنید",

    // Around the canvas
    "graph.toolbar.commits.one": "1 کامیت",
    "graph.toolbar.commits.other": "{count} کامیت",
    "graph.hint":
        "برای دیدن گزینه‌ها روی یک کامیت، یک برچسب یا تغییرات خود بزنید. HEAD یا یک شاخه را روی یک کامیت بکشید تا جابه‌جا شود.",
    "graph.hintLocked": "روی یک کامیت یا برچسب بزنید تا ببینید چیست. اقدام‌های داخل گراف در این جلسه غیرفعال‌اند.",
    "graph.tabNews": "گراف تغییر تازه‌ای برای نمایش دارد",
    "graph.emptyCommitHint": "یک فایل بسازید و با git add آن را استیج کنید: کامیت بعدی شما اینجا ظاهر می‌شود.",
    "graph.canvas.branchUnborn": "شاخهٔ {name}، هنوز کامیتی ندارد",
    "graph.work.state.removed": "حذف استیج‌شده",
    "graph.work.commit.labelMerge": "تمام کردن ادغام",
    "graph.work.continueRebase.hintNothing":
        "چیزی استیج نشده است، پس اینجا کامیت تازه‌ای ساخته نمی‌شود. Git با بقیهٔ rebase ادامه می‌دهد.",
    "graph.work.skipCherryPick.label": "رد کردن این cherry-pick",
    "graph.work.skipCherryPick.hint":
        "چیزی برای کپی کردن نمانده است، پس Git این کامیت را رد می‌کند و اگر کامیت بعدی هست سراغ آن می‌رود.",
    "graph.work.skipRevert.label": "رد کردن این revert",
    "graph.work.skipRevert.hint":
        "چیزی برای واگرد کردن نمانده است، پس Git این کامیت را رد می‌کند و اگر کامیت بعدی هست سراغ آن می‌رود.",
    "graph.work.unstage.hintRemoved": "کامیت بعدی دیگر {file} را حذف نمی‌کند. فایل روی دیسک همچنان حذف‌شده می‌ماند.",
    "graph.work.unstage.hintTracked":
        "کامیت بعدی {file} را به‌جای حذف نگه می‌دارد. فایل روی دیسک همان‌طور که هست می‌ماند.",
    "graph.menu.dangerEdits": "ویرایش‌های استیج‌نشده را از دست می‌دهد",
    "graph.menu.armed": "{action}: برای اجرا دوباره بزنید.",
    "graph.menu.disarmed": "{action} اجرا نشد.",
};

export default graph;
