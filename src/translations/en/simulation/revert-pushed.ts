const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Broken in production",
    "sim.revertPushed.teaser":
        "Checkout is broken in production and I'm stuck on the incident call. Can you take my laptop? 🔥",

    "sim.revertPushed.intro1":
        "Got a minute? Checkout has been broken in production since yesterday's deploy: the cart total only shows the price of the last item 🔥",
    "sim.revertPushed.intro2":
        "I'm on the incident call, so take my laptop. My guess is something in `src/cart.js`, but I haven't had time to look.",
    "sim.revertPushed.intro3":
        "`main` is pushed and everyone has pulled it, so no rewriting history and no force push. Every push to main deploys: find the commit that broke it and get the fix out, without taking anything else with it.",

    "sim.revertPushed.q.pushed": "Has anyone pulled since yesterday?",
    "sim.revertPushed.a.pushed":
        "Everyone. It went out with yesterday's deploy, and the whole team has pulled main since. So whatever we do goes on top: nobody's history gets rewritten.",
    "sim.revertPushed.q.coupons": "Is there anything that must not break?",
    "sim.revertPushed.a.coupons":
        "Tim's coupon codes. They went live this morning, and marketing has already sent the newsletter with `WELCOME10`. If those stop working, that's the next incident.",
    "sim.revertPushed.q.rollback": "Can't we just roll back the deploy?",
    "sim.revertPushed.a.rollback":
        "Our deploy is just whatever is on `main`, there's no rollback button. Going back to yesterday would also take this morning's work offline. Fix main, and production follows a minute later.",

    "sim.revertPushed.hint1":
        "The total only counts the last item, and it started with yesterday's deploy. Which of yesterday's commits changed `src/cart.js`, and how? Let's find that one commit and undo only that.",
    "sim.revertPushed.hint2":
        "`git log -p -- src/cart.js` or `git blame src/cart.js` shows who changed which line. And to take back a commit that's already pushed, there's `git revert`: it adds a new commit that does the exact opposite, and everything after it stays.",
    "sim.revertPushed.hint3":
        "`git revert` with the id of “Simplify cart total” takes back exactly my one line, so Tim's coupon lines stay. Then a plain `git push`: it only adds a commit on top, so it goes through without force and deploys the fix.",
    "sim.revertPushed.hint4":
        "The whole route: `git log -p -- src/cart.js` (find it), `git revert <id>` (a new commit, the exact opposite of mine), `git push` (deploys). If an earlier attempt is already on GitHub, take that back with `git revert` too. If my `main` moved back, `git reset --hard origin/main` first. In the end my `main` should be exactly GitHub's.",

    "sim.revertPushed.goal.history": "The history everyone has pulled stays as it is: the fix goes on top",
    "sim.revertPushed.goal.fixed": "On GitHub, the cart adds up every item again, and Tim's coupons still work",
    "sim.revertPushed.goal.synced": "My `main` here has the fix too and matches GitHub, nothing left over",
    "sim.revertPushed.bonus": "A clean revert: exactly one new commit that takes back mine, nothing else",

    "sim.revertPushed.r.couponsLive":
        "Uh, did someone touch the coupons? `WELCOME10` stopped working on prod a minute ago 😳",
    "sim.revertPushed.r.mainLostCommits":
        "Hm, my `main` is missing commits now that have been on GitHub since yesterday. You'd only get them out up there with a force push, and that's off the table.",
    "sim.revertPushed.r.couponsGone":
        "The total adds up again, sure. But now Tim's coupons are gone! That's yesterday's whole file, not just my line.",
    "sim.revertPushed.r.culprit": "There: `total =` instead of `total +=`. And the author is… me. Great 🤦",
    "sim.revertPushed.r.forced":
        "That went through, but please no `--force` on main, not even when it happens to lose nothing. A new commit on top goes up with a plain `git push`.",
    "sim.revertPushed.r.bisectRun":
        "There's no test script on this laptop for `bisect run`. Mark them by hand, `good` or `bad`: one look at `src/cart.js` tells you.",
    "sim.revertPushed.r.editor":
        "Only `nano` on this laptop, sorry. `nano src/cart.js` if you want to change something.",
    "sim.revertPushed.r.look": "Good, look first. I've been staring at dashboards for an hour, not at Git.",

    "sim.revertPushed.f.historyRewritten.line1": "Stop. GitHub's `main` no longer has the history everyone pulled 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "And that deployed too. Now nobody's laptop matches GitHub, and my phone is already buzzing.",
    "sim.revertPushed.f.historyRewritten.explanation":
        "`main` was shared: deployed, pulled by the whole team, and Tim, Malik and Aylin had built on it. Rewriting it on GitHub (a reset or rebase plus a force push) swaps the history everyone has for a different one. Dropped commits vanish from production at once, and everyone's next pull fights with history that no longer exists: duplicate commits, conflicts, or someone force-pushing the old version back. A pushed mistake is undone with a new commit on top: `git revert`.",
    "sim.revertPushed.f.historyRewritten.rescue":
        "Put back exactly what was there, fast: the old tip is in your reflog (`git reflog`, right before the reset). `git push --force-with-lease origin <old-id>:main` restores it. Tell the team channel at once, so nobody pulls or pushes the rewritten version in between. Then do it properly: `git revert` the broken commit and push normally.",

    "sim.revertPushed.outro1":
        "Deploy's through, and the cart adds up every item again ✅ Tim's coupons still work too.",
    "sim.revertPushed.outro2":
        "Into the incident doc it goes: cause “Simplify cart total” (mine 🙈), fixed with a new commit on top, nothing rewritten. Thanks!",

    "sim.revertPushed.debrief.summary":
        "Jonas's “Simplify cart total” turned `total = total + …` into `total = …`, so the loop kept only the last item's price. It was deployed and pulled by everyone, and this morning Tim's coupon codes landed in the same file, a few lines away. `git revert` added one new commit that takes back exactly that line: the coupons stayed, and nobody's history changed.",
    "sim.revertPushed.debrief.note.id": "the id of “Simplify cart total” from the log",
    "sim.revertPushed.debrief.tip":
        "Pushed means shared: undo it with a new commit (`git revert`), never by rewriting history. And revert the commit, not the file: an old copy of a file throws away everything that changed in it since.",
};

export default revertPushed;
