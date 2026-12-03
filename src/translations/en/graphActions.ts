/**
 * What dragging on the commit graph, or tapping a commit, a branch or HEAD, can do (gestures.ts).
 *
 * Every action runs a real command, which the menu prints under the label, so a label says what
 * the player wants ("Merge feature into main") and the hint says what happens to the repository.
 * `{placeholders}` are display-ready: branch names, `C4` commit labels, short hashes. A `.hint…`
 * variant is the hint for a special case of the same command: `Lost` when commits become
 * unreachable, `FastForward` / `UpToDate` when a merge or rebase has little or nothing to do,
 * `Upstream` when `git branch -d` is safe because the branch's upstream has its commits.
 */
const graphActions = {
    // Moving HEAD
    "graph.action.switch.label": "Switch to {branch}",
    "graph.action.switch.hint": "HEAD moves to {branch}, so your next commit lands there.",
    "graph.action.switch.hintLost":
        "HEAD moves to {branch}. Commits that only the detached HEAD reaches are left behind.",
    "graph.action.switch.hintMerge": "First step of a merge: once on {branch}, merge {source} into it.",
    "graph.action.checkout.label": "Switch to {branch}",
    "graph.action.checkout.hint": "HEAD moves to {branch}, so your next commit lands there.",
    "graph.action.checkout.hintLost":
        "HEAD moves to {branch}. Commits that only the detached HEAD reaches are left behind.",
    "graph.action.checkout.hintMerge": "First step of a merge: once on {branch}, merge {source} into it.",
    "graph.action.detach.label": "Detach HEAD at {commit}",
    "graph.action.detach.hint": "HEAD points straight at {commit}: new commits there belong to no branch.",
    "graph.action.detach.hintLost":
        "HEAD jumps to {commit}. Commits that only the detached HEAD reaches are left behind.",
    "graph.action.checkout-detach.label": "Detach HEAD at {commit}",
    "graph.action.checkout-detach.hint": "HEAD points straight at {commit}: new commits there belong to no branch.",
    "graph.action.checkout-detach.hintLost":
        "HEAD jumps to {commit}. Commits that only the detached HEAD reaches are left behind.",

    // New branches
    "graph.action.switch-create.label": "Create a branch and switch",
    "graph.action.switch-create.hint": "Starts a new branch at {commit} and moves HEAD onto it.",
    "graph.action.checkout-create.label": "Create a branch and switch",
    "graph.action.checkout-create.hint": "Starts a new branch at {commit} and moves HEAD onto it.",
    "graph.action.branch-create.label": "Create a branch here",
    "graph.action.branch-create.hint": "Puts a new branch on {commit}. HEAD stays where it is.",

    // Bringing work together
    "graph.action.merge.label": "Merge {source} into {current}",
    "graph.action.merge.hint": "Creates a merge commit on {current} with two parents.",
    "graph.action.merge.hintFastForward": "{current} has nothing new of its own, so it just moves forward to {source}.",
    "graph.action.merge.hintUpToDate": "{current} already contains {source}: Git will answer “Already up to date”.",
    "graph.action.merge-ff.label": "Fast-forward {branch} here",
    "graph.action.merge-ff.hint": "{branch} and your files move forward to {commit}. No merge commit needed.",
    "graph.action.rebase.label": "Rebase {current} onto {target}",
    "graph.action.rebase.hint": "Replays the commits only {current} has on top of {target}, as new copies.",
    "graph.action.rebase.hintFastForward": "{current} has nothing that {target} lacks, so it simply moves to {target}.",
    "graph.action.rebase.hintUpToDate": "{current} already sits on top of {target}: there is nothing to replay.",
    "graph.action.rebase-onto.label": "Rebase {branch} onto {target}",
    "graph.action.rebase-onto.hint": "Switches to {branch}, then replays its own commits on top of {target}.",
    "graph.action.rebase-onto.hintFastForward":
        "Switches to {branch}, which has nothing {target} lacks, and moves it to {target}.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} already sits on top of {target}: Git only switches to it.",
    "graph.action.rebase-onto.hintLost":
        "Switches to {branch} and rebases it onto {target}. Commits that only the detached HEAD reaches are left behind.",
    "graph.action.cherry-pick.label": "Cherry-pick {commit} onto {current}",
    "graph.action.cherry-pick.hint": "Copies the change of {commit} into a new commit on {current}.",

    // Undoing
    "graph.action.revert.label": "Revert {commit}",
    "graph.action.revert.hint": "Adds a new commit on {current} that undoes {commit}. History stays as it is.",
    "graph.action.reset-soft.label": "Soft reset {branch} here",
    "graph.action.reset-soft.hint": "{branch} moves to {commit}. Your changes stay staged.",
    "graph.action.reset.label": "Reset {branch} here",
    "graph.action.reset.hint": "{branch} moves to {commit}. Your changes stay in your files, unstaged.",
    "graph.action.reset-hard.label": "Hard reset {branch} here",
    "graph.action.reset-hard.hint": "{branch} and your files jump to {commit}. Uncommitted changes are lost.",
    "graph.action.rebase-interactive.label": "Rewrite history after {commit}",
    "graph.action.rebase-interactive.hint":
        "Opens the todo list for the commits after {commit}: reorder, squash, reword or drop them.",

    // Branch labels
    "graph.action.branch-force.label": "Move {branch} here",
    "graph.action.branch-force.hint": "Points {branch} at {commit} without switching to it.",
    "graph.action.branch-force.hintLost":
        "Points {branch} at {commit}. Commits that only {branch} reached become unreachable.",
    "graph.action.branch-delete.label": "Delete {branch}",
    "graph.action.branch-delete.hint": "Only the label goes: {current} already contains all of its commits.",
    "graph.action.branch-delete.hintUpstream": "Only the label goes: its upstream {upstream} has all of its commits.",
    "graph.action.branch-force-delete.label": "Force-delete {branch}",
    "graph.action.branch-force-delete.hint":
        "Git does not see it as merged, but other refs still reach all of its commits.",
    "graph.action.branch-force-delete.hintLost": "Commits that only {branch} reaches become unreachable.",
    "graph.action.branch-rename.label": "Rename {branch}",
    "graph.action.branch-rename.hint": "Gives {branch} a new name. Its commits stay exactly the same.",

    // Naming and reading
    "graph.action.tag.label": "Tag {commit}",
    "graph.action.tag.hint": "Pins a fixed name on {commit} that never moves.",
    "graph.action.show.label": "Show {commit}",
    "graph.action.show.hint": "Prints its message and changes. Nothing in the repository changes.",
};

export default graphActions;
