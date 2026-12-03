/**
 * Classroom mode: the hub, joining a class, the student's class page, roles and errors.
 * Teacher-only screens live in `classroomTeacher.ts` (keys `classroom.teacher.*`).
 */
const classroom = {
    // Roles, chosen at registration
    "classroom.role.label": "What brings you here?",
    "classroom.account.teacherTitle": "Your teacher account",
    "classroom.account.teacherDescription":
        "Free, and no email needed. With it you put classes together and see how far each student has got.",
    "classroom.account.studentTitle": "Your account for the class",
    "classroom.account.studentDescription":
        "Free, and no email needed. Everything you've already played on this device comes with you.",
    "classroom.role.student": "I'm learning",
    "classroom.role.studentHint": "Play levels and join your teacher's class with a code.",
    "classroom.role.teacher": "I'm teaching",
    "classroom.role.teacherHint": "Build a class from any levels and follow every student's progress.",
    "classroom.role.required": "Choose whether you are learning or teaching.",
    "classroom.role.nameStudent": "Learner",
    "classroom.role.nameTeacher": "Teacher",

    // Errors from the classroom API
    "classroom.error.not_teacher": "Only teacher accounts can create and manage classes.",
    "classroom.error.not_student":
        "Teacher accounts can't join classes. Switch your role to learner in your account settings first.",
    "classroom.error.invalid_name": "Give the class a name of up to 60 characters.",
    "classroom.error.invalid_note": "The note for students can be at most 500 characters long.",
    "classroom.error.invalid_due": "That deadline isn't a valid date.",
    "classroom.error.unknown_level": "One of the levels doesn't exist anymore. Reload the page and try again.",
    "classroom.error.too_many_levels": "A class can hold at most 120 levels.",
    "classroom.error.too_many_classes": "You've reached the limit of classes for one account.",
    "classroom.error.class_not_found": "We couldn't find a class with this code. Check it for typos.",
    "classroom.error.class_closed": "This class isn't accepting new students right now. Ask your teacher to open it.",
    "classroom.error.class_full": "This class is full.",
    "classroom.error.invalid_code": "A class code has 8 letters and digits, like ABCD-EF23.",
    "classroom.error.member_not_found": "This student is no longer in the class.",
    "classroom.error.owns_classes": "Delete your classes before switching to a learner account.",
    "classroom.error.member_of_classes": "Leave your classes before switching to a teacher account.",
    "classroom.error.rate_limited": "Too many attempts. Wait a minute and try again.",
    "classroom.error.network_error": "Can't reach the server. Check your connection and try again.",
    "classroom.error.storage_quota_exhausted": "Saving is paused for today. Try again later.",
    "classroom.error.unauthorized": "You're signed out. Sign in again to continue.",
    "classroom.error.accounts_disabled": "Classrooms aren't available in this version of the site.",
    "classroom.error.unknown": "Something went wrong. Try again.",

    // Navigation
    "classroom.nav": "Classroom",

    // Shared
    "classroom.hub.title": "Classroom",
    "classroom.disabled": "Classrooms need accounts, and accounts aren't part of this version of the site.",
    "classroom.loading": "Loading…",
    "classroom.retry": "Try again",
    "classroom.signIn": "Sign in",
    "classroom.levelCount.one": "{count} level",
    "classroom.levelCount.other": "{count} levels",

    // Hub
    "classroom.hub.leadSignedOut":
        "Teach Git with the real game: pick the levels, share a code, and see how far every student got.",
    "classroom.hub.leadTeacher": "Your classes, and how far your students got in them.",
    "classroom.hub.leadStudent": "The classes you're in, and the field for your next class code.",

    // Explainer for visitors who are signed out
    "classroom.intro.title": "How a class works",
    "classroom.intro.build": "A teacher builds the class",
    "classroom.intro.buildHint":
        "Any levels from any stage, in the order they'll be taught. The class gets its own join code.",
    "classroom.intro.join": "Students join with the code",
    "classroom.intro.joinHint":
        "They make a free learner account and type the code, or open the invite link, which takes them straight in.",
    "classroom.intro.play": "Everyone plays, the teacher follows along",
    "classroom.intro.playHint":
        "Students play the class levels in the real game. The teacher sees who finished what, stars included, as progress syncs.",
    "classroom.intro.teacherCta": "Create a teacher account",
    "classroom.intro.studentCta": "I have a class code",
    "classroom.intro.free": "Accounts are free and need no email. Already have one?",
    "classroom.intro.signIn": "Sign in",

    // The student's hub
    "classroom.student.firstTitle": "Join your class",
    "classroom.student.firstLead":
        "Your teacher has a class code like ABCD-EF23, or a link that brings you straight in. Type the code here.",
    "classroom.student.noClassYet": "Not in a class? Every level is still yours to play.",
    "classroom.student.playAnyway": "Go to the levels",
    "classroom.student.classesTitle": "Your classes",
    "classroom.student.refresh": "Refresh your classes",
    "classroom.student.joinAnother": "Join another class",
    "classroom.student.joinAnotherHint": "Got a new code from a teacher? Type it here.",
    "classroom.student.limit": "One account can be in up to {max} classes. Leave one to join another.",
    "classroom.student.done": "All done",
    "classroom.student.next": "Next:",
    "classroom.student.continue": "Continue",
    "classroom.student.continueIn": "Continue in {class}",
    "classroom.student.progressLabel": "Progress in {class}",

    // The class code field
    "classroom.join.codeLabel": "Class code",
    "classroom.join.codeHint": "8 letters and digits. Capitals and the dash fill themselves in.",
    "classroom.join.lookalike": "Class codes never use I, L, O, 0 or 1. Check for a look-alike character.",
    "classroom.join.action": "Join",
    "classroom.join.joining": "Joining…",
    "classroom.join.joined": "Joined",
    "classroom.join.findClass": "Find class",

    // The invite page
    "classroom.join.title": "Join a class",
    "classroom.join.manualLead": "Type the class code your teacher gave you.",
    "classroom.join.badLink": "The code in this link is incomplete. Compare it with the one your teacher gave you.",
    "classroom.join.lead": "You're invited to this class. Join to play the levels your teacher picked for it.",
    "classroom.join.privacy":
        "Your teacher will see your username and your progress on the class levels. Nothing else, and other students don't see you at all.",
    "classroom.join.register": "Create account & join",
    "classroom.join.signIn": "Sign in & join",
    "classroom.join.accountNote":
        "Accounts are free and need no email. You'll join the class the moment you're signed in.",
    "classroom.join.joinClass": "Join class",
    "classroom.join.asUser": "You'll join as {name}.",
    "classroom.join.notYou": "Not you?",
    "classroom.join.closedNotice":
        "This class isn't taking new students right now. Already in it? You can still open it here.",
    "classroom.join.openClass": "Open class",
    "classroom.join.signInOpen": "Sign in & open",
    "classroom.join.signedInAs": "Signed in as {name}.",
    "classroom.join.notMember":
        "This account isn't in the class, and the class isn't taking new students. Ask your teacher to open it.",
    "classroom.join.teacherTitle": "Teacher accounts can't join classes",
    "classroom.join.teacherBody":
        "You're signed in with a teacher account. To join as a learner, sign in with a learner account, or switch this account's role in your account settings.",
    "classroom.join.accountSettings": "Account settings",
    "classroom.join.toClasses": "Your classes",
    "classroom.join.unknownTitle": "No class with this code",

    // The class page
    "classroom.class.back": "All classes",
    "classroom.class.teacher": "Teacher: {name}",
    "classroom.class.noteFrom": "Note from {name}",
    "classroom.class.progress.one": "{done} of {count} level done",
    "classroom.class.progress.other": "{done} of {count} levels done",
    "classroom.class.continue": "Continue: {level}",
    "classroom.class.pending": "Your teacher sees new progress once it has synced.",
    "classroom.class.emptyTitle": "No levels yet",
    "classroom.class.emptyBody": "Your teacher hasn't added levels to this class yet. They'll show up here.",
    "classroom.class.levelsTitle": "Levels",
    "classroom.class.sequentialHint": "In order: each level opens once the one before it is done.",
    "classroom.class.graphHidden":
        "Your teacher has turned off the commit graph for this class, so you'll work in the terminal only.",
    "classroom.class.graphViewOnly":
        "Your teacher has set the graph to view-only for this class: it shows what happens, but you can't run commands from it.",
    "classroom.class.visualOff":
        "Your teacher has turned off Visual mode for this class, so you'll play its levels in the terminal.",

    // Level states on the class page, read out after the level's name
    "classroom.rail.done": "done, {stars} of 3 stars",
    "classroom.rail.next": "next up",
    "classroom.rail.open": "open",
    "classroom.rail.locked": "locked until the level before it is done",

    // Every class level cleared
    "classroom.complete.title": "Class complete",
    "classroom.complete.body.one": "You cleared the one level in {class}. Nicely done.",
    "classroom.complete.body.other": "You cleared all {count} levels in {class}. Nicely done.",
    "classroom.complete.stars": "{stars} of {max} stars",

    // Leaving a class
    "classroom.leave.label": "Leave this class",
    "classroom.leave.action": "Leave class",
    "classroom.leave.title": "Leave “{class}”?",
    "classroom.leave.body":
        "Your teacher won't see your progress anymore. The progress itself stays yours, and the class code lets you back in any time.",
    "classroom.leave.confirm": "Leave",
    "classroom.leave.stay": "Stay",

    // A teacher previewing their own class
    "classroom.preview.banner": "Student preview: your class as students see it, with your own progress.",
    "classroom.preview.back": "Back to the teacher view",
    "classroom.preview.chip": "Preview",

    // Missing class, signed out
    "classroom.missing.title": "Class not found",
    "classroom.missing.body":
        "This class doesn't exist anymore, or your account isn't part of it. If you have a code, you can join from the classroom.",
    "classroom.missing.back": "To the classroom",
    "classroom.signedOut.title": "Sign in to see this class",
    "classroom.signedOut.body":
        "Classes belong to accounts. Sign in with the account you joined with, or the one you teach with.",

    // The class strip above a level
    "classroom.banner.label": "Class",
    "classroom.banner.position": "Level {index} of {total}",
    "classroom.banner.back": "Back to class",
    "classroom.banner.dismiss": "Continue without the class",

    // Deadlines
    "classroom.due.upcoming": "Due {date}",
    "classroom.due.soon": "Due {when}",
    "classroom.due.overdue": "Was due {date}",

    // Role in the account settings
    "classroom.role.title": "Role",
    "classroom.role.switchToTeacher": "Switch to teacher",
    "classroom.role.switchToStudent": "Switch to learner",
    "classroom.role.confirmTeacher":
        "As a teacher you can create classes and follow your students' progress. You can't join classes yourself then. You can switch back any time.",
    "classroom.role.confirmStudent": "As a learner you can join classes with a code. You can switch back any time.",
    "classroom.role.confirmAction": "Yes, switch",
    "classroom.role.switched": "Role changed: {role}.",
    "classroom.role.openClasses": "Go to your classes",
};

export default classroom;
