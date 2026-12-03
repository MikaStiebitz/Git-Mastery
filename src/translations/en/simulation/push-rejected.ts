const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push rejected",
    "sim.pushRejected.teaser": "GitHub rejected my push, and I just want to go home. It's one commit! 😩",

    "sim.pushRejected.intro1":
        "Hey, got a sec? My rate limiting for `/login` is done. One commit, then I'm out of here.",
    "sim.pushRejected.intro2":
        "But `git push` won't go through, something about “fetch first”. Aylin pushed to main this morning, is that why?",
    "sim.pushRejected.intro3":
        "Can you get my commit onto main? Just no force push, please. That's the one rule Jonas is strict about 😅",

    "sim.pushRejected.q.rules": "Are there any rules for main here?",
    "sim.pushRejected.a.rules":
        "Small stuff goes straight onto main, no pull request. Jonas wants main as one straight line, so no merge commits if we can help it. And never force-push main: everyone pulls from it.",
    "sim.pushRejected.q.pr": "Should this go through a pull request?",
    "sim.pushRejected.a.pr":
        "No, not in lumo-api. Small changes go straight to main, that's fine. A separate branch would just sit there.",
    "sim.pushRejected.q.aylin": "What did Aylin push?",
    "sim.pushRejected.a.aylin":
        "Payments stuff, she posted it in the channel this morning. Nowhere near login, so it shouldn't get in the way of my change.",

    "sim.pushRejected.hint1":
        "Git said “fetch first”. So GitHub has commits I don't have yet. Can we bring those in first, without losing mine?",
    "sim.pushRejected.hint2":
        "That's what `git pull` is for: it fetches GitHub's commits and combines them with mine. With `--rebase`, my commit goes on top instead of getting a merge commit, the way Jonas likes it.",
    "sim.pushRejected.hint3":
        "My main now has everything GitHub has, plus my commit on top. That makes it a plain fast-forward for GitHub: `git push`. If someone was faster again, it's `git pull --rebase` and `git push` once more.",
    "sim.pushRejected.hint4":
        "The whole thing: `git pull --rebase` (GitHub's commits in, mine on top), then `git push`. Rejected again? Then someone pushed in between: `git pull --rebase` and `git push` again, as often as it takes. Never `--force` on main.",

    "sim.pushRejected.goal.team": "My push keeps everything the team put on `main`, exactly as they wrote it",
    "sim.pushRejected.goal.pushed": "My rate limiting is on `main` on GitHub",
    "sim.pushRejected.goal.synced": "My `main` matches GitHub's again, nothing left over",
    "sim.pushRejected.bonus": "Jonas wants `main` without merge commits: one straight line",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: pushed a quick hotfix to main, CORS was blocking checkout. Sorry for cutting in.",

    "sim.pushRejected.r.leaseSaved":
        "Huh, `--force-with-lease` refused: GitHub has commits we never fetched. Good thing, a plain `--force` would have wiped them.",
    "sim.pushRejected.r.rejectedAgain": "Again?! 😩 Oh wait, Jonas just pushed a hotfix. Of course he did.",
    "sim.pushRejected.r.malikGone":
        "Wait… where did my rate limiting go?! 😰 Please tell me Git still has it somewhere.",
    "sim.pushRejected.r.aylinUndone":
        "Hold on: what's staged now would undo Aylin's payment changes. My commit shouldn't touch her files!",
    "sim.pushRejected.r.forcedOk":
        "Okay, that worked, because nothing got overwritten this time. But please don't make `--force` on main a habit. One second later and someone's work would be gone.",
    "sim.pushRejected.r.mergeCommit":
        "Hm, a merge commit. Jonas doesn't like those on main… Can we do it without? Not a must, though.",
    "sim.pushRejected.r.malikBack": "Phew, it's back. Don't scare me like that 😅",
    "sim.pushRejected.r.otherBranch":
        "A separate branch? We don't do pull requests for small stuff in lumo-api. It has to go onto `main` itself.",
    "sim.pushRejected.r.fetchedAgain": "Good call to get the latest from GitHub first. Jonas just beat us to it.",
    "sim.pushRejected.r.config": "Leave my Git config alone, please 😄 Let's just do it by hand this time.",
    "sim.pushRejected.r.look":
        "Looks normal to me: my commit on top of what I pulled yesterday. So what's GitHub's problem?",

    "sim.pushRejected.f.aylinLost.line1": "Wait. Aylin's commits are gone from main on GitHub?! 😱",
    "sim.pushRejected.f.aylinLost.line2": "She'll notice the moment she pulls. And Jonas will notice before her.",
    "sim.pushRejected.f.aylinLost.explanation":
        "A force push replaces the branch on GitHub with your version, and every commit only GitHub had is simply dropped. Here those were Aylin's payment changes. Everyone who pulls now gets a main without them, and everyone who already had them is left with a history that no longer fits GitHub's. That's why teams ban force pushes on shared branches: integrate first (`git pull --rebase`), then push normally.",
    "sim.pushRejected.f.aylinLost.rescue":
        "Nothing is lost for good: Aylin still has her two commits on her laptop. Tell her and the team right away, before anyone else pulls. Aylin then runs `git fetch`, `git rebase origin/main` and `git push`: her commits go back on top of the new main, without another force push. Not `git pull --rebase`: it remembers that her commits were on GitHub, takes them as removed on purpose and drops them from her laptop too.",
    "sim.pushRejected.f.jonasLost.line1":
        "Wait. Jonas just wrote that he pushed a hotfix… and now it's gone from main?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "That was the CORS fix for checkout. Checkout is broken again.",
    "sim.pushRejected.f.jonasLost.explanation":
        "A force push replaces `main` on GitHub with your version, no matter what's there. Jonas had pushed his hotfix seconds earlier, so it was simply dropped, and checkout broke again. That's why nobody force-pushes a shared branch: you can't see what arrived a second ago. A normal push would have been rejected and kept it safe: then you pull once more and push again.",
    "sim.pushRejected.f.jonasLost.rescue":
        "Jonas still has his hotfix on his laptop, so it isn't gone for good. Tell him right away, before anyone pulls. He runs `git fetch`, `git rebase origin/main` and `git push`, and the fix is back on top of main, without another force push. Not `git pull --rebase`: it remembers that the hotfix was on GitHub, takes it as removed on purpose and drops it from his laptop too.",

    "sim.pushRejected.outro1": "It's through! Rate limiting is live on main 🎉",
    "sim.pushRejected.outro2": "And everything from Aylin and Jonas is still there. Thanks, I'm off home 👋",

    "sim.pushRejected.debrief.summary":
        "Nothing was broken. Aylin had pushed two commits to main that Malik didn't have yet, and GitHub refuses any push that would drop commits it already has. Bringing her commits in and putting Malik's on top turned his push into a fast-forward. Then Jonas pushed a hotfix in between, so it happened once more, and the same fix worked once more.",
    "sim.pushRejected.debrief.tip":
        "“Rejected, fetch first” means someone was faster, not that something broke. Pull, then push again, as often as it takes. `git pull --rebase` puts your commits on top and keeps main a straight line; current Git won't even run a plain `git pull` on diverged branches until you choose merge or rebase. And never `--force` a shared branch: you can't see what was pushed a second ago.",
};

export default pushRejected;
