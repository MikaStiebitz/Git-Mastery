// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam = {
    "exam.title": "Final exam",

    // Briefing
    "exam.briefing.lead": "Four real Git situations, one clock, no hints. Pass it and the certificate is yours.",
    "exam.rules.time.title": "{minutes} minutes",
    "exam.rules.time.body": "One clock for the whole exam. It keeps running if you reload or leave the page.",
    "exam.rules.tasks.title": "{count} tasks",
    "exam.rules.tasks.body": "One from each part of the course. Switch between them whenever you like.",
    "exam.rules.hints.title": "No hints",
    "exam.rules.hints.body":
        "No hint button, no checklist that ticks itself off, no visual mode. Just you and the terminal.",
    "exam.rules.pass.title": "Pass with {passMark} of {count}",
    "exam.rules.pass.body":
        "A task counts as soon as the repository is in the right state. Any route that real Git accepts is fine.",
    "exam.start": "Start exam",
    "exam.locked.title": "Unlocks after the last level",
    "exam.locked.body": "Clear every level of this course first. You have cleared {done} of {total}.",
    "exam.locked.cta": "Continue the course",
    "exam.backToCourse": "Back to the course",
    "exam.best.passed": "Passed on {date} · best result {solved} of {total}",
    "exam.best.notPassed": "Best so far: {solved} of {total} tasks · attempts: {attempts}",
    "exam.grandfathered":
        "Your certificate was issued before the exam existed and stays valid. Pass the exam and it is added to your certificate.",
    "exam.rail.label": "Your way to the certificate",
    "exam.rail.certificate": "Certificate",
    "exam.rail.stageDone": "{done} of {total} levels",

    // Running
    "exam.hud.tasks": "Exam tasks",
    "exam.hud.taskButton": "Task {n}: {title}, {state}",
    "exam.hud.solved": "solved",
    "exam.hud.open": "open",
    "exam.hud.progress": "{solved} of {total} solved · {passMark} to pass",
    "exam.clock.label": "Time left",
    "exam.clock.lastMinute": "Last minute",
    "exam.clock.announceFive": "5 minutes left.",
    "exam.clock.announceOne": "1 minute left.",
    "exam.submit": "Hand in",
    "exam.task.counter": "Task {n} of {total}",
    "exam.task.goals": "Goal",
    "exam.task.solvedTitle": "Solved",
    "exam.task.solvedBody": "The repository is where it should be. This task counts.",
    "exam.task.next": "Next task",
    "exam.task.reset": "Restart task",
    "exam.task.tabTask": "Task",
    "exam.task.tabGraph": "Graph",
    "exam.task.keepsState":
        "Every task has its own repository. It stays as you left it when you switch tasks or reload the page.",
    "exam.reset.title": "Restart this task?",
    "exam.reset.body": "Its repository goes back to the very beginning. The clock keeps running.",
    "exam.reset.confirm": "Restart task",
    "exam.keepWorking": "Keep working",
    "exam.submitDialog.title": "Hand in now?",
    "exam.submitDialog.pass": "You have solved {solved} of {total}. That is enough to pass.",
    "exam.submitDialog.fail": "You have solved {solved} of {total}. You need {passMark} to pass.",
    "exam.announce.solved": "Task {n} solved.",
    "exam.terminal.intro": "Final exam · task {n}: {title}",
    "exam.terminal.solved": "✓ Task solved. It counts, even if you keep typing here.",
    "exam.terminal.noHints": "No hints in here. The task is solved as soon as the repository is right.",
    "exam.terminal.noNext": "There is no 'next' in the exam. Pick another task above, or hand in.",
    "exam.terminal.opening": "Opening {file} in editor...",
    "exam.terminal.unlocked": "🎓 The final exam is unlocked: {count} tasks, {minutes} minutes, no hints.",
    "exam.terminal.redirecting": "Taking you to the exam briefing...",

    // Results
    "exam.result.passed": "Passed!",
    "exam.result.failed": "Not passed yet",
    "exam.result.passedBody": "You solved {solved} of {total} tasks in {time}. Your certificate is unlocked.",
    "exam.result.failedBody":
        "You solved {solved} of {total} tasks. You need {passMark} to pass, and a new attempt brings a new mix of tasks.",
    "exam.result.timeout": "Time ran out.",
    "exam.result.score": "Tasks solved",
    "exam.result.time": "Time used",
    "exam.result.taskSolved": "solved",
    "exam.result.taskMissed": "not solved",
    "exam.result.getCertificate": "Get your certificate",
    "exam.result.retry": "Start a new attempt",
    "exam.result.practice": "Practise the levels",

    // Certificates and the stage map
    "exam.certificate.pending": "Final exam pending",
    "exam.certificate.pendingBody": "All levels cleared. Pass the final exam to unlock this certificate.",
    "exam.certificate.take": "Take the final exam",
    "exam.certificate.passed": "Exam passed · {solved}/{total}",
    "exam.map.facts": "{minutes} min · {count} tasks · no hints",
    "exam.map.locked": "Unlocks once every level above is cleared ({done} of {total}).",
    "exam.map.ready": "Every level is cleared. One last step stands between you and your certificate.",
    "exam.map.passed": "Passed with {solved} of {total} tasks. Retake it any time to beat your time.",
    "exam.map.grandfathered": "Your certificate stays valid. Pass the exam to add it to the certificate.",
    "exam.map.open": "Open the exam",
    "exam.map.passedChip": "Passed",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "Your first commit",
    "exam.task.beginner-first-commit.brief":
        "Robin's portfolio site, `index.html` and `style.css`, is not under version control yet. Turn the folder into a Git repository and record both files in a first commit on `main`.",
    "exam.task.beginner-first-commit.goal.repo": "The folder is a Git repository on branch `main`",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` and `style.css` are committed on `main`",
    "exam.task.beginner-first-commit.goal.clean": "Nothing is left uncommitted",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "Commit only what's ready",
    "exam.task.beginner-partial-commit.brief":
        "Your change to `src/app.js` (empty to-dos are now ignored) is finished, but `src/experiment.js` is a half-done experiment. Commit the finished change on `main`, but keep the experiment out of every commit without losing it.",
    "exam.task.beginner-partial-commit.goal.app": "The finished change to `src/app.js` is committed on `main`",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js` is in no commit on `main` but still in your working directory",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "Move the team notes",
    "exam.task.beginner-rename-file.brief":
        "The team notes in `notes.txt` belong in the `docs` folder as Markdown. Move the file to `docs/notes.md` without changing its content, and commit the move on `main`.",
    "exam.task.beginner-rename-file.goal.moved": "`docs/notes.md` is committed on `main` with the original content",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` is no longer part of `main`",
    "exam.task.beginner-rename-file.goal.clean": "Nothing is left uncommitted",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "Remove a stray log file",
    "exam.task.beginner-remove-file.brief":
        "A teammate committed `debug.log` by accident, and log files do not belong in the repository. Remove it from `main` in a commit, delete it from your disk too, and keep every other file.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` is no longer part of `main`",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` no longer exists in your working directory",
    "exam.task.beginner-remove-file.goal.others": "`README.md`, `package.json` and `src/server.js` are still committed",
    "exam.task.beginner-remove-file.goal.clean": "Nothing is left uncommitted",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "Start a feature branch",
    "exam.task.beginner-feature-branch.brief":
        "You built a contact page, `contact.html`, but it is not ready for `main` yet. Commit it on a new branch `feature/contact` and leave `main` exactly where it is.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html` is committed on the branch `feature/contact`",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` still points at the same commit as before",
    "exam.task.beginner-feature-branch.goal.clean": "Nothing is left uncommitted",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "Clean up old branches",
    "exam.task.beginner-branch-cleanup.brief":
        "Time to tidy up: `feature/old-header` has been merged into `main`, and the `experiment/dark-mode` idea was dropped for good. Delete both branches, but keep `feature/search`, which is still in progress, and leave `main` as it is.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "The merged branch `feature/old-header` is deleted",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` is deleted, and no other branch keeps its commit",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` still exists, unchanged",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` is unchanged",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "Publish your branch",
    "exam.task.beginner-publish-branch.brief":
        "Your two commits on `feature/login` exist only on your machine, and your last fix to `src/login.js` is not even committed yet. A teammate wants to review all of it: get everything onto `origin` as `feature/login`, and make your local branch track `origin/feature/login`.",
    "exam.task.beginner-publish-branch.goal.fix": "The fix in `src/login.js` is committed on `feature/login`",
    "exam.task.beginner-publish-branch.goal.pushed": "`origin` has `feature/login`, in sync with your local branch",
    "exam.task.beginner-publish-branch.goal.tracking": "Your local `feature/login` tracks `origin/feature/login`",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "Connect to GitHub",
    "exam.task.beginner-connect-remote.brief":
        "Your portfolio has only ever lived on your laptop. You just created an empty repository at `https://github.com/robin/portfolio.git`: register it as `origin`, put `main` there, and make your local `main` track `origin/main`.",
    "exam.task.beginner-connect-remote.goal.remote":
        "A remote named `origin` points to `https://github.com/robin/portfolio.git`",
    "exam.task.beginner-connect-remote.goal.pushed": "`origin` has `main`, in sync with your local `main`",
    "exam.task.beginner-connect-remote.goal.tracking": "Your local `main` tracks `origin/main`",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "Merge with a conflict",
    "exam.task.advanced-merge-conflict.brief":
        "`feature/pricing` raises the Pro price to `$12 / month`, while `main` got the new heading `Plans for growing teams` on the line just above. Bring `feature/pricing` into `main` so that `pricing.html` keeps the heading from `main` and shows only the new price.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main` contains the commit `Raise Pro price to $12` from `feature/pricing`",
    "exam.task.advanced-merge-conflict.goal.content":
        "`pricing.html` on `main`: the heading from `main`, only the `$12 / month` price, no conflict markers",
    "exam.task.advanced-merge-conflict.goal.finished":
        "No merge, rebase or other Git operation is left half-done, and nothing is uncommitted",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "Finish a stopped merge",
    "exam.task.advanced-finish-merge.brief":
        'A merge of `hotfix/timeout` into `main` stopped with a conflict in `config.json`. Finish it so that `config.json` on `main` is valid JSON with the hotfix\'s `"timeout": 30`, the new `"retries": 3` from `main`, and every other setting unchanged.',
    "exam.task.advanced-finish-merge.goal.merged": "`main` contains the commit from `hotfix/timeout`",
    "exam.task.advanced-finish-merge.goal.config":
        '`config.json` on `main`: valid JSON, `"timeout": 30`, `"retries": 3`, other settings kept',
    "exam.task.advanced-finish-merge.goal.finished":
        "No merge, rebase or other Git operation is left half-done, and nothing is uncommitted",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "Undo a pushed commit",
    "exam.task.advanced-revert-public.brief":
        "The newest commit on `main`, `Enable experimental cache`, is already on `origin` and broke production. Undo exactly what that commit changed without rewriting the published history, and get the fix onto `origin/main` as well.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` is still in the history of `main`",
    "exam.task.advanced-revert-public.goal.undone":
        "On `main`, `experimentalCache` is `false` again and `src/cache.js` is gone",
    "exam.task.advanced-revert-public.goal.health":
        "The `/health` endpoint from the commit before it is still on `main`",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` has the undo too: it points at the same commit as `main`",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "Remove a committed secret",
    "exam.task.advanced-undo-local-commit.brief":
        "Your newest commit on `main` is not pushed yet, but along with the wanted change in `src/app.js` it also picked up `secrets.env`. Make sure no commit on `main` contains `secrets.env` and Git stops tracking it, while the `src/app.js` change stays committed and the file itself stays on your disk.",
    "exam.task.advanced-undo-local-commit.goal.no-secret": "No commit in the history of `main` contains `secrets.env`",
    "exam.task.advanced-undo-local-commit.goal.change": "The retry change to `src/app.js` is committed on `main`",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` is still on your disk, but Git neither tracks nor stages it",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "Quick fix in between",
    "exam.task.advanced-stash-hotfix.brief":
        "You're halfway through `src/profile.js` on `feature/profile` when someone spots the heading `Instalation` in `README.md` on `main`. Fix it to `Installation` in a commit on `main`, then carry on where you were: back on `feature/profile`, with your unfinished work still uncommitted (a leftover stash entry is fine).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`README.md` on `main` says `Installation`, committed without your `src/profile.js` work",
    "exam.task.advanced-stash-hotfix.goal.back":
        "You're back on `feature/profile`, which still points at the same commit",
    "exam.task.advanced-stash-hotfix.goal.work":
        "Your unfinished `src/profile.js` work is back in the working tree, uncommitted",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "Pick the right stash",
    "exam.task.advanced-stash-apply-branch.brief":
        "Your stash holds two entries: `search filter` with work on `src/search.js`, and `debug logging` on top of it. Get the search filter work committed on a new branch `feature/search-filter`, leave `main` as it is, and keep the debug logging in the stash for later.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` has the search filter work committed, without the debug logging",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` still points at the same commit",
    "exam.task.advanced-stash-apply-branch.goal.clean": "Nothing is left uncommitted in the working tree",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "The `debug logging` changes are still in the stash",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "Catch up, then push",
    "exam.task.advanced-pull-before-push.brief":
        "Your commit `Add coupon support to cart` on `main` is not pushed yet, and meanwhile a colleague pushed `Validate shipping address` to `origin/main`. Get your commit onto `origin/main` without losing theirs, so that `main` and `origin/main` end up on the same commit.",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main` has your coupon change and still has `Validate shipping address`",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` and `origin/main` point at the same commit",
    "exam.task.advanced-pull-before-push.goal.finished":
        "No merge, rebase or other Git operation is left half-done, and nothing is uncommitted",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "Ship release 2.0",
    "exam.task.advanced-release-tag.brief":
        "QA has signed off on `release/2.0`. Ship it: everything from `release/2.0` goes onto `main` (which got a fix of its own in the meantime), the tag `v2.0.0` marks the resulting tip of `main`, and the release branch is deleted afterwards.",
    "exam.task.advanced-release-tag.goal.merged":
        "Everything from `release/2.0` is on `main`, and `main` lost none of its commits",
    "exam.task.advanced-release-tag.goal.tagged": "The tag `v2.0.0` points at the tip of `main`",
    "exam.task.advanced-release-tag.goal.deleted": "The branch `release/2.0` no longer exists",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "Update a feature branch",
    "exam.task.pro-rebase-onto-main.brief":
        "While you worked on `feature/api`, two commits from a colleague landed on `main` on `origin`, and your local `main` does not have them yet. Bring your local `main` up to date, then put `feature/api` on top of it with a linear history, keeping both of your commits.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "Your local `main` is up to date with `main` on `origin`",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api` builds on your colleague's two new commits",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` has a linear history without merge commits",
    "exam.task.pro-rebase-onto-main.goal.commits":
        "Both of your commits are still on `feature/api`, with their changes",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "Update a branch despite a conflict",
    "exam.task.pro-rebase-conflict.brief":
        "`main` got a new `retries` setting in `src/config.js`, on the very line where your branch `feature/currency` added `currency`. Put your branch on top of the current `main` with a linear history, keeping both settings and both of your commits, and leave nothing half-finished.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "`feature/currency` builds on the current `main` with a linear history",
    "exam.task.pro-rebase-conflict.goal.commits": "Both of your commits are still on `feature/currency`",
    "exam.task.pro-rebase-conflict.goal.config":
        'On `feature/currency`, `src/config.js` has `retries: 3` and `currency: "EUR"`, no conflict markers',
    "exam.task.pro-rebase-conflict.goal.finished": "Nothing is left half-finished or uncommitted",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "Tidy up a messy branch",
    "exam.task.pro-squash-wip.brief":
        "Before review, clean up `feature/checkout`: its four commits (a real one, two WIP commits and a typo fix) should become a single commit named `Add checkout page` on top of `main`. The files must stay exactly as they are now.",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout` is exactly one commit ahead of `main`",
    "exam.task.pro-squash-wip.goal.subject": "That commit is named `Add checkout page`",
    "exam.task.pro-squash-wip.goal.content": "The files on `feature/checkout` are exactly as before",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "Remove a commit from history",
    "exam.task.pro-drop-commit.brief":
        "The middle commit on `feature/reports`, `Add debug logging`, was a mistake. Before you open the pull request, remove it from the branch as if it had never existed, and keep the other two commits with their code.",
    "exam.task.pro-drop-commit.goal.no-commit":
        "The history of `feature/reports` no longer contains `Add debug logging`",
    "exam.task.pro-drop-commit.goal.no-code": "Neither `src/debug.js` nor any debug call is left on the branch",
    "exam.task.pro-drop-commit.goal.kept":
        "`Add monthly report` and `Export report as CSV` are still there, with their code",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "Rescue a lost commit",
    "exam.task.pro-reflog-rescue.brief":
        "Yesterday your commit `Add payment validation` was thrown away by mistake: no branch points to it anymore, and you have committed `Document setup steps` since. Get the lost commit back onto `main` without losing the newer one.",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` contains the commit `Add payment validation` again",
    "exam.task.pro-reflog-rescue.goal.code": "`src/payment.js` on `main` has the `validateCard` function again",
    "exam.task.pro-reflog-rescue.goal.kept": "`Document setup steps` and its `README.md` changes are still on `main`",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "Bring back a deleted branch",
    "exam.task.pro-restore-deleted-branch.brief":
        "You deleted `feature/search` by mistake and then brought `main` up to date. The branch never reached `origin`, so its two commits exist nowhere else. Bring it back exactly as it was, at its last commit `Rank title matches first`, back it up on `origin` this time, and leave `main` as it is.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` exists again and points at `Rank title matches first`",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "`origin` has `feature/search` at that same commit",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` is unchanged",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "Ship only the hotfix",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "The security fix `Fix XSS in comments` sits on `develop` between two commits of an unfinished feed feature. Ship only that fix: put it on `main`, tag it `v1.0.1`, and publish `main` and the tag to `origin`.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix": "`main` has the commit `Fix XSS in comments` with its escaping code",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "None of the feed work from `develop` is on `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "The tag `v1.0.1` points at the newest commit on `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin` has the updated `main` and the tag `v1.0.1`",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "Fix the release commit",
    "exam.task.pro-amend-release.brief":
        "Your newest commit `Prepare relase` has a typo and is missing `CHANGELOG.md`, which is still untracked. It has not reached `origin` yet, so fix that commit itself instead of adding another one: message `Prepare release`, changelog included. Then mark it with an annotated tag `v3.0.0`.",
    "exam.task.pro-amend-release.goal.message": "The newest commit on `main` is called `Prepare release`",
    "exam.task.pro-amend-release.goal.changelog":
        "It contains `CHANGELOG.md` and still bumps `package.json` to `3.0.0`",
    "exam.task.pro-amend-release.goal.no-extra": "No extra commit: it still sits directly on `Add PDF export`",
    "exam.task.pro-amend-release.goal.tag": "An annotated tag `v3.0.0` points at that commit",
};

export default exam;
