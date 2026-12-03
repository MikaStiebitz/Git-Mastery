const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Conflict in the pull request",
    "sim.mergeConflict.teaser": "My pull request has conflicts, and the client demo is coming up. Can you help? 😬",

    "sim.mergeConflict.intro1": "Hey, got a sec? The client demo is soon, and my banner PR won't merge 😬",
    "sim.mergeConflict.intro2":
        "GitHub says “This branch has conflicts that must be resolved”. So I fetched and merged `origin/main` into my branch, and now Git says CONFLICT. Have a look at the terminal.",
    "sim.mergeConflict.intro3":
        "Tim added a coupon link to the banner on main while I was changing the headline. I need both. Can you finish the merge and get my branch `feature/new-banner` back up to GitHub?",

    "sim.mergeConflict.q.result": "What should the banner look like in the end?",
    "sim.mergeConflict.a.result":
        "My new headline on top, Tim's coupon link right below it. The client wants to see both in the demo. Only the old “Welcome to Lumo” can go.",
    "sim.mergeConflict.q.branch": "Does anyone else work on your branch?",
    "sim.mergeConflict.a.branch":
        "No, `feature/new-banner` is just mine. Tim and Jonas only review the pull request. If you need to rewrite something on it, go ahead.",
    "sim.mergeConflict.q.main": "Can't we just put it on main directly?",
    "sim.mergeConflict.a.main":
        "No, main is protected. Everything goes in through a pull request, even for Jonas. GitHub only lets me merge once my branch has everything from main in it.",

    "sim.mergeConflict.hint1":
        "Tim's changes are out of my branch again. They have to come back in before we can solve anything: `git merge origin/main` starts the merge again, conflict included.",
    "sim.mergeConflict.hint2":
        "Git couldn't choose between two neighbouring lines, so it wrote both versions into `src/banner.js`, between `<<<<<<<` and `>>>>>>>`. Open it with `nano src/banner.js`, keep my headline and Tim's coupon link, and delete the old headline and the three marker lines.",
    "sim.mergeConflict.hint3":
        "The file is right now, but Git doesn't know that yet. `git add src/banner.js` marks the conflict as solved, `git commit` (or `git merge --continue`) finishes the merge, and `git push` updates the pull request. After a rebase it's `git rebase --continue`, then `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "The whole thing in order: `nano src/banner.js` (my headline and Tim's link, no markers), `git add src/banner.js`, `git merge --continue`, `git push`.",

    "sim.mergeConflict.goal.merged":
        "The merge is finished: my branch has the latest main, Tim's commit included, and all of my work",
    "sim.mergeConflict.goal.banner":
        "The banner has my new headline and Tim's coupon link, no conflict markers, and nothing else got lost",
    "sim.mergeConflict.goal.pushed": "My branch is on GitHub, so the pull request can be merged",
    "sim.mergeConflict.bonus":
        "No commit with `<<<<<<<` in it ever reaches GitHub. Last time, they ended up on the live site 🙈",

    "sim.mergeConflict.r.markersCommitted1": "Wait, those `<<<<<<<` lines are still in the commit! 😱",
    "sim.mergeConflict.r.markersCommitted2":
        "Last time they ended up on the live site. They really can't stay in there.",
    "sim.mergeConflict.r.couponLost": "Hm, now the coupon link is gone. I need both, my headline and Tim's link!",
    "sim.mergeConflict.r.headlineLost": "Wait, now my new headline is gone 😅 I need both, my headline and Tim's link.",
    "sim.mergeConflict.r.twoHeadlines":
        "The markers are gone, nice. But now there are two headlines: the old “Welcome to Lumo” has to go.",
    "sim.mergeConflict.r.notMarked": "But the file is done… Do we have to tell Git that somehow?",
    "sim.mergeConflict.r.mergeUndone":
        "Okay, everything is back to how it was before the merge. But without the merge, there's no new banner in the demo 😅",
    "sim.mergeConflict.r.status":
        "“both modified”: so Tim and I both changed `banner.js`. And the rest, Git already merged by itself?",
    "sim.mergeConflict.r.pushMain":
        "main doesn't take anything directly, it's protected. My changes go up on `feature/new-banner`, and the pull request does the rest.",
    "sim.mergeConflict.r.editor":
        "We don't have anything like that set up on this laptop. I just edit files with `nano`, or in the Files tab.",

    "sim.mergeConflict.outro1": "GitHub says “This branch has no conflicts with the base branch” ✅",
    "sim.mergeConflict.outro2": "I'm merging right now. Headline and coupon, both in the demo. Thanks so much!",

    "sim.mergeConflict.debrief.summary":
        "While Sofia changed the banner headline on her branch, Tim added a coupon link on main, on the line right below it. Git merges changes in different places on its own (the stylesheet and Lena's newsletter fix went through without a word), but changes on neighbouring lines need a human. Both changes stayed, `git add` marked the conflict as solved, a merge commit finished it, and the push brought the pull request up to date with main.",
    "sim.mergeConflict.debrief.note.resolve": "keep both, the new headline and the coupon link, and drop the markers",
    "sim.mergeConflict.debrief.tip":
        "A conflict isn't an error, it's Git asking you a question: which lines belong in the result? Read both sides, keep what both people meant, and delete every marker line. Before `git add`, check the file once more for `<<<<<<<`: Git doesn't check that for you.",
};

export default mergeConflict;
