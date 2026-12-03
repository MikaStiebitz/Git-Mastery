/**
 * What dragging on the commit graph, or tapping a commit, a branch or HEAD, can do (gestures.ts).
 *
 * Every action runs a real command, which the menu prints under the label, so a label says what
 * the player wants ("Merge feature into main") and the hint says what happens to the repository.
 * `{placeholders}` are display-ready: branch names, `C4` commit labels, short hashes. A `.hint…`
 * variant is the hint for a special case of the same command: `Lost` when commits become
 * unreachable, `FastForward` / `UpToDate` when a merge or rebase has little or nothing to do.
 */
const graphActions = {
    // Moving HEAD
    "graph.action.switch.label": "رفتن به {branch}",
    "graph.action.switch.hint": "HEAD به {branch} می‌رود، پس کامیت بعدی شما همان‌جا قرار می‌گیرد.",
    "graph.action.switch.hintLost":
        "HEAD به {branch} می‌رود. کامیت‌هایی که فقط HEAD جدا از شاخه به آن‌ها می‌رسد جا می‌مانند.",
    "graph.action.switch.hintMerge": "گام اول ادغام: پس از رفتن به {branch}، {source} را در آن ادغام کنید.",
    "graph.action.checkout.label": "رفتن به {branch}",
    "graph.action.checkout.hint": "HEAD به {branch} می‌رود، پس کامیت بعدی شما همان‌جا قرار می‌گیرد.",
    "graph.action.checkout.hintLost":
        "HEAD به {branch} می‌رود. کامیت‌هایی که فقط HEAD جدا از شاخه به آن‌ها می‌رسد جا می‌مانند.",
    "graph.action.checkout.hintMerge": "گام اول ادغام: پس از رفتن به {branch}، {source} را در آن ادغام کنید.",
    "graph.action.detach.label": "جدا کردن HEAD روی {commit}",
    "graph.action.detach.hint":
        "HEAD مستقیم به {commit} اشاره می‌کند: کامیت‌های تازه در آنجا به هیچ شاخه‌ای تعلق ندارند.",
    "graph.action.detach.hintLost":
        "HEAD به {commit} می‌پرد. کامیت‌هایی که فقط HEAD جدا از شاخه به آن‌ها می‌رسد جا می‌مانند.",
    "graph.action.checkout-detach.label": "جدا کردن HEAD روی {commit}",
    "graph.action.checkout-detach.hint":
        "HEAD مستقیم به {commit} اشاره می‌کند: کامیت‌های تازه در آنجا به هیچ شاخه‌ای تعلق ندارند.",
    "graph.action.checkout-detach.hintLost":
        "HEAD به {commit} می‌پرد. کامیت‌هایی که فقط HEAD جدا از شاخه به آن‌ها می‌رسد جا می‌مانند.",

    // New branches
    "graph.action.switch-create.label": "ساختن شاخه و رفتن به آن",
    "graph.action.switch-create.hint": "یک شاخهٔ تازه روی {commit} می‌سازد و HEAD را روی آن می‌برد.",
    "graph.action.checkout-create.label": "ساختن شاخه و رفتن به آن",
    "graph.action.checkout-create.hint": "یک شاخهٔ تازه روی {commit} می‌سازد و HEAD را روی آن می‌برد.",
    "graph.action.branch-create.label": "ساختن شاخه در اینجا",
    "graph.action.branch-create.hint": "یک شاخهٔ تازه روی {commit} می‌گذارد. HEAD همان‌جا که هست می‌ماند.",

    // Bringing work together
    "graph.action.merge.label": "ادغام {source} در {current}",
    "graph.action.merge.hint": "یک کامیت ادغام با دو والد روی {current} می‌سازد.",
    "graph.action.merge.hintFastForward": "{current} هیچ چیز تازه‌ای از خودش ندارد، پس فقط تا {source} جلو می‌رود.",
    "graph.action.merge.hintUpToDate":
        "{current} از قبل {source} را در خود دارد: Git پاسخ می‌دهد «Already up to date».",
    "graph.action.merge-ff.label": "پیش‌روی سریع {branch} تا اینجا",
    "graph.action.merge-ff.hint": "{branch} و فایل‌های شما تا {commit} جلو می‌روند. به کامیت ادغام نیازی نیست.",
    "graph.action.rebase.label": "ریبیس {current} روی {target}",
    "graph.action.rebase.hint":
        "کامیت‌هایی را که فقط {current} دارد، به‌شکل کپی‌های تازه روی {target} دوباره اعمال می‌کند.",
    "graph.action.rebase.hintFastForward":
        "{current} چیزی ندارد که {target} نداشته باشد، پس به‌سادگی به {target} می‌رود.",
    "graph.action.rebase.hintUpToDate": "{current} از قبل روی {target} قرار دارد: چیزی برای اعمال دوباره نیست.",
    "graph.action.rebase-onto.label": "ریبیس {branch} روی {target}",
    "graph.action.rebase-onto.hint":
        "به {branch} می‌رود، سپس کامیت‌های خود آن شاخه را روی {target} دوباره اعمال می‌کند.",
    "graph.action.rebase-onto.hintFastForward":
        "به {branch} می‌رود و چون این شاخه چیزی بیش از {target} ندارد، آن را به {target} می‌برد.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} از قبل روی {target} قرار دارد: Git فقط به آن می‌رود.",
    "graph.action.rebase-onto.hintLost":
        "به {branch} می‌رود و آن را روی {target} ریبیس می‌کند. کامیت‌هایی که فقط HEAD جدا از شاخه به آن‌ها می‌رسد جا می‌مانند.",
    "graph.action.cherry-pick.label": "cherry-pick کردن {commit} روی {current}",
    "graph.action.cherry-pick.hint": "تغییر {commit} را در یک کامیت تازه روی {current} کپی می‌کند.",

    // Undoing
    "graph.action.revert.label": "خنثی کردن {commit}",
    "graph.action.revert.hint":
        "کامیت تازه‌ای روی {current} اضافه می‌کند که {commit} را خنثی می‌کند. تاریخچه همان‌طور که هست می‌ماند.",
    "graph.action.reset-soft.label": "ریست soft {branch} به اینجا",
    "graph.action.reset-soft.hint": "{branch} به {commit} می‌رود. تغییرات شما استیج‌شده باقی می‌مانند.",
    "graph.action.reset.label": "ریست {branch} به اینجا",
    "graph.action.reset.hint": "{branch} به {commit} می‌رود. تغییرات شما، بدون استیج، در فایل‌هایتان می‌مانند.",
    "graph.action.reset-hard.label": "ریست hard {branch} به اینجا",
    "graph.action.reset-hard.hint": "{branch} و فایل‌های شما به {commit} می‌پرند. تغییرات کامیت‌نشده از بین می‌روند.",
    "graph.action.rebase-interactive.label": "بازنویسی تاریخچه پس از {commit}",
    "graph.action.rebase-interactive.hint":
        "فهرست کارها (todo) را برای کامیت‌های پس از {commit} باز می‌کند: ترتیبشان را عوض کنید، یا آن‌ها را squash، reword یا drop کنید.",

    // Branch labels
    "graph.action.branch-force.label": "بردن {branch} به اینجا",
    "graph.action.branch-force.hint": "{branch} را روی {commit} می‌گذارد، بدون اینکه به آن شاخه بروید.",
    "graph.action.branch-force.hintLost":
        "{branch} را روی {commit} می‌گذارد. کامیت‌هایی که فقط {branch} به آن‌ها می‌رسید دسترس‌ناپذیر می‌شوند.",
    "graph.action.branch-delete.label": "حذف {branch}",
    "graph.action.branch-delete.hint": "فقط نام شاخه حذف می‌شود: {current} از قبل همهٔ کامیت‌های آن را در خود دارد.",
    "graph.action.branch-force-delete.label": "حذف اجباری {branch}",
    "graph.action.branch-force-delete.hint":
        "Git آن را ادغام‌شده نمی‌داند، اما ارجاع‌های دیگر (refs) هنوز به همهٔ کامیت‌هایش می‌رسند.",
    "graph.action.branch-force-delete.hintLost": "کامیت‌هایی که فقط {branch} به آن‌ها می‌رسد دسترس‌ناپذیر می‌شوند.",
    "graph.action.branch-rename.label": "تغییر نام {branch}",
    "graph.action.branch-rename.hint": "به {branch} نام تازه‌ای می‌دهد. کامیت‌هایش دقیقاً همان‌طور می‌مانند.",

    // Naming and reading
    "graph.action.tag.label": "برچسب زدن به {commit}",
    "graph.action.tag.hint": "یک نام ثابت روی {commit} می‌گذارد که هرگز جابه‌جا نمی‌شود.",
    "graph.action.show.label": "نمایش {commit}",
    "graph.action.show.hint": "پیام و تغییرات آن را نشان می‌دهد. در مخزن چیزی تغییر نمی‌کند.",
    "graph.action.branch-delete.hintUpstream":
        "فقط نام شاخه حذف می‌شود: upstream آن، یعنی {upstream}، از قبل همهٔ کامیت‌هایش را در خود دارد.",
};

export default graphActions;
