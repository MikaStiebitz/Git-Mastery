// The living commit graph: explain card, canvas labels, action sheet and drag and drop.
// Sentences that explain a command live in graphExplain.ts, action labels in graphActions.ts.
const graph = {
    // Explain card
    "graph.panel.title": "What happened?",
    "graph.panel.empty":
        "Run a command, or drag HEAD or a branch label onto a commit. The graph shows what changed and why.",
    "graph.panel.beforeNote": "This is your repository before {command}.",
    "graph.panel.before": "Before",
    "graph.panel.after": "After",
    "graph.panel.viewLabel": "Show the graph before or after the command",
    "graph.panel.replay": "Play the change again",
    "graph.panel.changes": "What changed",
    "graph.panel.moreChanges": "Show all changes",
    "graph.panel.toggle": "Explain mode",

    // Change chips
    "graph.chip.copyOf": "copy of",
    "graph.chip.unreachable": "unreachable",
    "graph.chip.staged": "staged",
    "graph.chip.unstaged": "unstaged",
    "graph.chip.worktree": "changed",
    "graph.chip.created": "new",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "conflict",

    // Canvas (screen reader names)
    "graph.canvas.label": "Commit graph",
    "graph.canvas.commit": "Commit {label}, {sha}: {message}",
    "graph.canvas.ghostCommit": "Unreachable commit {label}, {sha}: {message}",
    "graph.canvas.headOn": "HEAD, on branch {branch}",
    "graph.canvas.headAt": "HEAD, detached at {commit}",
    "graph.canvas.branch": "Branch {name}, at {commit}",
    "graph.canvas.branchUnborn": "Branch {name}, no commits yet",
    "graph.canvas.tag": "Tag {name}, at {commit}",
    "graph.canvas.remote": "Remote branch {name}, at {commit}",
    "graph.canvas.wasHere": "{name} was here before",
    "graph.canvas.copyOf": "copy of {label}",
    "graph.canvas.new": "new",

    // The working directory node above HEAD: the next commit once something is staged
    "graph.draft.title": "Next commit",
    "graph.draft.detail.one": "1 file staged",
    "graph.draft.detail.other": "{count} files staged",
    "graph.work.title": "Working directory",
    "graph.work.detail.one": "1 file changed, not staged yet",
    "graph.work.detail.other": "{count} files changed, not staged yet",
    "graph.work.detailNew.one": "1 new file, not staged yet",
    "graph.work.detailNew.other": "{count} new files, not staged yet",
    "graph.work.alsoChanged.one": "+1 more changed",
    "graph.work.alsoChanged.other": "+{count} more changed",
    "graph.work.conflicted.one": "1 file with a conflict",
    "graph.work.conflicted.other": "{count} files with conflicts",
    "graph.work.state.staged": "staged",
    "graph.work.state.changed": "changed",
    "graph.work.state.new": "new",
    "graph.work.state.conflict": "conflict",
    "graph.work.state.removed": "deletion staged",

    // What the working directory, HEAD and the empty graph offer (workActions.ts)
    "graph.work.init.label": "Create a repository here",
    "graph.work.init.hint":
        "Turns this folder into a Git repository. Its history starts empty, waiting for the first commit.",
    "graph.work.clone.label": "Clone the repository",
    "graph.work.clone.hint": "Copies the whole project with its history into a new folder, {name}.",
    "graph.work.cd.label": "Go into {name}",
    "graph.work.cd.hint": "Git commands work inside a repository: step into the folder you cloned.",
    "graph.work.status.label": "Check the status",
    "graph.work.status.hint": "Shows your branch and which files are staged, changed or new. Changes nothing.",
    "graph.work.log.label": "Show the history",
    "graph.work.log.hint": "Lists the commits HEAD can reach, newest first, one line each.",
    "graph.work.touch.label": "Create a new file",
    "graph.work.touch.hint":
        "An empty file appears in your working directory. Git calls it untracked until you stage it.",
    "graph.work.add.label": "Stage {file}",
    "graph.work.add.hint": "Puts {file} as it is now into the staging area: it goes into the next commit.",
    "graph.work.addAll.label": "Stage all changes",
    "graph.work.addAll.hint": "Puts all {count} changed files into the staging area at once.",
    "graph.work.commit.label": "Commit the staged changes",
    "graph.work.commit.labelMerge": "Finish the merge",
    "graph.work.commit.hint":
        "Opens the message box, then saves a new commit on {branch}. The branch moves forward to it.",
    "graph.work.commit.hintFirst":
        "Opens the message box, then saves your very first commit. The branch {branch} starts there.",
    "graph.work.commit.hintDetached":
        "Opens the message box, then saves a new commit after HEAD. No branch moves along: HEAD is detached.",
    "graph.work.commit.hintMerge":
        "Opens the message box and finishes the merge: a merge commit with two parents lands on {branch}.",
    "graph.work.addPatch.label": "Stage parts of a file",
    "graph.work.addPatch.hint": "Opens the hunk picker: choose piece by piece which edits go into the next commit.",
    "graph.work.mergetool.label": "Resolve the conflicts",
    "graph.work.mergetool.hint":
        "Opens the conflict editor on each file in conflict. Saving a file marks it as resolved and stages it.",
    "graph.work.continueRebase.label": "Continue the rebase",
    "graph.work.continueRebase.hint":
        "Saves the resolved commit and replays the next one. Git stops again if another conflict comes up.",
    "graph.work.continueRebase.hintNothing":
        "Nothing is staged, so no new commit is made here. Git moves on with the rest of the rebase.",
    "graph.work.continueCherryPick.label": "Finish the cherry-pick",
    "graph.work.continueCherryPick.hint": "Saves the copied commit, with your resolution, on {branch}.",
    "graph.work.continueRevert.label": "Finish the revert",
    "graph.work.continueRevert.hint": "Saves the undoing commit, with your resolution, on {branch}.",
    "graph.work.skipCherryPick.label": "Skip this cherry-pick",
    "graph.work.skipCherryPick.hint":
        "Nothing is left to copy, so Git skips this commit and goes on with the next one, if any.",
    "graph.work.skipRevert.label": "Skip this revert",
    "graph.work.skipRevert.hint":
        "Nothing is left to undo, so Git skips this commit and goes on with the next one, if any.",
    "graph.work.abortMerge.label": "Abort the merge",
    "graph.work.abortMerge.hint":
        "Stops the merge and puts the branch, the staging area and your files back as they were.",
    "graph.work.abortRebase.label": "Abort the rebase",
    "graph.work.abortRebase.hint": "Stops the rebase: the branch goes back to where it was before it started.",
    "graph.work.abortCherryPick.label": "Abort the cherry-pick",
    "graph.work.abortCherryPick.hint": "Stops copying the commit and puts everything back as it was.",
    "graph.work.abortRevert.label": "Abort the revert",
    "graph.work.abortRevert.hint": "Stops the revert and puts everything back as it was.",
    "graph.work.diff.label": "Show what changed",
    "graph.work.diff.hint": "Lists the edits that are not staged yet, line by line.",
    "graph.work.diffStaged.label": "Show what is staged",
    "graph.work.diffStaged.hint": "Lists the changes the next commit will contain.",
    "graph.work.unstage.label": "Unstage {file}",
    "graph.work.unstage.hint": "Takes {file} out of the next commit. Your edits stay in the file.",
    "graph.work.unstage.hintRemoved": "The next commit no longer deletes {file}. The file stays deleted on disk.",
    "graph.work.unstage.hintTracked":
        "The next commit keeps {file} instead of deleting it. The file on disk stays as it is.",
    "graph.work.discard.label": "Discard the edits in {file}",
    "graph.work.discard.hint":
        "Brings back the last saved version of {file}. Edits that are not staged are lost for good.",
    "graph.start.title": "Try it from here",

    // Action sheet
    "graph.menu.close": "Close",
    "graph.menu.empty": "Nothing to do here right now.",
    "graph.menu.confirm": "Press again to run it",
    "graph.menu.danger": "Changes history",
    "graph.menu.dangerEdits": "Loses unstaged edits",
    "graph.menu.armed": "{action}: press again to run it.",
    "graph.menu.disarmed": "{action} was not run.",
    "graph.menu.run": "Run",
    "graph.menu.branchName": "branch name",
    "graph.menu.tagName": "tag name",
    "graph.menu.branchNamePlaceholder": "e.g. feature-login",
    "graph.menu.tagNamePlaceholder": "e.g. v1.0",
    "graph.menu.fileName": "file name",
    "graph.menu.fileNamePlaceholder": "e.g. notes.txt",
    "graph.menu.name.invalid": "Git does not allow this name.",
    "graph.menu.name.taken": "That name already exists.",
    "graph.menu.name.invalidFile": "Use letters, numbers, dots and dashes, and / for folders.",
    "graph.menu.name.takenFile": "A file with this name already exists.",
    "graph.menu.locked": "Actions in the graph are switched off for this session. Type the commands in the terminal.",
    "graph.menu.mergeCommit": "Merge",
    "graph.menu.branchAt": "Points to {commit}.",
    "graph.menu.branchCurrent": "Points to {commit}. You are on this branch.",
    "graph.menu.headOn": "You are on {branch}.",
    "graph.menu.headDetached": "Detached at {commit}: no branch moves when you commit.",
    "graph.menu.dropHint": "What should the drop do?",

    // Drag and drop
    "graph.drag.hint": "Drop it on a commit or a branch",
    "graph.drag.notHere": "Nothing to do here",
    "graph.drag.choices.one": "1 option: let go to choose",
    "graph.drag.choices.other": "{count} options: let go to choose",

    // Around the canvas
    "graph.toolbar.commits.one": "1 commit",
    "graph.toolbar.commits.other": "{count} commits",
    "graph.hint": "Tap a commit, a label or your changes for options. Drag HEAD or a branch onto a commit to move it.",
    "graph.hintLocked":
        "Tap a commit or a label to see what it is. Actions in the graph are switched off for this session.",
    "graph.tabNews": "The graph has a new change to show",
    "graph.emptyCommitHint": "Create a file and stage it with git add: your next commit appears here.",
};

export default graph;
