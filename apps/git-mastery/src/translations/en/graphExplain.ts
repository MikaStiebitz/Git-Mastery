/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain = {
    "graph.explain.failed": "{command} did not go through, so nothing changed. The terminal tells you why.",
    "graph.explain.init":
        "You created an empty repository: HEAD already points at {branch}, which is born with your first commit.",
    "graph.explain.clone.one":
        "You cloned the repository with its {count} commit: you work on {branch}, and {remote} remembers where the remote stands.",
    "graph.explain.clone.other":
        "You cloned the repository with all {count} commits: you work on {branch}, and {remote} remembers where the remote stands.",

    // Conflicts: Git stopped and waits for you.
    "graph.explain.conflict.merge.one":
        "Merge conflict in {file}: Git paused the merge. Fix the file, stage it, then finish with {command}.",
    "graph.explain.conflict.merge.other":
        "Merge conflicts in {count} files: Git paused the merge. Fix them, stage them, then finish with {command}.",
    "graph.explain.conflict.rebase.one":
        "The rebase stopped at a conflict in {file}: fix the file, stage it, then carry on with {command}.",
    "graph.explain.conflict.rebase.other":
        "The rebase stopped at conflicts in {count} files: fix them, stage them, then carry on with {command}.",
    "graph.explain.conflict.cherryPick.one":
        "The cherry-pick stopped at a conflict in {file}: fix the file, stage it, then carry on with {command}.",
    "graph.explain.conflict.cherryPick.other":
        "The cherry-pick stopped at conflicts in {count} files: fix them, stage them, then carry on with {command}.",
    "graph.explain.conflict.revert.one":
        "The revert stopped at a conflict in {file}: fix the file, stage it, then carry on with {command}.",
    "graph.explain.conflict.revert.other":
        "The revert stopped at conflicts in {count} files: fix them, stage them, then carry on with {command}.",
    "graph.explain.conflict.stash.one":
        "Conflict in {file} while applying the stash: fix the file and stage it. The stash entry was kept, so nothing is lost.",
    "graph.explain.conflict.stash.other":
        "Conflicts in {count} files while applying the stash: fix and stage them. The stash entry was kept, so nothing is lost.",
    "graph.explain.conflict.one": "Conflict in {file}: fix the file, then stage it to mark the conflict as resolved.",
    "graph.explain.conflict.other":
        "Conflicts in {count} files: fix them, then stage them to mark the conflicts as resolved.",

    // Operations that started or ended.
    "graph.explain.rebaseTodo":
        "Interactive rebase started: in the todo list, choose pick, reword, edit, squash, fixup or drop for each commit, then save.",
    "graph.explain.abort.merge": "Merge aborted: {branch} and your files are back to how they were before the merge.",
    "graph.explain.abort.rebase": "Rebase aborted: {branch} is back at {commit}, as if the rebase never happened.",
    "graph.explain.abort.cherryPick": "Cherry-pick aborted: {branch} is back at {commit}, as if you never started it.",
    "graph.explain.abort.revert": "Revert aborted: {branch} is back at {commit}, as if you never started it.",
    "graph.explain.abort.bisect": "Bisect finished: HEAD is back at {commit}, right where you started.",
    "graph.explain.abort.quit":
        "Git forgot the unfinished operation but left HEAD, your branches and your files exactly where they are.",
    "graph.explain.abort.skip":
        "That commit was skipped: Git left its changes out and finished, everything else stays as it is.",
    "graph.explain.other.bisectStart":
        "Bisect started: mark a good and a bad commit, and Git checks out the commits in between for you to test.",

    // New commits.
    "graph.explain.initialCommit":
        "Your first commit {commit}: the branch {branch} now exists and points at it, and HEAD is on {branch}.",
    "graph.explain.commit.one":
        "New commit {commit} on {branch}: the branch moved from {from} to {to}, and HEAD came along.",
    "graph.explain.commit.other":
        "{count} new commits on {branch}: the branch moved from {from} to {to}, and HEAD came along.",
    "graph.explain.commit.rewritten":
        "New commit {commit} replaces the tip of {branch}: the branch now points at it instead of {from}.",
    "graph.explain.detachedCommit.one":
        "New commit {commit} on a detached HEAD: no branch points at it, so create one with {command} before you switch away.",
    "graph.explain.detachedCommit.other":
        "{count} new commits on a detached HEAD: no branch points at them, so create one with {command} before you switch away.",
    "graph.explain.detachedCommit.rebase":
        "New commit {commit} while the rebase is paused: {command} carries it into the rebased branch.",
    "graph.explain.amend":
        "Amended: {new} replaces {old} on {branch}. A commit can never change, so Git made a new one with a new id.",
    "graph.explain.merge":
        "Merge commit {commit} brings {source} into {branch}: it has two parents, {first} and {second}.",
    "graph.explain.merge.octopus":
        "Octopus merge {commit}: {count} lines of history were joined into {branch} in a single commit.",
    "graph.explain.merge.pending":
        "The merge is prepared but not committed: the merged changes are staged, and {command} finishes the merge.",
    "graph.explain.cherryPick.one":
        "Cherry-picked {source}: {commit} on {branch} is a copy with the same changes but a new id.",
    "graph.explain.cherryPick.other":
        "Cherry-picked {count} commits onto {branch}: each one is a copy with the same changes but a new id.",
    "graph.explain.cherryPick.unknown":
        "Cherry-pick done: {commit} on {branch} brings over the picked changes as a new commit with a new id.",
    "graph.explain.cherryPick.empty":
        "The cherry-pick stopped: {branch} already has these changes, so the copy would be empty. Skip it with {first}, or keep it anyway with {second}.",
    "graph.explain.revert.one":
        "Reverted {source}: the new commit {commit} undoes its changes. History stays intact, nothing was deleted.",
    "graph.explain.revert.other":
        "{count} new commits on {branch} undo earlier changes. History stays intact, nothing was deleted.",
    "graph.explain.revert.unknown":
        "New commit {commit} on {branch} undoes an earlier commit. History stays intact, nothing was deleted.",
    "graph.explain.revert.empty":
        "The revert stopped: those changes are already undone on {branch}, so the new commit would be empty. Skip it with {first}, or keep it anyway with {second}.",
    "graph.explain.revert.pending":
        "The revert is prepared but not committed: the changes that undo the commit are staged, and {command} records them.",

    // Moving the branch you are on.
    "graph.explain.fastForward":
        "Fast-forward: {branch} simply moved ahead from {from} to {to}. No new commit was needed.",
    "graph.explain.rebase.one":
        "Rebased {branch} onto {onto}: its commit was replayed as a copy with a new id, the original stays behind.",
    "graph.explain.rebase.other":
        "Rebased {branch} onto {onto}: its {count} commits were replayed as copies with new ids, the originals stay behind.",
    "graph.explain.rebase.root.one":
        "Rebased {branch} from its root: its commit was replayed as a copy with a new id, the original stays behind.",
    "graph.explain.rebase.root.other":
        "Rebased {branch} from its root: all {count} commits were replayed as copies with new ids, the originals stay behind.",
    "graph.explain.rebase.none":
        "Rebase done: no commits were left to replay, so {branch} now points straight at {to}.",
    "graph.explain.rebase.paused":
        "The rebase paused at {commit} on a detached HEAD: change what you need, then carry on with {command}.",
    "graph.explain.rebase.unchanged":
        "Rebase done: every commit stayed exactly as it was, so {branch} still points at {commit} and history did not change.",
    "graph.explain.reset.soft.none":
        "Soft reset: {branch} moved from {from} to {to}. The changes in between are staged, no commit was lost.",
    "graph.explain.reset.soft.one":
        "Soft reset: {branch} moved from {from} to {to}, the changes in between are staged. {count} commit is unreachable now, the reflog still has it.",
    "graph.explain.reset.soft.other":
        "Soft reset: {branch} moved from {from} to {to}, the changes in between are staged. {count} commits are unreachable now, the reflog still has them.",
    "graph.explain.reset.mixed.none":
        "Reset: {branch} moved from {from} to {to}. The changes in between are still in your files, just not staged. No commit was lost.",
    "graph.explain.reset.mixed.one":
        "Reset: {branch} moved from {from} to {to}, the changes in between are unstaged in your files. {count} commit is unreachable now, the reflog still has it.",
    "graph.explain.reset.mixed.other":
        "Reset: {branch} moved from {from} to {to}, the changes in between are unstaged in your files. {count} commits are unreachable now, the reflog still has them.",
    "graph.explain.reset.hard.none":
        "Hard reset: {branch} moved from {from} to {to}, and your files now match it exactly. No commit was lost.",
    "graph.explain.reset.hard.one":
        "Hard reset: {branch} moved from {from} to {to}, your files match it exactly. {count} commit is unreachable now, only the reflog still has it.",
    "graph.explain.reset.hard.other":
        "Hard reset: {branch} moved from {from} to {to}, your files match it exactly. {count} commits are unreachable now, only the reflog still has them.",
    "graph.explain.reset.none": "{branch} moved from {from} to {to} without a new commit. No commit was lost.",
    "graph.explain.reset.one":
        "{branch} moved from {from} to {to} without a new commit. {count} commit is unreachable now, the reflog still has it.",
    "graph.explain.reset.other":
        "{branch} moved from {from} to {to} without a new commit. {count} commits are unreachable now, the reflog still has them.",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "Pulled {count} commit: {branch} did not exist yet, so Git created it at {to}, matching {remote}.",
    "graph.explain.pull.unborn.other":
        "Pulled {count} commits: {branch} did not exist yet, so Git created it at {to}, matching {remote}.",
    "graph.explain.pull.merge":
        "Pulled: Git fetched {remote} and merged it into {branch} with the new merge commit {commit}.",
    "graph.explain.pull.ff.one":
        "Pulled {count} commit: Git fetched {remote} and fast-forwarded {branch} from {from} to {to}.",
    "graph.explain.pull.ff.other":
        "Pulled {count} commits: Git fetched {remote} and fast-forwarded {branch} from {from} to {to}.",
    "graph.explain.pull.rebase.one":
        "Pulled with rebase: Git fetched {remote} and replayed your commit on top of it as a copy with a new id.",
    "graph.explain.pull.rebase.other":
        "Pulled with rebase: Git fetched {remote} and replayed your {count} commits on top of it as copies with new ids.",
    "graph.explain.pull.rebase.none":
        "Pulled with rebase: {remote} already had your changes, so {branch} now simply points at {to}.",
    "graph.explain.fetch.one":
        "Fetched {count} new commit: {remote} now points at {to}. Your own branches did not move.",
    "graph.explain.fetch.other":
        "Fetched {count} new commits: {remote} now points at {to}. Your own branches did not move.",
    "graph.explain.fetch.none":
        "Fetched: {remote} now points at {to}, no new commits were needed. Your own branches did not move.",
    "graph.explain.fetch.pruned":
        "{remote} is gone: that branch no longer exists on the remote, so Git removed its remote-tracking branch too.",
    "graph.explain.push": "Pushed {branch}: the remote has your commits now, and {remote} moved from {from} to {to}.",
    "graph.explain.push.new": "Pushed {branch} for the first time: the remote has it now, and {remote} points at {to}.",
    "graph.explain.push.force":
        "Force-pushed {branch}: {remote} jumped from {from} to {to}, and the branch's old state on the remote was overwritten.",
    "graph.explain.push.delete":
        "Deleted the branch on the remote: {remote} is gone, your local branches are untouched.",
    "graph.explain.push.many": "Pushed {count} branches: their remote-tracking branches now match your local ones.",
    "graph.explain.other.remoteConfig":
        "You changed a remote's settings, so Git updated its remote-tracking branches too. Nothing changed on the remote itself.",

    // Branches, HEAD and tags.
    "graph.explain.createSwitch":
        "New branch {branch} at {commit}, and you are on it: just a new label, no commit was copied.",
    "graph.explain.branchCreate":
        "New branch {branch} at {commit}: just a new label, no commit was copied. HEAD stays where it was.",
    "graph.explain.switch": "Switched to {branch}: HEAD now points at it, and your files show the state of {commit}.",
    "graph.explain.switch.same":
        "Switched to {branch}: it is on the same commit {commit}, so only HEAD changed and your files stayed the same.",
    "graph.explain.switch.unborn":
        "HEAD now points at {branch}, which has no commits yet: your next commit creates it.",
    "graph.explain.switch.forced":
        "Switched to {branch} and moved it from {from} to {to}: HEAD and your files followed.",
    "graph.explain.switch.lost.one":
        "Switched to {branch} and left {commit} behind: no branch leads to it, so it is unreachable now. The reflog still has it.",
    "graph.explain.switch.lost.other":
        "Switched to {branch} and left {count} commits behind: no branch leads to them, so they are unreachable now. The reflog still has them.",
    "graph.explain.detach":
        "HEAD is now detached at {commit}: you are on a commit, not a branch, so new commits would belong to no branch.",
    "graph.explain.detach.move": "HEAD moved from {from} to {to} and is still detached: no branch moves along with it.",
    "graph.explain.detach.move.lost.one":
        "HEAD moved from {from} to {to} and left {commit} behind: no branch leads to it, so it is unreachable now. The reflog still has it.",
    "graph.explain.detach.move.lost.other":
        "HEAD moved from {from} to {to} and left {count} commits behind: no branch leads to them, so they are unreachable now. The reflog still has them.",
    "graph.explain.detach.bisect":
        "Bisect checked out {commit} for you: test it, then mark it with {first} or {second}.",
    "graph.explain.branchForce":
        "{branch} moved from {from} to {to} without being checked out: a branch is just a label you can move anywhere.",
    "graph.explain.branchForce.lost.one":
        "{branch} moved from {from} to {to} without being checked out. {count} commit is unreachable now, the reflog still has it.",
    "graph.explain.branchForce.lost.other":
        "{branch} moved from {from} to {to} without being checked out. {count} commits are unreachable now, the reflog still has them.",
    "graph.explain.branchDelete": "Branch {branch} deleted: only the label is gone, its commits are still reachable.",
    "graph.explain.branchDelete.lost.one":
        "Branch {branch} deleted, and with it the only way to {commit}: that commit is unreachable now.",
    "graph.explain.branchDelete.lost.other":
        "Branch {branch} deleted: {count} commits are unreachable now, no branch or tag leads to them anymore.",
    "graph.explain.branchDelete.remote":
        "Remote-tracking branch {remote} deleted: only your local copy of that label is gone, the branch on the remote is untouched.",
    "graph.explain.branchRename": "{old} is now called {new}: still the same commit {commit}, only the label changed.",
    "graph.explain.tagCreate": "Tag {tag} now marks {commit}: unlike a branch, it stays put when you commit.",
    "graph.explain.tagCreate.moved":
        "Tag {tag} now marks {to} instead of {from}: tags normally never move, so this had to be forced.",
    "graph.explain.tagDelete": "Tag {tag} deleted: the commit {commit} itself is untouched.",
    "graph.explain.tagDelete.lost.one":
        "Tag {tag} deleted: it was the only way to {commit}, so that commit is unreachable now.",
    "graph.explain.tagDelete.lost.other":
        "Tag {tag} deleted: nothing else leads to its {count} commits, so they are unreachable now.",

    // The stash.
    "graph.explain.stashPush":
        "Stashed: your uncommitted changes are put aside and your files are clean again. {command} brings them back.",
    "graph.explain.stashPop": "Your stashed changes are back in your files, and their stash entry is gone.",
    "graph.explain.stashPop.apply":
        "Your stashed changes are back in your files, and the entry also stays in the stash.",
    "graph.explain.stashDrop.one": "A stash entry was deleted: the changes in it are gone.",
    "graph.explain.stashDrop.other": "{count} stash entries were deleted: the changes in them are gone.",

    // The staging area and the working tree.
    "graph.explain.stage.one": "{file} is now staged: it goes into your next commit. History has not changed yet.",
    "graph.explain.stage.other":
        "{count} files are now staged: they go into your next commit. History has not changed yet.",
    "graph.explain.stage.removed.one":
        "The removal of {file} is staged: your next commit no longer contains the file, older commits still do.",
    "graph.explain.stage.removed.other":
        "The removal of {count} files is staged: your next commit no longer contains them, older commits still do.",
    "graph.explain.unstage.one":
        "{file} is no longer staged: your changes are still in the file, they just won't go into the next commit.",
    "graph.explain.unstage.other":
        "{count} files are no longer staged: your changes are still in the files, they just won't go into the next commit.",
    "graph.explain.unstage.removed.one":
        "{file} is no longer deleted by your next commit. The file is still missing on disk, so it now counts as an unstaged change.",
    "graph.explain.unstage.removed.other":
        "{count} files are no longer deleted by your next commit. They are still missing on disk, so they now count as unstaged changes.",
    "graph.explain.unstage.tracked.one":
        "{file} is tracked again: your next commit keeps it instead of deleting it, and the file on disk did not change.",
    "graph.explain.unstage.tracked.other":
        "{count} files are tracked again: your next commit keeps them instead of deleting them, and the files on disk did not change.",
    "graph.explain.discard.one":
        "Your changes to {file} were discarded: it is back to its last staged or committed version. There is no undo.",
    "graph.explain.discard.other":
        "Your changes to {count} files were discarded: they are back to their last staged or committed version. There is no undo.",
    "graph.explain.deleted.one": "{file} was deleted: Git never tracked it, so no commit has a copy. There is no undo.",
    "graph.explain.deleted.other":
        "{count} untracked files were deleted: Git never tracked them, so no commit has a copy. There is no undo.",
    "graph.explain.patch.stage":
        "{command} staged the changes you picked: they go into your next commit. Whatever you skipped stays in your files, unstaged.",
    "graph.explain.patch.unstage":
        "{command} took the changes you picked out of the staging area: they stay in your files, just not in your next commit.",
    "graph.explain.patch.discard":
        "{command} threw away the changes you picked: they are gone from your files for good. Whatever you skipped is still there.",
    "graph.explain.worktree.one":
        "{file} changed in your working tree: Git sees it, but nothing is staged or committed yet.",
    "graph.explain.worktree.other":
        "{count} files changed in your working tree: Git sees them, but nothing is staged or committed yet.",
    "graph.explain.worktree.new.one":
        "{file} is a new file in your working directory: Git sees it, but does not track it until you stage it.",
    "graph.explain.worktree.new.other":
        "{count} new files are in your working directory: Git sees them, but does not track them until you stage them.",
    "graph.explain.worktree.unchanged":
        "{command} did not change what Git sees: the same files count as changed as before, and history is untouched.",

    // Moving the terminal.
    "graph.explain.cd":
        "You are now in {folder}: Git commands work on this repository from here. Commits, branches and files did not change.",
    "graph.explain.cd.moved":
        "The terminal moved to {folder}. Git commands only work inside a repository, and nothing in the repository changed.",
    "graph.explain.cd.noRepo": "You are now in {folder}. There is no repository yet: {command} creates one right here.",

    // Nothing to see, or nothing we have a sentence for.
    "graph.explain.readOnly": "{command} only looks: it showed you something and changed nothing in the repository.",
    "graph.explain.readOnly.noop": "Nothing changed: {command} left commits, branches and files exactly as they were.",
    "graph.explain.readOnly.nothing": "Nothing changed: commits, branches and files are exactly as they were.",
    "graph.explain.other": "Your command changed the repository: the list below shows exactly what moved.",
};

export default graphExplain;
