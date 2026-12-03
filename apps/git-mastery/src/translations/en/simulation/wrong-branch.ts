const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "Committed straight to main",
    "sim.wrongBranch.teaser": "I accidentally committed straight to main, and now GitHub is rejecting my push 😅",

    "sim.wrongBranch.intro1": "Hey, got a minute? I think I broke something 😅",
    "sim.wrongBranch.intro2":
        "My fix for the newsletter form is done, two commits. But when I push, GitHub says no. Have a look at the terminal.",
    "sim.wrongBranch.intro3":
        "Jonas said this morning that nothing goes straight to main here, everything goes through a branch and a pull request. Can you move my two commits to `fix/newsletter-form` and push that branch?",

    "sim.wrongBranch.q.pushed": "Did anything reach GitHub?",
    "sim.wrongBranch.a.pushed": "No, the push was rejected. So the two commits only exist here on my laptop.",
    "sim.wrongBranch.q.why": "Why does GitHub reject it?",
    "sim.wrongBranch.a.why":
        "Our main is protected: everything has to come in through a pull request, so someone can review it first. Even Jonas can't push to main directly.",
    "sim.wrongBranch.q.keep": "Do you want to keep the commits?",
    "sim.wrongBranch.a.keep": "Yes, definitely! The validation works. It just doesn't belong on main.",

    "sim.wrongBranch.hint1":
        "Someone told me a branch is just a label on a commit. Could we stick a new label on my last commit? Something like `git branch fix/newsletter-form`.",
    "sim.wrongBranch.hint2":
        "My commits are safe on the branch now. My main should look exactly like GitHub's again, and `origin/main` is what GitHub has: `git reset --hard origin/main` while you're on main.",
    "sim.wrongBranch.hint3":
        "Now the branch just needs to go up. The first time, Git needs to know where it belongs: `git push -u origin fix/newsletter-form`. The `-u` remembers it for next time.",
    "sim.wrongBranch.hint4":
        "The whole thing in order: `git branch fix/newsletter-form` (save), `git reset --hard origin/main` (clean up main), `git push -u origin fix/newsletter-form` (push).",

    "sim.wrongBranch.goal.branch": "My two commits are on a branch called `fix/newsletter-form`",
    "sim.wrongBranch.goal.main": "My main matches GitHub again, with nothing of mine left on it",
    "sim.wrongBranch.goal.pushed": "The branch is on GitHub, so I can open the pull request",
    "sim.wrongBranch.bonus": "My commits are never gone, not even for a moment",

    "sim.wrongBranch.r.lost1": "Wait… where did my two commits go?! 😰",
    "sim.wrongBranch.r.lost2": "Please tell me they're not gone.",
    "sim.wrongBranch.r.recovered": "Phew, they're back! How did you find them?",
    "sim.wrongBranch.r.pushMainAgain": "See? That's exactly what I got. main doesn't accept anything directly.",
    "sim.wrongBranch.r.upstreamMismatch":
        "Ah, because the branch used to be main, it's still hooked up to `origin/main`. Git wants to know where it should go now.",
    "sim.wrongBranch.r.status": "“Your branch is ahead of 'origin/main' by 2 commits”: those are my two, right?",
    "sim.wrongBranch.r.log": "Right, the top two are mine. The rest is from the team.",
    "sim.wrongBranch.r.wrongName":
        "Oh, the branch is there! Only Jonas said fix branches are always called `fix/…`. Can you rename it to `fix/newsletter-form`?",
    "sim.wrongBranch.r.branchCreated": "Oh nice, the branch is there! But main still has my commits, doesn't it?",
    "sim.wrongBranch.r.mainClean": "And main is clean again. Now it just needs to go up?",

    "sim.wrongBranch.outro1": "It's there! I'll open the pull request right away.",
    "sim.wrongBranch.outro2": "Thanks, you really saved my day 🙌",

    "sim.wrongBranch.debrief.summary":
        "Lena's two commits were fine, they were just on her local main, and GitHub only takes main through pull requests. A branch is only a pointer to a commit, so nothing had to be copied: a new branch pointed at her work, main went back to `origin/main`, and the branch went to GitHub.",
    "sim.wrongBranch.debrief.tip":
        "Save first, then reset. As long as a branch points at your work, `git reset --hard` can't lose it. And if it ever does, `git reflog` remembers every commit HEAD was on.",
};

export default wrongBranch;
