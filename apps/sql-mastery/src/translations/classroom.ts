/**
 * UI strings of the classroom (/classroom/): teacher mode, classes, joining and the class banner.
 * en.ts and de.ts spread them in, so `TranslationKey` covers them like any other key. The words
 * follow Git Mastery's classroom (Klassenraum, Lernende, Lehrkraft-Konto), since it is one account.
 */

const en = {
    "classroom.nav": "Class",
    "classroom.tab": "classroom",
    "classroom.sheet.classes": "classes",
    "classroom.sheet.progress": "progress",
    "classroom.title": "Classroom",
    "classroom.lead.signedOut":
        "Teachers make a class and share its code. Students join with it, and the teacher sees how far everyone got in SQL Mastery. Both need a free account.",
    "classroom.lead.teacher": "Your classes in SQL Mastery. Open one to see how far each student got.",
    "classroom.lead.student":
        "Join your class with the code from your teacher. Your teacher then sees which SQL Mastery levels you finished, and nothing else.",
    "classroom.signIn": "Sign in",
    "classroom.register": "Create an account",
    "classroom.haveCode": "I have a class code",
    "classroom.unavailable":
        "Classes need an account, and accounts are not switched on in this version of SQL Mastery.",
    "classroom.home": "Back home",
    "classroom.loading": "Loading …",
    "classroom.retry": "Try again",
    "classroom.oneAccount": "One account for SQL Mastery and Git Mastery: the same username and password work in both.",

    "classroom.role.title": "Account type",
    "classroom.role.student": "Learner account",
    "classroom.role.teacher": "Teacher account",
    "classroom.role.studentText":
        "Do you teach? With a teacher account you make classes and see your students' progress. Your own progress stays as it is.",
    "classroom.role.teacherText":
        "You can make classes. The account type counts in Git Mastery too, because it is the same account.",
    "classroom.role.toTeacher": "Switch to teacher account",
    "classroom.role.toStudent": "Switch to learner account",
    "classroom.role.switching": "Switching …",
    "classroom.role.switched": "Account type changed: {role}.",

    "classroom.teacher.classes": "Your classes",
    "classroom.teacher.count": "{count} classes",
    "classroom.teacher.countOne": "1 class",
    "classroom.teacher.colName": "Class",
    "classroom.teacher.colCode": "Code",
    "classroom.teacher.colMembers": "Learners",
    "classroom.teacher.colJoin": "Joining",
    "classroom.teacher.open": "open",
    "classroom.teacher.closed": "closed",
    "classroom.teacher.empty": "No classes yet. A class needs only a name; you get a code to share right away.",
    "classroom.teacher.new": "New class",

    "classroom.create.title": "New class",
    "classroom.create.name": "Name of the class",
    "classroom.create.nameHint": "For example “9a SQL” or “Computer club”. Your students see it.",
    "classroom.create.note": "Note for the class (optional)",
    "classroom.create.noteHint": "Shown to your students on their class page, e.g. what to finish by when.",
    "classroom.create.submit": "Create class",
    "classroom.create.busy": "Creating …",
    "classroom.create.cancel": "Cancel",
    "classroom.create.nameMissing": "Give the class a name.",
    "classroom.create.tooLong": "{count} of {max} characters",

    "classroom.student.join": "Join a class",
    "classroom.student.classes": "Your classes",
    "classroom.student.empty": "You are not in a class yet.",
    "classroom.student.with": "with {teacher}",
    "classroom.student.progress": "{done} of {total} levels",

    "classroom.code.label": "Class code",
    "classroom.code.hint": "8 letters and digits. Dashes, spaces and small letters don't matter.",
    "classroom.code.incomplete": "A class code has 8 letters and digits. This one has {count}.",
    "classroom.code.invalid": "That can't be a class code: it has letters that codes never use (I, L, O, 0, 1).",
    "classroom.code.find": "Find class",

    "classroom.join.title": "Join a class",
    "classroom.join.manualLead": "Type in the class code you got from your teacher.",
    "classroom.join.badLink": "This link doesn't hold a complete class code. Type it in instead:",
    "classroom.join.teacher": "Teacher: {teacher}",
    "classroom.join.levels": "{count} levels",
    "classroom.join.closed": "This class isn't taking new learners right now. Ask your teacher to open it.",
    "classroom.join.closedMember":
        "This class isn't taking new learners right now. If you're already in it, you can still open it here.",
    "classroom.join.signedOutClosed": "Already in this class? Sign in to open it.",
    "classroom.join.openClass": "Open class",
    "classroom.join.signedOut":
        "Sign in or create a free account to join. Your teacher then sees which levels you finished in this class.",
    "classroom.join.as": "You join as {username}.",
    "classroom.join.signedInAs": "Signed in as {username}.",
    "classroom.join.action": "Join class",
    "classroom.join.busy": "Joining …",
    "classroom.join.teacherTitle": "Teacher accounts can't join classes",
    "classroom.join.teacherText":
        "You're signed in with a teacher account. To join as a learner, switch to a learner account on the Classroom page.",
    "classroom.join.toClassroom": "To the Classroom page",
    "classroom.join.notFoundTitle": "No class with this code",
    "classroom.join.notFoundText": "Check the code for typos, or ask your teacher for a new one.",
    "classroom.join.otherCode": "Try another code",
    "classroom.join.wrongAppTitle": "This class is in Git Mastery",
    "classroom.join.wrongAppText":
        "Your teacher made this class in Git Mastery, the sister game for Git. Join it there: your account works in both.",
    "classroom.join.wrongAppOther": "This class belongs to another Mastery game.",
    "classroom.join.openGit": "Join in Git Mastery",

    "classroom.class.back": "All classes",
    "classroom.class.notFound": "This class doesn't exist anymore, or it isn't yours.",
    "classroom.class.signedOut": "Sign in to see this class.",

    "classroom.invite.title": "Invite your learners",
    "classroom.invite.text":
        "Learners open the link, or go to Class in SQL Mastery and type in the code. They need a free account.",
    "classroom.invite.code": "Code",
    "classroom.invite.copyCode": "Copy code",
    "classroom.invite.copyLink": "Copy link",
    "classroom.invite.copied": "Copied",
    "classroom.invite.copyFailed": "Select it and copy it by hand",
    "classroom.invite.newCode": "New code",
    "classroom.invite.newCodeTitle": "Make a new code?",
    "classroom.invite.newCodeText":
        "The current code and link stop working at once. Learners already in the class stay in it.",
    "classroom.invite.newCodeConfirm": "Make a new code",
    "classroom.invite.joinOpen": "New learners can join",
    "classroom.invite.joinClosedHint": "Joining is closed: nobody new can join, not even with the code.",

    "classroom.roster.tab": "learners",
    "classroom.roster.title": "Progress",
    "classroom.roster.count": "{count} learners",
    "classroom.roster.countOne": "1 learner",
    "classroom.roster.courses": "Course",
    "classroom.roster.colName": "Name",
    "classroom.roster.colDone": "Done",
    "classroom.roster.colStars": "Stars",
    "classroom.roster.colNow": "Now at",
    "classroom.roster.colActive": "Last active",
    "classroom.roster.colLevels": "Levels",
    "classroom.roster.never": "not yet",
    "classroom.roster.elsewhere": "elsewhere",
    "classroom.roster.empty":
        "Nobody has joined yet. Share the code above: learners show up here as soon as they join.",
    "classroom.roster.levelCell": "Level {number}, {title}: {state}",
    "classroom.roster.starsState": "{count} of 3 stars",
    "classroom.roster.notDone": "not done",
    "classroom.roster.legend":
        "1–3: stars in that level. Dot: not done yet. Amber cell: where the learner is now. The column numbers open the levels.",
    "classroom.roster.refresh": "Refresh",
    "classroom.roster.updated": "As of {time}",
    "classroom.roster.remove": "Remove {username}",
    "classroom.roster.removeTitle": "Remove {username} from the class?",
    "classroom.roster.removeText":
        "{username} can join again with the code while joining is open. Their progress stays in their own account.",
    "classroom.roster.removeConfirm": "Remove",

    "classroom.settings.title": "Class settings",
    "classroom.settings.save": "Save",
    "classroom.settings.saving": "Saving …",
    "classroom.settings.saved": "Saved.",
    "classroom.settings.delete": "Delete class",
    "classroom.settings.deleteTitle": "Delete “{name}”?",
    "classroom.settings.deleteText":
        "All learners are taken out of the class. Their own progress stays in their accounts. This can't be undone.",
    "classroom.settings.deleteConfirm": "Delete class",
    "classroom.cancel": "Cancel",

    "classroom.mine.title": "Your class",
    "classroom.mine.note": "Note from {teacher}",
    "classroom.mine.progress": "Your progress",
    "classroom.mine.continue": "Continue: {level}",
    "classroom.mine.allDone": "You finished every level of this class.",
    "classroom.mine.privacy": "{teacher} sees which levels you finished and how many stars you got, and nothing else.",
    "classroom.mine.leave": "Leave class",
    "classroom.mine.leaveTitle": "Leave “{name}”?",
    "classroom.mine.leaveText":
        "Your teacher no longer sees your progress. Your progress stays yours, and you can join again with the code.",
    "classroom.mine.leaveConfirm": "Leave class",

    "classroom.banner.label": "Your class",
    "classroom.banner.progress": "{done} of {total} done",
    "classroom.banner.open": "Open class",
    "classroom.banner.hide": "Hide the class bar",

    "classroom.error.network_error": "The server can't be reached. Check your connection and try again.",
    "classroom.error.rate_limited": "That was a lot at once. Wait a moment and try again.",
    "classroom.error.storage_quota_exhausted": "The server has reached its limit for today. Please try again tomorrow.",
    "classroom.error.server_outdated": "Classes for SQL Mastery are not switched on on the server yet.",
    "classroom.error.unauthorized": "You were signed out. Please sign in again.",
    "classroom.error.not_teacher": "Only a teacher account can make classes.",
    "classroom.error.not_student": "Teacher accounts can't join classes.",
    "classroom.error.class_not_found": "No class has this code. Check it for typos, or ask your teacher.",
    "classroom.error.class_closed": "This class isn't taking new learners right now.",
    "classroom.error.closed_not_member":
        "This account isn't in the class, and the class isn't taking new learners right now. Ask your teacher to open it.",
    "classroom.error.class_full": "This class is full.",
    "classroom.error.too_many_classes": "This account has reached the maximum number of classes.",
    "classroom.error.invalid_code": "That isn't a class code. It has 8 letters and digits.",
    "classroom.error.invalid_name": "The name needs 1 to 60 characters.",
    "classroom.error.invalid_note": "The note can have at most 500 characters.",
    "classroom.error.owns_classes":
        "You still have classes, here or in Git Mastery. Delete them first, then switch to a learner account.",
    "classroom.error.member_of_classes":
        "You're still in a class, here or in Git Mastery. Leave it first, then switch to a teacher account.",
    "classroom.error.member_not_found": "This learner isn't in the class anymore.",
    "classroom.error.unknown": "Something went wrong. Please try again.",
} as const;

