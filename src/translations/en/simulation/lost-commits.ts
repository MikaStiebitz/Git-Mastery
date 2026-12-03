const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "Undid one commit, lost three",
    "sim.lostCommits.teaser": "I only wanted to undo my last commit. Now all three are gone 😱",

    "sim.lostCommits.intro1": "Hi! Do you have a minute? I think I just deleted my whole morning 😬",
    "sim.lostCommits.intro2":
        "I had three commits on `feature/dark-mode`. The last one, the neon accent color, looked awful, so I ran `git reset --hard HEAD~1`. Nothing changed in my editor, so I ran it again. And once more, to be sure.",
    "sim.lostCommits.intro3":
        "Now the log looks like I never started. Stack Overflow says `{command}` undoes a reset, but today I'm not typing anything I don't understand. Can you bring back my toggle and the dark colors? Only the neon should stay gone.",

    "sim.lostCommits.q.pushed": "Did you push the branch?",
    "sim.lostCommits.a.pushed":
        "No, it only exists on this laptop. Nobody else has it, I wanted to open the pull request after the design review.",
    "sim.lostCommits.q.intent": "What did you want to do in the first place?",
    "sim.lostCommits.a.intent":
        "Just throw away the neon commit and keep the two before it. The toggle and the dark surfaces are good, only the neon green has to go.",
    "sim.lostCommits.q.urgent": "Is it urgent?",
    "sim.lostCommits.a.urgent":
        "A bit: the design review is this afternoon, and I wanted to show dark mode there. Without the neon, please 🙈",

    "sim.lostCommits.hint1":
        "I once read that Git doesn't delete commits right away, it just stops showing them. And that it keeps a kind of diary of everything HEAD did. Could my three still be in there?",
    "sim.lostCommits.hint2":
        "`git reflog` is that diary: every move of HEAD, newest at the top. Below my three resets and the neon is `commit: Add dark surface colors`, my branch right before the neon. `git reset --hard <id>`, with the id at the start of that line, puts the branch back there, and the toggle comes along because it sits underneath.",
    "sim.lostCommits.hint3":
        "Both good commits are back! Now the branch has to end at `Add dark surface colors`, with nothing changed. Neon still on top? `git reset --hard HEAD~1`, but only once this time: nobody else has the branch, so the neon can simply disappear. Files marked as changed? `git reset --hard` with nothing after it makes them match the commit again.",
    "sim.lostCommits.hint4":
        "The whole way: `git reflog`, find the line `commit: Add dark surface colors`, then `git reset --hard <id>` with the id from the start of that line. If Git says “detached HEAD”, run `git switch feature/dark-mode` first, then the reset. Afterwards `git status` says clean and `git log` ends with my two good commits.",

    "sim.lostCommits.goal.back": "My two good commits are back on `feature/dark-mode`",
    "sim.lostCommits.goal.neonGone":
        "Only the neon is gone: my branch is checked out, exactly as it was right before it",
    "sim.lostCommits.bonus": "No extra undo commit: the branch was never pushed, so the neon can just vanish",

    "sim.lostCommits.r.revert":
        "That works too! But the branch was never pushed. Do we really need an extra commit that undoes the neon?",
    "sim.lostCommits.r.detached": "Wait, it says “detached HEAD”. Am I detached now? Is that bad? 😅",
    "sim.lostCommits.r.filesChanged": "Hm, why does it say my files are changed? I haven't touched anything.",
    "sim.lostCommits.r.oneBack": "One is back! 🎉 But `Add dark surface colors` is still missing…",
    "sim.lostCommits.r.goneAgain":
        "Wait, now it's all gone again 😵 Every step lands somewhere else. Can we look first before the next one?",
    "sim.lostCommits.r.allBack": "All three are back!! Now just the neon, carefully this time.",
    "sim.lostCommits.r.reflog": "Wait, Git wrote down everything I did?! That exists? 😮",
    "sim.lostCommits.r.look": "See? Not a trace of my three commits. Where does a commit even go when it's “gone”?",
    "sim.lostCommits.r.noSuchTool": "That's not on my laptop, I think. I only have Git here, and nano for editing.",

    "sim.lostCommits.outro1": "Toggle back, dark surfaces back, neon gone. Just in time for the design review 🌙",
    "sim.lostCommits.outro2":
        "And `git reflog` goes on a sticky note. Next time I look before I type the same thing three times.",

    "sim.lostCommits.debrief.summary":
        "Every `git reset --hard HEAD~1` worked: each one moved `feature/dark-mode` back by a commit (the editor just hadn't reloaded), until the branch was back on `main`. The commits were never deleted. `git reflog` lists every place HEAD has been, so the branch as it was right before the neon was one `git reset --hard` away. The command from Stack Overflow would only have undone the last of the three resets.",
    "sim.lostCommits.debrief.tip":
        "When commits seem gone, read `git reflog` before you type anything else: it lists every place HEAD has been, and `git reset --hard` with an id from it takes you back. Don't copy reflog commands blindly: the numbers shift with every step, the id at the start of a line does not. And reset is for history only you have; once a branch is pushed, revert instead.",
};

export default lostCommits;
