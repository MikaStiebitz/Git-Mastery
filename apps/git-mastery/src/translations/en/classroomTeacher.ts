/** Classroom mode, teacher screens: the class list, the level picker, progress and settings. */
const classroomTeacher = {
    // Shared
    "classroom.teacher.cancel": "Cancel",
    "classroom.teacher.close": "Close",
    "classroom.teacher.students.one": "{count} student",
    "classroom.teacher.students.other": "{count} students",
    "classroom.teacher.levels.one": "{count} level",
    "classroom.teacher.levels.other": "{count} levels",
    "classroom.teacher.joinOpen": "Joining open",
    "classroom.teacher.joinClosed": "Joining closed",
    "classroom.teacher.due": "Due {date}",
    "classroom.teacher.duePast": "Was due {date}",

    // The list of classes
    "classroom.teacher.hub.title": "Your classes",
    "classroom.teacher.hub.new": "New class",
    "classroom.teacher.hub.refresh": "Refresh the list",
    "classroom.teacher.hub.limit": "{count} of {max} classes used. One account can hold {max}.",
    "classroom.teacher.hub.limitReached":
        "You have {count} of {max} classes, as many as one account can hold. Delete a class to make room for a new one.",

    // Before the first class
    "classroom.teacher.first.title": "Set up your first class",
    "classroom.teacher.first.lead":
        "Three steps, and your students are playing real Git in the browser while their progress comes in here.",
    "classroom.teacher.first.step.create": "Create a class",
    "classroom.teacher.first.step.createHint":
        "Give it a name your students will recognise, like “10b Computer Science”. You can start from a whole course.",
    "classroom.teacher.first.step.levels": "Pick the levels",
    "classroom.teacher.first.step.levelsHint":
        "Drag levels from any stage into your plan, in the order you want them played.",
    "classroom.teacher.first.step.share": "Share the code",
    "classroom.teacher.first.step.shareHint":
        "Students join with the class code or invite link and their own account. You see their progress here.",
    "classroom.teacher.first.cta": "Create your first class",

    // New class dialog
    "classroom.teacher.create.title": "New class",
    "classroom.teacher.create.description": "Name it and choose where the plan starts. You pick the exact levels next.",
    "classroom.teacher.create.startFrom": "Start from",
    "classroom.teacher.create.empty": "An empty plan",
    "classroom.teacher.create.emptyHint": "Pick every level yourself.",
    "classroom.teacher.create.courseLevels.one": "The whole course: {count} level",
    "classroom.teacher.create.courseLevels.other": "The whole course: {count} levels",
    "classroom.teacher.create.submit": "Create class",

    // Form fields
    "classroom.teacher.field.name": "Class name",
    "classroom.teacher.field.namePlaceholder": "e.g. 10b Computer Science",
    "classroom.teacher.field.note": "Note for students",
    "classroom.teacher.field.notePlaceholder": "e.g. Finish the first stage before Friday's lesson.",
    "classroom.teacher.field.noteHint": "Shown at the top of the class page. Optional.",
    "classroom.teacher.field.due": "Deadline",
    "classroom.teacher.field.dueClear": "Remove deadline",
    "classroom.teacher.field.dueHint": "Optional. Students see it on the class page; nothing locks when it passes.",
    "classroom.teacher.field.dueHintSet": "Due at the end of that day: {date}.",
    "classroom.teacher.field.sequential": "Unlock levels in order",
    "classroom.teacher.field.sequentialHint":
        "Each level opens once the one before it is cleared. Off: students play the levels in any order.",
    "classroom.teacher.field.joinOpen": "Accept new students",
    "classroom.teacher.field.joinOpenHint":
        "Off: the code stops working for anyone new. Students already in the class stay.",

    // The class page
    "classroom.teacher.back": "All classes",
    "classroom.teacher.preview": "Student view",
    "classroom.teacher.sequentialChip": "In order",
    "classroom.teacher.tabsLabel": "Class sections",
    "classroom.teacher.tab.progress": "Progress",
    "classroom.teacher.tab.levels": "Levels",
    "classroom.teacher.tab.settings": "Settings",
    "classroom.teacher.tab.unsaved": "(unsaved changes)",
    "classroom.teacher.leave.title": "Leave without saving?",
    "classroom.teacher.leave.body": "Some changes on this page aren't saved yet. They're lost if you leave now.",
    "classroom.teacher.leave.confirm": "Leave without saving",

    // Inviting
    "classroom.teacher.invite.label": "Invite students",
    "classroom.teacher.invite.codeLabel": "Class code",
    "classroom.teacher.invite.copyCode": "Copy code",
    "classroom.teacher.invite.copyLink": "Copy invite link",
    "classroom.teacher.invite.codeCopied": "Code copied.",
    "classroom.teacher.invite.linkCopied": "Invite link copied.",
    "classroom.teacher.invite.copyFailed": "Couldn't copy. Select the code and copy it by hand.",

    // Progress
    "classroom.teacher.progress.emptyTitle": "Nobody's here yet",
    "classroom.teacher.progress.emptyLead":
        "Put the code on the board or send the link around. Students join with their own account, and each one shows up here.",
    "classroom.teacher.progress.closedHint": "Joining is closed, so the code doesn't work yet.",
    "classroom.teacher.progress.openSettings": "Open it in Settings",
    "classroom.teacher.progress.noLevelsHint": "The class has no levels yet.",
    "classroom.teacher.progress.pickLevels": "Pick levels",
    "classroom.teacher.progress.noLevelsTitle": "No levels yet",
    "classroom.teacher.progress.noLevelsLead":
        "Pick the levels for this class first. Then this page shows who has cleared which one.",
    "classroom.teacher.progress.sortLabel": "Sort students",
    "classroom.teacher.progress.sort.name": "By name",
    "classroom.teacher.progress.sort.progress": "By progress",
    "classroom.teacher.progress.refresh": "Refresh",
    "classroom.teacher.progress.refreshed": "Progress updated.",
    "classroom.teacher.progress.updated": "Updated {time}",
    "classroom.teacher.legend.done": "Cleared",
    "classroom.teacher.legend.open": "Not yet",
    "classroom.teacher.legend.head": "Playing it now",
    "classroom.teacher.legend.stars": "Stars earned",
    "classroom.teacher.matrix.student": "Student",
    "classroom.teacher.matrix.column": "{level} ({ref}): {done} of {total} students cleared it",
    "classroom.teacher.matrix.studentLabel": "{name}: {done} of {total} levels cleared · {active}. Show details",
    "classroom.teacher.matrix.active": "Active {time}",
    "classroom.teacher.matrix.neverActive": "Not active in this class yet",
    "classroom.teacher.matrix.cellDone": "cleared on {date}, {stars}",
    "classroom.teacher.matrix.cellOpen": "not cleared yet",
    "classroom.teacher.matrix.cellHead": "playing it now (HEAD)",

    // One student
    "classroom.teacher.student.joined": "Joined {date}",
    "classroom.teacher.student.done": "{done} of {total} levels cleared",
    "classroom.teacher.student.stars": "{stars} of {max} stars",
    "classroom.teacher.student.progressLabel": "Levels cleared",
    "classroom.teacher.student.current": "Playing {level}",
    "classroom.teacher.student.listLabel": "Class levels",
    "classroom.teacher.student.remove": "Remove from class",
    "classroom.teacher.student.removeQuestion": "Remove {name} from “{class}”?",
    "classroom.teacher.student.removeHint":
        "They lose access to this class right away. Their account and their own game progress stay, and while joining is open they can come back with the code.",
    "classroom.teacher.student.removeConfirm": "Remove",
    "classroom.teacher.student.removed": "{name} is no longer in the class.",

    // The level library
    "classroom.teacher.library.title": "Level library",
    "classroom.teacher.library.hintWide": "Drag a level into the plan, or press + to add it at the end.",
    "classroom.teacher.library.hintNarrow": "Press + to add a level to the end of the plan.",
    "classroom.teacher.library.search": "Search levels",
    "classroom.teacher.library.searchPlaceholder": "Search, e.g. merge or intro/3",
    "classroom.teacher.library.clearSearch": "Clear search",
    "classroom.teacher.library.results.one": "{count} level found",
    "classroom.teacher.library.results.other": "{count} levels found",
    "classroom.teacher.library.noMatch": "No level matches “{query}”.",
    "classroom.teacher.library.coverage": "{done} of {total} levels in the plan",
    "classroom.teacher.library.addStage": "Add all",
    "classroom.teacher.library.addStageLabel": "Add every level of {stage} to the plan",
    "classroom.teacher.library.stageAllIn": "Every level of {stage} is in the plan",
    "classroom.teacher.library.toggle": "Include “{level}” in the plan",
    "classroom.teacher.library.add": "Add to the plan",
    "classroom.teacher.library.inPlan": "In the plan. Press to take it out again.",
    "classroom.teacher.library.done": "Done",

    // The class plan
    "classroom.teacher.plan.title": "Class plan",
    "classroom.teacher.plan.countLabel": "{count} of at most {max} levels",
    "classroom.teacher.plan.hintSequential": "Students play the levels in this order, each one unlocking the next.",
    "classroom.teacher.plan.hintFree": "Students see the levels in this order and can play them in any order.",
    "classroom.teacher.plan.addLevels": "Add levels",
    "classroom.teacher.plan.clear": "Clear",
    "classroom.teacher.plan.clearTitle": "Clear the plan?",
    "classroom.teacher.plan.clearBody.one":
        "This takes the one level out of the plan. Nothing is saved until you press Save, so you can still discard it.",
    "classroom.teacher.plan.clearBody.other":
        "This takes all {count} levels out of the plan. Nothing is saved until you press Save, so you can still discard it.",
    "classroom.teacher.plan.clearConfirm": "Clear plan",
    "classroom.teacher.plan.cleared": "Plan cleared.",
    "classroom.teacher.plan.emptyTitle": "The plan is empty",
    "classroom.teacher.plan.emptyWide": "Drag levels here from the library, or press + next to one.",
    "classroom.teacher.plan.emptyNarrow": "Press “Add levels” to pick from every stage.",
    "classroom.teacher.plan.full": "The plan is full: a class can hold at most 120 levels.",
    "classroom.teacher.plan.inPlan.one": "{count} level in the plan",
    "classroom.teacher.plan.inPlan.other": "{count} levels in the plan",
    "classroom.teacher.plan.handle": "Reorder {level}, position {position} of {total}",
    // Said by screen readers in place of "button" on the handle; dnd-kit would say "sortable" in English.
    "classroom.teacher.plan.handleRole": "drag handle",
    "classroom.teacher.plan.moveUp": "Move {level} up",
    "classroom.teacher.plan.moveDown": "Move {level} down",
    "classroom.teacher.plan.remove": "Remove {level} from the plan",
    "classroom.teacher.plan.added": "{level} added at position {position}.",
    "classroom.teacher.plan.removed": "{level} removed from the plan.",
    "classroom.teacher.plan.moved": "{level} moved to position {position} of {total}.",
    "classroom.teacher.plan.stageAdded.one": "{count} level from {stage} added.",
    "classroom.teacher.plan.stageAdded.other": "{count} levels from {stage} added.",
    "classroom.teacher.plan.saved": "Plan saved. Students see it the next time they open the class.",
    "classroom.teacher.plan.discarded": "Changes discarded.",

    // The save bar
    "classroom.teacher.savebar.label": "Unsaved changes",
    "classroom.teacher.savebar.unsaved": "Unsaved changes",
    "classroom.teacher.savebar.added": "{count} added",
    "classroom.teacher.savebar.removed": "{count} removed",
    "classroom.teacher.savebar.reordered": "order changed",
    "classroom.teacher.savebar.save": "Save",
    "classroom.teacher.savebar.discard": "Discard",

    // Drag and drop, read out by screen readers
    "classroom.teacher.dnd.instructions":
        "To reorder a level, press Space or Enter to pick it up. Use the up and down arrow keys to move it, Space or Enter to drop it, and Escape to cancel.",
    "classroom.teacher.dnd.pickedUp": "Picked up {level}. It is at position {position} of {total}.",
    "classroom.teacher.dnd.pickedUpLibrary": "Picked up {level} from the library.",
    "classroom.teacher.dnd.over": "{level} is now at position {position} of {total}.",
    "classroom.teacher.dnd.overLibrary": "{level} will be added near position {position}.",
    "classroom.teacher.dnd.outside": "{level} is no longer over the plan.",
    "classroom.teacher.dnd.dropped": "{level} dropped at position {position} of {total}.",
    "classroom.teacher.dnd.added": "{level} added to the plan.",
    "classroom.teacher.dnd.notAdded": "{level} was not added.",
    "classroom.teacher.dnd.cancelled": "Moving cancelled. {level} is back at position {position}.",

    // Settings
    "classroom.teacher.settings.title": "Class settings",
    "classroom.teacher.settings.save": "Save changes",
    "classroom.teacher.settings.saved": "Settings saved.",
    "classroom.teacher.settings.discarded": "Changes discarded.",
    "classroom.teacher.settings.graphTitle": "Commit graph",
    "classroom.teacher.settings.graphLead":
        "Next to the terminal, the game draws the repository as a graph of commits and branches. It's the visual aid: students see what every command does.",
    "classroom.teacher.settings.graphVisible": "Show the commit graph",
    "classroom.teacher.settings.graphVisibleHint": "Off: students play this class's levels with the terminal alone.",
    "classroom.teacher.settings.graphInteractive": "Students can work on the graph by clicking and dragging",
    "classroom.teacher.settings.graphInteractiveHint":
        "Off: the graph stays a picture that follows every command, and nothing can be run from it.",
    "classroom.teacher.settings.graphInteractiveNeedsGraph":
        "Only applies while the graph is shown. Turn on “Show the commit graph” first.",
    "classroom.teacher.settings.visualTitle": "Visual mode",
    "classroom.teacher.settings.visualLead":
        "Besides typing, players can choose “Visual”: they play commands as cards and watch the graph react. It helps with learning, but a student can also click through a level without thinking.",
    "classroom.teacher.settings.visualMode": "Students can play with the cards (Visual)",
    "classroom.teacher.settings.visualModeHint":
        "Off: this class's levels are played in the terminal, and the Visual option isn't offered.",
    "classroom.teacher.settings.visualModeNeedsGraph":
        "Visual mode is built around the graph, so it's off while the graph is hidden. Turn on “Show the commit graph” first.",
    "classroom.teacher.danger.title": "Can't be undone",
    "classroom.teacher.danger.codeTitle": "New class code",
    "classroom.teacher.danger.codeHint":
        "Makes a new code and invite link. The old ones stop working at once; students already in the class stay.",
    "classroom.teacher.danger.codeAction": "New code",
    "classroom.teacher.danger.codeConfirmTitle": "Make a new class code?",
    "classroom.teacher.danger.codeConfirmBody":
        "{code} and its invite link stop working right away. Students who are already in the class stay in it.",
    "classroom.teacher.danger.codeConfirm": "Make a new code",
    "classroom.teacher.danger.codeDone": "New class code: {code}. The old one no longer works.",
    "classroom.teacher.danger.deleteTitle": "Delete class",
    "classroom.teacher.danger.deleteHint":
        "Removes the class, its plan and its member list. Your students keep their accounts and their own progress.",
    "classroom.teacher.danger.deleteAction": "Delete class",
    "classroom.teacher.danger.deleteConfirmTitle": "Delete “{name}”?",
    "classroom.teacher.danger.deleteConfirmBody":
        "The class and its plan are gone for good, and every student in it loses access. Their own game progress stays with them.",
    "classroom.teacher.danger.deleteType": "To confirm, type the class name: “{name}”",
    "classroom.teacher.danger.deleteConfirm": "Delete for good",
};

export default classroomTeacher;
