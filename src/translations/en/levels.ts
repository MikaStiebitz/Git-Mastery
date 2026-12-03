const levels = {
    // Level Page
    "level.gitTerminal": "Git Terminal",
    "level.currentChallenge": "Current Challenge",
    "level.objectives": "Objectives:",
    "level.showHints": "Show Hints",
    "level.hideHints": "Hide Hints",
    "level.nextLevel": "Next Level",
    "level.filesToEdit": "Files to Edit:",
    "level.workingTreeClean": "Working tree clean",
    "level.staged": "staged",
    "level.modified": "modified",
    "level.untracked": "untracked",
    "level.deleted": "deleted",
    "level.gitNotInitialized": "Git is not initialized yet",
    "level.branch": "Branch",
    "level.gitStatus": "Git Status",
    "level.advancedOptions": "Advanced Options",
    "level.hideAdvancedOptions": "Hide Advanced Options",
    "level.resetLevel": "Reset Level",
    "level.resetAllProgress": "Reset All Progress",
    "level.resetConfirm": "Are you sure you want to reset all your progress?",
    "level.resetOptions": "Reset Options",
    "level.resetDescription": "Choose what you want to reset:",
    "level.resetAllConfirm": "Are you sure you want to reset ALL your progress? This cannot be undone!",
    "level.level": "Level",
    "level.levelCompleted": "Level completed!",
    "level.realWorldContext": "Real-World Context",
    "level.task": "Your Task",
    "level.startCoding": "Start Coding",
    "level.storyButton": "Show Story",
    "level.advancedModeOn": "Advanced Mode (On)",
    "level.advancedModeOff": "Advanced Mode (Off)",
    "level.notFound": "Level not found",
    "level.techModeOn": "Focus on Commands (Tech Mode)",
    "level.storyModeOn": "Show Story Context (Story Mode)",
    "level.techModeDescription":
        "Technical mode focuses on Git commands without stories or context for a faster, more direct experience.",
    "level.storyModeDescription":
        "Story mode provides real-world context and explanations to help understand why and how Git commands are used.",
    "level.editFile": "Edit file",
    "level.deleteFile": "Delete file",
    "level.confirmDelete": "Are you sure you want to delete {file}?",
    "level.hints": "Hints",
    "level.tab.challenge": "Challenge",
    "level.tab.graph": "Git Graph",
    "level.tab.log": "Log",

    // Level Visualizer (interactive commit graph)
    "visualizer.emptyTitle": "Your Git story starts here",
    "visualizer.emptyInitHint": "Initialize a repository with `git init` and your commit graph will grow right here.",
    "visualizer.emptyCommitHint": "Make your first commit and watch your visual path appear here.",
    "visualizer.branchFilterHint": "Click to highlight this branch's history",
    "visualizer.zoomIn": "Zoom in",
    "visualizer.zoomOut": "Zoom out",
    "visualizer.fit": "Fit to view",
    "visualizer.mergeCommit": "Merge",
    "visualizer.close": "Close",
    "visualizer.interactHint": "Tap a commit for details · tap a branch to highlight its path",

    // Visual mode: Git commands as playable cards on a board (Oh My Git! style)
    "visual.modeLabel": "Play with",
    "visual.modeTerminal": "Terminal",
    "visual.modeVisual": "Visual",
    "visual.modeHint": "Play command cards on a visual board instead of typing",
    "visual.boardLabel": "Visual board",
    "visual.idleHint": "Tap a card to play it, or drag it onto a file, branch or commit.",
    "visual.cancel": "Put the card back",
    "visual.play": "Play",
    "visual.pickThis": "Play the card here",
    "visual.allFiles": "All files (.)",
    "visual.workingDir": "Working directory",
    "visual.staging": "Staging area",
    "visual.nothingStaged": "Nothing staged yet",
    "visual.noFiles": "No files here",
    "visual.handTitle": "Your cards",
    "visual.deckTitle": "All cards",
    "visual.showDeck": "Show all cards",
    "visual.showHand": "Level cards only",
    "visual.lastCommand": "Last command",
    "visual.logEmpty": "Every card you play prints its real Git command here.",
    "visual.suggestions": "Suggestions:",
    "visual.slot.file": "Pick a file",
    "visual.slot.files": "Pick a file, or all of them",
    "visual.slot.branch": "Pick a branch in the graph",
    "visual.slot.commit": "Pick a commit in the graph",
    "visual.slot.ref": "Pick a branch or a commit in the graph",
    "visual.slot.dir": "Which folder?",
    "visual.slot.name": "Name the new branch",
    "visual.slot.message": "Write the message",
    "visual.slot.tag": "Name the tag",
    "visual.slot.url": "Repository URL",
    "visual.slot.remote": "Name the remote",
    "visual.slot.path": "New name or path",
    "visual.slot.pattern": "Text to search for",
    "visual.slot.author": "Author to search for",
    "visual.group.basics": "Basics",
    "visual.group.branches": "Branches",
    "visual.group.undo": "Undo & stash",
    "visual.group.history": "History & tags",
    "visual.group.remote": "Remotes",

    // Visual mode card descriptions, one per card in src/lib/visualCards.ts
    "visual.card.init": "Turn this folder into a repository",
    "visual.card.status": "See what changed and what is staged",
    "visual.card.add": "Stage a file for the next commit",
    "visual.card.commit": "Save the staged changes as a commit",
    "visual.card.commit-all": "Stage tracked changes and commit",
    "visual.card.commit-amend": "Fold changes into the last commit",
    "visual.card.diff": "Unstaged changes, line by line",
    "visual.card.diff-staged": "What the next commit will contain",
    "visual.card.mv": "Rename or move a tracked file",
    "visual.card.rm": "Delete a file and stage the removal",
    "visual.card.restore": "Throw away a file's unstaged changes",
    "visual.card.restore-staged": "Take a file out of the staging area",
    "visual.card.branch-list": "List all branches",
    "visual.card.branch-create": "Create a branch where you are",
    "visual.card.branch-at": "Create a branch at any commit",
    "visual.card.branch-delete": "Delete a merged branch",
    "visual.card.branch-force-delete": "Force-delete a branch, merged or not",
    "visual.card.switch": "Move HEAD to another branch",
    "visual.card.switch-create": "Create a branch and switch to it",
    "visual.card.checkout": "Switch to a branch or a commit",
    "visual.card.checkout-create": "Create a branch and check it out",
    "visual.card.merge": "Bring another branch into this one",
    "visual.card.merge-abort": "Give up a merge with conflicts",
    "visual.card.rebase": "Replay your commits on another branch",
    "visual.card.rebase-onto": "Rebase one branch onto another",
    "visual.card.rebase-interactive": "Rewrite the commits after a commit",
    "visual.card.rebase-abort": "Give up a rebase in progress",
    "visual.card.cherry-pick": "Copy one commit onto this branch",
    "visual.card.reset-soft": "Move the branch back, keep changes staged",
    "visual.card.reset": "Move the branch back, keep changes unstaged",
    "visual.card.reset-hard": "Move the branch back, discard changes",
    "visual.card.revert": "Add a commit that undoes another",
    "visual.card.reflog": "Everywhere HEAD has been",
    "visual.card.stash": "Put unfinished work aside",
    "visual.card.stash-pop": "Bring stashed work back",
    "visual.card.stash-apply": "Apply stashed work, keep the stash",
    "visual.card.stash-list": "List everything you stashed",
    "visual.card.log": "Read the commit history",
    "visual.card.log-oneline": "History, one line per commit",
    "visual.card.log-author": "Commits by one author",
    "visual.card.log-grep": "Commits whose message mentions a word",
    "visual.card.log-pickaxe": "Commits that added or removed a text",
    "visual.card.show": "Everything about one commit",
    "visual.card.blame": "Who last changed each line",
    "visual.card.tag-list": "List all tags",
    "visual.card.tag": "Put a name on the current commit",
    "visual.card.tag-annotated": "Tag with a message, for releases",
    "visual.card.bisect-start": "Start hunting the commit with the bug",
    "visual.card.bisect-bad": "Mark this commit as broken",
    "visual.card.bisect-good": "Mark this commit as working",
    "visual.card.bisect-reset": "End the hunt and go back",
    "visual.card.clone": "Copy a remote repository",
    "visual.card.cd": "Go into a folder",
    "visual.card.remote-add": "Connect a remote repository",
    "visual.card.push": "Upload commits to the remote",
    "visual.card.push-branch": "Upload a branch to origin",
    "visual.card.push-upstream": "Publish a branch and track it",
    "visual.card.push-tags": "Upload your tags",
    "visual.card.pull": "Download and merge remote commits",
    "visual.card.pull-branch": "Pull one branch from origin",
    "visual.nextGoal": "Next goal",
    "visual.conflict": "conflict",
    "visual.conflictState": "Merge conflict",
    "visual.repoState": "Repository state",
    "visual.elsewhere": "Remote and stash",
    "visual.incoming": "Incoming from {remote}",
    "visual.stashTitle": "Stash",
    "visual.cardDone": "played",
    "visual.cardNext": "play this next",
    "visual.card.edit": "Open a file in the editor",
    "visualizer.tag": "Tag",

    // Level Content - Intro Stage
    "intro.name": "Introduction to Git",
    "intro.description": "Learn the basics of Git",

    "intro.level1.name": "Initialize Git",
    "intro.level1.description": "Create a new Git repository",
    "intro.level1.objective1": "Initialize a new repository",
    "intro.level1.hint1": "Use the `git init` command",
    "intro.level1.hint2":
        "This creates a hidden .git folder — that folder *is* the repository, where Git keeps every version",
    "intro.level1.requirement1.description": "Initialize a Git repository",
    "intro.level1.requirement1.success": "Well done! You've created a Git repository.",
    "intro.level1.story.title": "Welcome to the Team",
    "intro.level1.story.narrative":
        "Welcome to your new job as a developer at TechStart! I'm Alex, your team lead.\n\nBefore we type a single command: what is Git, and why does every team insist on it?\n\nImagine we both edit the same file today. You send me `login-final.js`, I send back `login-final-v2.js`, and by Friday nobody knows which version works — or what the file looked like on Monday, when it still did.\n\nGit is a version control system, and it solves exactly that. It keeps the complete history of your project: every change, who made it, and a way back to any earlier state. It also lets several people work on the same code without overwriting each other.\n\nGit stores that history in a repository — your normal project folder plus a hidden `.git` folder where every version is kept. Creating one takes a single command: `git init`.",
    "intro.level1.story.realWorldContext":
        'Git is the standard for version control: practically every software team uses it, and it is the first tool set up for a new project. Without it, "who changed this, when, and why?" has no answer.',
    "intro.level1.story.taskIntroduction": "Let's create a new repository for your project.",

    "intro.level2.name": "Repository Status",
    "intro.level2.description": "Check the status of your repository",
    "intro.level2.objective1": "Display the status of your repository",
    "intro.level2.hint1": "Use the `git status` command",
    "intro.level2.hint2": "This command shows the current status of your repository",
    "intro.level2.requirement1.description": "Show the repository status",
    "intro.level2.requirement1.success": "Perfect! Now you can see the status of your repository.",
    "intro.level2.story.title": "What's Happening in Your Repo?",
    "intro.level2.story.narrative":
        "Great! You've created your first Git repository. The hidden .git directory now contains all the information Git needs.\n\nAlex stops by: \"Great job! Next you should look at what's happening in your repository. With `git status` you can check the current state at any time.\"",
    "intro.level2.story.realWorldContext":
        "Developers run `git status` multiple times a day to see which files have been changed and which are ready for the next commit.",
    "intro.level2.story.taskIntroduction": "Check the status of your repository with `git status`.",

    "intro.level3.name": "Cloning Repositories",
    "intro.level3.description": "Learn to clone existing repositories",
    "intro.level3.objective1": "Clone a remote repository",
    "intro.level3.objective2": "Navigate into the cloned repository",
    "intro.level3.hint1":
        "Run `git clone` followed by a real address, e.g. `git clone https://github.com/octocat/Hello-World.git`",
    "intro.level3.hint2": "After cloning, use `cd` to navigate into the repository folder",
    "intro.level3.hint3":
        "It has to be a real address like https://github.com/user/repo.git — a placeholder in angle brackets will be rejected",
    "intro.level3.requirement1.description": "Clone a remote repository",
    "intro.level3.requirement1.success": "Great! You've cloned the repository.",
    "intro.level3.requirement2.description": "Navigate into the cloned repository using cd",
    "intro.level3.requirement2.success": "Perfect! You're now inside the cloned repository.",
    "intro.level3.story.title": "Joining an Existing Project",
    "intro.level3.story.narrative":
        'Your first week at TechStart is going great! Alex calls you over with exciting news.\n\n"We have a team project that needs your help," he says. "The codebase is already on our Git server. You\'ll need to clone it to your local machine to start working on it."\n\nHe explains: "When you join an existing project, you don\'t start from scratch. Instead, you clone the remote repository, which creates a complete copy on your machine—including all the code, history, and branches."\n\n"Think of it like checking out a book from the library, except you get the entire library\'s records too! Run `git clone` followed by the repository address — for example `git clone https://github.com/octocat/Hello-World.git`."\n\n"One thing about these instructions: anything written in angle brackets is a placeholder. Replace it, brackets and all — Git has no idea what `<repository-url>` means."\n\n"Once cloned, you can navigate into the project folder with `cd <folder-name>` and start working immediately. All the project\'s history and changes are available to you."',
    "intro.level3.story.realWorldContext":
        "Cloning is how developers join existing projects. Whether contributing to open source or joining a new team, git clone is typically the first command you run.",
    "intro.level3.story.taskIntroduction": "Clone a repository and navigate into it to start working on the project.",

    // Level Content - Files Stage
    "files.name": "File Operations",
    "files.description": "Learn how to manage files with Git",

    "files.level1.name": "Staging Changes",
    "files.level1.description": "Add files to the staging area",
    "files.level1.objective1": "Add all files to the staging area",
    "files.level1.hint1": "Use the `git add .` command",
    "files.level1.hint2": "The dot represents 'all files in the current directory'",
    "files.level1.requirement1.description": "Add all files to the staging area",
    "files.level1.requirement1.success": "Great! You've added all files to the staging area.",
    "files.level1.story.title": "Preparing Code Changes",
    "files.level1.story.narrative":
        '"Hey!" calls Sarah, your colleague. "Time to learn how Git actually saves your work — because editing a file is not enough."\n\nShe draws three boxes on the whiteboard:\n\n1. **Your folder** — where you edit files. Git watches it, but saves nothing on its own.\n2. **The staging area** — the list of changes you want in your next save.\n3. **The repository** — the permanent history of saves.\n\n"A commit only ever records what is in the staging area," she says. "That is why you cannot just commit after editing something: Git does not assume every change you made belongs together. You decide. `git add <file>` moves one change into staging, and `git add .` takes everything in the current folder."',
    "files.level1.story.realWorldContext":
        "Staging is the step beginners skip and experienced developers rely on. Fixed two unrelated things? Stage and commit them separately, and the history stays readable — and each change can be undone on its own later.",
    "files.level1.story.taskIntroduction": "Add all files to the staging area with `git add .`.",

    "files.level2.name": "Committing Changes",
    "files.level2.description": "Create a commit with your changes",
    "files.level2.objective1": "Create a commit with a message",
    "files.level2.hint1": "Use the `git commit -m 'Your message'` command",
    "files.level2.hint2": "The message should describe your changes",
    "files.level2.requirement1.description": "Create a commit with a message",
    "files.level2.requirement1.success": "Excellent! You've successfully created a commit.",
    "files.level2.story.title": "Your First Commit",
    "files.level2.story.narrative":
        '"Great job!" says Alex when he sees your progress. "Your changes are staged. Now make them permanent."\n\nHe explains: "`git commit` takes everything in the staging area and writes it into the history as one snapshot, together with your name, the time, and a message. The staging area is then empty again, ready for the next batch."\n\n"Two things worth knowing. A commit with nothing staged does nothing at all — Git will tell you there is nothing to commit, and that almost always means a `git add` is missing. And the message is not paperwork: `-m \"...\"` is how the next person, usually you in three months, finds out why this change exists."',
    "files.level2.story.realWorldContext":
        "Good commit messages are extremely important in development teams. They help everyone understand why a change was made, not just what was changed.",
    "files.level2.story.taskIntroduction": "Create your first commit with a meaningful message.",

    "files.level3.name": "Removing Files",
    "files.level3.description": "Learn how to remove files from Git",
    "files.level3.objective1": "Remove a file from both the working directory and the index",
    "files.level3.hint1": "Use the `git rm <file>` command",
    "files.level3.hint2": "This removes the file from Git and also deletes it from your working directory",
    "files.level3.requirement1.description": "Remove a file using Git",
    "files.level3.requirement1.success": "Well done! You've removed the file from Git and your working directory.",
    "files.level3.story.title": "Cleaning Up",
    "files.level3.story.narrative":
        '"I see you\'ve been making good progress," says Alex as he reviews your work. "But I notice there are some temporary files or drafts we don\'t need anymore. We should clean up the repository."\n\nHe explains: "When you want to remove files that are tracked by Git, you should use `git rm` rather than just deleting them manually. This ensures Git properly tracks the deletion."',
    "files.level3.story.realWorldContext":
        "Keeping repositories clean by removing unnecessary files is a best practice. The `git rm` command ensures Git tracks the file deletion.",
    "files.level3.story.taskIntroduction": "Remove the unnecessary file from the repository using `git rm`.",

    // Level Content - Branches Stage
    "branches.name": "Working with Branches",
    "branches.description": "Learn how to work with branches",

    "branches.level1.name": "View Branches",
    "branches.level1.description": "Display all branches in your repository",
    "branches.level1.objective1": "Display all existing branches",
    "branches.level1.hint1": "Use the `git branch` command",
    "branches.level1.hint2": "This shows all local branches",
    "branches.level1.requirement1.description": "Show all branches",
    "branches.level1.requirement1.success": "Very good! Now you can see all branches in your repository.",
    "branches.level1.story.title": "Code Branches",
    "branches.level1.story.narrative":
        '"Time for something more advanced," says Alex and he draws a tree with branches on a whiteboard. "These branches are like Git branches. They allow you to work on different versions of your code simultaneously."\n\nHe continues: "Currently you\'re working on the \'main\' branch. Let\'s first check which branches we have."',
    "branches.level1.story.realWorldContext":
        "Branches are a fundamental concept in Git. They enable parallel development, feature isolation, and experimental work without affecting the main code.",
    "branches.level1.story.taskIntroduction": "Display all existing branches with git branch.",

    "branches.level2.name": "Create and Switch to Branch",
    "branches.level2.description": "Create a new branch and switch to it",
    "branches.level2.objective1": "Create a new branch named 'feature' and switch to it",
    "branches.level2.hint1": "Use the `git switch -c feature` command",
    "branches.level2.hint2": "The -c flag creates a new branch and switches to it in one step",
    "branches.level2.requirement1.description": "Create a new branch and switch to it using git switch -c",
    "branches.level2.requirement1.success":
        "Excellent! You've created a new branch and switched to it using the modern git switch command.",
    "branches.level2.story.title": "Modern Branch Creation",
    "branches.level2.story.narrative":
        '"Perfect! Now we want to implement a new feature," says Alex. "For this, we\'ll create a new branch called \'feature\' so our changes don\'t affect the main code."\n\nHe shows you the modern approach: "Git introduced the `git switch` command to make branch operations clearer. Use `git switch -c feature` to create and switch to the new branch in one step. This is the preferred modern way instead of the older `git checkout -b`."',
    "branches.level2.story.realWorldContext":
        "In professional development teams, you almost never work directly on the main branch. The `git switch` command, introduced in Git 2.23, provides a cleaner, more intuitive way to work with branches compared to the older checkout command.",
    "branches.level2.story.taskIntroduction":
        "Create a new branch named 'feature' and switch to it using `git switch -c`.",

    "branches.level3.name": "Switch Between Branches",
    "branches.level3.description": "Switch between existing branches",
    "branches.level3.objective1": "Switch between branches",
    "branches.level3.hint1": "Use the `git switch <branch>` command",
    "branches.level3.hint2": "This switches to an existing branch",
    "branches.level3.requirement1.description": "Switch to another branch using git switch",
    "branches.level3.requirement1.success": "Great job! You've switched between branches using git switch.",
    "branches.level3.story.title": "Branch Navigation",
    "branches.level3.story.narrative":
        '"Now that you know how to create branches, let\'s practice moving between them," says Sarah. "This is something you\'ll do constantly in real development work."\n\nShe explains: "You can switch to any existing branch using `git switch <branch-name>`. This is much clearer than the old `git checkout` which could be confusing because it did many different things."',
    "branches.level3.story.realWorldContext":
        "Switching between branches is one of the most common Git operations. The dedicated `git switch` command makes the intent clear and reduces confusion compared to the multipurpose checkout command.",
    "branches.level3.story.taskIntroduction": "Practice switching to another branch using `git switch`.",

    "branches.level4.name": "Switch Branches with Checkout",
    "branches.level4.description": "Learn the classic command for switching branches",
    "branches.level4.objective1": "Switch to another branch with the classic command",
    "branches.level4.hint1": "Use the command `git checkout <branch-name>`",
    "branches.level4.hint2": "checkout is the older command for switching branches",
    "branches.level4.requirement1.description": "Switch to another branch using git checkout",
    "branches.level4.requirement1.success": "Great! You now know both ways to switch branches.",
    "branches.level4.story.title": "The Classic Approach",
    "branches.level4.story.narrative":
        '"It\'s important to know git checkout too," Alex explains. "While git switch is the modern way, you\'ll see checkout in older projects, tutorials, and documentation all the time."\n\nHe adds: "checkout can do many things - switch branches, restore files, and more. That\'s why Git introduced switch and restore - to make intentions clearer."',
    "branches.level4.story.realWorldContext":
        "git checkout was THE command for branch operations for years. Many developers and tools still use it. Knowing both makes you more versatile across different projects and teams.",
    "branches.level4.story.taskIntroduction": "Switch to another branch using the classic git checkout command.",

    "branches.level5.name": "Create Branch with Checkout",
    "branches.level5.description": "Create a branch and switch to it the classic way",
    "branches.level5.objective1": "Create a new branch and switch to it with git checkout -b",
    "branches.level5.hint1": "Use the command `git checkout -b <new-branch-name>`",
    "branches.level5.hint2": "-b tells checkout to create the branch first. It does the same as `git switch -c`",
    "branches.level5.requirement1.description": "Create and switch to a new branch using git checkout -b",
    "branches.level5.requirement1.success": "Perfect! Now you know both ways to create a branch and switch to it.",
    "branches.level5.story.title": "The Classic Way",
    "branches.level5.story.narrative":
        '"One more command you will see everywhere," Sarah says. "Before `git switch` existed, everybody created branches with `git checkout -b`. Older tutorials, Stack Overflow answers and plenty of colleagues still use it."\n\nShe explains: "`git checkout -b new-name` creates the branch and switches to it, exactly like `git switch -c new-name`. The -b stands for branch. Use whichever you prefer, but you should recognise both."',
    "branches.level5.story.realWorldContext":
        "`git checkout -b` has been around since Git's early days and works everywhere. Since Git 2.23, `git switch -c` does the same job with a clearer name, because `git checkout` also restores files, which is easy to mix up.",
    "branches.level5.story.taskIntroduction": "Create a new branch and switch to it using `git checkout -b`.",

    // Level Content - Merge Stage
    "merge.name": "Merging Branches",
    "merge.description": "Learn how to merge branches",

    "merge.level1.name": "Merging Feature Branch",
    "merge.level1.description": "Merge a feature branch into the development branch",
    "merge.level1.objective1": "Merge the 'feature/user-auth' branch into the 'develop' branch",
    "merge.level1.hint1": "You're already on the develop branch",
    "merge.level1.hint2": "Use `git merge feature/user-auth` to integrate the feature branch",
    "merge.level1.requirement1.description": "Merge the feature branch",
    "merge.level1.requirement1.success": "Excellent! The feature has been integrated into develop.",
    "merge.level1.story.title": "Code Review and Integration",
    "merge.level1.story.narrative":
        '"Your feature is done!", says Sarah, the senior developer. "But before we push it to main, we need to merge it into the develop branch and test it."\n\nShe explains: "In professional teams, we never merge directly into main. First feature → develop for testing, then develop → main for production."',
    "merge.level1.story.realWorldContext":
        "🔍 Best Practice: Pull Requests\n\nIn real projects, you would now create a Pull Request (PR) or Merge Request (MR) on GitHub/GitLab:\n\n1️⃣ You push your feature branch\n\n2️⃣ You open a PR: feature/user-auth → develop\n\n3️⃣ Team members review your code\n\n4️⃣ After approval, the PR gets merged\n\nThis enables code reviews, discussions, and automatic tests before merging! 🚀",
    "merge.level1.story.taskIntroduction":
        "Merge the 'feature/user-auth' branch into the 'develop' branch (you're already on develop).",

    "merge.level2.name": "Production Deploy",
    "merge.level2.description": "Merge tested code into the main branch",
    "merge.level2.objective1": "Merge the 'develop' branch into the 'main' branch",
    "merge.level2.hint1": "You're already on the main branch",
    "merge.level2.hint2": "Use `git merge develop` to integrate the tested code",
    "merge.level2.requirement1.description": "Merge develop into main",
    "merge.level2.requirement1.success": "Perfect! The code is now in production.",
    "merge.level2.story.title": "Production Release",
    "merge.level2.story.narrative":
        '"Awesome! The feature runs perfectly on develop and all tests are green," says Sarah. "Now we can merge it into main and deploy."\n\nShe emphasizes: "main is our production branch. Only tested, stable code goes in here. That\'s why we tested on develop first!"',
    "merge.level2.story.realWorldContext":
        "Git Flow Workflow 🌊\n\n📦 main: Production-ready code\n\n🔧 develop: Integration and testing\n\n✨ feature/*: New features\n\nThis workflow prevents untested code from reaching production. Many teams also use release branches!",
    "merge.level2.story.taskIntroduction": "Merge the 'develop' branch into the 'main' branch.",

    "merge.level3.name": "Handling Merge Conflicts",
    "merge.level3.description": "Learn how to handle or abort merges with conflicts",
    "merge.level3.objective1": "Abort a merge with conflicts",
    "merge.level3.hint1": "Use the `git merge --abort` command",
    "merge.level3.hint2": "This will stop the merge process and return to the state before the merge began",
    "merge.level3.requirement1.description": "Abort a merge with conflicts",
    "merge.level3.requirement1.success": "Good job! You've successfully aborted the merge operation.",
    "merge.level3.story.title": "When Merges Go Wrong",
    "merge.level3.story.narrative":
        '"Sometimes merges don\'t go as planned," warns Sarah. "When the same part of a file has been changed differently in both branches, a merge conflict occurs."\n\nShe explains: "You have two options: Either you resolve the conflict manually, or you abort the merge with `git merge --abort` and prepare better."',
    "merge.level3.story.realWorldContext":
        "Merge conflicts are a common part of collaborative development. Knowing how to handle them—whether by resolving or temporarily aborting—is an essential skill.",
    "merge.level3.story.taskIntroduction": "Practice aborting a merge operation using git merge --abort.",

    // Stash Stage
    "stash.name": "Git Stash",
    "stash.description": "Learn to temporarily save your changes",

    "stash.level1.name": "Stash Your Work",
    "stash.level1.description": "Learn to temporarily save changes and switch between branches",
    "stash.level1.objective1": "Save your work-in-progress changes",
    "stash.level1.objective2": "Switch to the hotfix branch to handle urgent issue",
    "stash.level1.objective3": "Return to feature branch to continue your work",
    "stash.level1.objective4": "Restore your stashed changes",
    "stash.level1.hint1": "Use 'git stash' to temporarily save your changes",
    "stash.level1.hint2": "Switch branches with 'git switch <branch-name>' or 'git checkout <branch-name>'",
    "stash.level1.hint3": "Bring back your changes with 'git stash pop'",
    "stash.level1.hint4": "Check the stash list with 'git stash list'",
    "stash.level1.requirement1.description": "Stash your work-in-progress changes",
    "stash.level1.requirement1.success": "✅ Great! Your changes are safely stashed away!",
    "stash.level1.requirement2.description": "Switch to the hotfix branch",
    "stash.level1.requirement2.success": "✅ Perfect! You're on the hotfix branch now.",
    "stash.level1.requirement3.description": "Return to the feature branch",
    "stash.level1.requirement3.success": "✅ Good! Back to the feature branch.",
    "stash.level1.requirement4.description": "Restore your stashed changes",
    "stash.level1.requirement4.success": "✅ Excellent! Your changes are restored!",
    "stash.level1.story.title": "Emergency Interrupt",
    "stash.level1.story.narrative":
        "You're deep in the zone, working on a new feature. Your code is half-done, tests are broken, and suddenly... Slack explodes! 💥\n\n\"URGENT: Production is down! Need hotfix NOW!\" 🚨\n\nYou can't commit this mess, but you also can't leave it. What do you do?\n\n**Enter git stash** - your emergency save button! 🎯\n\nThink of it like pressing pause on a video game. Your work gets saved in a special place, your workspace becomes clean, and you can switch tasks. When you come back, just hit resume (git stash pop) and continue exactly where you left off!",
    "stash.level1.story.realWorldContext":
        "In real development, interruptions happen constantly. Product managers need 'quick changes', bugs appear in production, and teammates need urgent code reviews. Git stash is your survival tool for context switching without losing your flow.",
    "stash.level1.story.taskIntroduction":
        "Let's practice the stash workflow: save your work, handle the emergency, then resume!",

    "stash.level2.name": "Multi-Task Juggling",
    "stash.level2.description": "Master switching between multiple tasks using stash",
    "stash.level2.objective1": "Stash your current incomplete work",
    "stash.level2.objective2": "Switch to main branch to create new feature branch",
    "stash.level2.objective3": "Create a new feature branch",
    "stash.level2.objective4": "Return to your old task branch",
    "stash.level2.objective5": "Restore your stashed work",
    "stash.level2.hint1": "Start by stashing: git stash",
    "stash.level2.hint2": "Switch to main: git switch main (or git checkout main)",
    "stash.level2.hint3": "Create new branch: git switch -c feature/new-task (or git checkout -b feature/new-task)",
    "stash.level2.hint4": "Go back to old task: git switch feature/old-task",
    "stash.level2.hint5": "Restore work: git stash pop",
    "stash.level2.requirement1.description": "Stash your incomplete work",
    "stash.level2.requirement1.success": "✅ Work stashed! Ready to switch tasks.",
    "stash.level2.requirement2.description": "Switch to main branch",
    "stash.level2.requirement2.success": "✅ On main branch now.",
    "stash.level2.requirement3.description": "Create feature/new-task branch",
    "stash.level2.requirement3.success": "✅ New branch created!",
    "stash.level2.requirement4.description": "Return to feature/old-task",
    "stash.level2.requirement4.success": "✅ Back to your old task.",
    "stash.level2.requirement5.description": "Restore your stashed work",
    "stash.level2.requirement5.success": "✅ Perfect! Work restored!",
    "stash.level2.story.title": "Multi-Tasking Master",
    "stash.level2.story.narrative":
        '"Hey, can you quickly work on this new feature request?", your Product Owner asks.\n\nYou\'re in the middle of another task. Previously you\'d have to commit everything or lose changes.\n\n"Stash is perfect for this," explains your Senior Developer Marc. "Save your current work, create a new branch for the new task, and later just retrieve the old work."',
    "stash.level2.story.realWorldContext":
        "**Stash in Team Life**\n\nDevelopers often juggle multiple tasks:\n\n- Sprint Planning changes priorities\n- Urgent bugs interrupt features\n- Code reviews require context switches\n- Meetings interrupt flow\n\n**Git Stash makes context-switching painless!**\n\nWithout Stash you'd have to either:\n- Commit unfinished code (bad for history)\n- Discard changes (work lost)\n- Stay in dirty state (can't switch)\n\nWith Stash: Save, switch, work, return - all clean! ✨",
    "stash.level2.story.taskIntroduction":
        "Stash your work, switch to main, create new branch, return to old task and retrieve your work.",

    "stash.level3.name": "Managing Stashes",
    "stash.level3.description": "Learn to list and manage stash entries",
    "stash.level3.objective1": "View all stashed changes",
    "stash.level3.objective2": "Restore the most recent stash",
    "stash.level3.hint1": "Use 'git stash list' to see all stashes",
    "stash.level3.hint2": "Retrieve stash with 'git stash pop'",
    "stash.level3.hint3": "Stashes are stored like a stack (LIFO - Last In, First Out)",
    "stash.level3.requirement1.description": "List all stash entries",
    "stash.level3.requirement1.success": "✅ Stashes displayed!",
    "stash.level3.requirement2.description": "Retrieve latest stash",
    "stash.level3.requirement2.success": "✅ Stash restored!",
    "stash.level3.story.title": "Stash Organization",
    "stash.level3.story.narrative":
        '"Wait, where did I stash those changes again?", you wonder.\n\n"Use `git stash list`," says Lisa. "It shows all saved stashes. With `git stash pop` you retrieve the latest and remove it from the stash."\n\nShe continues: "There\'s also `git stash apply` - it applies the stash but keeps it. Useful when you need the same changes multiple times!"',
    "stash.level3.story.realWorldContext":
        '**Stash Management Commands**\n\n`git stash list` - Shows all stashes\n\n`git stash pop` - Applies and deletes stash\n\n`git stash apply` - Applies stash, keeps it\n\n`git stash drop` - Deletes a stash\n\n`git stash clear` - Deletes all stashes\n\n**Pro Tip**: Name your stashes with `git stash push -m "WIP: Feature X"` - makes the list more organized!',
    "stash.level3.story.taskIntroduction": "List your stashes and retrieve the latest one.",

    // Remote Stage
    "remote.name": "Remote Repositories",
    "remote.description": "Learn to work with remote repositories",

    // Remote Level 1
    "remote.level1.name": "Adding Remotes",
    "remote.level1.description": "Connect to a remote repository",
    "remote.level1.objective1": "Add a remote repository",
    "remote.level1.hint1": "Use the `git remote add <name> <url>` command",
    "remote.level1.hint2": "The convention is to name your main remote 'origin'",
    "remote.level1.requirement1.description": "Add a remote repository",
    "remote.level1.requirement1.success": "Excellent! You've added a remote repository.",
    "remote.level1.story.title": "Connecting Repositories",
    "remote.level1.story.narrative":
        '"Great progress so far! Now it\'s time to connect your local repository to a remote one," says Alex. "This will allow you to share your code with the team and collaborate effectively."\n\nHe explains: "The first step is to add a connection to the remote repository using `git remote add`. This doesn\'t transfer any code yet—it just creates the connection."',
    "remote.level1.story.realWorldContext":
        "Remote repositories are central to collaborative development workflows. Most Git-based systems like GitHub, GitLab, and Bitbucket work by hosting remote repositories that team members connect to.",
    "remote.level1.story.taskIntroduction": "Add a remote named 'origin' to your repository.",

    // Remote Level 2
    "remote.level2.name": "Pushing Commits to Remote",
    "remote.level2.description": "Learn when and how to upload your commits",
    "remote.level2.objective1": "Push your local commits to the remote repository",
    "remote.level2.objective2": "Understand the difference between local commit and remote push",
    "remote.level2.hint1": "Use `git push origin main` to push to the main branch",
    "remote.level2.hint2":
        "IMPORTANT: Push AFTER you've made a commit! Push uploads your commits, not individual files.",
    "remote.level2.hint3": "Tip: Use `git log` to see what commits you have",
    "remote.level2.requirement1.description": "Push your commits to the remote",
    "remote.level2.requirement1.success": "Perfect! Your commits are now available in the remote repository.",
    "remote.level2.story.title": "From Local to Remote Repository",
    "remote.level2.story.narrative":
        '"Let me show you how the Git workflow works," Alex says, drawing a diagram:\n\n1️⃣ You change files (Working Directory)\n2️⃣ You stage them with `git add` (Staging Area)\n3️⃣ You commit them with `git commit` (Local Repository)\n4️⃣ You push with `git push` (Remote Repository)\n\n"Important to understand: git push uploads your COMMITS, not individual files! You must make a commit before you can push. Your local commits only exist on your computer until you push them."',
    "remote.level2.story.realWorldContext":
        "The difference between local and remote repository is fundamental: Local commits only exist on your machine. Only through git push do they become visible to your team. This means: You can make as many local commits as you want and then push them all at once!",
    "remote.level2.story.taskIntroduction":
        "You've already made a commit. Now push this commit to the remote repository using `git push origin main`.",

    "remote.level3.name": "Push Feature Branch",
    "remote.level3.description": "Push a feature branch to the remote repository",
    "remote.level3.objective1": "Push your feature branch with all its commits",
    "remote.level3.hint1": "Use `git push origin <branch-name>`",
    "remote.level3.hint2": "You can also use `git push -u origin <branch-name>` to set the upstream",
    "remote.level3.requirement1.description": "Push a feature branch to the remote",
    "remote.level3.requirement1.success": "Excellent! Your feature branch is now available in the remote repository.",
    "remote.level3.story.title": "Sharing Features",
    "remote.level3.story.narrative":
        '"You\'ve been working on a great new feature on a separate branch," Sarah says. "Now it\'s time to push this branch to the remote repository so other team members can see and review your work."\n\nShe explains: "When pushing a branch for the first time, you should use the -u (or --set-upstream) option. This links your local branch with the remote branch, making future pushes and pulls easier."',
    "remote.level3.story.realWorldContext":
        "In professional teams, new features are typically developed on separate branches and then pushed for review before being merged into the main codebase. This is a central part of the pull request workflow.",
    "remote.level3.story.taskIntroduction": "Push your feature branch to the remote repository so others can see it.",

    // Reset Stage
    "reset.name": "Undoing Commits",
    "reset.description": "Learn how to undo commits and go back in history",

    "reset.level1.name": "Soft Reset - Keep Changes",
    "reset.level1.description": "Go back to a previous commit but keep your changes",
    "reset.level1.objective1": "Undo the last commit while keeping changes staged",
    "reset.level1.objective2": "Reset to HEAD (current commit) to understand the concept",
    "reset.level1.objective3": "Reset to a specific previous commit using HEAD~n notation",
    "reset.level1.hint1": "Start simple: `git reset --soft HEAD~1` (undo last commit)",
    "reset.level1.hint2": "View commit history first: `git log --oneline`",
    "reset.level1.hint3": "`git reset --soft HEAD` keeps everything as is (no change)",
    "reset.level1.hint4": "`git reset --soft HEAD~2` goes back 2 commits",
    "reset.level1.hint5": "Files stay staged after --soft reset - perfect for fixing commit messages!",
    "reset.level1.hint6": "Use `git status` to see what's staged after reset",
    "reset.level1.requirement1.description": "Undo the last commit using --soft",
    "reset.level1.requirement1.success": "✅ Good! The commit is gone but files are still staged!",
    "reset.level1.requirement2.description": "Reset to HEAD to understand the concept",
    "reset.level1.requirement2.success": "✅ Perfect! Reset to HEAD means 'stay where you are' - no changes!",
    "reset.level1.requirement3.description": "Reset to an earlier commit using HEAD~n",
    "reset.level1.requirement3.success": "✅ Excellent! You've mastered HEAD~n notation for soft resets!",
    "reset.level1.story.title": "Understanding git reset --soft",
    "reset.level1.story.narrative": `🔄 **Understanding git reset --soft**

**The Situation:**
You're working on a feature and made 5 commits. But looking back, you realize:
- Commit 5: "Add database config" - Oops! This has sensitive credentials! 🔐
- Commit 4: "Update API endpoints" - This is good ✅
- Commit 3: "Add authentication" - Good ✅
- Commit 2: "Setup routing" - Good ✅
- Commit 1: "Initial project setup" - Good ✅

You need to undo commit 5, fix it, and commit again properly!

**What is git reset --soft?**
Think of Git commits like a stack of boxes 📦📦📦. Each box is a commit.

\`git reset --soft\` removes boxes from the top of the stack, BUT keeps all the items (your changes) on a staging table, ready to be packed into a new box!

**Three Ways to Use git reset --soft:**

**1. Reset to the previous commit (most common):**
\`git reset --soft HEAD~1\`
- HEAD = "where you are now" (the top box)
- ~1 = "go back 1 box"
- Result: Last commit removed, but changes stay staged!

**2. Reset to HEAD (educational - does nothing):**
\`git reset --soft HEAD\`
- This means "reset to where I already am"
- Nothing happens! Good for understanding the concept.

**3. Reset to an older commit:**
\`git reset --soft HEAD~3\`
- Goes back 3 commits
- All changes from those 3 commits stay staged
- Perfect for combining multiple commits into one!

**Your Mission:**

**Step 1:** Remove the last commit (the one with credentials)
\`git reset --soft HEAD~1\`
Check with \`git status\` - your files are still staged! ✨

**Step 2:** Try resetting to HEAD (educational)
\`git reset --soft HEAD\`
Notice: Nothing changed! You're already at HEAD.

**Step 3:** Go back further to practice
\`git reset --soft HEAD~2\`
Now you've removed 2 commits, but files are still staged!

**Remember:**
- 📦 Commits are removed from history
- ✅ Files stay in staging area
- 🎯 Perfect for fixing commit messages or combining commits
- ⚠️  Only use on commits you haven't pushed yet!

Let's practice these three techniques! 🚀`,
    "reset.level1.story.realWorldContext":
        "git reset --soft is super useful when you want to fix your last commit without losing the work. You can edit the changes and then commit again.",
    "reset.level1.story.taskIntroduction":
        "Practice using git reset --soft with different targets: HEAD~1, HEAD, and HEAD~2.",

    "reset.level2.name": "Hard Reset - Discard Everything",
    "reset.level2.description": "Go back to a previous commit and discard all changes",
    "reset.level2.objective1": "Completely discard the last buggy commit",
    "reset.level2.objective2": "Reset to HEAD to understand it does nothing",
    "reset.level2.objective3": "Jump back multiple commits and discard everything",
    "reset.level2.hint1": "⚠️  WARNING: --hard is DESTRUCTIVE! Uncommitted changes are lost for good!",
    "reset.level2.hint2": "Check what you'll lose first: git log --oneline",
    "reset.level2.hint3": "git reset --hard HEAD~1 removes last commit AND all changes",
    "reset.level2.hint4": "git reset --hard HEAD does nothing (already at HEAD)",
    "reset.level2.hint5": 'git reset --hard HEAD~2 goes back 2 commits, to "Add user dashboard"',
    "reset.level2.hint6": "Use this when you want to throw away bad code completely",
    "reset.level2.hint7": "💡 In real life: Only use --hard on code you haven't pushed!",
    "reset.level2.requirement1.description": "Discard the last commit using --hard",
    "reset.level2.requirement1.success": "💥 Commit and all changes destroyed! No going back!",
    "reset.level2.requirement2.description": "Reset to HEAD (educational - does nothing)",
    "reset.level2.requirement2.success": "✅ Nothing changed - you're already at HEAD!",
    "reset.level2.requirement3.description": "Discard multiple commits using --hard",
    "reset.level2.requirement3.success": "💥 Multiple commits destroyed! Workspace is clean again!",
    "reset.level2.story.title": "Understanding git reset --hard - THE NUCLEAR OPTION",
    "reset.level2.story.narrative":
        '⚠️  **Understanding git reset --hard - THE NUCLEAR OPTION**\n\n**The Situation:**\nIt\'s Friday evening. You\'ve been experimenting with a new feature all day:\n- Commit 6: "Try experimental algorithm v3" - Completely broken! 💀\n- Commit 5: "Try experimental algorithm v2" - Still broken! 🐛\n- Commit 4: "Try experimental algorithm v1" - Nope! ❌\n- Commit 3: "Add user dashboard" - This was working! ✅\n- Commit 2: "Add user authentication" - Good ✅\n- Commit 1: "Initial project" - Good ✅\n\nYou realize: These experiments are garbage. You want them GONE. Forever. 💣\n\n**What is git reset --hard?**\nRemember the boxes metaphor? 📦📦📦\n\n`git reset --soft` removed boxes but kept the items on the staging table.\n\n`git reset --hard` removes boxes AND throws all items in the trash! 🗑️\n\n**⚠️  CRITICAL: This is DESTRUCTIVE!**\n- Commits disappear from your branch (only the reflog remembers them for a while)\n- ALL file changes are deleted\n- Working directory is cleaned\n- Staging area is cleared\n- **Uncommitted changes are lost for good: Git never saved them!**\n\n**Three Ways to Use git reset --hard:**\n\n**1. Destroy the last commit (most common):**\n`git reset --hard HEAD~1`\n- Removes the last commit\n- Deletes all changes in that commit\n- Working directory looks like the previous commit\n- ⚠️  Uncommitted changes are GONE FOREVER!\n\n**2. Reset to HEAD (educational - does nothing):**\n`git reset --hard HEAD`\n- Means "make my workspace look like HEAD"\n- Since you\'re already at HEAD, nothing changes\n- Good for understanding: HEAD = current position\n\n**3. Destroy multiple commits:**\n`git reset --hard HEAD~4`\n- Goes back 4 commits\n- All 4 commits are DELETED from history\n- All changes in those commits are DELETED\n- It\'s like they never existed! 👻\n\n**When to Use --hard:**\n- ✅ Experiment failed, throw it away\n- ✅ Broke everything, need to start over\n- ✅ Committed secrets/passwords by accident\n- ❌ NOT on commits you\'ve already pushed!\n- ❌ NOT if you might need the changes later!\n\n**Your Mission:**\n\n**Step 1:** Destroy the last broken commit\n`git reset --hard HEAD~1`\nCheck with `git status` - workspace is clean! 🧹\n\n**Step 2:** Try resetting to HEAD (safe practice)\n`git reset --hard HEAD`\nNothing happens - you\'re already there!\n\n**Step 3:** Destroy multiple failed experiments\n`git reset --hard HEAD~2`\nThe last two experiments are gone, and you are back at "Add user dashboard". It\'s like Friday never happened! 😅\n\n**Remember:**\n- 💥 This is the NUCLEAR OPTION\n- 🗑️  Everything is deleted - commits AND changes\n- ⏪ Commits can still be rescued with `git reflog`, uncommitted work cannot\n- 🎯 Only use when you\'re 100% sure\n- ⚠️  NEVER use on pushed commits!\n\n**Fun Fact:** Professional developers say "I\'m going hard reset on this" when they want to start over completely! 🔥\n\nReady to practice safe destruction? Let\'s go! 💪',
    "reset.level2.story.realWorldContext":
        "--hard reset is a powerful but dangerous tool. It's used when you really need a clean slate. In teams, be careful with reset on pushed commits - it can confuse others.",
    "reset.level2.story.taskIntroduction":
        "Practice the nuclear option: use git reset --hard to completely discard commits and changes.",

    "reset.level3.name": "Reset to Specific Commit",
    "reset.level3.description": "Go back to a specific commit in history",
    "reset.level3.objective1": "View commit history and identify the good commit",
    "reset.level3.objective2": "Reset to a specific commit using its hash",
    "reset.level3.hint1": "First, check your commit history: git log --oneline",
    "reset.level3.hint2": "Each commit has a unique hash (like 'a1b2c3d')",
    "reset.level3.hint3": "git reset --soft <commit-hash> keeps changes staged",
    "reset.level3.hint4": "git reset --hard <commit-hash> destroys everything after that commit",
    "reset.level3.hint5": "Commit hashes are permanent IDs - HEAD~n is relative",
    "reset.level3.hint6": "Pro tip: You only need the first 7 characters of the hash!",
    "reset.level3.hint7": "Find 'Version 2 - Good version' and use its hash",
    "reset.level3.requirement1.description": "View commit history to identify the good commit",
    "reset.level3.requirement1.success": "✅ Good! Now you can see all commits and their hashes!",
    "reset.level3.requirement2.description": "Reset to a specific commit using its hash",
    "reset.level3.requirement2.success": "🎯 Perfect! You've mastered resetting to specific commit hashes!",
    "reset.level3.story.title": "Advanced Reset: Using Commit Hashes",
    "reset.level3.story.narrative": `🎯 **Advanced Reset: Using Commit Hashes**

**The Situation:**
Your project has grown. You're now at commit 8, but you need to go back to commit 3.

Using \`HEAD~5\` to count back 5 commits is annoying and error-prone. What if someone adds a commit while you're working? The count changes!

**The Professional Solution: Commit Hashes**

Every commit has a unique ID (hash), like a fingerprint:
\`a1b2c3d - "Version 2 - Good version"\`

This hash NEVER changes! It's permanent and unique.

**Current Situation:**
- Commit 8: "Attempted fix v3" - Still broken! 💔
- Commit 7: "Attempted fix v2" - Nope! 🐛
- Commit 6: "Attempted fix v1" - Failed! ❌
- Commit 5: "Add broken feature" - Started the mess 🔥
- Commit 4: "Update styling" - Cosmetic ✨
- Commit 3: "Version 2 - GOOD VERSION" - Last known good state! ✅
- Commit 2: "Version 1" - Initial version ✅
- Commit 1: "Initial commit" - Foundation ✅

**Your Mission:**

**Step 1: Find the Good Commit**
Run: \`git log --oneline\`

You'll see something like:
\`\`\`
f7e8a9b Attempted fix v3
d6c7b8a Attempted fix v2
c5b6a7f Attempted fix v1
b4a5c6e Add broken feature
a3b4c5d Update styling
9a2b3c4 Version 2 - Good version  ← THIS ONE!
8a1b2c3 Version 1
7a0b1c2 Initial commit
\`\`\`

**Step 2: Reset to That Commit**
\`git reset --soft 9a2b3c4\`
(Use the actual hash you see!)

OR (more destructive):
\`git reset --hard 9a2b3c4\`

**HEAD~n vs Commit Hash:**

**Relative (HEAD~n):**
- \`HEAD~1\` = "previous commit"
- \`HEAD~5\` = "5 commits ago"
- ❌ Changes if new commits are added
- ✅ Quick for recent commits

**Absolute (Commit Hash):**
- \`git reset --soft a1b2c3d\`
- ✅ Permanent reference
- ✅ Never changes
- ✅ Professional approach
- 🎯 Best for going back to specific known-good states

**Pro Tips:**
- Only need first 7 characters: \`9a2b3c4\` instead of full hash
- You can copy hashes from \`git log\`
- Hashes work with ANY git command: \`git show a1b2c3d\`
- Save important commit hashes in notes for easy rollback!

**Real-World Scenario:**
"Hey team, if the deploy breaks, rollback to commit 9a2b3c4 - that's our last stable version!"

**In CI/CD Systems:**
Production deploys often use commit hashes for precise version control:
\`\`\`
deploy.sh --commit=9a2b3c4
\`\`\`

Let's practice professional-grade Git! 🚀`,
    "reset.level3.story.realWorldContext":
        "Using commit hashes is the professional way to reference specific points in history. They're permanent, unambiguous, and work across all team members' repositories.",
    "reset.level3.story.taskIntroduction":
        "Use git log to find commit hashes, then use git reset with a specific hash.",

    // Rebase Stage
    "rebase.name": "Rebasing",
    "rebase.description": "Learn how to rebase branches",

    // Rebase Level 1
    "rebase.level1.name": "Basic Rebasing",
    "rebase.level1.description": "Apply commits from one branch onto another",
    "rebase.level1.objective1": "Rebase the current branch onto another branch",
    "rebase.level1.hint1": "You're on the feature branch - rebase it onto main with: git rebase main",
    "rebase.level1.hint2": "This rewrites history by applying your commits on top of main's latest commits",
    "rebase.level1.hint3": "Use 'git log --oneline' to see the commit history after rebasing",
    "rebase.level1.requirement1.description": "Rebase onto another branch",
    "rebase.level1.requirement1.success": "Great job! You've successfully rebased the branch.",
    "rebase.level1.story.title": "Creating a Clean History",
    "rebase.level1.story.narrative":
        '"I see you\'re getting comfortable with merging," says Sarah. "Now let\'s explore a different approach to integrating changes: rebasing."\n\nShe explains: "While merging combines histories, rebasing rewrites it by moving your commits to appear after the commits from another branch. This creates a more linear, cleaner history."',
    "rebase.level1.story.realWorldContext":
        "Rebasing is often preferred when you want to maintain a clean, linear project history. Many teams use it to integrate feature branches before merging them to the main branch.",
    "rebase.level1.story.taskIntroduction": "You're on the feature branch. Rebase it onto main using: git rebase main",

    // Rebase Level 2
    "rebase.level2.name": "Handling Rebase Conflicts",
    "rebase.level2.description": "Learn how to handle or abort rebases with conflicts",
    "rebase.level2.objective1": "Abort a rebase with conflicts",
    "rebase.level2.hint1": "Use the `git rebase --abort` command",
    "rebase.level2.hint2": "This will stop the rebase process and return to the state before the rebase began",
    "rebase.level2.requirement1.description": "Abort a rebase with conflicts",
    "rebase.level2.requirement1.success": "Excellent! You've successfully aborted the rebase operation.",
    "rebase.level2.story.title": "When Rebases Get Complicated",
    "rebase.level2.story.narrative":
        '"Just like merging, rebasing can lead to conflicts," Alex points out. "But resolving conflicts during a rebase can be more complex because Git applies each of your commits one by one."\n\nHe continues: "If you\'re in the middle of a rebase and decide it\'s too complex or you need to rethink your approach, you can always abort the process."',
    "rebase.level2.story.realWorldContext":
        "Knowing when and how to abort a rebase is important in real-world development. Sometimes the conflicts are too complex to resolve immediately, or you realize a different strategy would be better.",
    "rebase.level2.story.taskIntroduction": "Practice aborting a rebase operation using git rebase --abort.",

    // Rebase Level 3
    "rebase.level3.name": "Interactive Rebasing",
    "rebase.level3.description": "Learn how to use interactive rebasing to modify commit history",
    "rebase.level3.objective1": "Start an interactive rebase session",
    "rebase.level3.hint1": "Use the `git rebase -i` command",
    "rebase.level3.hint2": "Interactive rebasing allows you to reorder, edit, squash, or delete commits",
    "rebase.level3.requirement1.description": "Start an interactive rebase",
    "rebase.level3.requirement1.success": "Perfect! You've started an interactive rebase session.",
    "rebase.level3.story.title": "Cleaning Up History",
    "rebase.level3.story.narrative":
        '"Your feature is looking good," says Alex, reviewing your code. "But I notice you have several small commits with typo fixes and minor changes. Before we merge this to main, let\'s clean up the commit history."\n\nHe explains, "Git offers a powerful tool called interactive rebasing that lets you modify your commit history. You can combine small commits, reword commit messages, or even delete commits entirely."',
    "rebase.level3.story.realWorldContext":
        "Interactive rebasing is commonly used to create a clean, coherent commit history before merging feature branches. This makes the codebase history more readable and meaningful.",
    "rebase.level3.story.taskIntroduction": "Start an interactive rebase session to modify your commit history.",

    // Rebase Level 4
    "rebase.level4.name": "Rebasing onto Main",
    "rebase.level4.description": "Learn the workflow of rebasing feature branches onto updated main branches",
    "rebase.level4.objective1": "Rebase your feature branch onto the updated main branch",
    "rebase.level4.hint1": "Use `git rebase main` while on your feature branch",
    "rebase.level4.hint2": "This will apply your feature changes on top of the latest main branch changes",
    "rebase.level4.requirement1.description": "Rebase feature onto main",
    "rebase.level4.requirement1.success": "Excellent! You've rebased your feature branch onto the latest main branch.",
    "rebase.level4.story.title": "Staying Up to Date",
    "rebase.level4.story.narrative":
        '"I see that while you\'ve been working on your feature, someone else has pushed changes to the main branch," Sarah points out. "Before we merge your work, you should incorporate these latest changes."\n\nShe continues, "Instead of merging main into your branch, which creates a merge commit, I recommend rebasing your branch onto main. This keeps the history cleaner."',
    "rebase.level4.story.realWorldContext":
        "In teams, main changes all the time. Rebasing your feature branch onto main keeps it up to date and gives a clean, linear history. It does not make conflicts disappear: if your commits touch the same lines as new commits on main, you resolve the conflicts during the rebase, one commit at a time, on your own branch.",
    "rebase.level4.story.taskIntroduction":
        "Rebase your feature branch onto the updated main branch to incorporate the latest changes.",

    // Advanced Stage
    "advanced.name": "Advanced Git Techniques",
    "advanced.description": "Master advanced Git features and workflows",

    // Advanced Level 1: Git Tags
    "advanced.level1.name": "Version Tagging",
    "advanced.level1.description": "Learn to mark important points in history with tags",
    "advanced.level1.objective1": "Create an annotated tag for a release",
    "advanced.level1.objective2": "List all tags in the repository",
    "advanced.level1.objective3": "Push tags to remote repository",
    "advanced.level1.hint1": "Create an annotated tag with: git tag -a v1.0.1 -m 'Bug fix release'",
    "advanced.level1.hint2": "List all tags with: git tag",
    "advanced.level1.hint3": "Annotated tags include author info and a message",
    "advanced.level1.hint4": "Tags are used to mark release points (v1.0, v2.0, etc.)",
    "advanced.level1.requirement1.description": "Create a version tag",
    "advanced.level1.requirement1.success": "Excellent! You've tagged this commit as a release point.",
    "advanced.level1.requirement2.description": "List all tags to see your new tag",
    "advanced.level1.requirement2.success": "Perfect! You can see all tags in the repository.",
    "advanced.level1.requirement3.description": "Push tags to the remote repository",
    "advanced.level1.requirement3.success": "Excellent! Your tags are now available to the team.",
    "advanced.level1.story.title": "Marking Milestones",
    "advanced.level1.story.narrative":
        '"The bug fixes are done, and release 1.0.1 goes to production today," Sarah announces. "Before we deploy, we tag this commit. Tags are like bookmarks in your Git history: they mark important points like releases."\n\nShe continues: "Unlike a branch, which moves forward with every new commit, a tag stays put. So even years from now we can check out exactly what we shipped as v1.0.1. Use an annotated tag with `-a`: it also stores who tagged it, when, and a message."\n\n"One more thing: a normal `git push` does not send tags. Push them with `git push --tags`, so the team and the build server can see them."',
    "advanced.level1.story.realWorldContext":
        "Tags are industry standard for marking releases. They enable semantic versioning (v1.0.0), make rollbacks safe, and help teams communicate about specific versions.",
    "advanced.level1.story.taskIntroduction":
        "Create an annotated tag to mark this release: git tag -a v1.0.1 -m 'Bug fix release'",

    // Advanced Level 2: Git Log Advanced
    "advanced.level2.name": "Advanced Commit History",
    "advanced.level2.description": "Master advanced techniques to explore repository history",
    "advanced.level2.objective1": "View condensed commit history",
    "advanced.level2.objective2": "Filter commits by author or date",
    "advanced.level2.objective3": "Search commit messages",
    "advanced.level2.hint1": "View one-line commit history with: git log --oneline",
    "advanced.level2.hint2": "Show commit history with graph: git log --graph --oneline",
    "advanced.level2.hint3": "Limit to last N commits: git log --oneline -n 5",
    "advanced.level2.hint4": "Search in commit messages: git log --grep='fix'",
    "advanced.level2.requirement1.description": "View compact commit history",
    "advanced.level2.requirement1.success": "Perfect! You've explored the commit history.",
    "advanced.level2.requirement2.description": "Filter commits by author",
    "advanced.level2.requirement2.success": "Great! You can now find commits by specific authors.",
    "advanced.level2.requirement3.description": "Search commit messages for specific text",
    "advanced.level2.requirement3.success": "Excellent! You can now search through commit messages.",
    "advanced.level2.story.title": "Exploring History",
    "advanced.level2.story.narrative":
        '"A bug was introduced somewhere in the last 50 commits," your colleague sighs. "How do I find it?"\n\nYour senior developer smiles: "Git log is your detective tool. The default format shows everything, but that\'s overwhelming. Let me show you the power tools."\n\n"git log --oneline shows each commit in one line - perfect for scanning. Add --graph to see branch structure. Use --grep to search commit messages. These skills turn you from a Git user into a Git detective."',
    "advanced.level2.story.realWorldContext":
        "Mastering git log is essential for debugging, code archaeology, and understanding project evolution. Professional developers use these flags daily.",
    "advanced.level2.story.taskIntroduction": "Explore the commit history using: git log --oneline",

    // Advanced Level 3: Git Show
    "advanced.level3.name": "Inspecting Commits",
    "advanced.level3.description": "Learn to inspect specific commits in detail",
    "advanced.level3.objective1": "Inspect a specific commit using its hash",
    "advanced.level3.hint1": "First use 'git log --oneline' to find a commit hash",
    "advanced.level3.hint2": "Show a specific commit: git show <commit-hash>",
    "advanced.level3.hint3": "git show displays the commit message, author, date, and diff with file changes",
    "advanced.level3.requirement1.description": "Inspect a commit using its hash",
    "advanced.level3.requirement1.success": "Great! You've inspected the commit details and file changes.",
    "advanced.level3.story.title": "Commit Forensics",
    "advanced.level3.story.narrative":
        '"This commit broke something, but I can\'t tell what changed," says your teammate.\n\n"Use git show!" you respond confidently. "It shows you everything about a commit: the message, who made it, when, and most importantly - the actual code changes."\n\n"It\'s like a magnifying glass for commits. Essential for code reviews, debugging, and understanding what colleagues changed."',
    "advanced.level3.story.realWorldContext":
        "git show is a fundamental tool for code review and debugging. It's used constantly in pull requests and when investigating issues.",
    "advanced.level3.story.taskIntroduction":
        "Find a commit hash with `git log --oneline`, then inspect that commit with `git show <hash>`.",

    // Workflow Stage
    "workflow.name": "Git Workflows",
    "workflow.description": "Master professional Git workflows and collaboration patterns",

    "workflow.level1.name": "Feature Branch Workflow",
    "workflow.level1.description": "Learn the industry-standard feature branch workflow used by teams worldwide",
    "workflow.level1.objective1": "Create a feature branch from main",
    "workflow.level1.objective2": "Make commits with descriptive messages",
    "workflow.level1.objective3": "Push your feature branch to remote",
    "workflow.level1.objective4": "Switch back to main branch",
    "workflow.level1.objective5": "Merge your feature branch back to main",
    "workflow.level1.objective6": "Complete the feature branch workflow",
    "workflow.level1.hint1": "Start by creating a feature branch: 'git switch -c feature/user-auth'",
    "workflow.level1.hint2": "Modify the auth.js file, then use 'git add' to stage your changes",
    "workflow.level1.hint3": "Commit with: 'git commit'",
    "workflow.level1.hint4": "Push to remote: 'git push origin feature/user-auth'",
    "workflow.level1.hint5": "Switch back to main: 'git switch main'",
    "workflow.level1.hint6": "Finally merge: 'git merge feature/user-auth'",
    "workflow.level1.requirement1.description": "Create a new feature branch with 'git switch -c <branch>'",
    "workflow.level1.requirement1.success": "Feature branch created successfully!",
    "workflow.level1.requirement2.description": "Stage your changes (modify a file first!)",
    "workflow.level1.requirement2.success": "Changes staged!",
    "workflow.level1.requirement3.description": "Commit your changes with a descriptive message",
    "workflow.level1.requirement3.success": "Changes committed!",
    "workflow.level1.requirement4.description": "Push your feature branch to remote (git push origin <your-branch>)",
    "workflow.level1.requirement4.success": "Feature branch pushed to remote!",
    "workflow.level1.requirement5.description": "Switch back to main branch with 'git switch main'",
    "workflow.level1.requirement5.success": "Switched to main branch!",
    "workflow.level1.requirement6.description": "Merge your feature branch into main",
    "workflow.level1.requirement6.success":
        "Feature successfully merged! This is how real teams integrate new features.",
    "workflow.level1.story.title": "The Feature Factory",
    "workflow.level1.story.narrative": `You're a developer at TechCorp, and the team follows strict Git workflows. Your manager Sarah just assigned you a new feature: implementing user authentication.

"Remember," Sarah says, "we never commit directly to main. Always use feature branches, and make sure your commits tell a story."

**What's a Feature Branch?**
A feature branch is a separate branch where you develop a new feature in isolation. This allows you to:
- Work without affecting the stable main branch
- Get code reviewed before merging
- Easily abandon or modify work without impacting others

**The Complete Workflow:**
1. Create a feature branch from main: \`git switch -c feature/user-auth\`
2. Make changes to files and stage them with \`git add\`
3. Commit changes with descriptive messages
4. Push your branch to remote: \`git push origin feature/user-auth\`
5. Switch back to main: \`git switch main\`
6. Merge the feature: \`git merge feature/user-auth\`

**What are Pull Requests (PRs)?**
In real teams, after step 4 (pushing your branch), you'd create a **Pull Request** on GitHub/GitLab instead of merging directly:

**Pull Request Workflow:**
1. You push your feature branch to the remote repository
2. On GitHub/GitLab, you open a Pull Request from \`feature/user-auth\` to \`main\`
3. Your teammates receive a notification
4. They review your code, leave comments, and suggest improvements
5. You make changes based on feedback and push again
6. Once approved, someone merges the PR into main
7. Your feature is now part of the main codebase!

**Why Pull Requests Matter:**
- **Code Quality**: Multiple eyes catch bugs and suggest improvements
- **Knowledge Sharing**: Team learns about changes before they go live
- **Documentation**: PR descriptions explain WHY changes were made
- **Discussion**: Complex decisions are discussed and recorded
- **Safety**: Prevents broken code from reaching production

In this level, we're simulating the workflow by having you push and merge directly to learn the Git commands. In real projects, you'd always use Pull Requests for team collaboration!`,
    "workflow.level1.story.realWorldContext":
        "Feature branch workflow is the industry standard. Developers create isolated branches, push them to remote repos (GitHub/GitLab), create Pull Requests for code review, and merge after approval. This collaborative approach prevents unstable code from reaching production and improves code quality through peer review.",
    "workflow.level1.story.taskIntroduction":
        "Master the complete feature branch workflow: create, commit, push, and merge. This is how professional teams ship features every day.",

    "workflow.level2.name": "Hotfix Workflow",
    "workflow.level2.description": "Handle urgent production fixes with the hotfix workflow",
    "workflow.level2.objective1": "Create a hotfix branch from main",
    "workflow.level2.objective2": "Stage and commit the fix",
    "workflow.level2.objective3": "Switch back to main",
    "workflow.level2.objective4": "Merge the hotfix branch",
    "workflow.level2.hint1": "Hotfixes branch directly from main/master",
    "workflow.level2.hint2": "Use descriptive hotfix names like 'hotfix/critical-security-patch'",
    "workflow.level2.hint3": "Hotfixes should be merged back to both main and develop branches",
    "workflow.level2.hint4": "Always tag hotfix releases for tracking",
    "workflow.level2.requirement1.description": "Create a hotfix branch for the security issue",
    "workflow.level2.requirement1.success": "Hotfix branch created!",
    "workflow.level2.requirement2.description": "Stage your security fixes",
    "workflow.level2.requirement2.success": "Security fixes staged!",
    "workflow.level2.requirement3.description": "Commit the critical security patch",
    "workflow.level2.requirement3.success": "Security patch committed!",
    "workflow.level2.requirement4.description": "Switch back to main branch",
    "workflow.level2.requirement4.success": "Switched to main branch!",
    "workflow.level2.requirement5.description": "Merge the hotfix into main",
    "workflow.level2.requirement5.success": "Hotfix merged successfully!",
    "workflow.level2.story.title": "Code Red: Production Emergency",
    "workflow.level2.story.narrative": `🚨 URGENT: Production is down! 🚨

At 2:47 AM, your phone buzzes with alerts. The payment system is failing, and customers can't complete purchases. The bug tracker shows a critical security vulnerability was introduced in the latest release.

As the on-call developer, you need to:
1. Immediately create a hotfix branch: \`git switch -c hotfix/security-patch\`
2. Fix the critical security issue in the code
3. Stage and commit your fixes
4. Switch back to main: \`git switch main\`
5. Merge the hotfix: \`git merge hotfix/security-patch\`

Every minute costs the company thousands. This is what separates junior developers from senior ones - grace under pressure and knowing the right Git workflows.

Time is money. Let's fix this!`,
    "workflow.level2.story.realWorldContext":
        "Production hotfixes are critical for maintaining system stability and require immediate, focused workflow execution.",
    "workflow.level2.story.taskIntroduction": "Master the hotfix workflow for emergency production fixes.",

    "workflow.level3.name": "Git Flow Mastery",
    "workflow.level3.description": "Master the complete Git Flow workflow with release branches",
    "workflow.level3.objective1": "Create a release branch from develop",
    "workflow.level3.objective2": "Prepare and commit release changes",
    "workflow.level3.objective3": "Merge release to main",
    "workflow.level3.objective4": "Tag the release version",
    "workflow.level3.hint1": "Start on develop and create release branch: 'git switch -c release/2.0.0'",
    "workflow.level3.hint2": "Make final adjustments and commit your release preparation",
    "workflow.level3.hint3": "Switch to main: 'git switch main'",
    "workflow.level3.hint4": "Merge the release: 'git merge release/2.0.0'",
    "workflow.level3.hint5": "Tag the release: 'git tag v2.0.0'",
    "workflow.level3.hint6": "In real projects, you'd also merge back to develop",
    "workflow.level3.requirement1.description": "Create a release branch (e.g., 'release/2.0.0')",
    "workflow.level3.requirement1.success": "Release branch created!",
    "workflow.level3.requirement2.description": "Stage your release preparation changes",
    "workflow.level3.requirement2.success": "Release changes staged!",
    "workflow.level3.requirement3.description": "Commit release preparation with a clear message",
    "workflow.level3.requirement3.success": "Release preparation committed!",
    "workflow.level3.requirement4.description": "Switch to main branch to prepare for release merge",
    "workflow.level3.requirement4.success": "Switched to main!",
    "workflow.level3.requirement5.description": "Merge your release branch into main",
    "workflow.level3.requirement5.success": "Release merged to main!",
    "workflow.level3.requirement6.description": "Tag the release with version number (e.g., 'v2.0.0')",
    "workflow.level3.requirement6.success": "Release tagged! Version 2.0.0 is now live in production!",
    "workflow.level3.story.title": "The Release Manager",
    "workflow.level3.story.narrative": `Congratulations! You've been promoted to Release Manager at GitFlow Inc., a company that ships software every two weeks like clockwork.

Your job is to orchestrate the release of version 2.0, which includes:
- Three new features from different teams
- Two critical bug fixes
- Performance improvements
- Updated documentation

**The Release Workflow:**

1. **Create Release Branch**: Start from develop and create a release branch
   \`git switch -c release/2.0.0\`

2. **Final Preparations**: Update version numbers, CHANGELOG, etc.
   - Edit files as needed
   - \`git add .\`
   - \`git commit -m "Prepare release 2.0.0"\`

3. **Merge to Main**: Deploy to production
   - \`git switch main\`
   - \`git merge release/2.0.0\`

4. **Tag the Release**: Mark this version in history
   \`git tag v2.0.0\`

This creates a permanent marker for this release. In real projects, you'd also:
- Merge back to develop to keep it in sync
- Delete the release branch
- Push everything to remote
- Deploy to production

This is enterprise-level Git management. Welcome to the big leagues!`,
    "workflow.level3.story.realWorldContext":
        "Release branches are used in Git Flow to prepare production releases. They allow final bug fixes and documentation updates without blocking ongoing development. The release is tagged for easy reference and rollback if needed.",
    "workflow.level3.story.taskIntroduction":
        "Learn the professional release workflow: branch, prepare, merge, and tag. This is how teams ship stable software to production.",

    // Teamwork Stage
    "teamwork.name": "Team Collaboration",
    "teamwork.description": "Learn to work effectively with teams using Git collaboration techniques",

    "teamwork.level1.name": "Team Collaboration Basics",
    "teamwork.level1.description": "Learn how to work effectively with a team using Git",
    "teamwork.level1.objective1": "Pull the latest team code from remote",
    "teamwork.level1.objective2": "Create a new feature branch for your work",
    "teamwork.level1.objective3": "Edit team.md and add your name to the team members list",
    "teamwork.level1.objective4": "Stage your changes",
    "teamwork.level1.objective5": "Commit your changes",
    "teamwork.level1.objective6": "Push your changes to the remote repository",
    "teamwork.level1.hint1": "Use 'git pull origin main' to get the latest team code",
    "teamwork.level1.hint2": "Create a new branch with 'git switch -c feature/YOUR-NAME'",
    "teamwork.level1.hint3": "Edit the team.md file to add your name and role",
    "teamwork.level1.hint4": "Stage all changes with 'git add .'",
    "teamwork.level1.hint5": "Commit with a clear message: 'git commit -m \"Add my profile\"'",
    "teamwork.level1.hint6":
        "Push your branch with 'git push origin feature/YOUR-NAME' or 'git push --set-upstream origin feature/YOUR-NAME'",
    "teamwork.level1.requirement1.description": "Pull the latest changes from the team repository",
    "teamwork.level1.requirement1.success": "Latest changes pulled successfully!",
    "teamwork.level1.requirement2.description": "Create your feature branch for team profile",
    "teamwork.level1.requirement2.success": "Feature branch created!",
    "teamwork.level1.requirement3.description": "Edit team.md and add your name to the list",
    "teamwork.level1.requirement3.success": "File modified! Your name has been added.",
    "teamwork.level1.requirement4.description": "Stage your team profile changes",
    "teamwork.level1.requirement4.success": "Changes staged!",
    "teamwork.level1.requirement5.description": "Commit your team profile with a descriptive message",
    "teamwork.level1.requirement5.success": "Team profile committed!",
    "teamwork.level1.requirement6.description": "Push your changes to the remote repository",
    "teamwork.level1.requirement6.success": "Changes pushed to remote!",
    "teamwork.level1.story.title": "Welcome to the Dev Team",
    "teamwork.level1.story.narrative": `🎉 Congratulations! You've just been hired as a developer at InnovateCorp, a fast-growing tech startup.

Your team lead, Alex, walks you through your first day:

"Welcome to the team! We use Git for everything here. The codebase is our shared workspace, and everyone contributes to it daily. Your first task is simple but important - add your profile to our team page."

"Remember," Alex continues, "we have 12 developers working on this project. Everyone needs to stay synchronized. Always \`git pull\` before you push, and make sure your commit messages are clear so the rest of us know what you're working on."

Your mission:
1. Get the latest code from the team repository with \`git pull origin main\`
2. Create your feature branch: \`git switch -c feature/team-profile\`
3. Add your developer profile to the team page
4. Stage changes: \`git add .\`
5. Commit your changes: \`git commit -m "Add my profile"\`
6. Push your branch: \`git push origin feature/team-profile\`

This is real-world team development. Let's make your first contribution!`,
    "teamwork.level1.story.realWorldContext":
        "Team collaboration is the heart of software development. Learning to work with shared repositories is essential for any developer.",
    "teamwork.level1.story.taskIntroduction":
        "Learn the fundamentals of team-based Git workflow and make your first collaborative contribution.",

    "teamwork.level2.name": "Handling Merge Conflicts in Teams",
    "teamwork.level2.description": "Resolve merge conflicts that occur when multiple developers work on the same files",
    "teamwork.level2.objective1": "Stage and commit your local changes",
    "teamwork.level2.objective2": "Pull remote changes (triggers conflict)",
    "teamwork.level2.objective3": "Resolve merge conflict markers",
    "teamwork.level2.objective4": "Stage and commit the merged solution",
    "teamwork.level2.hint1": "Use 'cat /src/auth/login.js' to see your current uncommitted changes",
    "teamwork.level2.hint2": "Use 'git status' to confirm the file is modified",
    "teamwork.level2.hint3": "Commit with 'git add /src/auth/login.js' then 'git commit -m \"message\"'",
    "teamwork.level2.hint4": "Pull with 'git pull origin main' - this will trigger the conflict!",
    "teamwork.level2.hint5": "Look for conflict markers: <<<<<<<, =======, >>>>>>>",
    "teamwork.level2.hint6": "Edit login.js to combine both your and Sarah's improvements",
    "teamwork.level2.hint7": "The best solution keeps BOTH: Sarah's email check AND your stricter lengths",
    "teamwork.level2.hint8": "After resolving: 'git add .' then 'git commit -m \"Resolve merge conflict\"'",
    "teamwork.level2.requirement1.description": "Stage your local changes to login.js",
    "teamwork.level2.requirement1.success": "Local changes staged!",
    "teamwork.level2.requirement2.description": "Commit your local changes first",
    "teamwork.level2.requirement2.success": "Local changes committed!",
    "teamwork.level2.requirement3.description": "Pull Sarah's changes to trigger the conflict",
    "teamwork.level2.requirement3.success": "Conflicting changes pulled! Check login.js for conflict markers.",
    "teamwork.level2.requirement4.description": "Stage the resolved conflict",
    "teamwork.level2.requirement4.success": "Conflict resolution staged!",
    "teamwork.level2.requirement5.description": "Commit the merge resolution",
    "teamwork.level2.requirement5.success": "Merge conflict resolved!",
    "teamwork.level2.story.title": "The Great Merge Conflict Crisis",
    "teamwork.level2.story.narrative": `⚠️ Welcome to your first merge conflict!

**The Situation:**
You've been working on \`/src/auth/login.js\` this morning. You've improved the password validation to be stricter (minimum 5 chars for username, 10 for password). Great work!

But while you were coding, your teammate Sarah also pushed changes to the SAME FILE! She added email validation logic. Now you both have different versions of the same lines of code.

**Your Mission:**

**1. Check your local changes:** Run \`cat /src/auth/login.js\` to see YOUR improvements (already done, but not committed yet!)

**2. Commit YOUR changes first:**
\` git add /src/auth/login.js
git commit -m "Improve password validation requirements"
\`

**3. Now try to pull Sarah's changes:**
\` git pull origin main \`

**4. 💥 MERGE CONFLICT!** Git can't automatically merge because you and Sarah both modified the same lines! You'll see conflict markers in the file:
\`<<<<<<< HEAD
(your changes)
=======
(Sarah's changes)
>>>>>>> abc1234\`

**5. Resolve the conflict:**
- Edit \`/src/auth/login.js\` to combine the best of both versions
- Remove the conflict markers (\`<<<<<<<\`, \`=======\`, \`>>>>>>>\`)
- Keep both your stricter password length AND Sarah's email validation!

**6. Complete the merge:**
\`git add .
git commit -m "Merge Sarah's email validation with my password improvements"\`

**Pro Tip:** The best resolution often combines both changes! In this case, keep:
- Sarah's email validation logic (\`username.includes('@')\`)
- Your stricter length requirements (\`username.length >= 5\` and \`password.length >= 10\`)

This is completely normal in team development! Merge conflicts happen when multiple developers work on the same code. The key is resolving them thoughtfully.`,
    "teamwork.level2.story.realWorldContext":
        "Merge conflicts are inevitable in team development. Learning to resolve them quickly and correctly is a crucial skill.",
    "teamwork.level2.story.taskIntroduction":
        "Master merge conflict resolution to become a confident team collaborator.",

    "teamwork.level3.name": "Code Review Workflow",
    "teamwork.level3.description": "Learn to participate in code reviews and collaborate through pull requests",
    "teamwork.level3.objective1": "Create a new feature branch",
    "teamwork.level3.objective2": "Stage your completed work",
    "teamwork.level3.objective3": "Commit with a clear message",
    "teamwork.level3.objective4": "Push your branch for team review",
    "teamwork.level3.hint1": "Create a feature branch: git switch -c feature/password-reset",
    "teamwork.level3.hint2": "Alternative (classic): git checkout -b feature/password-reset",
    "teamwork.level3.hint3": "Stage all changes: git add .",
    "teamwork.level3.hint4": 'Commit with a descriptive message: git commit -m "Add password reset functionality"',
    "teamwork.level3.hint5": "Push to remote: git push origin feature/password-reset",
    "teamwork.level3.hint6": "Alternative with shorthand: git push -u origin feature/password-reset",
    "teamwork.level3.hint7":
        "Note: Use the branch name you created (not 'feature/password-reset' if you chose a different name)",
    "teamwork.level3.requirement1.description": "Create a branch for code review demonstration",
    "teamwork.level3.requirement1.success": "Feature branch created! ✨",
    "teamwork.level3.requirement2.description": "Stage your code for review",
    "teamwork.level3.requirement2.success": "Code staged for review! 📦",
    "teamwork.level3.requirement3.description": "Commit with a clear, reviewable message",
    "teamwork.level3.requirement3.success": "Code committed with clear message! 💬",
    "teamwork.level3.requirement4.description": "Push your branch for code review",
    "teamwork.level3.requirement4.success":
        "Code pushed for team review! 🚀 In real teams, you'd now create a Pull Request!",
    "teamwork.level3.story.title": "The Code Review Culture",
    "teamwork.level3.story.narrative": `📝 Welcome to InnovateCorp's Code Review Process!

**The Situation:**
You've just finished implementing the password reset feature. The code works perfectly in your local tests! 🎉

But wait - at InnovateCorp, no code goes to production without a code review. It's not about trust - it's about quality, knowledge sharing, and catching bugs before customers see them.

**Why Code Reviews Matter:**
- **Quality:** Sarah might catch a security issue you missed
- **Knowledge Sharing:** Mike learns from your clever solution
- **Better Code:** Multiple perspectives make better software
- **Team Growth:** Everyone becomes a better developer

**Your Task:**
You need to prepare your password reset feature for team review. Follow the professional workflow:

**Step 1: Create a Feature Branch**
Never work directly on \`main\`! Create a dedicated branch for your feature.

**Step 2: Stage Your Work**
Add your completed files to the staging area.

**Step 3: Commit with a Clear Message**
Write a commit message that explains what you built. Your teammates should understand your changes without reading every line of code.

**Step 4: Push to Remote**
Upload your feature branch so your team can review it. In real teams, you'd then create a Pull Request on GitHub/GitLab.

**Remember:** The key to great code reviews is clear communication. Your branch name, commit messages, and code should tell a story!

Let's get your code ready for the team! 🚀`,
    "teamwork.level3.story.realWorldContext":
        "Code reviews are standard practice in professional development. They improve code quality, catch bugs early, and help teams learn from each other. Most companies use Pull Requests (GitHub) or Merge Requests (GitLab) for this process.",
    "teamwork.level3.story.taskIntroduction":
        "Learn the professional workflow for preparing code for team review through branches, commits, and push operations.",

    // Archaeology Stage
    "archaeology.name": "Git Archaeology",
    "archaeology.description": "Investigate code history and perform Git forensics like a detective",

    // Mastery Stage
    "mastery.name": "Git Mastery",
    "mastery.description": "The ultimate Git challenges for true masters",

    "mastery.level1.name": "Multi-Branch Merge Challenge",
    "mastery.level1.description": "Master complex merges across multiple branches with conflicts",
    "mastery.level1.objective1": "Merge multiple feature branches simultaneously",
    "mastery.level1.objective2": "Resolve complex merge conflicts",
    "mastery.level1.objective3": "Stage the resolved conflicts",
    "mastery.level1.objective4": "Complete the multi-way merge",
    "mastery.level1.hint1": "Use git merge to merge multiple branches at once",
    "mastery.level1.hint2": "Analyze each conflict carefully - they may interact",
    "mastery.level1.hint3": "The best solution often combines elements from all branches",
    "mastery.level1.hint4": "Test your merged code before committing",
    "mastery.level1.requirement1.description": "Merge all feature branches into main",
    "mastery.level1.requirement1.success": "Complex merge initiated! Now resolve the conflicts.",
    "mastery.level1.requirement2.description": "Stage all resolved files",
    "mastery.level1.requirement2.success": "Conflicts resolved and staged!",
    "mastery.level1.requirement3.description": "Complete the merge with a commit",
    "mastery.level1.requirement3.success": "Master-level merge completed! You've conquered multi-way merges!",
    "mastery.level1.story.title": "The Integration Challenge",
    "mastery.level1.story.narrative":
        "Three teams have been working in parallel for the quarterly release. Each team developed critical features on separate branches. Now it's integration day, and you're the lead developer responsible for merging everything together. The challenge: all three branches modified shared utility files. You must merge all branches and resolve the conflicts to create a coherent, working system.",
    "mastery.level1.story.realWorldContext":
        "Complex multi-branch merges are common in large projects with multiple parallel development streams. Mastering this skill is essential for senior developers and technical leads.",
    "mastery.level1.story.taskIntroduction":
        "Merge three feature branches with overlapping changes and resolve all conflicts to create a unified codebase.",

    "mastery.level2.name": "Working with Git Hooks",
    "mastery.level2.description": "See what a pre-commit hook checks, and make a commit that passes it",
    "mastery.level2.objective1": "Review your change with git diff, the way the hook will see it",
    "mastery.level2.objective2": "Remove the hardcoded API key and stage your change",
    "mastery.level2.objective3": "Commit a change that passes the pre-commit hook",
    "mastery.level2.hint1": "`cat .git/hooks/pre-commit` shows the script Git runs before every commit",
    "mastery.level2.hint2": "`git diff` shows the line with `sk-test-`: exactly what the hook would block",
    "mastery.level2.hint3":
        "Edit `src/main.js` and read the key from an environment variable instead, for example `const apiKey = process.env.PRICE_API_KEY;`",
    "mastery.level2.hint4": 'Then `git add src/main.js` and `git commit -m "Load price API key from environment"`',
    "mastery.level2.requirement1.description": "Review your change with git diff",
    "mastery.level2.requirement1.success": "Spotted it: a hardcoded API key. The hook would stop this commit.",
    "mastery.level2.requirement2.description": "Stage src/main.js without the API key",
    "mastery.level2.requirement2.success": "Staged, and no key in sight. The hook's search would come up empty.",
    "mastery.level2.requirement3.description": "Commit the cleaned-up change",
    "mastery.level2.requirement3.success": "Committed! Lint, tests and the secret check would all pass.",
    "mastery.level2.story.title": "The Quality Guardian",
    "mastery.level2.story.narrative":
        'Last month someone pushed a test API key to the repository, and the team spent an afternoon replacing keys everywhere. Since then, every developer\'s repository has a **pre-commit hook**.\n\n"A hook is a script in `.git/hooks/`," Alex explains. "Git runs `pre-commit` right before it creates a commit. If the script exits with an error, the commit is cancelled. Ours runs the linter and the tests, and searches the staged changes for API keys. Have a look: `cat .git/hooks/pre-commit`."\n\nYour new price feature works, but `src/main.js` contains `const apiKey = \'sk-test-51Hx9f2\';`. The hook would block that commit.\n\n"Check your change with `git diff`, then read the key from an environment variable instead of pasting it into the code. Stage the file and commit."\n\n*Note: this simulator does not run hook scripts. Real Git would run this one before every commit; here the level checks the same rule for you.*',
    "mastery.level2.story.realWorldContext":
        "Hooks live in .git/hooks, which Git never commits, so teams share them with tools like Husky, pre-commit or lefthook that install them for everyone. A hook is a safety net, not a guarantee: `git commit --no-verify` skips it. And if a secret does get pushed, deleting it is not enough. Rotate the key.",
    "mastery.level2.story.taskIntroduction":
        "Review your change with `git diff`, remove the hardcoded key from `src/main.js`, then stage and commit.",

    "mastery.level3.name": "Git Mastery: The Final Challenge",
    "mastery.level3.description": "Combine all advanced Git techniques to solve a complex real-world scenario",
    "mastery.level3.objective1": "Orchestrate a complex release with multiple hotfixes",
    "mastery.level3.objective2": "Handle emergency rollbacks and recovery",
    "mastery.level3.objective3": "Coordinate with multiple teams simultaneously",
    "mastery.level3.objective4": "Demonstrate mastery of all techniques",
    "mastery.level3.hint1": "This challenge combines everything you've learned",
    "mastery.level3.hint2": "Think strategically about branch management",
    "mastery.level3.hint3": "Communication is as important as technical skills",
    "mastery.level3.hint4": "Document your decisions for the team",
    "mastery.level3.requirement1.description": "Create an emergency rollback branch",
    "mastery.level3.requirement1.success": "Emergency procedures initiated!",
    "mastery.level3.requirement2.description": "Cherry-pick critical fixes",
    "mastery.level3.requirement2.success": "Critical fixes applied!",
    "mastery.level3.requirement3.description": "Tag the emergency release",
    "mastery.level3.requirement3.success": "Emergency release tagged!",
    "mastery.level3.requirement4.description": "Push the emergency release tags",
    "mastery.level3.requirement4.success": "🎉 MASTERY ACHIEVED! You are now a Git Master!",
    "mastery.level3.story.title": "The Ultimate Git Challenge: Black Friday Crisis",
    "mastery.level3.story.narrative": `🚨 BLACK FRIDAY, 2:00 AM - THE ULTIMATE TEST

You are the Senior DevOps Engineer at MegaCorp, and you're facing the perfect storm of Git challenges on the biggest shopping day of the year.

The situation:
- Production is partially broken due to a bad deployment
- Three different teams pushed hotfixes simultaneously
- The payment system is failing intermittently
- Customer support is overwhelmed
- The CEO is asking for hourly updates
- Black Friday traffic is 50x normal levels

Your CTO calls an emergency meeting:

"This is why we hired you. Everything we've built, everything we've learned, comes down to this moment. We need someone who can navigate complex Git operations under extreme pressure."

The challenge involves:
1. **Emergency Rollback**: Quickly revert the problematic deployment
2. **Selective Recovery**: Cherry-pick only the good changes
3. **Hotfix Coordination**: Merge critical fixes from multiple teams
4. **Release Management**: Create and deploy emergency patches
5. **Team Communication**: Coordinate across development, QA, and operations

You must use every Git technique in your arsenal:
- \`git rebase -i\` to clean up messy commits
- \`git cherry-pick <commit-hash>\` to select only working features (copies specific commits from one branch to another)
- Advanced merging with \`git merge\` to combine team efforts
- \`git bisect\` to find the exact problem commit (binary search through history to find bugs)
- \`git reflog\` to recover from mistakes
- \`git tag\` and branches for release management
- \`git mv <old> <new>\` to rename files while preserving Git history

**What is git cherry-pick?**
Cherry-picking allows you to copy specific commits from one branch to another. Instead of merging entire branches, you can pick and choose individual commits. Perfect for applying hotfixes from one branch to another!

Example: \`git cherry-pick abc123\` - applies commit abc123 to your current branch

**What is git bisect?**
Bisect helps you find which commit introduced a bug using binary search. Git will checkout commits for you to test, and you tell it "good" or "bad" until it finds the problematic commit.

Example:
\`git bisect start\`
\`git bisect bad\` (current commit is broken)
\`git bisect good abc123\` (this old commit worked)
Git will then guide you through testing commits until it finds the first bad one!

**What is git mv?**
Move or rename files while keeping Git history intact. Better than manually renaming files because Git tracks the rename.

Example: \`git mv old-name.js new-name.js\`

This isn't just about Git commands - it's about leadership, decision-making under pressure, and the ability to think systematically when everything is on fire.

The company's Black Friday revenue depends on you. Millions of customers are waiting. Your team is looking to you for guidance.

This is your moment. Show them what a Git Master can do.

Ready to prove your mastery? The clock is ticking...`,
    "mastery.level3.story.realWorldContext":
        "Real-world Git mastery involves orchestrating complex operations under pressure, managing multiple stakeholders, and making critical decisions that affect business operations.",
    "mastery.level3.story.taskIntroduction":
        "This is the ultimate Git challenge - combine all your skills to handle a complex, high-pressure emergency scenario.",

    // Archaeology Stage Levels
    "archaeology.level1.name": "Git Blame - Code Archaeology",
    "archaeology.level1.description": "Investigate code history to understand changes and find the origin of bugs",
    "archaeology.level1.objective1":
        "Use git blame to see which commit last touched each line of src/utils/validator.js",
    "archaeology.level1.objective2": "Use git log --oneline to get a compact overview of the commit history",
    "archaeology.level1.objective3": "Use git show to inspect the full details of a specific commit",
    "archaeology.level1.hint1": "Run `git blame src/utils/validator.js` to see which commit last changed each line",
    "archaeology.level1.hint2":
        "Add a line range like `git blame -L 10,20 src/utils/validator.js` to focus on one part of the file",
    "archaeology.level1.hint3":
        "Run `git log --oneline` to see a compact history of all commits, each with a short hash",
    "archaeology.level1.hint4":
        "Copy a commit hash from the log and run `git show <hash>` (or `git show HEAD`) to see exactly what changed",
    "archaeology.level1.requirement1.description":
        "Run git blame on src/utils/validator.js to see which commit last changed each line",
    "archaeology.level1.requirement1.success": "Code authorship revealed!",
    "archaeology.level1.requirement2.description": "Run git log --oneline to see a compact commit history",
    "archaeology.level1.requirement2.success": "Recent history examined!",
    "archaeology.level1.requirement3.description":
        "Run git show on a commit, e.g. git show HEAD, to see its full details",
    "archaeology.level1.requirement3.success": "Commit details analyzed!",
    "archaeology.level1.story.title": "The Case of the Mysterious Bug",
    "archaeology.level1.story.narrative":
        "A critical bug in the validation code is affecting 23% of European customers. The code was written by 4 different developers over 18 months. Your senior developer explains: 'Welcome to code archaeology! Git isn't just version control - it's your time machine. Every line has a story.' Start with `git blame src/utils/validator.js` to see which commit last touched each line, then use `git log --oneline` and `git show` to understand why the code was written this way.",
    "archaeology.level1.story.realWorldContext":
        "Code archaeology skills are essential for maintaining large, long-lived codebases with multiple contributors over time.",
    "archaeology.level1.story.taskIntroduction":
        "Learn to investigate code history and track down the source of bugs using Git's forensic tools: git blame, git log, and git show.",

    "archaeology.level2.name": "Commit Forensics with Git Log",
    "archaeology.level2.description": "Master advanced techniques to investigate complex code history",
    "archaeology.level2.objective1": "Use git log --grep to search commit messages for a keyword",
    "archaeology.level2.objective2": "Use git log -S to find commits that added or removed a piece of text",
    "archaeology.level2.objective3": "Use git log --author to filter commits by a specific person",
    "archaeology.level2.hint1": "Run `git log --grep=security` to search commit messages for 'security'",
    "archaeology.level2.hint2":
        "Run `git log -S password` to find commits that added or removed the word 'password' in the code",
    "archaeology.level2.hint3": "Run `git log --author=Sarah` to see only commits made by Sarah",
    "archaeology.level2.hint4": "You can combine these with `--oneline` for more compact output",
    "archaeology.level2.requirement1.description": "Search commit messages for 'security' with git log --grep=security",
    "archaeology.level2.requirement1.success": "Security-related commits found!",
    "archaeology.level2.requirement2.description":
        "Find commits that added or removed the word 'password' with git log -S password",
    "archaeology.level2.requirement2.success": "Password-related changes tracked!",
    "archaeology.level2.requirement3.description": "Find all commits by Sarah with git log --author=Sarah",
    "archaeology.level2.requirement3.success": "Sarah's contribution history analyzed!",
    "archaeology.level2.story.title": "The Security Audit Trail",
    "archaeology.level2.story.narrative":
        "Your company received a security audit. The auditors want a complete history of all security-related changes: authentication, password handling, encryption. The codebase has 2,847 commits over 3 years. Your security lead explains Git's search capabilities: --grep for messages, -S for code content, --author for contributors. Build a comprehensive audit trail using advanced git log techniques.",
    "archaeology.level2.story.realWorldContext":
        "Advanced Git log techniques are essential for security audits, code reviews, and understanding complex project histories.",
    "archaeology.level2.story.taskIntroduction":
        "Master advanced Git log techniques for comprehensive code history investigation and forensic analysis.",

    "archaeology.level3.name": "Git Reflog - The Time Machine",
    "archaeology.level3.description": "Use Git reflog to recover lost commits and understand repository state changes",
    "archaeology.level3.objective1": "Use git reflog to see every HEAD movement, including 'lost' commits",
    "archaeology.level3.objective2":
        "Use git reset --hard with a reflog reference (e.g. HEAD@{1}) to restore the lost work",
    "archaeology.level3.objective3": "Create a branch pointing at a reflog entry to save the recovered commits",
    "archaeology.level3.hint1": "`git reflog` lists every commit HEAD has pointed to, even ones that look 'deleted'",
    "archaeology.level3.hint2":
        "Each reflog entry has a reference like `HEAD@{0}`, `HEAD@{1}` - `HEAD@{0}` is where HEAD is now, `HEAD@{1}` is where it was one move earlier (before the accidental reset)",
    "archaeology.level3.hint3": "Use `git reset --hard <reflog-reference>` to move the branch back to that commit",
    "archaeology.level3.hint4":
        "You can also point a new branch at a reflog entry: `git branch <name> <reflog-reference>`. After the reset, `HEAD@{0}` is the recovered commit",
    "archaeology.level3.requirement1.description": "Run git reflog to see recent HEAD movements",
    "archaeology.level3.requirement1.success": "Reflog history examined!",
    "archaeology.level3.requirement2.description":
        "Restore the lost commit with git reset --hard and a reflog reference, e.g. git reset --hard HEAD@{1}",
    "archaeology.level3.requirement2.success": "Repository state restored!",
    "archaeology.level3.requirement3.description":
        "Create a recovery branch pointing at a reflog entry, e.g. git branch recovery HEAD@{0}",
    "archaeology.level3.requirement3.success": "Recovery branch created!",
    "archaeology.level3.story.title": "The Great Git Disaster Recovery",
    "archaeology.level3.story.narrative":
        "It's Friday 4:30 PM. Your teammate Jake panics: 'I accidentally ran git reset --hard and lost two weeks of work! The authentication system, UI components, tests - all gone!' But you remember: Git never forgets. Git reflog tracks every commit, branch switch, merge, and reset. Even 'deleted' commits stay in the reflog for a while: by default 30 days once no branch points to them anymore. Your mission: run `git reflog`, find the lost commits, and recover Jake's work with `git reset --hard` and a recovery branch. Time to be the hero!",
    "archaeology.level3.story.realWorldContext":
        "Git reflog is a powerful recovery tool that can save developers from catastrophic data loss scenarios.",
    "archaeology.level3.story.taskIntroduction":
        "Master Git reflog to become the hero who can recover 'lost' work and save the day for your teammates.",

    // Intro Level 4
    "intro.level4.name": "Inspecting Changes",
    "intro.level4.description": "See exactly what changed in your files",
    "intro.level4.objective1": "Find out which files have been modified",
    "intro.level4.objective2": "Inspect the exact changes line by line",
    "intro.level4.hint1": "Use `git status` to see which files have been modified",
    "intro.level4.hint2": "Use `git diff` to see the exact changes inside those files",
    "intro.level4.hint3": "You can also run `git diff <file>` to inspect a single file",
    "intro.level4.requirement1.description": "Check which files have been modified",
    "intro.level4.requirement1.success": "Good! `git status` shows that src/config.js has been modified.",
    "intro.level4.requirement2.description": "Show the exact changes with git diff",
    "intro.level4.requirement2.success":
        "Excellent! Now you can see exactly which lines changed before anything gets committed.",
    "intro.level4.story.title": "The Mystery Change",
    "intro.level4.story.narrative":
        'Monday morning at TechStart. Alex hurries over to your desk with a worried look.\n\n"On Friday Sarah worked on this laptop and changed something in the website config, but she never committed it. Now she\'s on vacation and we\'re releasing today. I need to know exactly what she changed."\n\nHe explains: "`git status` only tells you WHICH files changed. To see WHAT changed inside them, we use `git diff`. It compares your working files with the last commit and shows every added and removed line."\n\n"First check the status of the repository, then inspect the change with `git diff`. Lines starting with + were added, lines starting with - were removed."',
    "intro.level4.story.realWorldContext":
        "Developers run `git diff` many times a day - especially right before committing. Reviewing your own changes first is how you catch debug flags, leftover test code, and secrets before they end up in the project history.",
    "intro.level4.story.taskIntroduction":
        "Use `git status` to find the modified file, then `git diff` to see exactly what changed.",

    // Files Level 4
    "files.level4.name": "Renaming Files",
    "files.level4.description": "Rename a file with Git and keep its history",
    "files.level4.objective1": "Rename src/app-config.js to src/config.js using git mv",
    "files.level4.objective2": "Commit the rename with a descriptive message",
    "files.level4.hint1": "Use the `git mv <old-name> <new-name>` command",
    "files.level4.hint2": "`git mv` renames the file and stages the change in one step",
    "files.level4.hint3": "Finish with `git commit -m 'Your message'` to record the rename",
    "files.level4.requirement1.description": "Rename the file using git mv",
    "files.level4.requirement1.success": "Nice! Git has renamed the file and already staged the change for you.",
    "files.level4.requirement2.description": "Commit the rename with a message",
    "files.level4.requirement2.success": "Perfect! The rename is now part of the project history.",
    "files.level4.story.title": "A Tidy Codebase",
    "files.level4.story.narrative":
        '"One more thing before the code review," says Alex, pointing at your file tree. "We agreed on short, consistent file names in the team. app-config.js should simply be called config.js."\n\nHe adds: "Don\'t just rename it in your file explorer! Use `git mv` instead - it renames the file and stages the change in a single step, so Git keeps track of the file\'s history."',
    "files.level4.story.realWorldContext":
        "Renaming files happens all the time as projects grow and naming conventions evolve. With `git mv`, Git records the rename cleanly instead of seeing an unrelated deletion and a brand-new file.",
    "files.level4.story.taskIntroduction":
        "Rename src/app-config.js to src/config.js with `git mv` and then commit the change.",

    // Branches Level 6
    "branches.level6.name": "Branch Cleanup",
    "branches.level6.description": "Delete merged and abandoned branches to keep your repository tidy",
    "branches.level6.objective1": "Delete the merged branch feature/search-filters",
    "branches.level6.objective2": "Force-delete the abandoned branch experiment/new-ui",
    "branches.level6.hint1": "Run `git branch` to see which branches still exist",
    "branches.level6.hint2":
        "Use `git branch -d feature/search-filters` - the lowercase -d only deletes branches that are fully merged",
    "branches.level6.hint3":
        "Git refuses to delete unmerged branches with -d. Use `git branch -D experiment/new-ui` to force the deletion",
    "branches.level6.requirement1.description": "Delete the merged branch feature/search-filters using git branch -d",
    "branches.level6.requirement1.success":
        "Well done! Git allowed the deletion because everything from feature/search-filters is already in main.",
    "branches.level6.requirement2.description":
        "Force-delete the abandoned branch experiment/new-ui using git branch -D",
    "branches.level6.requirement2.success":
        "Perfect! With -D you discarded the unmerged experiment - your branch list is clean again.",
    "branches.level6.story.title": "Spring Cleaning in the Repository",
    "branches.level6.story.narrative":
        '"Our branch list is getting crowded," says Alex, scrolling through the repository. "The search filters from feature/search-filters were merged into main weeks ago, and experiment/new-ui was a prototype we decided against."\n\nHe explains: "Use `git branch -d` for the merged branch - the lowercase -d is safe because Git checks that nothing gets lost. For the experiment, Git will refuse, since its commits were never merged. That\'s what the capital -D is for: it deletes the branch even with unmerged work, so only use it when you\'re sure."',
    "branches.level6.story.realWorldContext":
        "In real projects, dozens of stale branches pile up over time. Deleting merged branches regularly keeps the repository easy to navigate. The lowercase -d is the safe default because Git protects unmerged commits, while -D consciously discards work - the commits can often still be rescued via the reflog, but you should never rely on that.",
    "branches.level6.story.taskIntroduction":
        "First delete the merged branch feature/search-filters with `git branch -d`, then force-delete the abandoned branch experiment/new-ui with `git branch -D`.",

    // Merge Level 4
    "merge.level4.name": "Resolving Merge Conflicts",
    "merge.level4.description": "Resolve a merge conflict by hand and complete the merge",
    "merge.level4.objective1": "Check with git status which file is in conflict",
    "merge.level4.objective2": "Edit src/api.js, remove the conflict markers and stage the resolved file",
    "merge.level4.objective3": "Complete the merge with a commit",
    "merge.level4.hint1": "Start with `git status` to see which files are in conflict",
    "merge.level4.hint2":
        "Open `src/api.js` and remove the conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) — keep the code the team needs, then stage the file with `git add .`",
    "merge.level4.hint3": "Finish the merge with `git commit -m 'Resolve merge conflict'`",
    "merge.level4.requirement1.description": "Inspect the conflict with git status",
    "merge.level4.requirement1.success": "Good! Now you know exactly which file needs your attention: src/api.js.",
    "merge.level4.requirement2.description": "Stage the resolved file",
    "merge.level4.requirement2.success": "Great! The resolved file is staged — no conflict markers left behind.",
    "merge.level4.requirement3.description": "Commit to complete the merge",
    "merge.level4.requirement3.success": "Outstanding! You've resolved your first merge conflict like a pro.",
    "merge.level4.story.title": "No More Running Away",
    "merge.level4.story.narrative":
        '"Remember the merge we aborted?", asks Sarah with a smile. "The rate limiter has to go live today — this time we resolve the conflict instead of backing out."\n\nShe points at your screen: "Git marked the conflict right inside the file. Everything between <<<<<<< HEAD and ======= is our version from main, everything below down to >>>>>>> comes from feature/rate-limit. Your job: edit the file, keep what we need, delete the markers. Then `git add` and `git commit` — that\'s how you finish a merge."',
    "merge.level4.story.realWorldContext":
        "Resolving conflicts is everyday business in team development. The steps are always the same: 1) open the conflicted file, 2) decide which code survives (often a combination of both), 3) remove the markers, 4) stage the file and commit. Modern editors highlight the markers for you, but underneath it's exactly this workflow.",
    "merge.level4.story.taskIntroduction":
        "A merge of feature/rate-limit into main stopped with a conflict in src/api.js. Check the status, resolve the conflict in the file, then stage it and complete the merge with a commit.",

    // Rebase Level 5
    "rebase.level5.name": "Rebasing Without Switching",
    "rebase.level5.description":
        "Learn the two-argument form of git rebase to rebase a branch without checking it out first",
    "rebase.level5.objective1":
        "Rebase the feature/payment-api branch onto main using the two-argument form of git rebase",
    "rebase.level5.hint1":
        "You can pass two arguments: `git rebase <upstream> <branch>` — Git checks out `<branch>` and rebases it onto `<upstream>` in one step",
    "rebase.level5.hint2": "Try `git rebase main feature/payment-api` — no need to switch branches first",
    "rebase.level5.requirement1.description": "Rebase feature/payment-api onto main with the two-argument form",
    "rebase.level5.requirement1.success":
        "Brilliant! You rebased feature/payment-api onto main in a single command — no branch switching required.",
    "rebase.level5.story.title": "One Command, Two Arguments",
    "rebase.level5.story.narrative":
        '"We ship the payments release tonight," Alex says, glancing at the board. "You\'re on main double-checking the release, and the feature/payment-api branch has fallen behind again."\n\nHe grins: "Here\'s a trick most people miss: git rebase takes a second argument. Instead of switching branches first, tell Git right in the command which branch to rebase — it checks the branch out and replays it onto main in one go."',
    "rebase.level5.story.realWorldContext":
        "The two-argument form git rebase <upstream> <branch> is a handy shortcut in day-to-day work: it checks out <branch> and rebases it onto <upstream> in a single step. It saves an extra checkout and keeps busy release days moving.",
    "rebase.level5.story.taskIntroduction":
        "You are on main. Rebase feature/payment-api onto main in one command: git rebase main feature/payment-api",

    // Remote Level 4
    "remote.level4.name": "Upstream Tracking with -u",
    "remote.level4.description": "Set an upstream once, then push without any arguments",
    "remote.level4.objective1": "Publish the login-form branch with upstream tracking",
    "remote.level4.objective2": "Commit the improved error messages",
    "remote.level4.objective3": "Push again — this time without any arguments",
    "remote.level4.hint1":
        "Publish the branch first: `git push -u origin login-form`. The `-u` flag links your local branch to the remote branch.",
    "remote.level4.hint2":
        "Then stage and commit the polish: `git add .` followed by `git commit -m 'Polish login error messages'`",
    "remote.level4.hint3": "Because the upstream is set, a plain `git push` is now enough — no remote, no branch name.",
    "remote.level4.requirement1.description": "Publish the login-form branch with `git push -u origin login-form`",
    "remote.level4.requirement1.success":
        "Branch published! Git now remembers that login-form tracks origin/login-form.",
    "remote.level4.requirement2.description": "Commit the improved error messages in src/login.js",
    "remote.level4.requirement2.success": "Great! Your polish is committed locally — one step away from the team.",
    "remote.level4.requirement3.description": "Push your new commit with a plain `git push`",
    "remote.level4.requirement3.success":
        "Perfect! A plain `git push` was enough — that's the power of upstream tracking.",
    "remote.level4.story.title": "Set It Once, Push Forever",
    "remote.level4.story.narrative":
        '"The login form looks fantastic!" Alex says, rolling his chair over to your desk at TechStart. "Publish your `login-form` branch so the team can start the review. And do yourself a favor: push it with `-u`. That flag sets the upstream — Git remembers which remote branch your local branch belongs to."\n\nHe grins: "I still see one uncommitted improvement in `src/login.js` — the friendlier error messages. Publish the branch first, then commit the polish and push again. Watch closely: the second time, a plain `git push` is all you need. No remote, no branch name — Git already knows where it goes."',
    "remote.level4.story.realWorldContext":
        "The very first push of a new branch is almost always `git push -u origin <branch>`. Once the upstream is set, `git push` and `git pull` work without arguments, and `git status` can tell you how many commits you are ahead of or behind the remote. Without an upstream, Git stops you with the famous error: 'The current branch has no upstream branch.'",
    "remote.level4.story.taskIntroduction":
        "Publish the branch with `git push -u origin login-form`, then commit the improved error messages and push them with a plain `git push`.",

    // Workflow Level 4
    "workflow.level4.name": "The Perfect Commit: Amend",
    "workflow.level4.description": "Fix your last commit with git commit --amend before anyone ever sees the mistake",
    "workflow.level4.objective1": "Stage the forgotten config file",
    "workflow.level4.objective2": "Amend your last commit to include the file and fix the message",
    "workflow.level4.objective3": "Push the corrected commit to the remote",
    "workflow.level4.hint1":
        "Run `git status` — the updated /src/config.js was never staged, so your fix commit is incomplete.",
    "workflow.level4.hint2": "Stage the missing file with `git add src/config.js` (or `git add .`).",
    "workflow.level4.hint3":
        "Use `git commit --amend -m 'Fix login timeout'` to fold the staged file into your last commit AND correct the typo in the message.",
    "workflow.level4.hint4":
        "Amending is safe here because the commit was never pushed. Finish with `git push origin main`. Never amend commits that are already pushed!",
    "workflow.level4.requirement1.description": "Stage the forgotten config file",
    "workflow.level4.requirement1.success": "File staged! Now it can be folded into the previous commit.",
    "workflow.level4.requirement2.description": "Amend the last commit with 'git commit --amend'",
    "workflow.level4.requirement2.success":
        "Commit amended! One bug, one clean commit — including the config file and a typo-free message.",
    "workflow.level4.requirement3.description": "Push the corrected commit with 'git push origin main'",
    "workflow.level4.requirement3.success":
        "Pushed! Nobody will ever know about the typo — your history looks like you got it right the first time.",
    "workflow.level4.story.title": "The Almost-Perfect Commit",
    "workflow.level4.story.narrative":
        'It\'s 4:55 PM on a Friday at TechStart. You just committed the fix for the login-timeout bug and you\'re already reaching for your jacket when team lead Alex rolls a chair over to your desk.\n\n"Hold on — look at your last commit," Alex says, pointing at the screen.\n\n`git log` shows your commit message: **"Fix login timout"**. Ouch, a typo. And `git status` reveals something worse: `src/config.js` — the file that actually raises the session timeout to 30 minutes — was never staged. Your "fix" commit contains only half the fix.\n\n"Don\'t panic," Alex grins. "You haven\'t pushed yet. That means we can rewrite the last commit as if the mistake never happened."\n\n**What does `git commit --amend` do?**\nIt REPLACES your last commit with a corrected version:\n- Everything currently staged is added to the commit\n- With `-m` you can write a brand-new commit message\n- The old commit is discarded — history stays clean\n\n**The rescue plan:**\n1. Stage the forgotten file: `git add src/config.js`\n2. Rewrite the commit: `git commit --amend -m "Fix login timeout"`\n3. Ship it: `git push origin main`\n\n**The golden rule:** Only amend commits that have NOT been pushed. Amending rewrites history — if teammates have already pulled the old commit, you\'ll create chaos in every clone. Local and unpushed? Amend away.',
    "workflow.level4.story.realWorldContext":
        "Forgetting a file or making a typo in a commit message happens to every developer, every week. `git commit --amend` is the everyday tool that keeps history clean: one logical change, one polished commit. Professional teams follow one iron rule — never amend a commit that has already been pushed, because rewriting shared history breaks your teammates' repositories.",
    "workflow.level4.story.taskIntroduction":
        "Rescue your last commit: stage the forgotten config file, amend the commit with a corrected message, then push a history so clean that nobody will ever know.",

    // Reset Level 4
    "reset.level4.name": "Safe Undo with Revert",
    "reset.level4.description": "Undo a public commit without rewriting history",
    "reset.level4.objective1": "Inspect the history to find the bad commit",
    "reset.level4.objective2": "Undo the last commit safely with revert",
    "reset.level4.hint1": "Use `git log --oneline` to see a compact history",
    "reset.level4.hint2": "`git revert HEAD` creates a new commit that undoes the last one",
    "reset.level4.hint3": "Unlike `git reset`, revert never rewrites history that teammates already pulled",
    "reset.level4.requirement1.description": "Show the compact commit history",
    "reset.level4.requirement1.success": "There it is — 'Quick fix without review' is the bad commit on top.",
    "reset.level4.requirement2.description": "Revert the last commit",
    "reset.level4.requirement2.success": "Perfect! A new revert commit undoes the change — history stays intact.",
    "reset.level4.story.title": "The Fix That Broke Refunds",
    "reset.level4.story.narrative":
        "Red alert! Someone pushed a 'quick fix' straight to main without review — and it breaks the refund flow.\n\nAlex rushes over: \"We can't use `git reset` here. The commit is already public and the whole team has pulled it. If we rewrite history now, everyone's repository breaks.\n\nThis is exactly what `git revert` is for: it creates a NEW commit that undoes the bad one. History stays intact, and everyone stays in sync.\"",
    "reset.level4.story.realWorldContext":
        "On shared branches, professional teams almost always use revert instead of reset. Rewriting public history causes chaos for everyone who already pulled it.",
    "reset.level4.story.taskIntroduction":
        "Check the history with `git log --oneline`, then undo the bad commit with `git revert HEAD`.",

    // Stash Level 4
    "stash.level4.name": "Keep Your Backup: Stash Apply",
    "stash.level4.description": "Apply stashed work while keeping the stash as a backup",
    "stash.level4.objective1": "Stash your risky experiment",
    "stash.level4.objective2": "Bring the work back with apply (keeping the stash)",
    "stash.level4.objective3": "Commit the experiment once you trust it",
    "stash.level4.hint1": "`git stash` saves your changes and gives you a clean working tree",
    "stash.level4.hint2":
        "`git stash apply` restores the changes but keeps a copy in the stash — unlike `git stash pop`",
    "stash.level4.hint3": 'After staging with `git add`, commit with `git commit -m "message"`',
    "stash.level4.requirement1.description": "Stash your current changes",
    "stash.level4.requirement1.success": "Experiment safely tucked away — your working tree is clean.",
    "stash.level4.requirement2.description": "Apply the stash without deleting it",
    "stash.level4.requirement2.success": "Work restored — and the stash still holds your backup copy!",
    "stash.level4.requirement3.description": "Commit the experiment",
    "stash.level4.requirement3.success": "Committed! The stash backup saved you from losing the risky work.",
    "stash.level4.story.title": "The Risky Experiment",
    "stash.level4.story.narrative":
        "You've been experimenting with fuzzy search — promising, but risky.\n\nAlex suggests: \"Before you go further, stash it. But here's a pro move: use `git stash apply` instead of `pop` when you bring it back. Apply restores your changes but KEEPS the copy in the stash. If your next step goes wrong, your backup is still there.\"",
    "stash.level4.story.realWorldContext":
        "Developers use `apply` instead of `pop` when they want a safety net: the stash entry survives as a backup until they explicitly drop it.",
    "stash.level4.story.taskIntroduction":
        "Stash the experiment, bring it back with `git stash apply`, then commit it.",

    // Teamwork Level 4
    "teamwork.level4.name": "Review Before You Ship",
    "teamwork.level4.description": "Review your own changes with git diff before committing",
    "teamwork.level4.objective1": "Review your unstaged changes",
    "teamwork.level4.objective2": "Stage the reviewed changes",
    "teamwork.level4.objective3": "Double-check what is about to be committed",
    "teamwork.level4.objective4": "Commit the reviewed changes",
    "teamwork.level4.hint1": "`git diff` shows changes in your working directory that are not staged yet",
    "teamwork.level4.hint2": "`git diff --staged` shows exactly what will go into the next commit",
    "teamwork.level4.hint3": "Review first, then `git add`, review again with `--staged`, then commit",
    "teamwork.level4.requirement1.description": "Show your unstaged changes",
    "teamwork.level4.requirement1.success": "Good habit! You reviewed the diff before staging anything.",
    "teamwork.level4.requirement2.description": "Stage the changes",
    "teamwork.level4.requirement2.success": "Changes staged — ready for the final check.",
    "teamwork.level4.requirement3.description": "Show the staged changes",
    "teamwork.level4.requirement3.success": "That's exactly what will land in the commit. No surprises.",
    "teamwork.level4.requirement4.description": "Commit the reviewed changes",
    "teamwork.level4.requirement4.success": "Shipped with confidence — reviewed twice, committed once!",
    "teamwork.level4.story.title": "The Self-Review Habit",
    "teamwork.level4.story.narrative":
        'Your teammate Sarah just got burned: she committed a debug line by accident and the reviewer caught it in the pull request. Embarrassing.\n\nAlex shares the team\'s golden rule: "Review your OWN diff before anyone else sees it. `git diff` shows what you changed, and after staging, `git diff --staged` shows exactly what goes into the commit. Two quick checks that catch stray debug lines, typos and forgotten files."',
    "teamwork.level4.story.realWorldContext":
        "Self-reviewing diffs before committing is one of the highest-impact habits in professional teams — it catches mistakes before they ever reach code review.",
    "teamwork.level4.story.taskIntroduction":
        "Review with `git diff`, stage with `git add`, verify with `git diff --staged`, then commit.",

    // Advanced Level 4
    "advanced.level4.name": "Bug Hunting with Bisect",
    "advanced.level4.description": "Find the commit that broke the app using binary search",
    "advanced.level4.objective1": "Start a bisect session",
    "advanced.level4.objective2": "Mark the broken and working versions",
    "advanced.level4.objective3": "End the bisect session",
    "advanced.level4.hint1": "`git bisect start` begins the binary search through your history",
    "advanced.level4.hint2":
        "Mark the current broken state with `git bisect bad`, then a known working commit with `git bisect good <commit>` (e.g. `git bisect good HEAD~3`)",
    "advanced.level4.hint3": "When you're done, `git bisect reset` returns you to where you started",
    "advanced.level4.requirement1.description": "Start bisecting",
    "advanced.level4.requirement1.success": "Bisect session started — Git is ready to narrow down the culprit.",
    "advanced.level4.requirement2.description": "Mark the current commit as bad",
    "advanced.level4.requirement2.success": "Current version marked as broken.",
    "advanced.level4.requirement3.description": "Mark a working commit as good",
    "advanced.level4.requirement3.success": "Git now knows the good/bad range and can binary-search between them!",
    "advanced.level4.requirement4.description": "End the bisect session",
    "advanced.level4.requirement4.success": "Session closed — you found your culprit in logarithmic time!",
    "advanced.level4.story.title": "The Needle in the Haystack",
    "advanced.level4.story.narrative":
        'Search is broken in production — but it worked fine last week, and there are dozens of commits in between.\n\nAlex grins: "Checking every commit by hand would take hours. `git bisect` does a binary search: tell it one bad commit and one good commit, and it repeatedly checks out the middle until it pinpoints the exact commit that broke things. Twenty commits? Only about five checks."',
    "advanced.level4.story.realWorldContext":
        "git bisect is the fastest way to find regressions in large histories. With 1000 commits, binary search needs only ~10 steps to find the culprit.",
    "advanced.level4.story.taskIntroduction":
        "Start with `git bisect start`, mark versions with `bad` and `good`, then finish with `git bisect reset`.",

    // Archaeology Level 4
    "archaeology.level4.name": "Working Tree Rescue",
    "archaeology.level4.description": "Undo accidental changes with git restore",
    "archaeology.level4.objective1": "Unstage the accidentally staged config change",
    "archaeology.level4.objective2": "Throw away the garbled changes in the notes file",
    "archaeology.level4.hint1":
        "`git restore --staged config.js` moves a file out of the staging area without losing its changes",
    "archaeology.level4.hint2":
        "`git restore notes.md` discards working-directory changes and brings back the committed version",
    "archaeology.level4.hint3": "Check `git status` anytime to see what is staged and what is modified",
    "archaeology.level4.requirement1.description": "Unstage the config file",
    "archaeology.level4.requirement1.success": "The local URL is out of the staging area — crisis averted.",
    "archaeology.level4.requirement2.description": "Restore the notes file to its committed state",
    "archaeology.level4.requirement2.success":
        "The cat's masterpiece is gone — your notes are back to the committed version.",
    "archaeology.level4.story.title": "The Keyboard Cat Incident",
    "archaeology.level4.story.narrative":
        'Disaster strikes twice: first you accidentally staged a config change that points the app at localhost — that must NOT be committed. Then your cat walked across the keyboard and garbled your sprint notes.\n\nAlex laughs: "Happens to everyone. `git restore --staged` pulls a file back out of the staging area, and plain `git restore` throws away working-directory changes and restores the last committed version. Two different rescues, one command."',
    "archaeology.level4.story.realWorldContext":
        "git restore is the modern, safer replacement for the old 'git checkout -- file' and 'git reset HEAD file' recipes for unstaging and discarding changes.",
    "archaeology.level4.story.taskIntroduction":
        "Unstage config.js with `git restore --staged config.js`, then discard the notes.md changes with `git restore notes.md`.",

    // Mastery Level 4
    "mastery.level4.name": "The Perfect Release",
    "mastery.level4.description": "Fix the last commit with --amend and tag the release",
    "mastery.level4.objective1": "Stage the forgotten release notes",
    "mastery.level4.objective2": "Amend the release commit to include them",
    "mastery.level4.objective3": "Tag the polished release",
    "mastery.level4.hint1": "Stage the forgotten file with `git add .`",
    "mastery.level4.hint2": '`git commit --amend -m "message"` folds staged changes into the previous commit',
    "mastery.level4.hint3": 'Create an annotated tag with `git tag -a v3.0.0 -m "Release 3.0.0"`',
    "mastery.level4.requirement1.description": "Stage the release notes",
    "mastery.level4.requirement1.success": "Release notes staged — ready to join the release commit.",
    "mastery.level4.requirement2.description": "Amend the previous commit",
    "mastery.level4.requirement2.success": "The release commit now includes the notes — as if you never forgot them.",
    "mastery.level4.requirement3.description": "Create an annotated release tag",
    "mastery.level4.requirement3.success": "v3.0.0 tagged — a picture-perfect release. You've truly mastered Git!",
    "mastery.level4.story.title": "One Commit to Rule the Release",
    "mastery.level4.story.narrative":
        "Release day! You committed 'Prepare release v3.0.0' — and then spot the release notes file, unstaged and forgotten. A second 'oops, forgot the notes' commit would look sloppy in the history books.\n\nAlex nods approvingly: \"Since the commit isn't pushed yet, use `git commit --amend`. It folds your staged changes into the previous commit as if they were always there. Then crown it with an annotated tag.\"",
    "mastery.level4.story.realWorldContext":
        "Amending unpushed commits keeps history clean and intentional. Combined with annotated tags, it is how professionals cut tidy, well-documented releases.",
    "mastery.level4.story.taskIntroduction":
        "Stage the notes with `git add .`, fold them in with `git commit --amend`, then tag with `git tag -a`.",
    "visual.card.config-name": "Tell Git your name",
    "visual.card.config-email": "Tell Git your email",
    "visual.card.config-alias": "Create a shortcut for a command",
    "visual.card.config-list": "Show all your settings",
    "visual.card.clean-dry": "Preview which untracked files would go",
    "visual.card.clean-force": "Delete untracked files and folders",
    "visual.card.log-branch": "History of another branch",
    "visual.card.fetch": "Download new commits, change nothing",
    "visual.card.pull-rebase": "Pull and replay your commits on top",
    "visual.slot.value": "Enter the value",
    "visual.slot.alias": "Name the shortcut",
    "intro.level5.name": "Introduce Yourself to Git",
    "intro.level5.description": "Set the name and email Git writes into every commit",
    "intro.level5.objective1": "Set your name with git config --global user.name",
    "intro.level5.objective2": "Set your email with git config --global user.email",
    "intro.level5.objective3": "Check your settings with git config --list",
    "intro.level5.hint1":
        'Run `git config --global user.name "Your Name"`. The quotes keep first and last name together',
    "intro.level5.hint2": "Then run `git config --global user.email you@example.com`",
    "intro.level5.hint3": "`--global` saves the setting for every repository on your computer, not just this one",
    "intro.level5.hint4":
        "`git config --list` shows everything Git knows about you; `git config user.name` shows a single value",
    "intro.level5.requirement1.description": "Set your name with git config --global user.name",
    "intro.level5.requirement1.success": "Nice to meet you! Every commit you make from now on carries this name.",
    "intro.level5.requirement2.description": "Set your email with git config --global user.email",
    "intro.level5.requirement2.success":
        "Got it. Services like GitHub use this email to link your commits to your account.",
    "intro.level5.requirement3.description": "List your settings with git config --list",
    "intro.level5.requirement3.success": "All set. Git knows who you are. Time to make some commits!",
    "intro.level5.story.title": "Who Are You? Git Wants to Know",
    "intro.level5.story.narrative":
        'Before your first commit, Alex stops by again. "One more thing, and it is easy to forget: Git does not know who you are yet."\n\n"Every commit stores an author, a name and an email. Run `git log` and you will see mine on the first commit. Git takes those two values from its configuration, and on a brand-new computer they are simply not set. Real Git then refuses to commit, or guesses something embarrassing from your computer\'s user name."\n\n"So we tell it once: `git config --global user.name` and `git config --global user.email`. The `--global` part means: for me, on this computer, in every repository. Leave it out and the setting only applies to the current repository, which is handy if you want a different email for one project."',
    "intro.level5.story.realWorldContext":
        "Setting user.name and user.email is the very first thing developers do on a new machine. The email matters more than it looks: GitHub and GitLab use it to connect your commits to your profile, so a typo there means commits that seem to belong to nobody.",
    "intro.level5.story.taskIntroduction":
        "Set your name and email with `git config --global`, then check them with `git config --list`.",
    "files.level5.name": "Ignoring Files with .gitignore",
    "files.level5.description": "Keep dependencies, secrets and logs out of your repository",
    "files.level5.objective1": "Add patterns for node_modules/, .env and log files to .gitignore",
    "files.level5.objective2": "Stage what is left with git add .",
    "files.level5.objective3": "Commit the .gitignore so the whole team shares it",
    "files.level5.hint1": "Open `.gitignore` in the editor (or run `nano .gitignore`) and add one pattern per line",
    "files.level5.hint2":
        "`node_modules/` ignores the whole folder, `.env` a single file, and `*.log` every file ending in .log",
    "files.level5.hint3": "Run `git status` afterwards: ignored files vanish from the list",
    "files.level5.hint4": 'Then `git add .` and `git commit -m "Add .gitignore"`',
    "files.level5.requirement1.description": "Make .gitignore cover node_modules/, .env and debug.log",
    "files.level5.requirement1.success": "Git now looks right past dependencies, secrets and logs.",
    "files.level5.requirement2.description": "Stage the remaining changes with git add",
    "files.level5.requirement2.success": "Only .gitignore got staged. The noise stayed outside.",
    "files.level5.requirement3.description": "Commit your .gitignore",
    "files.level5.requirement3.success":
        "Committed! Everyone who clones the repository now gets the same ignore rules.",
    "files.level5.story.title": "6,000 Files Nobody Wants",
    "files.level5.story.narrative":
        'You are about to type `git add .` when Alex puts a hand on your keyboard. "Wait. Run `git status` first."\n\nThe list is long: `node_modules/` with thousands of files from other people, `debug.log` from your last test run, and `.env`, which holds the live Stripe key.\n\n"None of that belongs in Git," Alex says. "`node_modules` comes back with `npm install`. Logs are throwaway. And `.env` is the dangerous one: once a secret is committed and pushed, it stays in the history forever. Deleting it later does not help, you would have to replace the key."\n\n"The fix is a file called `.gitignore`. Every line is a pattern, and anything that matches simply disappears from Git\'s view. Add `node_modules/`, `.env` and `*.log`, check `git status` again, and then commit the `.gitignore` itself, so the whole team gets the same rules."',
    "files.level5.story.realWorldContext":
        "Almost every repository has a .gitignore at its root, and GitHub keeps ready-made templates for most languages. One catch: .gitignore only affects untracked files. A file that is already committed stays tracked until you remove it from the index with `git rm --cached`.",
    "files.level5.story.taskIntroduction":
        "Add `node_modules/`, `.env` and `*.log` to `.gitignore`, then stage and commit.",
    "remote.level5.name": "Fetch First, Then Pull",
    "remote.level5.description": "See what your team pushed before you bring it into your branch",
    "remote.level5.objective1": "Download the team's new commits with git fetch",
    "remote.level5.objective2": "Check with git status how far behind you are",
    "remote.level5.objective3": "Bring the changes into main with git pull",
    "remote.level5.hint1":
        "`git fetch` downloads new commits into `origin/main` but leaves your files and your `main` untouched",
    "remote.level5.hint2": "After fetching, `git status` says: Your branch is behind 'origin/main' by 1 commit",
    "remote.level5.hint3": "Curious what changed? `git log origin/main` shows the new commit before you pull it",
    "remote.level5.hint4": "`git pull` then brings the commit into your `main`. It is a fetch plus a merge in one step",
    "remote.level5.requirement1.description": "Download the latest commits with git fetch",
    "remote.level5.requirement1.success":
        "Fetched. Your files have not changed at all, but Git now knows what is on the server.",
    "remote.level5.requirement2.description": "Check with git status how far behind you are",
    "remote.level5.requirement2.success": "One commit behind, and it can be fast-forwarded. No surprises waiting.",
    "remote.level5.requirement3.description": "Bring the new commit into main with git pull",
    "remote.level5.requirement3.success": "Up to date! The rounding fix is now in your main as well.",
    "remote.level5.story.title": "Look Before You Pull",
    "remote.level5.story.narrative":
        'Monday morning at TechStart. Over the weekend a teammate pushed a fix for the cart total, and you want it before you start working.\n\n"Most people just type `git pull`," Alex says. "That works, but it is really two steps glued together: `git fetch` downloads the new commits, and then Git merges them into your branch right away."\n\n"I like to split them. `git fetch` is completely safe: it updates `origin/main`, Git\'s copy of the server branch, and does not touch a single one of your files. Then `git status` tells you how far behind you are, and you can look at the new commits with `git log origin/main`. Once you know what is coming, `git pull` brings it in."',
    "remote.level5.story.realWorldContext":
        "Many developers run `git fetch` regularly, and editors like VS Code do it in the background, so `git status` always knows where you stand. Fetching never changes your work, which makes it the safe first move whenever you are unsure what a pull would bring.",
    "remote.level5.story.taskIntroduction":
        "Run `git fetch`, check `git status`, then bring the fix in with `git pull`.",
    "reset.level5.name": "Clean Sweep with git clean",
    "reset.level5.description": "Remove untracked clutter safely: preview first, then delete",
    "reset.level5.objective1": "Preview what would be deleted with git clean -n",
    "reset.level5.objective2": "Delete untracked files and folders with git clean -fd",
    "reset.level5.objective3": "Confirm with git status that only your real work is left",
    "reset.level5.hint1": "`git clean -n` (dry run) only lists files, it deletes nothing",
    "reset.level5.hint2": "Without `-d`, git clean skips untracked folders like `coverage/`. Try `git clean -n -d`",
    "reset.level5.hint3": "When the list looks right, `git clean -fd` really deletes. `-f` stands for force",
    "reset.level5.hint4": "Ignored files like `.env` stay unless you add `-x`, so your local settings are safe",
    "reset.level5.hint5": "Tracked files are never touched: your change to `src/server.js` survives",
    "reset.level5.requirement1.description": "Preview the cleanup with git clean -n",
    "reset.level5.requirement1.success": "Good habit! A dry run first, because git clean has no undo.",
    "reset.level5.requirement2.description": "Delete untracked files and folders with git clean -fd",
    "reset.level5.requirement2.success": "Swept away: the log, the scratch file and the coverage report are gone.",
    "reset.level5.requirement3.description": "Check the result with git status",
    "reset.level5.requirement3.success": "Clean! Only your change to src/server.js is left, and .env is still there.",
    "reset.level5.story.title": "The Morning After Debugging",
    "reset.level5.story.narrative":
        'Yesterday\'s debugging session left a mess. `git status` lists `npm-debug.log`, a `scratch.js` full of experiments and a whole `coverage/` folder. Somewhere in between is the one change you actually want to keep: the new `/version` endpoint in `src/server.js`.\n\n"Untracked files are invisible to `git restore` and `git reset`," Sarah explains. "Git has never stored them, so it cannot bring them back either. That is what `git clean` is for."\n\n"But careful: what `git clean` deletes is gone for good. No reflog, no stash. That is why Git refuses to run it without `-n` or `-f`. Always do a dry run with `-n` first and read the list. Add `-d` to include folders. Only then use `-f`."\n\n"And don\'t worry about `.env`. Ignored files stay unless you explicitly add `-x`."',
    "reset.level5.story.realWorldContext":
        "`git clean -n` followed by `git clean -fd` is the standard way to get back to a pristine working tree, for example before a release build. Many teams set an alias for the dry run, and some never use `-x`, because it also wipes ignored files such as local configuration and installed dependencies.",
    "reset.level5.story.taskIntroduction":
        "Preview with `git clean -n -d`, delete with `git clean -fd`, then check `git status`.",
    "advanced.level5.name": "Cherry-Picking a Fix",
    "advanced.level5.description": "Copy one commit from another branch without taking the rest",
    "advanced.level5.objective1": "Find the fix in the feature/redesign branch with git log",
    "advanced.level5.objective2": "Copy just that commit onto main with git cherry-pick",
    "advanced.level5.objective3": "Ship the fix with git push origin main",
    "advanced.level5.hint1": "`git log --oneline feature/redesign` shows that branch's commits without leaving main",
    "advanced.level5.hint2": 'Copy the hash in front of "Fix rounding in order total"',
    "advanced.level5.hint3": "Stay on main and run `git cherry-pick <hash>`",
    "advanced.level5.hint4": "Finally `git push origin main`. The unfinished commits stay on their branch",
    "advanced.level5.requirement1.description": "Look at the feature/redesign history with git log --oneline",
    "advanced.level5.requirement1.success": "There it is, sandwiched between unfinished redesign work.",
    "advanced.level5.requirement2.description": "Cherry-pick the rounding fix onto main",
    "advanced.level5.requirement2.success":
        "Copied! main has the fix as a new commit, and nothing else from the redesign.",
    "advanced.level5.requirement3.description": "Push the fix with git push origin main",
    "advanced.level5.requirement3.success":
        "Shipped! Customers get correct totals today, and the redesign keeps cooking.",
    "advanced.level5.story.title": "Just That One Commit",
    "advanced.level5.story.narrative":
        'Support is on the phone: some order totals in the shop show prices like 59.900000000000006. Alex knows the problem. "I fixed that last week, but on my `feature/redesign` branch. And that branch is nowhere near ready, it has half-finished layouts and buttons that wobble."\n\nMerging the branch would ship all of it. "You only want one commit," Alex says. "That is exactly what `git cherry-pick` does: it takes the changes of a single commit and applies them as a new commit on the branch you are on."\n\n"Stay on `main`. Use `git log --oneline feature/redesign` to find the hash of \'Fix rounding in order total\', cherry-pick it, and push. My branch stays as it is."',
    "advanced.level5.story.realWorldContext":
        "Cherry-picking is how teams backport fixes: a bug fixed on a development branch is copied onto a release branch without dragging unfinished features along. The copy is a new commit with a new hash. Use `git cherry-pick -x` if you want the message to note where the commit came from.",
    "advanced.level5.story.taskIntroduction":
        "Find the fix with `git log --oneline feature/redesign`, cherry-pick it onto main and push.",
    "teamwork.level5.name": "Pull with Rebase",
    "teamwork.level5.description": "Bring in your team's work without an extra merge commit",
    "teamwork.level5.objective1": "Commit your search fix",
    "teamwork.level5.objective2": "Get Alex's commit with git pull --rebase",
    "teamwork.level5.objective3": "Check the straight history with git log --oneline",
    "teamwork.level5.objective4": "Push your commit",
    "teamwork.level5.hint1":
        'Your change is already staged. Commit it with `git commit -m "Make search case-insensitive"`',
    "teamwork.level5.hint2":
        "`git pull --rebase` sets your commit aside, brings in the new commits, then replays yours on top",
    "teamwork.level5.hint3": "`git log --oneline` should show your commit on top of Alex's, with no merge commit",
    "teamwork.level5.hint4": "Then a plain `git push` is enough, because you are no longer behind",
    "teamwork.level5.requirement1.description": "Commit your staged search fix",
    "teamwork.level5.requirement1.success": "Committed locally. Now let's see what the team has done in the meantime.",
    "teamwork.level5.requirement2.description": "Pull with git pull --rebase",
    "teamwork.level5.requirement2.success": "Rebased! Alex's changelog came in, and your commit now sits on top of it.",
    "teamwork.level5.requirement3.description": "Look at the history with git log --oneline",
    "teamwork.level5.requirement3.success": "One straight line, no merge bubble. Easy to read for everyone.",
    "teamwork.level5.requirement4.description": "Push your commit",
    "teamwork.level5.requirement4.success": "Pushed! Search finally finds 'Laptop' when you type 'laptop'.",
    "teamwork.level5.story.title": "No More Merge Bubbles",
    "teamwork.level5.story.narrative":
        'Your fix is ready: product search now ignores upper and lower case. While you were working on it, Alex pushed the changelog for release 2.3 to `main`.\n\n"A normal `git pull` would work," Sarah says, "but it would create a merge commit that only says \'Merge branch main of origin\'. Do that a few times a day and the history turns into a knot of tiny merge bubbles."\n\n"`git pull --rebase` is tidier. Git puts your commit aside, brings in Alex\'s commit, and then replays yours on top, as if you had started after Alex. The result is one straight line."\n\n"Commit your fix, pull with `--rebase`, check `git log --oneline`, and push. And remember: rebasing your own commits that are not pushed yet is fine. Never rebase commits that others already have."',
    "teamwork.level5.story.realWorldContext":
        "Many teams make rebasing the default with `git config --global pull.rebase true`, so every `git pull` behaves like `git pull --rebase`. If the replayed commit conflicts, Git stops just like a normal rebase: fix the file, `git add` it and run `git rebase --continue`.",
    "teamwork.level5.story.taskIntroduction":
        "Commit your fix, run `git pull --rebase`, check `git log --oneline`, then push.",
    "workflow.level5.name": "Shortcuts with Git Aliases",
    "workflow.level5.description": "Turn long commands you type every day into short ones",
    "workflow.level5.objective1": "Create the alias st for status",
    "workflow.level5.objective2": "Try it out with git st",
    "workflow.level5.objective3": "Create the alias lg for a compact log",
    "workflow.level5.objective4": "Try it out with git lg",
    "workflow.level5.hint1": "`git config --global alias.st status` makes `git st` mean `git status`",
    "workflow.level5.hint2":
        'An alias can include options. Put them in quotes: `git config --global alias.lg "log --oneline --graph --all"`',
    "workflow.level5.hint3": "Anything you type after the alias is passed on: `git st -s` runs `git status -s`",
    "workflow.level5.hint4":
        "`git config --list` shows your aliases. Built-in commands always win, so an alias named status does nothing",
    "workflow.level5.requirement1.description": "Create the alias st for status",
    "workflow.level5.requirement1.success": "Alias saved. Four fewer letters, dozens of times a day.",
    "workflow.level5.requirement2.description": "Run git st",
    "workflow.level5.requirement2.success": "Works exactly like git status.",
    "workflow.level5.requirement3.description": "Create the alias lg for a compact log",
    "workflow.level5.requirement3.success": "Saved. That one replaces a whole line of options.",
    "workflow.level5.requirement4.description": "Run git lg",
    "workflow.level5.requirement4.success": "Your whole history at a glance, in two letters.",
    "workflow.level5.story.title": "Fewer Keystrokes, Same Git",
    "workflow.level5.story.narrative":
        'You watch Alex work for a minute. `git st`. `git lg`. Every command is two letters long, and a colourful branch graph fills the screen.\n\n"Aliases," Alex says. "Git lets you name your own shortcuts. They live in your Git config, just like your name and email."\n\n"`git config --global alias.st status` means: whenever I type `git st`, run `git status`. Anything you type after it is passed along. For the log I use `log --oneline --graph --all`, which shows every branch as a small graph. Nobody wants to type that ten times a day."\n\n"Set up `st` and `lg` and try them out. From then on they work in every repository on your machine."',
    "workflow.level5.story.realWorldContext":
        "Almost every experienced developer has a handful of aliases: `st`, `co` for checkout, `br` for branch, `lg` for a pretty log, sometimes `undo` for `reset --soft HEAD~1`. They are stored in ~/.gitconfig, so they follow you to every repository, and many people keep that file in their dotfiles.",
    "workflow.level5.story.taskIntroduction":
        "Create the aliases `st` and `lg` with `git config --global alias.<name>` and try them out.",
};

export default levels;
