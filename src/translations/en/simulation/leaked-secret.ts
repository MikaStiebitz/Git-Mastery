const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Live key in a commit",
    "sim.leakedSecret.teaser": "I almost pushed our live payment key to GitHub. It's in one of my commits 🙈",

    "sim.leakedSecret.intro1": "Hey, can you come over for a sec? I need a second pair of eyes before I push 😬",
    "sim.leakedSecret.intro2":
        "My payment webhook is done, two commits. I looked at them one last time, and there it is: my `.env` is in the config commit. With our live key for the payment provider.",
    "sim.leakedSecret.intro3":
        "Nothing is pushed yet. Can you get the key out of my commits so I can push the branch and open the PR? If the key lands on GitHub, I have to get it revoked at the payment provider right away.",

    "sim.leakedSecret.q.pushed": "Is any of it on GitHub already?",
    "sim.leakedSecret.a.pushed":
        "No, I stopped right before `git push`. And it has to stay that way: once the key is on GitHub, even for a minute, it counts as public. Then I have to get it revoked and swapped everywhere, and I'd rather not explain that to Jonas.",
    "sim.leakedSecret.q.env": "Can we just delete the `.env`?",
    "sim.leakedSecret.a.env":
        "Please don't! Without `.env` the app won't start on my laptop, it has my database and the key for testing. It just must never end up in Git.",
    "sim.leakedSecret.q.commits": "Does it matter if your two commits become one?",
    "sim.leakedSecret.a.commits":
        "The key matters more. But if you can, keep them as two: Jonas reviews commit by commit, and the config and the webhook are two different things.",

    "sim.leakedSecret.hint1":
        "The key is in the older of my two commits. A new commit that deletes `.env` won't help, the old one goes up with the push anyway. We have to change that commit itself. Nothing's pushed, so we're allowed to.",
    "sim.leakedSecret.hint2":
        "Two ways I know of: `git rebase -i HEAD~2` stops at an older commit if you mark it `edit`, so you can change it there. Or `git reset --soft HEAD~2` takes both commits apart and you commit again. Either way, `git rm --cached .env` takes the file out of Git but leaves it on my disk.",
    "sim.leakedSecret.hint3":
        "The key is out of my commits. Now `.env` belongs in the `.gitignore` so it can't sneak back in: `nano .gitignore`, add a line `.env`, then `git add .gitignore` and commit it. Then `git push -u origin feature/payment-webhook`. Only the push shows GitHub anything, so it comes last.",
    "sim.leakedSecret.hint4":
        "The whole thing: `git rebase -i HEAD~2` and change `pick` to `edit` in front of 'Add payment provider config'. When Git stops there: `git rm --cached .env`, `nano .gitignore` (add `.env`), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`. Then `git push -u origin feature/payment-webhook`. The rebase rewrites the old commit as if `.env` had never been in it, and replays the webhook commit on top.",

    "sim.leakedSecret.goal.key": "The key is in no commit on my laptop anymore, not even an older one",
    "sim.leakedSecret.goal.work": "My branch still has my config and my webhook, just without `.env`",
    "sim.leakedSecret.goal.ignore": "`.env` is in the committed `.gitignore`, so this can't happen again",
    "sim.leakedSecret.goal.env": "My local `.env` stays on my laptop, unchanged, and Git ignores it",
    "sim.leakedSecret.goal.pushed": "The branch is on GitHub with everything in it, so I can open the PR",
    "sim.leakedSecret.bonus": "My two commits stay two commits with their messages, just without `.env`",

    "sim.leakedSecret.r.workGone":
        "Wait, where are my config and my webhook? They're not on the branch and not in my files anymore 😰",
    "sim.leakedSecret.r.envGone":
        "Hold on, what happened to my local `.env`? Without it the app won't start 😟 I need it exactly as it was, just not in Git.",
    "sim.leakedSecret.r.removedOnTop":
        "Hm, but the key is still in the commit before. If I push now, it's on GitHub anyway, just one commit further down.",
    "sim.leakedSecret.r.keyElsewhere":
        "My branch is clean now. But another branch or tag here still has the old commits with the key. One `git push --all` and it's out after all. Can we get rid of it?",
    "sim.leakedSecret.r.ignoredButTracked":
        "Wait, `.env` is in the `.gitignore` now, but it's still in the commit?! I thought that's exactly what the `.gitignore` was for. Or does it only apply to files Git doesn't know yet?",
    "sim.leakedSecret.r.nano": "That doesn't exist in this terminal. I always edit files with `nano` anyway.",
    "sim.leakedSecret.r.filterRepo":
        "That's the big gun for history that's already on GitHub. We don't need it: nothing is pushed yet, it's just my two local commits.",
    "sim.leakedSecret.r.look":
        "Good idea to look first. The `.env` is in 'Add payment provider config', the older one. The webhook commit after it is fine.",

    "sim.leakedSecret.f.keyOnGitHub.line1": "No… the key is on GitHub now. 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "Cleaning up won't help anymore. I have to call the payment provider and get it revoked right now.",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "A push sends every commit of the branch, not only the latest one. As long as an older commit has the key, a commit that deletes the file changes nothing about that. Once a secret is on GitHub it counts as leaked: bots scan new pushes for keys within minutes, and clones, forks and caches keep copies that no history rewrite can reach. So get it out of the commits before the push, and if that's too late, revoke it.",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "Revoke the key at the provider first and issue a new one, which only goes into the local `.env` or the team's secret store. Then clean up: rewrite the branch without `.env` (or use `git filter-repo` if it's deep in the history), force-push it, and ask GitHub support to clear cached views. Check the provider's logs for anything the old key was used for, and tell the team what happened.",

    "sim.leakedSecret.outro1": "Pushed, and not a trace of the key 🙌 I'm opening the PR right now.",
    "sim.leakedSecret.outro2":
        "And with `.env` in the `.gitignore`, it can't happen to anyone else either. Thank you so much!",

    "sim.leakedSecret.debrief.summary":
        "Aylin's `.env` with the live payment key had slipped into her config commit, and her webhook commit sat on top of it. A commit that deletes the file would not have helped: a push sends the whole history, and the older commit would still have carried the key to GitHub. Because nothing was pushed yet, that commit itself could be rewritten without `.env`, and the `.gitignore` now keeps it out for good.",
    "sim.leakedSecret.debrief.note.edit": "put `edit` in front of “Add payment provider config”",
    "sim.leakedSecret.debrief.note.ignore": "add the line `.env`",
    "sim.leakedSecret.debrief.tip":
        "Look at what you're about to push (`git log -p` or `git show --stat`), and put `.env` into the `.gitignore` before the first commit. Unpushed history can be rewritten. Once a secret is pushed, revoke it first and clean up second. And don't count on GitHub's push protection: it only recognizes known key formats.",
};

export default leakedSecret;
