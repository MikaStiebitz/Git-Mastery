/**
 * The emergency finder ("Help, I …"). Key scheme: see src/lib/rescue/keys.ts.
 *
 * Every `phrase` continues the sentence started by `rescue.prefix`, so the page can print
 * "Help, I" in the marquee face and the rest in reading type. Every step note belongs to the
 * command above it; commands themselves live in src/lib/rescue/situations.ts and are never
 * translated.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "Git rescue",
    "rescue.prefix": "Help, I",
    "rescue.intro":
        "Real Git mishaps and the commands that get you out of them. Every fix was run against real Git, and most lead straight into a level where you can practise it.",
    "rescue.searchLabel": "Describe what happened or paste the error message",
    "rescue.searchHint": "Describe it in your own words or paste what Git printed.",
    "rescue.searchShortcut": "Press / to search from anywhere.",
    "rescue.count": "{count} fixes",
    "rescue.results": "{count} matches",
    "rescue.resultsOne": "1 match",
    "rescue.noResultsStatus": "No matches",
    "rescue.clear": "Clear search",
    "rescue.categoriesLabel": "Jump to a topic",
    "rescue.emptyTitle": "Nothing matches “{query}”",
    "rescue.emptyText":
        "Try fewer or different words, or paste the exact line Git printed. Error messages are often the fastest way in.",
    "rescue.showAll": "Show all fixes",
    "rescue.suggest": "Suggest a mishap on GitHub",
    "rescue.missing": "Missing the mess you are in?",
    "rescue.back": "All fixes",
    "rescue.gitSays": "What Git says",
    "rescue.fixTitle": "The fix",
    "rescue.whyTitle": "Why this works",
    "rescue.relatedTitle": "Often comes next",
    "rescue.practiceTitle": "Practise it safely",
    "rescue.practiceText": "Practise the commands behind this fix in a level, where nothing you break is real.",
    "rescue.practiceButton": "Play the level",
    "rescue.playgroundTitle": "Try it in the playground",
    "rescue.playgroundText":
        "Recreate the situation in a sandbox repository and run the fix until it feels routine. Nothing there is real.",
    "rescue.playgroundButton": "Open the playground",
    "rescue.copy": "Copy",
    "rescue.copied": "Copied",
    "rescue.copyFailed": "Copy failed",
    "rescue.examplesHint": "is an example. Replace it with your own.",
    "rescue.danger.discards": "Discards uncommitted changes",
    "rescue.danger.rewrites": "Rewrites pushed history",
    "rescue.variant.local": "Not pushed yet",
    "rescue.variant.pushed": "Already pushed",

    // Categories
    "rescue.category.setup": "Getting started",
    "rescue.category.commits": "Commits",
    "rescue.category.undo": "Undo and recover",
    "rescue.category.conflicts": "Conflicts",
    "rescue.category.branches": "Branches and HEAD",
    "rescue.category.remote": "Push and pull",
    "rescue.category.history": "Detective work",

    // Before/after graph
    "rescue.graph.title": "What happens to your history",
    "rescue.graph.before": "Before",
    "rescue.graph.after": "After",
    "rescue.graph.points": "{ref} points to {commit}.",
    "rescue.graph.headOn": "HEAD is on {branch}.",
    "rescue.graph.detached": "HEAD is detached at {commit}.",
    "rescue.graph.new": "New commit: {commits}.",
    "rescue.graph.gone": "No longer on any branch, but still in the reflog: {commits}.",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "get “not a git repository”",
    "rescue.not-a-git-repository.summary":
        "Git cannot find a repository in this folder or any folder above it. You are almost always just one `cd` away.",
    "rescue.not-a-git-repository.why":
        "Git looks for a hidden `.git` folder in the current folder and then in every parent. If there is none, it gives up with this message. After `git clone`, the repository is inside the new folder the clone created, so `cd` into it first. Only if the project is genuinely new should you run `git init`, and never in your home folder: that would turn your whole home directory into one giant repository.",
    "rescue.not-a-git-repository.terms": "wrong folder, directory, cd, init, clone, repository not found",
    "rescue.not-a-git-repository.default.1":
        "Go into the folder that holds your project. After `git clone`, that is the folder the clone just created.",
    "rescue.not-a-git-repository.default.2": "Works now. If it still fails, `ls -a` should show a `.git` folder here.",

    "rescue.author-identity-unknown.phrase": "get “Please tell me who you are” when I commit",
    "rescue.author-identity-unknown.summary":
        "Every commit records an author, and Git does not know yours yet. Two config lines fix it for good.",
    "rescue.author-identity-unknown.why":
        "Git writes a name and an email into every commit, and refuses to guess them. Setting them with `--global` stores them once for every repository on this computer. Leave out `--global` to set a different identity for just one repository, for example a work email in a work project. Use the email your Git host knows, so your commits are linked to your account.",
    "rescue.author-identity-unknown.terms": "name, email, identity, config, first commit, setup",
    "rescue.author-identity-unknown.default.1": "Your name, as it should appear on every commit.",
    "rescue.author-identity-unknown.default.2":
        "Use the email of your GitHub or GitLab account, so your commits show up as yours.",
    "rescue.author-identity-unknown.default.3": "Run the commit that failed again. It goes through now.",

    "rescue.stuck-in-editor.phrase": "am stuck in Vim after git commit",
    "rescue.stuck-in-editor.summary":
        "`git commit` without `-m` opens an editor, often Vim. Here is how to save the commit or cancel it, and how to never land there again.",
    "rescue.stuck-in-editor.why":
        'Without a message, Git opens your default editor so you can write one, and on many systems that is Vim. Vim starts in a mode where typing does not insert text, which is why it feels stuck. Next time, pass the message right away with `git commit -m "message"`, or switch to a friendlier editor once: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "Only `:cq` is a sure cancel. `:q!` cancels a plain git commit because the message is still empty, but for amend, merge, revert or rebase Git has already filled in a message, so `:q!` goes ahead with it. After a merge, `:cq` stops only the commit: `git merge --abort` then undoes the merge. After a revert, `git reset --merge` does the same.",
    "rescue.stuck-in-editor.terms": "exit vim, quit vim, close editor, cannot type, save commit message, escape",
    "rescue.stuck-in-editor.save.label": "Save the commit",
    "rescue.stuck-in-editor.save.1": "Gets you out of whatever mode you are in. Pressing it twice does no harm.",
    "rescue.stuck-in-editor.save.2":
        "Insert mode. Type your commit message on the first, empty line, above the lines that start with `#`.",
    "rescue.stuck-in-editor.save.3": "Back to normal mode.",
    "rescue.stuck-in-editor.save.4": "Write and quit. Git saves the commit with your message.",
    "rescue.stuck-in-editor.cancel.label": "Cancel the commit",
    "rescue.stuck-in-editor.cancel.1": "Back to normal mode first.",
    "rescue.stuck-in-editor.cancel.2":
        "Quits with an error, so Git cancels the commit. Your staged changes stay staged.",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "committed to the wrong branch",
    "rescue.committed-to-wrong-branch.summary":
        "Your commit landed on main instead of your feature branch. Move it over without losing anything.",
    "rescue.committed-to-wrong-branch.why":
        "A branch is only a label pointing at a commit. The commit itself is fine, it just has the wrong label on it. So you put the right label on it, either a brand-new branch or a copy on an existing one, and then move main back by one commit. Nothing is deleted on the way.",
    "rescue.committed-to-wrong-branch.warning":
        "Only for commits you have not pushed yet. If main on the remote already has the commit, revert it on main and cherry-pick it onto your branch instead.",
    "rescue.committed-to-wrong-branch.terms":
        "wrong branch, moved commit, commit on main, commit on master, move to branch",
    "rescue.committed-to-wrong-branch.new-branch.label": "Move it to a new branch",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "Creates the branch right where you are and switches to it. Your commit is on it now, and uncommitted changes come along.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "Moves main back one commit without touching your files. Three wrong commits? Use `HEAD~3`.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "Move it to an existing branch",
    "rescue.committed-to-wrong-branch.existing-branch.1": "Switch to the branch the commit belongs on.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "Copies the newest commit of main onto this branch. On a conflict: fix the file, `git add` it, then `git cherry-pick --continue`. Git refuses while anything is staged: run `git stash` first and `git stash pop` at the very end.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "Back to main.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "Moves main back one commit. Unlike `--hard`, `--keep` stops instead of overwriting uncommitted changes.",

    "rescue.typo-in-commit-message.phrase": "made a typo in my last commit message",
    "rescue.typo-in-commit-message.summary":
        "Fix the message of your last commit with one command, and know when it is safe to push the change.",
    "rescue.typo-in-commit-message.why":
        "Commits cannot be edited, so `--amend` builds a new commit with the same changes and your new message and puts it where the old one was. That is why the hash changes. If nobody has the old commit yet, nobody notices. If you already pushed it, the remote still has the old one, which is why you need a force push, and why you should only do that on a branch nobody else works on.",
    "rescue.typo-in-commit-message.terms": "commit message, reword, change message, edit message, fix message",
    "rescue.typo-in-commit-message.local.1":
        "Replaces the last commit with a copy that has the new message. Anything you staged goes in too, so check `git status` first.",
    "rescue.typo-in-commit-message.pushed.1": "Same fix as before pushing: a corrected copy of the commit.",
    "rescue.typo-in-commit-message.pushed.2":
        "Overwrites the remote branch, but refuses if a teammate pushed something you have not seen. Only on your own branch: on a shared branch, live with the typo.",

    "rescue.forgot-file-in-commit.phrase": "forgot to add a file to my last commit",
    "rescue.forgot-file-in-commit.summary":
        "Add the missing file to the commit you just made, or follow up with a second commit if it is already pushed.",
    "rescue.forgot-file-in-commit.why":
        "`--amend` replaces your last commit with a new one that contains everything that is staged now, and `--no-edit` keeps the message. Because the commit is replaced, only do this before pushing. Once others may have it, a small follow-up commit is the honest and safe fix.",
    "rescue.forgot-file-in-commit.terms": "missing file, forgot file, add to last commit, amend",
    "rescue.forgot-file-in-commit.local.1": "Stage the file you forgot.",
    "rescue.forgot-file-in-commit.local.2":
        "Folds it into the last commit and keeps the message. Everything else that is staged goes in too.",
    "rescue.forgot-file-in-commit.pushed.1": "Stage the file you forgot.",
    "rescue.forgot-file-in-commit.pushed.2": "A small follow-up commit. Nothing is rewritten.",
    "rescue.forgot-file-in-commit.pushed.3": "A normal push, safe on any branch.",

    "rescue.squash-commits.phrase": "made too many tiny commits and want to squash them",
    "rescue.squash-commits.summary":
        "Turn “wip”, “fix typo” and “wip 2” into one clean commit before anyone reviews your branch.",
    "rescue.squash-commits.why":
        'Interactive rebase replays your last commits one by one and lets you decide what happens to each. `squash` melts a commit into the one above it, so the first line has to stay `pick`. There is also a shortcut without the editor: `git reset --soft HEAD~3` followed by `git commit -m "Add login form"` turns the last three commits into one.',
    "rescue.squash-commits.warning":
        "This rewrites the commits. If you already pushed them, push again with `git push --force-with-lease`, and only on your own branch.",
    "rescue.squash-commits.terms": "squash, combine commits, merge commits into one, clean up history, fixup",
    "rescue.squash-commits.default.1":
        "Opens your last three commits in the editor, oldest at the top. Use a different number for more or fewer.",
    "rescue.squash-commits.default.2":
        "Leave the first line as `pick`. On every other line, change `pick` to `squash` (or just `s`). Save and close.",
    "rescue.squash-commits.default.3":
        "Git opens the editor once more with all the messages. Write one good message, save and close. Done.",

    "rescue.committed-a-secret.phrase": "committed a password or API key",
    "rescue.committed-a-secret.summary":
        "Revoke the secret first, then get it out of your history. What that takes depends on whether you pushed.",
    "rescue.committed-a-secret.why":
        "Removing a file in a new commit is not enough: every older commit still contains it. That is why the fix either rewrites the last commit (before pushing) or every commit (after pushing). But rewriting history cannot take back what has been public: clones, forks and bots that scan new commits for keys may already have it. Revoking the key is the real fix; the history cleanup only stops it from spreading further.",
    "rescue.committed-a-secret.warning":
        "Revoke the key or change the password first. Once it has been pushed, treat it as public, even after you clean the history.",
    "rescue.committed-a-secret.terms":
        "password, api key, token, secret, credentials, env file, leaked, remove from history",
    "rescue.committed-a-secret.local.1":
        "Revoke or rotate the secret anyway if there is any chance it left your machine.",
    "rescue.committed-a-secret.local.2": "Takes the file out of Git, but keeps it on your disk.",
    "rescue.committed-a-secret.local.3":
        "Adds the file to `.gitignore` on a line of its own, so Git ignores it from now on.",
    "rescue.committed-a-secret.local.4": "Stage the new ignore rule.",
    "rescue.committed-a-secret.local.5":
        "Rewrites the last commit without the file. Only enough if the file came in with that commit: `git log --oneline -- .env` should list exactly one commit, the same one `git log --oneline -1` shows.",
    "rescue.committed-a-secret.pushed.1":
        "Revoke the key and create a new one, right now. Bots scan public repositories for keys within minutes.",
    "rescue.committed-a-secret.pushed.2":
        "filter-repo only works on a fresh clone, so make one. Your current folder stays untouched as a backup.",
    "rescue.committed-a-secret.pushed.3": "Work in the fresh clone from here.",
    "rescue.committed-a-secret.pushed.4":
        "Removes the file from every commit. `git filter-repo` is a separate tool (`pip install git-filter-repo`). It removes the `origin` remote on purpose.",
    "rescue.committed-a-secret.pushed.5": "Connect the remote again.",
    "rescue.committed-a-secret.pushed.6":
        "Overwrites every branch on the remote with the cleaned history. Protected branches need an admin to allow this.",
    "rescue.committed-a-secret.pushed.7": "The same for tags.",
    "rescue.committed-a-secret.pushed.8":
        "Everyone on the team clones again, or an old clone brings the file back. Copy your `.env` into the new clone and add it to `.gitignore`.",

    "rescue.committed-ignored-file.phrase": "committed a file that should have been ignored",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, build output or logs ended up in Git. Stop tracking them without deleting them from your disk.",
    "rescue.committed-ignored-file.why":
        "`.gitignore` only stops Git from picking up new files. A file Git already tracks stays tracked, ignore rule or not. `git rm --cached` removes it from Git but not from your disk, and the ignore rule keeps it out from then on. Older commits still contain it, which is fine for build output. For secrets it is not: see the guide on committed passwords.",
    "rescue.committed-ignored-file.terms":
        "node_modules, build folder, dist, gitignore not working, untrack, large files",
    "rescue.committed-ignored-file.default.1": "Adds the folder to `.gitignore`, on a line of its own.",
    "rescue.committed-ignored-file.default.2": "Stops tracking it. The files stay on your disk.",
    "rescue.committed-ignored-file.default.3": "Stage the new ignore rule, or it is not part of the fix.",
    "rescue.committed-ignored-file.default.4":
        "Commit the removal. Heads-up: when teammates pull this, Git deletes the folder on their machines too, so they run `npm install` again.",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "want to undo my last commit but keep the changes",
    "rescue.undo-last-commit.summary":
        "Take back the last commit and keep every change in it, ready to fix up and commit again.",
    "rescue.undo-last-commit.why":
        "`reset --soft` only moves the branch back one commit. Your files and the staging area stay exactly as they were, so the changes from that commit are simply staged again. Once a commit is pushed, moving the branch back would pull the rug from under everyone who has it. `revert` instead adds a new commit that undoes it, and `cherry-pick --no-commit` brings the changes back into your working copy to keep working on.",
    "rescue.undo-last-commit.terms": "undo commit, uncommit, take back commit, keep changes, soft reset",
    "rescue.undo-last-commit.local.1":
        "The commit is gone from the branch, and all its changes are staged again. Edit, then commit when ready.",
    "rescue.undo-last-commit.pushed.1":
        "Adds a commit that undoes the last one, without rewriting anything your team already has.",
    "rescue.undo-last-commit.pushed.2": "Share the undo.",
    "rescue.undo-last-commit.pushed.3":
        "Use the hash of the commit you reverted: its changes come back as staged work, so you can keep going.",

    "rescue.throw-away-last-commit.phrase": "want to throw away my last commit completely",
    "rescue.throw-away-last-commit.summary":
        "Delete the last commit and its changes, or undo it with a new commit if you have already pushed.",
    "rescue.throw-away-last-commit.why":
        "`reset --hard` moves the branch back and resets every tracked file to match. The commit is not destroyed straight away: `git reflog` can still find it for a while, in case you change your mind. Uncommitted edits to tracked files are another story: those are gone for good. Untracked files are left alone. After a push, `revert` is the safe way: the commit stays in history and a new commit cancels it out.",
    "rescue.throw-away-last-commit.terms": "delete commit, remove commit, discard commit, drop commit, hard reset",
    "rescue.throw-away-last-commit.local.1":
        "Deletes the last commit and resets all tracked files. The commit stays findable in `git reflog` for a while; uncommitted changes do not.",
    "rescue.throw-away-last-commit.pushed.1": "Adds a commit that undoes the last one. History stays intact.",
    "rescue.throw-away-last-commit.pushed.2": "Share the undo.",

    "rescue.undo-pushed-commit.phrase": "pushed a commit that broke everything",
    "rescue.undo-pushed-commit.summary":
        "Undo one pushed commit safely with `git revert`, without rewriting history your team already pulled.",
    "rescue.undo-pushed-commit.why":
        "`revert` does not delete anything. It creates a new commit that does the exact opposite of the bad one, so everyone can simply pull it. That makes it the right undo for anything that is already shared. You can revert any commit, not just the last one. And if you need the change again later, revert the revert.",
    "rescue.undo-pushed-commit.terms": "broke production, rollback, undo push, bad deploy, revert commit",
    "rescue.undo-pushed-commit.default.1": "Find the commit that broke things and copy its hash.",
    "rescue.undo-pushed-commit.default.2":
        "Creates a new commit that undoes exactly that one. On a conflict: fix the file, `git add` it, then `git revert --continue`. For a merge commit, add `-m 1`.",
    "rescue.undo-pushed-commit.default.3": "Ship the fix. A normal push, nothing is forced.",

    "rescue.lost-commits-after-reset.phrase": "lost commits after git reset --hard",
    "rescue.lost-commits-after-reset.summary":
        "They are not gone. The reflog remembers every place HEAD has been, so you can jump right back.",
    "rescue.lost-commits-after-reset.why":
        "A commit is only really deleted when nothing points to it anymore and Git cleans up, which takes weeks. Until then the reflog, Git's diary of where HEAD has been, still lists it. Find the moment before the reset and put your branch back there. Right after the bad reset, `git reset --hard ORIG_HEAD` gets you there too. Uncommitted changes that `reset --hard` threw away never made it into a commit, so the reflog cannot bring those back.",
    "rescue.lost-commits-after-reset.terms": "lost commits, recover commits, undo reset, commits disappeared, reflog",
    "rescue.lost-commits-after-reset.default.1":
        "Lists every place HEAD has been, newest first. Find the line just below “reset: moving to HEAD~2” and copy its hash.",
    "rescue.lost-commits-after-reset.default.2":
        "Puts your branch back there. `HEAD@{1}` works instead of the hash if you have done nothing since the reset.",

    "rescue.deleted-a-branch.phrase": "deleted a branch I still needed",
    "rescue.deleted-a-branch.summary":
        "Deleting a branch only deletes the label. Put it back on its last commit and everything is there again.",
    "rescue.deleted-a-branch.why":
        "A branch is just a name for a commit. `git branch -D` removes the name, but the commits stay in the repository for weeks. Git even printed the last commit's hash when it deleted the branch. If that has scrolled away, the reflog has it. And if the branch was pushed before, `git switch feature/login` simply recreates it from the remote.",
    "rescue.deleted-a-branch.terms": "deleted branch, restore branch, recover branch, branch -D, undo delete",
    "rescue.deleted-a-branch.default.1":
        "Only needed if the hash has scrolled away. The branch's last commit is on the line just below “checkout: moving from feature/login to …”, not on that line itself.",
    "rescue.deleted-a-branch.default.2":
        "Recreates the branch on that commit, using the hash Git printed when it deleted the branch.",

    "rescue.discard-local-changes.phrase": "want to throw away my changes to a file",
    "rescue.discard-local-changes.summary":
        "Get a file back to how it was in your last commit and start over, for one file or all of them.",
    "rescue.discard-local-changes.why":
        "`git restore` copies the file back from the staging area, which matches your last commit unless you staged something. Already staged the change? `git restore --staged --worktree index.html` goes all the way back to the last commit. `git restore .` does this for every tracked file. New, untracked files are not touched by any of this: `git clean -nd` lists them and `git clean -fd` deletes them.",
    "rescue.discard-local-changes.terms":
        "discard changes, undo changes, revert file, reset file, start over, throw away",
    "rescue.discard-local-changes.default.1":
        "Throws away your unstaged edits to this file. There is no undo for edits that were never committed.",

    "rescue.staged-wrong-file.phrase": "staged a file by accident",
    "rescue.staged-wrong-file.summary": "Take a file out of the next commit without touching what is in it.",
    "rescue.staged-wrong-file.why":
        "Staging only puts a file on the list for the next commit. `restore --staged` takes it off that list again and leaves your edits alone. In a brand-new repository without any commits, use `git rm --cached secrets.txt` instead, because there is no last commit to restore from yet.",
    "rescue.staged-wrong-file.terms": "unstage, remove from staging, undo git add, staging area, index",
    "rescue.staged-wrong-file.default.1": "Unstages the file. Your changes to it stay exactly as they are.",

    "rescue.deleted-a-file.phrase": "deleted a file by accident",
    "rescue.deleted-a-file.summary":
        "Bring a deleted file back from Git, whether you deleted it a minute ago or in a commit last week.",
    "rescue.deleted-a-file.why":
        "As long as a file was committed once, Git still has every committed version of it. If the deletion is not committed yet, restore it from your last commit. If it is, look up the commit that deleted it and take the version from just before: `~1` means one commit earlier. A file that was never committed was never in Git, so Git cannot bring it back.",
    "rescue.deleted-a-file.terms": "deleted file, recover file, restore file, bring back file, rm by mistake",
    "rescue.deleted-a-file.uncommitted.label": "Not committed yet",
    "rescue.deleted-a-file.uncommitted.1":
        "Brings the file back from your last commit, whether you deleted it with `rm` or with `git rm`.",
    "rescue.deleted-a-file.committed.label": "Deletion committed",
    "rescue.deleted-a-file.committed.1":
        "The newest line is the commit that deleted the file. Keep the `--`: the file no longer exists, so Git needs to know it is a path.",
    "rescue.deleted-a-file.committed.2": "Restores the file as it was one commit before the deletion.",
    "rescue.deleted-a-file.committed.3": "Stage it again.",
    "rescue.deleted-a-file.committed.4": "And commit it back into history.",

    "rescue.merged-wrong-branch.phrase": "merged the wrong branch",
    "rescue.merged-wrong-branch.summary": "Undo a merge you did not mean to make, before or after pushing it.",
    "rescue.merged-wrong-branch.why":
        "Before a merge, Git saves where your branch was as `ORIG_HEAD`, so resetting to it undoes the merge in one go. Do it straight away: the next reset, rebase or pull overwrites `ORIG_HEAD`. After pushing, revert the merge commit instead. One catch: Git then considers the branch merged, so if you want it in for real later, revert the revert first.",
    "rescue.merged-wrong-branch.terms": "undo merge, wrong merge, revert merge, accidental merge, merge commit",
    "rescue.merged-wrong-branch.local.1":
        "Puts your branch back where it was before the merge. Also resets uncommitted changes to tracked files.",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` is the merge commit. `-m 1` says which side to keep: the branch you merged into.",
    "rescue.merged-wrong-branch.pushed.2": "Share the undo.",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "got a merge conflict",
    "rescue.merge-conflict.summary":
        "Both branches changed the same lines and Git wants you to decide. Resolve it in four steps, or back out.",
    "rescue.merge-conflict.why":
        "Git merges whatever it can by itself. Only where both sides changed the same lines does it stop and write both versions into the file, between `<<<<<<<`, `=======` and `>>>>>>>`. You choose what stays, `git add` tells Git the file is settled, and the commit completes the merge. Nothing is lost while you do this, and `git merge --abort` takes you back to the start at any point.",
    "rescue.merge-conflict.terms": "conflict markers, both modified, resolve conflict, merge failed, abort merge",
    "rescue.merge-conflict.resolve.label": "Resolve it",
    "rescue.merge-conflict.resolve.1": "Lists the files with conflicts under “both modified”.",
    "rescue.merge-conflict.resolve.2":
        "Open each of those files. Between `<<<<<<<` and `>>>>>>>` you see both versions: keep what should stay and delete the three marker lines.",
    "rescue.merge-conflict.resolve.3": "Marks the file as resolved. Repeat for every conflicted file.",
    "rescue.merge-conflict.resolve.4": "Completes the merge with Git's prepared message, without opening an editor.",
    "rescue.merge-conflict.abort.label": "Get me out",
    "rescue.merge-conflict.abort.1":
        "Cancels the merge and puts everything back as it was. Your other uncommitted changes survive.",

    "rescue.rebase-conflict.phrase": "am stuck in a rebase with conflicts",
    "rescue.rebase-conflict.summary":
        "A rebase stopped halfway because of a conflict. Finish it, or go back to how things were.",
    "rescue.rebase-conflict.why":
        "A rebase replays your commits one at a time on top of another branch, and it pauses at each one that conflicts. That is why you may have to resolve, add and continue more than once. Watch out: during a rebase the sides are swapped compared to a merge. `HEAD` is the branch you are rebasing onto, and your own change is the other side. `git rebase --abort` is always available until the last commit is through.",
    "rescue.rebase-conflict.terms":
        "rebase stuck, could not apply, continue rebase, abort rebase, interactive rebase conflict",
    "rescue.rebase-conflict.resolve.label": "Resolve it",
    "rescue.rebase-conflict.resolve.1":
        "Fix the conflicted files. Careful: in a rebase, the `HEAD` side is the branch you are rebasing onto, and your commit is the other one.",
    "rescue.rebase-conflict.resolve.2": "Marks the file as resolved.",
    "rescue.rebase-conflict.resolve.3":
        "Carries on with the remaining commits. If the editor opens for the message, save and close. Repeat for every commit that conflicts.",
    "rescue.rebase-conflict.abort.label": "Get me out",
    "rescue.rebase-conflict.abort.1": "Your branch goes back to exactly where it was before the rebase.",

    "rescue.local-changes-would-be-overwritten.phrase": "can't switch branches because of my local changes",
    "rescue.local-changes-would-be-overwritten.summary":
        "Git will not switch while your uncommitted work would be lost. Put it aside, switch, and bring it back later.",
    "rescue.local-changes-would-be-overwritten.why":
        "Switching branches rewrites your files, and Git refuses to do that when it would destroy edits that exist nowhere else. `git stash` moves those edits onto a shelf and leaves a clean working tree. Plain `git stash` only takes tracked files: if Git complains about untracked files instead, use `git stash -u`. Popping on a different branch can conflict; Git then keeps the stash, so nothing is lost.",
    "rescue.local-changes-would-be-overwritten.terms":
        "would be overwritten, cannot switch, stash changes, uncommitted changes, checkout error",
    "rescue.local-changes-would-be-overwritten.default.1":
        "Puts your uncommitted changes on a shelf. The working tree is clean now.",
    "rescue.local-changes-would-be-overwritten.default.2": "The switch works now.",
    "rescue.local-changes-would-be-overwritten.default.3": "Later, back on your own branch …",
    "rescue.local-changes-would-be-overwritten.default.4": "… take the changes off the shelf again.",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "am in “detached HEAD” state",
    "rescue.detached-head.summary":
        "HEAD points at a commit instead of a branch. Keep what you did on a new branch, or simply go back.",
    "rescue.detached-head.why":
        "Normally HEAD points at a branch, and every new commit moves that branch forward. After checking out a commit directly, HEAD points at the commit itself: you are on no branch. You can look around and even commit, but nothing holds on to those commits once you leave. Creating a branch gives them a name that does.",
    "rescue.detached-head.terms": "detached, headless, not on any branch, checked out a commit, HEAD detached at",
    "rescue.detached-head.keep.label": "Keep what I did",
    "rescue.detached-head.keep.1":
        "Creates a branch right where you are. Everything you committed while detached is now safe on it.",
    "rescue.detached-head.leave.label": "Just go back",
    "rescue.detached-head.leave.1":
        "Back on main. Git warns about commits you leave behind and prints their hash, so you could still save them with `git branch <name> <hash>`.",

    "rescue.branch-behind-main.phrase": "need the latest main in my feature branch",
    "rescue.branch-behind-main.summary":
        "main moved on while you worked. Bring its new commits into your branch with a rebase or a merge.",
    "rescue.branch-behind-main.why":
        "Both ways end with your branch containing everything from main. A rebase replays your commits on top of the newest main, which gives a straight history but creates new commits, so a branch you already pushed needs a force push. A merge adds one merge commit and rewrites nothing, which is the safe choice when others work on the same branch.",
    "rescue.branch-behind-main.terms":
        "update branch, sync with main, behind main, out of date, rebase onto main, merge main into branch",
    "rescue.branch-behind-main.rebase.label": "Rebase",
    "rescue.branch-behind-main.rebase.1": "Make sure you are on your feature branch.",
    "rescue.branch-behind-main.rebase.2": "Gets the newest commits from the remote without changing your files.",
    "rescue.branch-behind-main.rebase.3":
        "Replays your commits on top of the latest main. Conflicts? See the guide on rebase conflicts.",
    "rescue.branch-behind-main.rebase.4":
        "Only if you had pushed the branch before. Ignore Git's hint to pull here: it would mix the old copies back in. `--force-if-includes` still stops if a teammate pushed to the branch in the meantime.",
    "rescue.branch-behind-main.merge.label": "Merge",
    "rescue.branch-behind-main.merge.1": "Make sure you are on your feature branch.",
    "rescue.branch-behind-main.merge.2": "Gets the newest commits from the remote without changing your files.",
    "rescue.branch-behind-main.merge.3":
        "Merges main's new commits into your branch with one merge commit. Safe on shared branches.",

    "rescue.wrong-branch-name.phrase": "gave my branch the wrong name",
    "rescue.wrong-branch-name.summary": "Rename a branch locally, and on the remote too if you already pushed it.",
    "rescue.wrong-branch-name.why":
        "Renaming only changes the label. Commits and history stay the same. On the remote there is no rename, so you push the new name and delete the old one. The `-u` matters: after the rename, the branch still tracks the old remote name, and plain `git push` would refuse until you point it at the new one.",
    "rescue.wrong-branch-name.terms": "rename branch, typo in branch name, change branch name, move branch",
    "rescue.wrong-branch-name.local.1":
        "Renames the branch you are on. For another branch: `git branch -m old-name new-name`.",
    "rescue.wrong-branch-name.pushed.1": "Rename it locally first.",
    "rescue.wrong-branch-name.pushed.2":
        "Pushes the new name and makes it the upstream, so plain `git push` works again.",
    "rescue.wrong-branch-name.pushed.3":
        "Deletes the old name on the remote. On GitHub this closes open pull requests from it, so with an open PR rename the branch on GitHub instead.",

    "rescue.tagged-wrong-commit.phrase": "tagged the wrong commit",
    "rescue.tagged-wrong-commit.summary": "Move a tag to the right commit, locally and on the remote.",
    "rescue.tagged-wrong-commit.why":
        'Tags are meant to stay put, so Git will not move one silently. You delete it and create it again. Was the old tag annotated, with a message? Recreate it with `git tag -a v1.0 a1b2c3d -m "Release 1.0"`. Teammates who already fetched the old tag keep it until they run `git fetch --tags --force`.',
    "rescue.tagged-wrong-commit.terms": "move tag, retag, wrong tag, release tag, delete tag, tag already exists",
    "rescue.tagged-wrong-commit.local.1": "Deletes the tag. Git prints which commit it pointed to.",
    "rescue.tagged-wrong-commit.local.2": "Creates the tag again, on the right commit.",
    "rescue.tagged-wrong-commit.pushed.1": "Deletes the tag locally.",
    "rescue.tagged-wrong-commit.pushed.2": "Creates it again on the right commit.",
    "rescue.tagged-wrong-commit.pushed.3": "Deletes the old tag on the remote.",
    "rescue.tagged-wrong-commit.pushed.4": "Pushes the corrected tag.",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "had my push rejected",
    "rescue.push-rejected.summary":
        "Someone pushed before you did. Put your commits on top of theirs and push again, without force.",
    "rescue.push-rejected.why":
        "Git only accepts a push that builds on what the remote already has. A teammate's new commits are missing from your branch, so your push would erase them, and Git says no. `pull --rebase` fetches their commits and replays yours on top, after which your push is a simple step forward. Got uncommitted changes? Add `--autostash`.",
    "rescue.push-rejected.warning":
        "Does the message say non-fast-forward right after you amended or rebased commits you had pushed? Then pulling would undo your rewrite. Use `git push --force-with-lease` on your own branch instead.",
    "rescue.push-rejected.terms": "push rejected, cannot push, failed to push, remote contains work, behind remote",
    "rescue.push-rejected.default.1":
        "Fetches your teammates' commits and puts yours on top. Conflicts? Resolve them like in a rebase.",
    "rescue.push-rejected.default.2": "Goes through now.",

    "rescue.no-upstream-branch.phrase": "can't push: “has no upstream branch”",
    "rescue.no-upstream-branch.summary":
        "Your new branch does not exist on the remote yet. One push with -u creates it and links the two.",
    "rescue.no-upstream-branch.why":
        "A new local branch has no partner on the remote, so plain `git push` does not know where to go. `-u` (short for `--set-upstream`) pushes the branch and remembers the pairing, after which push and pull work without arguments. Since Git 2.37 you can make this automatic: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms": "no upstream, set upstream, first push, new branch push, tracking branch",
    "rescue.no-upstream-branch.default.1":
        "Pushes the branch and makes `origin/feature/login` its upstream. From now on plain `git push` and `git pull` just work.",

    "rescue.pull-divergent-branches.phrase": "can't pull: “You have divergent branches”",
    "rescue.pull-divergent-branches.summary":
        "You and the remote both have new commits, and Git wants to know how to combine them. Choose once, and the message is gone.",
    "rescue.pull-divergent-branches.why":
        "When both sides moved on, a pull can merge them or replay your commits on top. Recent versions of Git no longer pick one silently and ask you instead. Rebasing keeps the history a straight line; merging keeps every commit exactly as it was. Both are fine, the important part is choosing on purpose.",
    "rescue.pull-divergent-branches.terms": "divergent branches, reconcile, pull rebase, pull merge, fast-forward only",
    "rescue.pull-divergent-branches.default.1":
        "Replays your local commits on top of the remote ones: a straight history, no merge commit.",
    "rescue.pull-divergent-branches.default.2":
        "Optional: make it the default and never see the message again. Prefer merges? Use `false` instead of `true`.",

    "rescue.unrelated-histories.phrase": "get “refusing to merge unrelated histories”",
    "rescue.unrelated-histories.summary":
        "Your local repository and the remote started separately, typically with a README created on GitHub. Join them once.",
    "rescue.unrelated-histories.why":
        "The two histories share no common commit, so Git refuses to merge them by default to protect you from combining two unrelated projects by mistake. When they really are the same project, the flag allows the merge once. If both sides have a file with the same name, such as README.md, resolve that conflict like any other.",
    "rescue.unrelated-histories.terms": "unrelated histories, new repository, first push, readme, github repo created",
    "rescue.unrelated-histories.default.1":
        "Merges the remote history, often just a README, into yours. `--no-rebase` makes it a merge no matter how pull is configured.",
    "rescue.unrelated-histories.default.2": "Pushes the combined history and links main to origin/main.",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "don't know which commit broke the app",
    "rescue.find-breaking-commit.summary":
        "Let Git find the guilty commit with a binary search: a handful of tests, even across hundreds of commits.",
    "rescue.find-breaking-commit.why":
        "bisect halves the suspect range with every answer. Between a good and a bad commit 100 commits apart, you test about seven times. It works with any test you can run: open the app, run a script. `git bisect run npm test` even does the testing for you.",
    "rescue.find-breaking-commit.terms": "which commit broke, regression, find bug, binary search, first bad commit",
    "rescue.find-breaking-commit.default.1": "Starts the search.",
    "rescue.find-breaking-commit.default.2": "The commit you are on is broken.",
    "rescue.find-breaking-commit.default.3": "This one still worked. Git checks out a commit halfway in between.",
    "rescue.find-breaking-commit.default.4":
        "Test the app, then answer `git bisect good` or `git bisect bad`. Repeat until Git names the first bad commit.",
    "rescue.find-breaking-commit.default.5": "Ends the search and takes you back to where you started.",

    "rescue.who-changed-this-line.phrase": "need to know who changed this line and why",
    "rescue.who-changed-this-line.summary":
        "Find the commit behind any line of code, with its author, date and the reason it was written.",
    "rescue.who-changed-this-line.why":
        "blame labels every line with the commit that last touched it. That commit's message and diff usually tell you why. To follow a line through all its changes, not just the last one, use `git log -L 10,20:index.html`. And `-w` makes blame skip commits that only changed whitespace.",
    "rescue.who-changed-this-line.terms": "blame, who wrote this, author of line, line history, annotate",
    "rescue.who-changed-this-line.default.1": "Shows commit, author and date for lines 10 to 20.",
    "rescue.who-changed-this-line.default.2":
        "Shows that commit's message and full diff. Drop a leading `^` from the hash if blame printed one.",
};

export default rescue;