const de: Record<keyof typeof en, string> = {
    "classroom.nav": "Klasse",
    "classroom.tab": "klassenraum",
    "classroom.sheet.classes": "klassen",
    "classroom.sheet.progress": "fortschritt",
    "classroom.title": "Klassenraum",
    "classroom.lead.signedOut":
        "Lehrkräfte legen eine Klasse an und teilen ihren Code. Lernende treten damit bei, und die Lehrkraft sieht, wie weit alle in SQL Mastery gekommen sind. Beide brauchen dafür ein kostenloses Konto.",
    "classroom.lead.teacher": "Deine Klassen in SQL Mastery. Öffne eine, um zu sehen, wie weit deine Lernenden sind.",
    "classroom.lead.student":
        "Tritt deiner Klasse mit dem Code deiner Lehrkraft bei. Deine Lehrkraft sieht dann, welche Level in SQL Mastery du geschafft hast, und sonst nichts.",
    "classroom.signIn": "Anmelden",
    "classroom.register": "Konto erstellen",
    "classroom.haveCode": "Ich habe einen Klassencode",
    "classroom.unavailable":
        "Klassen brauchen ein Konto, und Konten sind in dieser Version von SQL Mastery nicht eingeschaltet.",
    "classroom.home": "Zur Startseite",
    "classroom.loading": "Wird geladen …",
    "classroom.retry": "Nochmal versuchen",
    "classroom.oneAccount": "Ein Konto für SQL Mastery und Git Mastery: Benutzername und Passwort gelten in beiden.",

    "classroom.role.title": "Kontoart",
    "classroom.role.student": "Lernkonto",
    "classroom.role.teacher": "Lehrkraft-Konto",
    "classroom.role.studentText":
        "Du unterrichtest? Mit einem Lehrkraft-Konto legst du Klassen an und siehst den Fortschritt deiner Lernenden. Dein eigener Fortschritt bleibt, wie er ist.",
    "classroom.role.teacherText":
        "Du kannst Klassen anlegen. Die Kontoart gilt auch in Git Mastery, denn es ist dasselbe Konto.",
    "classroom.role.toTeacher": "Auf Lehrkraft-Konto umstellen",
    "classroom.role.toStudent": "Auf Lernkonto umstellen",
    "classroom.role.switching": "Wird umgestellt …",
    "classroom.role.switched": "Kontoart geändert: {role}.",

    "classroom.teacher.classes": "Deine Klassen",
    "classroom.teacher.count": "{count} Klassen",
    "classroom.teacher.countOne": "1 Klasse",
    "classroom.teacher.colName": "Klasse",
    "classroom.teacher.colCode": "Code",
    "classroom.teacher.colMembers": "Lernende",
    "classroom.teacher.colJoin": "Beitritt",
    "classroom.teacher.open": "offen",
    "classroom.teacher.closed": "geschlossen",
    "classroom.teacher.empty":
        "Noch keine Klassen. Eine Klasse braucht nur einen Namen; den Code zum Teilen bekommst du sofort.",
    "classroom.teacher.new": "Neue Klasse",

    "classroom.create.title": "Neue Klasse",
    "classroom.create.name": "Name der Klasse",
    "classroom.create.nameHint": "Zum Beispiel „9a SQL“ oder „Informatik-AG“. Deine Lernenden sehen ihn.",
    "classroom.create.note": "Notiz für die Klasse (freiwillig)",
    "classroom.create.noteHint":
        "Steht für deine Lernenden auf ihrer Klassenseite, z. B. was bis wann fertig sein soll.",
    "classroom.create.submit": "Klasse anlegen",
    "classroom.create.busy": "Wird angelegt …",
    "classroom.create.cancel": "Abbrechen",
    "classroom.create.nameMissing": "Gib der Klasse einen Namen.",
    "classroom.create.tooLong": "{count} von {max} Zeichen",

    "classroom.student.join": "Einer Klasse beitreten",
    "classroom.student.classes": "Deine Klassen",
    "classroom.student.empty": "Du bist noch in keiner Klasse.",
    "classroom.student.with": "bei {teacher}",
    "classroom.student.progress": "{done} von {total} Leveln",

    "classroom.code.label": "Klassencode",
    "classroom.code.hint": "8 Buchstaben und Ziffern. Bindestriche, Leerzeichen und Kleinbuchstaben sind egal.",
    "classroom.code.incomplete": "Ein Klassencode hat 8 Buchstaben und Ziffern. Dieser hat {count}.",
    "classroom.code.invalid":
        "Das kann kein Klassencode sein: Er enthält Zeichen, die Codes nie verwenden (I, L, O, 0, 1).",
    "classroom.code.find": "Klasse suchen",

    "classroom.join.title": "Einer Klasse beitreten",
    "classroom.join.manualLead": "Tipp den Klassencode ein, den du von deiner Lehrkraft bekommen hast.",
    "classroom.join.badLink": "In diesem Link steckt kein vollständiger Klassencode. Tipp ihn stattdessen ein:",
    "classroom.join.teacher": "Lehrkraft: {teacher}",
    "classroom.join.levels": "{count} Level",
    "classroom.join.closed":
        "Diese Klasse nimmt gerade keine neuen Lernenden auf. Bitte deine Lehrkraft, den Beitritt zu öffnen.",
    "classroom.join.closedMember":
        "Diese Klasse nimmt gerade niemanden neu auf. Bist du schon drin, kannst du sie hier trotzdem öffnen.",
    "classroom.join.signedOutClosed": "Schon in dieser Klasse? Melde dich an, um sie zu öffnen.",
    "classroom.join.openClass": "Klasse öffnen",
    "classroom.join.signedOut":
        "Melde dich an oder erstelle ein kostenloses Konto, um beizutreten. Deine Lehrkraft sieht dann, welche Level du in dieser Klasse geschafft hast.",
    "classroom.join.as": "Du trittst als {username} bei.",
    "classroom.join.signedInAs": "Angemeldet als {username}.",
    "classroom.join.action": "Klasse beitreten",
    "classroom.join.busy": "Beitritt läuft …",
    "classroom.join.teacherTitle": "Lehrkraft-Konten können keiner Klasse beitreten",
    "classroom.join.teacherText":
        "Du bist mit einem Lehrkraft-Konto angemeldet. Um als Lernende:r beizutreten, stell im Klassenraum auf ein Lernkonto um.",
    "classroom.join.toClassroom": "Zum Klassenraum",
    "classroom.join.notFoundTitle": "Keine Klasse mit diesem Code",
    "classroom.join.notFoundText": "Prüf den Code auf Tippfehler oder frag deine Lehrkraft nach einem neuen.",
    "classroom.join.otherCode": "Anderen Code eingeben",
    "classroom.join.wrongAppTitle": "Diese Klasse ist in Git Mastery",
    "classroom.join.wrongAppText":
        "Deine Lehrkraft hat diese Klasse in Git Mastery angelegt, dem Schwesterspiel für Git. Tritt ihr dort bei: Dein Konto gilt in beiden.",
    "classroom.join.wrongAppOther": "Diese Klasse gehört zu einem anderen Mastery-Spiel.",
    "classroom.join.openGit": "In Git Mastery beitreten",

    "classroom.class.back": "Alle Klassen",
    "classroom.class.notFound": "Diese Klasse gibt es nicht mehr, oder sie gehört dir nicht.",
    "classroom.class.signedOut": "Melde dich an, um diese Klasse zu sehen.",

    "classroom.invite.title": "Lade deine Lernenden ein",
    "classroom.invite.text":
        "Lernende öffnen den Link oder tippen den Code in SQL Mastery unter „Klasse“ ein. Sie brauchen ein kostenloses Konto.",
    "classroom.invite.code": "Code",
    "classroom.invite.copyCode": "Code kopieren",
    "classroom.invite.copyLink": "Link kopieren",
    "classroom.invite.copied": "Kopiert",
    "classroom.invite.copyFailed": "Markier ihn und kopier ihn von Hand",
    "classroom.invite.newCode": "Neuer Code",
    "classroom.invite.newCodeTitle": "Neuen Code erstellen?",
    "classroom.invite.newCodeText":
        "Der jetzige Code und Link funktionieren sofort nicht mehr. Wer schon in der Klasse ist, bleibt drin.",
    "classroom.invite.newCodeConfirm": "Neuen Code erstellen",
    "classroom.invite.joinOpen": "Neue Lernende können beitreten",
    "classroom.invite.joinClosedHint": "Beitritt geschlossen: Niemand Neues kann beitreten, auch nicht mit dem Code.",

    "classroom.roster.tab": "lernende",
    "classroom.roster.title": "Fortschritt",
    "classroom.roster.count": "{count} Lernende",
    "classroom.roster.countOne": "1 Lernende:r",
    "classroom.roster.courses": "Kurs",
    "classroom.roster.colName": "Name",
    "classroom.roster.colDone": "Geschafft",
    "classroom.roster.colStars": "Sterne",
    "classroom.roster.colNow": "Gerade bei",
    "classroom.roster.colActive": "Zuletzt aktiv",
    "classroom.roster.colLevels": "Level",
    "classroom.roster.never": "noch nicht",
    "classroom.roster.elsewhere": "woanders",
    "classroom.roster.empty":
        "Noch ist niemand beigetreten. Teil den Code oben: Lernende erscheinen hier, sobald sie beitreten.",
    "classroom.roster.levelCell": "Level {number}, {title}: {state}",
    "classroom.roster.starsState": "{count} von 3 Sternen",
    "classroom.roster.notDone": "nicht geschafft",
    "classroom.roster.legend":
        "1–3: Sterne in diesem Level. Punkt: noch nicht geschafft. Gelb hinterlegt: Hier ist die Person gerade. Die Spaltennummern öffnen die Level.",
    "classroom.roster.refresh": "Aktualisieren",
    "classroom.roster.updated": "Stand: {time}",
    "classroom.roster.remove": "{username} entfernen",
    "classroom.roster.removeTitle": "{username} aus der Klasse entfernen?",
    "classroom.roster.removeText":
        "{username} kann mit dem Code wieder beitreten, solange der Beitritt offen ist. Der eigene Fortschritt bleibt im Konto.",
    "classroom.roster.removeConfirm": "Entfernen",

    "classroom.settings.title": "Einstellungen der Klasse",
    "classroom.settings.save": "Speichern",
    "classroom.settings.saving": "Wird gespeichert …",
    "classroom.settings.saved": "Gespeichert.",
    "classroom.settings.delete": "Klasse löschen",
    "classroom.settings.deleteTitle": "„{name}“ löschen?",
    "classroom.settings.deleteText":
        "Alle Lernenden werden aus der Klasse genommen. Ihr eigener Fortschritt bleibt in ihren Konten. Das lässt sich nicht rückgängig machen.",
    "classroom.settings.deleteConfirm": "Klasse löschen",
    "classroom.cancel": "Abbrechen",

    "classroom.mine.title": "Deine Klasse",
    "classroom.mine.note": "Notiz von {teacher}",
    "classroom.mine.progress": "Dein Fortschritt",
    "classroom.mine.continue": "Weiter: {level}",
    "classroom.mine.allDone": "Du hast alle Level dieser Klasse geschafft.",
    "classroom.mine.privacy": "{teacher} sieht, welche Level du geschafft hast und wie viele Sterne, und sonst nichts.",
    "classroom.mine.leave": "Klasse verlassen",
    "classroom.mine.leaveTitle": "„{name}“ verlassen?",
    "classroom.mine.leaveText":
        "Deine Lehrkraft sieht deinen Fortschritt dann nicht mehr. Er bleibt dir erhalten, und mit dem Code kannst du wieder beitreten.",
    "classroom.mine.leaveConfirm": "Klasse verlassen",

    "classroom.banner.label": "Deine Klasse",
    "classroom.banner.progress": "{done} von {total} geschafft",
    "classroom.banner.open": "Klasse öffnen",
    "classroom.banner.hide": "Klassenleiste ausblenden",

    "classroom.error.network_error": "Der Server ist nicht erreichbar. Prüf deine Verbindung und versuch es nochmal.",
    "classroom.error.rate_limited": "Das war viel auf einmal. Warte kurz und versuch es nochmal.",
    "classroom.error.storage_quota_exhausted":
        "Der Server hat sein Limit für heute erreicht. Bitte versuch es morgen nochmal.",
    "classroom.error.server_outdated": "Klassen für SQL Mastery sind auf dem Server noch nicht eingeschaltet.",
    "classroom.error.unauthorized": "Du wurdest abgemeldet. Bitte melde dich neu an.",
    "classroom.error.not_teacher": "Nur ein Lehrkraft-Konto kann Klassen anlegen.",
    "classroom.error.not_student": "Lehrkraft-Konten können keiner Klasse beitreten.",
    "classroom.error.class_not_found":
        "Keine Klasse hat diesen Code. Prüf ihn auf Tippfehler oder frag deine Lehrkraft.",
    "classroom.error.class_closed": "Diese Klasse nimmt gerade keine neuen Lernenden auf.",
    "classroom.error.closed_not_member":
        "Mit diesem Konto bist du nicht in der Klasse, und sie nimmt gerade niemanden neu auf. Bitte deine Lehrkraft, den Beitritt zu öffnen.",
    "classroom.error.class_full": "Diese Klasse ist voll.",
    "classroom.error.too_many_classes": "Dieses Konto hat die Höchstzahl an Klassen erreicht.",
    "classroom.error.invalid_code": "Das ist kein Klassencode. Er hat 8 Buchstaben und Ziffern.",
    "classroom.error.invalid_name": "Der Name braucht 1 bis 60 Zeichen.",
    "classroom.error.invalid_note": "Die Notiz darf höchstens 500 Zeichen haben.",
    "classroom.error.owns_classes":
        "Du hast noch Klassen, hier oder in Git Mastery. Lösch sie zuerst, dann kannst du auf ein Lernkonto umstellen.",
    "classroom.error.member_of_classes":
        "Du bist noch in einer Klasse, hier oder in Git Mastery. Verlass sie zuerst, dann kannst du auf ein Lehrkraft-Konto umstellen.",
    "classroom.error.member_not_found": "Diese Person ist nicht mehr in der Klasse.",
    "classroom.error.unknown": "Etwas ist schiefgelaufen. Bitte versuch es nochmal.",
};

export const classroomStrings = { en, de };

/** Every failure code the classroom has a sentence for; anything else reads as `unknown`. */
export type ClassroomErrorKey = Extract<keyof typeof en, `classroom.error.${string}`>;
