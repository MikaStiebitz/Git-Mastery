// Reflog Rescue minigame.
//
// Placeholders: {hash}, {selector} (HEAD@{n}), {branch}, {copy} and the counters are filled in by
// the component and rendered as code where they are Git's own words. Text in `backticks` renders
// as code, isolated left-to-right so an RTL sentence cannot mirror `HEAD@{1}` or move the dash of
// `-m`. Commands, flags, hashes and Git's own messages stay in backticks in every language, and
// commit subjects stay in English: they are what Git prints.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "Reflog Rescue",
    "minigame.reflogRescue.description":
        "Find the lost commit in the reflog in as few moves as possible, then bring it back",
    "minigame.reflogRescue.category": "Recovery",

    "minigame.reflogRescue.intro.pitch":
        "Five Git accidents, five lost commits. Read the reflog, find what went missing in as few moves as possible, then pick the command that brings it back.",
    "minigame.reflogRescue.intro.read": "Read first: the reflog messages give most lost commits away.",
    "minigame.reflogRescue.intro.inspect": "Inspecting an entry with `git show` costs a move. So does a wrong guess.",
    "minigame.reflogRescue.intro.rescue":
        "Found it? Pick the command that brings it back. A quick, correct rescue earns a small bonus.",
    "minigame.reflogRescue.intro.meta": "{rounds} rounds · up to {max} points",
    "minigame.reflogRescue.intro.path": "Learning path: {path}",
    "minigame.reflogRescue.start": "Start the rescue",

    "minigame.reflogRescue.hud.round": "Round {round} of {total}",
    "minigame.reflogRescue.hud.moves": "Moves this round: {moves}",
    "minigame.reflogRescue.hud.bonus": "Speed bonus: {seconds} seconds left",
    "minigame.reflogRescue.hud.score": "Score: {score}",

    "minigame.reflogRescue.reflog": "Reflog entries",
    "minigame.reflogRescue.entry.inspected": "inspected",
    "minigame.reflogRescue.entry.wrong": "not the lost commit",
    "minigame.reflogRescue.entry.found": "the lost commit",
    "minigame.reflogRescue.console.idle": "Choose an entry. Inspect it, or call it if you already know.",
    "minigame.reflogRescue.console.ready": "{selector} is selected. Inspecting it costs a move.",
    "minigame.reflogRescue.console.announce": "{selector} inspected: “{subject}”, {date}, {summary}.",
    "minigame.reflogRescue.action.inspect": "Inspect {selector} with git show. Costs one move.",
    "minigame.reflogRescue.action.cost": "+1 move",
    "minigame.reflogRescue.action.shown": "shown",
    "minigame.reflogRescue.action.pick": "That's the lost commit",
    "minigame.reflogRescue.wrongPick": "{selector} isn't it.",

    "minigame.reflogRescue.why.current": "{hash} is where HEAD is right now, so it isn't lost.",
    "minigame.reflogRescue.why.reachable": "{hash} is still on {branch}, so nothing is lost there.",
    "minigame.reflogRescue.why.rewritten":
        "{hash} is the old copy of a commit the rebase replayed as {copy}. Its changes are still on {branch}.",

    "minigame.reflogRescue.found.title": "Found it: {selector} is the lost commit.",
    "minigame.reflogRescue.found.perfect": "Straight from the reflog, not a single move wasted.",
    "minigame.reflogRescue.found.moves": "Found in {moves} moves.",
    "minigame.reflogRescue.rescue.question": "Which command brings it back?",
    "minigame.reflogRescue.rescue.right": "Rescued!",
    "minigame.reflogRescue.rescue.wrong": "That won't rescue it.",
    "minigame.reflogRescue.rescue.answer": "The rescue:",
    "minigame.reflogRescue.points": "+{points} points",
    "minigame.reflogRescue.score.base": "{points} base",
    "minigame.reflogRescue.score.moves": "{points} extra moves",
    "minigame.reflogRescue.score.wrong": "{points} wrong command",
    "minigame.reflogRescue.score.floor": "{points} minimum",
    "minigame.reflogRescue.score.speed": "{points} speed bonus",
    "minigame.reflogRescue.next": "Next accident",
    "minigame.reflogRescue.toResults": "See the results",

    "minigame.reflogRescue.results.title": "Rescue report",
    "minigame.reflogRescue.results.outOf": "of {max} points",
    "minigame.reflogRescue.results.moves.one": "1 move",
    "minigame.reflogRescue.results.moves.other": "{moves} moves",
    "minigame.reflogRescue.results.rescued": "rescued",
    "minigame.reflogRescue.results.missed": "wrong command",
    "minigame.reflogRescue.verdict.flawless":
        "Flawless. Every commit found straight from the reflog and brought back with the right command.",
    "minigame.reflogRescue.verdict.solid": "Solid rescue work. A few detours, but you know your way around the reflog.",
    "minigame.reflogRescue.verdict.learning":
        "Every detour teaches you the reflog. Play again and read the messages before you inspect.",

    "minigame.reflogRescue.graph.lost":
        "Commit graph: the lost commit dangles beside {branch}, with nothing pointing at it.",
    "minigame.reflogRescue.graph.rescued.extend": "Commit graph: {branch} has moved forward onto the rescued commit.",
    "minigame.reflogRescue.graph.rescued.move":
        "Commit graph: {branch} has moved sideways onto the rescued commit, and its old tip is left dangling.",
    "minigame.reflogRescue.graph.rescued.copy":
        "Commit graph: a copy of the lost commit, {copy}, is the new tip of {branch}. The original still dangles.",
    "minigame.reflogRescue.graph.rescued.branch":
        "Commit graph: the new branch {branch} holds the rescued commit, and HEAD stays where it was.",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "One HEAD~ too far",
    "minigame.reflogRescue.s.resetTooFar.story":
        "You wanted to drop your debug commit with `git reset --hard HEAD~1`, but typed `HEAD~2`. The payment form you had just finished went with it.",
    "minigame.reflogRescue.s.resetTooFar.goal": "Find “Add payment form”.",
    "minigame.reflogRescue.s.resetTooFar.why.debug": "{hash} is the debug commit you wanted gone. Let it stay lost.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "The `main` branch jumps back to the payment form, and the debug commit you wanted gone stays gone.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "That brings the debug commit back too, because `HEAD@{1}` is the debug commit. You'd be right where you started.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert` adds a new commit that undoes “Update checkout copy”. Nothing comes back.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "You'd look at the commit on a detached HEAD, but `main` would still point at the wrong one.",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "Deleted before merged",
    "minigame.reflogRescue.s.deletedBranch.story":
        "Tidying up, you force-deleted `feature/search` with `git branch -D`. It was never merged: two commits of search work are gone.",
    "minigame.reflogRescue.s.deletedBranch.goal": "Find the tip of `feature/search`, the last commit you made on it.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} was on `feature/search`, but it isn't the tip. Rescue it and “Add search filters” stays lost.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip":
        "The branch is back exactly where it was, with both commits.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "That starts a fresh branch at `main`, without any of the search work.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "That drags `main` onto the unmerged search work and throws away “Bump version to 2.3.1”.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "Close, but `0b8c5d2` is the older commit. The branch would come back without “Add search filters”.",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "The greedy amend",
    "minigame.reflogRescue.s.greedyAmend.story":
        "You meant to commit the password reset as a new commit, but typed `git commit --amend`. Your “Add login form” commit got swallowed.",
    "minigame.reflogRescue.s.greedyAmend.goal": "Find “Add login form” as it was before the amend.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} is the amended commit, the one you have now. You need the version from before the amend.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "The `auth` branch goes back to the login form commit, and the password reset stays staged, ready for a commit of its own.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "The login form comes back, but `--hard` throws away the password reset changes.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert": "That undoes the whole amended commit, login form included.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "Amending again only rewrites the commit once more. The original stays lost.",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "One line too many",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "During `git rebase -i origin/main` you deleted one line too many from the todo list. The rebase finished without a word, and “Add CSV export” is gone.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "Find the original “Add CSV export” commit.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick` replays the dropped commit as a new commit on top of `report`, as if you had never deleted the line.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "The rebase already finished, so there is nothing to abort. Git just answers `No rebase in progress?`.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "That rewinds `report` to the CSV export commit from before the rebase: the rebase and “Add chart legend” are gone.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` undoes a commit that is on your branch, and the CSV export isn't on `report`. There is nothing to undo, and nothing comes back.",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "Left behind on a detached HEAD",
    "minigame.reflogRescue.s.detachedHead.story":
        "To test a hotfix, you checked out the tag `v2.0.0` and committed the fix right there. Then `git switch main` warned that you were leaving a commit behind. You didn't read it.",
    "minigame.reflogRescue.s.detachedHead.goal": "Find the commit you made while HEAD was detached.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "A branch gives the fix a name, so it can't get lost again. Git's own warning suggests exactly this.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "That branches off `main`, where you are now, not off your fix.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "You'd see the fix again, but on a detached HEAD. Still no branch holds it.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "That drags `main` back to `v2.0.0` plus the fix, and throws away everything since the tag.",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "The panic reset",
    "minigame.reflogRescue.s.undoneMerge.story":
        "You merged `feature/invoices` into `main` and deleted the branch. A test failed, you panicked and ran `git reset --hard HEAD~1`. The test was just flaky, and now the merge is gone.",
    "minigame.reflogRescue.s.undoneMerge.goal": "Find the merge commit.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} was work on the deleted `feature/invoices` branch. Rescuing it brings back the branch, not the merge you undid.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "The `main` branch points at the merge again, with every invoice commit back in place.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "The branch is deleted, so Git answers `not something we can merge`.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert` undoes “Fix tax rounding” with a new commit. The merge stays lost.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "Cherry-picking a merge fails without `-m`, and even with it you'd get a flat copy instead of the real merge.",
};

export default reflogRescue;
