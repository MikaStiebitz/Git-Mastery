const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Hotfix mid-feature",
    "sim.hotfixStash.teaser":
        "The shop shows `19.9 €`, the fix is one line, and Git won't even let me switch to main. My wishlist is half done 😬",

    "sim.hotfixStash.intro1":
        "Hey, got a minute? It's urgent 😬 The shop shows prices like `19.9 €`, and support already has three tickets.",
    "sim.hotfixStash.intro2":
        "The bug is in `src/price.js`: `toFixed(1)` has to be `toFixed(2)`. In lumo-shop we push straight to `main`, never with force, and every push to main deploys automatically.",
    "sim.hotfixStash.intro3":
        "The catch: I'm in the middle of the wishlist on `feature/wishlist`, and Git won't let me switch to main. My wishlist changes aren't committed and must not get lost. Can you get the fix out and give me my wishlist back afterwards?",

    "sim.hotfixStash.q.commit": "Can't you just commit it?",
    "sim.hotfixStash.a.commit":
        "I'd rather not. It's half done and doesn't even run yet. I don't want a broken commit in my history, not even on my own branch. When we're done, it should be exactly like now: changed, not committed.",
    "sim.hotfixStash.q.main": "What's allowed on main?",
    "sim.hotfixStash.a.main":
        "Only the fix, ideally as one small commit: if it causes trouble, we revert exactly that one. Everything on main is live a minute later. And no force push, main is what's live and what everyone builds on.",
    "sim.hotfixStash.q.ship": "When does the wishlist go live?",
    "sim.hotfixStash.a.ship":
        "In two weeks, at the end of the sprint. Until then not a single line of it goes live. So the fix can't wait for my branch, it has to go out on its own.",

    "sim.hotfixStash.hint1":
        "Isn't there a drawer for half-done work? `git stash` clears the desk, and with `-u` it also takes `wishlist.css`, which Git doesn't track yet. After that, `git switch main` works.",
    "sim.hotfixStash.hint2":
        'On main: fix the line with `nano src/price.js`, then `git commit -am "Fix: show prices with two decimals"` and `git push`. `-a` only takes files Git already tracks, so nothing from the wishlist can sneak into the hotfix.',
    "sim.hotfixStash.hint3":
        "The fix is live! Now back with `git switch feature/wishlist`, then `git stash pop`: it puts my changes back into the files and removes them from the stash. If they ended up in a commit instead, `git reset HEAD~1` takes the commit back and keeps the files.",
    "sim.hotfixStash.hint4":
        'The whole thing: `git stash -u` (clear the desk), `git switch main`, `nano src/price.js` (fix), `git commit -am "Fix: show prices with two decimals"`, `git push` (deploy), `git switch feature/wishlist`, `git stash pop` (wishlist back).',

    "sim.hotfixStash.goal.fix": "The fix is live: `main` on GitHub shows prices with two decimals",
    "sim.hotfixStash.goal.clean": "Nothing of my wishlist went out with the hotfix",
    "sim.hotfixStash.goal.back":
        "Afterwards I'm back on `feature/wishlist`, with my changes exactly as I left them, not committed",
    "sim.hotfixStash.bonus": "The hotfix is one single commit that changes only `src/price.js`",

    "sim.hotfixStash.r.stylesInHotfix":
        "Stop: `wishlist.css` in the hotfix? That's part of the wishlist, it must not go live!",
    "sim.hotfixStash.r.workOnMain":
        "Uh, my half-done wishlist on main? That's not where it belongs, it goes on my branch.",
    "sim.hotfixStash.r.fixOnFeature":
        "Hm, now the fix sits on top of my wishlist commits. Those only go live in two weeks!",
    "sim.hotfixStash.r.whereIsMyWork": "Wait, where's my wishlist?! That's half my day! 😰",
    "sim.hotfixStash.r.workBack": "Phew, there it is. Exactly as I left it.",
    "sim.hotfixStash.r.wipCommitted":
        "My half-done code is a commit now 😬 Can you take that commit back, but keep my changes in the files?",
    "sim.hotfixStash.r.deployed":
        "Deploy is running… `19.90 €` instead of `19.9 €` 🎉 Now I just need my wishlist back.",
    "sim.hotfixStash.r.switchRefused": "See? That's exactly what it keeps telling me.",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, nice idea! Git here doesn't have it, though. Let's park my stuff in the stash instead.",
    "sim.hotfixStash.r.editor": "I always use `nano` for quick edits, nothing else is installed here.",
    "sim.hotfixStash.r.status":
        "Yep: `wishlist.js` is half rewritten, `wishlist.css` is brand new. That's my whole afternoon.",

    "sim.hotfixStash.f.mainRewritten.line1": "Wait, main on GitHub just lost commits?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "And the deploy is building exactly that right now…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "A force push replaces `main` on GitHub with your version and drops every commit that isn't in it. Here main deploys automatically, so the shop went live without them, and everyone who pulled before now has a history that no longer fits. A hotfix is always a new commit on top, pushed without force. And if something slipped in, another commit takes it out again.",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "The dropped commits still exist on this laptop: `git reflog` shows them, and the push printed the old id. Merge them back (`git merge <old-id>`) and push normally, so main has everything again without another force push. And tell the team in the channel before anyone pulls.",
    "sim.hotfixStash.f.workLost.line1": "My wishlist… it's gone. Not in the stash, not in a commit, nowhere. 😶",
    "sim.hotfixStash.f.workLost.line2": "That was my whole day.",
    "sim.hotfixStash.f.workLost.explanation":
        "Uncommitted changes exist in exactly one place: the files on the disk. `switch -f`, `checkout -f`, `restore` and `reset --hard` overwrite them without asking, and `git stash drop` or `clear` throws a stash away before anyone popped it. Git can't bring back what it never stored. Park the work first with `git stash -u` (or a commit) and pop it on the branch it belongs to.",
    "sim.hotfixStash.f.workLost.rescue":
        "Look outside Git first: many editors keep a local history of every file (VS Code: Timeline, JetBrains: Local History). A dropped stash still exists for a while: the `Dropped … (<id>)` line shows its id, and `git stash apply <id>` brings it back. Changes that were never stashed, staged or committed have to be written again.",

    "sim.hotfixStash.outro1": "Deploy is through: `19.90 €` everywhere again 🎉",
    "sim.hotfixStash.outro2":
        "And my wishlist is exactly where I left it, not even committed. You saved my afternoon, thanks!",

    "sim.hotfixStash.debrief.summary":
        "Kenji's half-done wishlist was uncommitted changes, and those belong to no branch: Git carries them along when it can (the new `wishlist.css`) and refuses to switch when it would have to overwrite them (`wishlist.js`, which main doesn't have). `git stash -u` put both aside, main got a one-line hotfix on its own, and `git stash pop` back on his branch returned everything as it was.",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` back to `toFixed(2)`",
    "sim.hotfixStash.debrief.tip":
        "Uncommitted work sits on your desk, not on a branch. Before switching for something urgent: `git stash -u` (the `-u` takes new files too), afterwards `git stash pop` on the same branch. Commit hotfixes with `git commit -a` or name the files, because `git add .` sweeps in whatever is lying around. At a real job, `git worktree add ../hotfix main` also gives you a second checkout, and your desk stays exactly as it is.",
};

export default hotfixStash;
