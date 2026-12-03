// Text description of the commit graph for screen readers.
const graphText: Record<string, string> = {
    "graphText.toggle": "گراف به‌صورت متن",
    "graphText.moreBelow": "ادامه در پایین",

    "graphText.summary.noRepo": "هنوز مخزن Git وجود ندارد، پس گرافی هم برای توصیف نیست.",
    "graphText.summary.empty": "مخزن هنوز هیچ کامیتی ندارد؛ {head} روی {branch} است.",
    "graphText.summary.onBranch": "{commits} و {branches}؛ {head} روی {branch} است و به {commit} اشاره می‌کند.",
    "graphText.summary.unborn": "{commits} و {branches}؛ {head} روی {branch} است که هنوز کامیتی ندارد.",
    "graphText.summary.detached": "{commits} و {branches}؛ {head} جداشده است و به {commit} اشاره می‌کند.",

    "graphText.count.commit.one": "1 کامیت",
    "graphText.count.commit.other": "{count} کامیت",
    "graphText.count.branch.zero": "0 شاخه",
    "graphText.count.branch.one": "1 شاخه",
    "graphText.count.branch.other": "{count} شاخه",
    "graphText.count.staged.one": "1 فایل استیج‌شده",
    "graphText.count.staged.other": "{count} فایل استیج‌شده",
    "graphText.count.changed.one": "1 فایل تغییریافته",
    "graphText.count.changed.other": "{count} فایل تغییریافته",
    "graphText.count.untracked.one": "1 فایل ردیابی‌نشده",
    "graphText.count.untracked.other": "{count} فایل ردیابی‌نشده",
    "graphText.count.conflicted.one": "1 فایل دارای تعارض",
    "graphText.count.conflicted.other": "{count} فایل دارای تعارض",

    "graphText.detached": "جداشده یعنی {head} به‌جای یک شاخه، مستقیماً به یک کامیت اشاره می‌کند.",

    "graphText.branch.tip": "{branch} به {commit} اشاره می‌کند.",
    "graphText.branch.same": "{branch} به {commit} اشاره می‌کند، همان کامیتی که {base} هم روی آن است.",
    "graphText.branch.merged": "{branch} به {commit} اشاره می‌کند و در {base} ادغام شده است.",
    "graphText.branch.behind": "{branch} به {commit} اشاره می‌کند و {count} از {base} عقب‌تر است.",
    "graphText.branch.forked.one":
        "{branch} به {commit} اشاره می‌کند، در {fork} از {base} جدا می‌شود و 1 کامیت مخصوص خودش دارد.",
    "graphText.branch.forked.other":
        "{branch} به {commit} اشاره می‌کند، در {fork} از {base} جدا می‌شود و {count} کامیت مخصوص خودش دارد.",
    "graphText.branch.unrelated": "{branch} به {commit} اشاره می‌کند و هیچ تاریخچهٔ مشترکی با {base} ندارد.",

    "graphText.merge": "{commit} یک کامیت ادغام است که {parents} را به هم می‌پیوندد.",
    "graphText.merge.more.one": "و 1 کامیت ادغام دیگر.",
    "graphText.merge.more.other": "و {count} کامیت ادغام دیگر.",

    "graphText.tag": "برچسب {tag} روی {commit} است.",
    "graphText.tag.more.one": "و 1 برچسب دیگر.",
    "graphText.tag.more.other": "و {count} برچسب دیگر.",

    "graphText.remote.tip": "{remote} به {commit} اشاره می‌کند.",
    "graphText.remote.same": "{remote} به {commit} اشاره می‌کند، همان کامیتی که {branch} هم روی آن است.",
    "graphText.remote.ahead": "{remote} به {commit} اشاره می‌کند؛ {branch} {count} جلوتر است (هنوز پوش نشده).",
    "graphText.remote.behind": "{remote} به {commit} اشاره می‌کند؛ {branch} {count} عقب‌تر است (هنوز پول نشده).",
    "graphText.remote.diverged": "{remote} به {commit} اشاره می‌کند؛ {branch} {ahead} جلوتر و {behind} عقب‌تر است.",

    "graphText.worktree": "هنوز کامیت نشده: {files}.",

    "graphText.log": "کامیت‌ها، از جدیدترین به قدیمی‌ترین:",
    "graphText.commit": "{commit}: {message} ({hash}).",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash}).",
    "graphText.commit.more.one": "و 1 کامیت قدیمی‌تر.",
    "graphText.commit.more.other": "و {count} کامیت قدیمی‌تر.",
    "graphText.noMessage": "(بدون پیام)",

    "graphText.list.and": " و ",
    "graphText.list.comma": "، ",
};

export default graphText;
