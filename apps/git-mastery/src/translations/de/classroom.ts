/**
 * Klassenraum: Übersicht, Beitritt, die Klassenseite für Lernende, Rollen und Fehler.
 * Reine Lehrkraft-Ansichten stehen in `classroomTeacher.ts` (Schlüssel `classroom.teacher.*`).
 */
const classroom = {
    // Rollen, bei der Registrierung gewählt
    "classroom.role.label": "Wofür nutzt du Git Mastery?",
    "classroom.account.teacherTitle": "Dein Konto als Lehrkraft",
    "classroom.account.teacherDescription":
        "Kostenlos und ohne E-Mail. Damit stellst du Klassen zusammen und siehst, wie weit deine Lernenden gekommen sind.",
    "classroom.account.studentTitle": "Dein Konto für die Klasse",
    "classroom.account.studentDescription":
        "Kostenlos und ohne E-Mail. Alles, was du auf diesem Gerät schon gespielt hast, nimmst du mit.",
    "classroom.role.student": "Ich lerne",
    "classroom.role.studentHint": "Spiel Level und tritt mit einem Code der Klasse deiner Lehrkraft bei.",
    "classroom.role.teacher": "Ich unterrichte",
    "classroom.role.teacherHint":
        "Stell eine Klasse aus beliebigen Leveln zusammen und verfolge den Fortschritt aller.",
    "classroom.role.required": "Wähle aus, ob du lernst oder unterrichtest.",
    "classroom.role.nameStudent": "Lernkonto",
    "classroom.role.nameTeacher": "Lehrkraft-Konto",

    // Fehler der Klassenraum-API
    "classroom.error.not_teacher": "Nur Lehrkraft-Konten können Klassen anlegen und verwalten.",
    "classroom.error.not_student":
        "Lehrkraft-Konten können keiner Klasse beitreten. Stell deine Rolle zuerst in den Kontoeinstellungen auf „Ich lerne“ um.",
    "classroom.error.invalid_name": "Gib der Klasse einen Namen mit höchstens 60 Zeichen.",
    "classroom.error.invalid_note": "Die Notiz für die Klasse darf höchstens 500 Zeichen lang sein.",
    "classroom.error.invalid_due": "Dieses Abgabedatum ist kein gültiges Datum.",
    "classroom.error.unknown_level":
        "Eines der Level gibt es nicht mehr. Lade die Seite neu und versuch es noch einmal.",
    "classroom.error.too_many_levels": "Eine Klasse kann höchstens 120 Level enthalten.",
    "classroom.error.too_many_classes": "Du hast die maximale Anzahl an Klassen für ein Konto erreicht.",
    "classroom.error.class_not_found": "Zu diesem Code gibt es keine Klasse. Prüf ihn auf Tippfehler.",
    "classroom.error.class_closed":
        "Diese Klasse nimmt gerade niemanden auf. Bitte deine Lehrkraft, den Beitritt zu öffnen.",
    "classroom.error.class_full": "Diese Klasse ist voll.",
    "classroom.error.invalid_code": "Ein Klassencode hat 8 Buchstaben und Ziffern, zum Beispiel ABCD-EF23.",
    "classroom.error.member_not_found": "Diese Person ist nicht mehr in der Klasse.",
    "classroom.error.owns_classes": "Lösche zuerst deine Klassen, bevor du zu einem Lernkonto wechselst.",
    "classroom.error.member_of_classes": "Verlass zuerst deine Klassen, bevor du zu einem Lehrkraft-Konto wechselst.",
    "classroom.error.rate_limited": "Zu viele Versuche. Warte eine Minute und versuch es noch einmal.",
    "classroom.error.network_error":
        "Der Server ist nicht erreichbar. Prüf deine Verbindung und versuch es noch einmal.",
    "classroom.error.storage_quota_exhausted": "Speichern ist für heute pausiert. Versuch es später noch einmal.",
    "classroom.error.unauthorized": "Du bist abgemeldet. Melde dich wieder an, um weiterzumachen.",
    "classroom.error.accounts_disabled": "Klassenräume sind in dieser Version der Seite nicht verfügbar.",
    "classroom.error.unknown": "Da ist etwas schiefgelaufen. Versuch es noch einmal.",

    // Navigation
    "classroom.nav": "Klassenraum",

    // Allgemein
    "classroom.hub.title": "Klassenraum",
    "classroom.disabled": "Klassenräume brauchen Konten, und Konten gibt es in dieser Version der Seite nicht.",
    "classroom.loading": "Wird geladen…",
    "classroom.retry": "Noch einmal versuchen",
    "classroom.signIn": "Anmelden",
    "classroom.levelCount.one": "{count} Level",
    "classroom.levelCount.other": "{count} Level",

    // Übersicht
    "classroom.hub.leadSignedOut":
        "Unterrichte Git mit dem echten Spiel: Level auswählen, Code teilen und sehen, wie weit alle gekommen sind.",
    "classroom.hub.leadTeacher": "Deine Klassen und wie weit deine Lernenden darin gekommen sind.",
    "classroom.hub.leadStudent": "Deine Klassen. Mit einem neuen Code trittst du weiteren bei.",

    // Erklärung für Abgemeldete
    "classroom.intro.title": "So funktioniert eine Klasse",
    "classroom.intro.build": "Die Lehrkraft stellt die Klasse zusammen",
    "classroom.intro.buildHint":
        "Beliebige Level aus allen Stages, in der Reihenfolge, in der sie dran sind. Die Klasse bekommt ihren eigenen Beitrittscode.",
    "classroom.intro.join": "Lernende treten mit dem Code bei",
    "classroom.intro.joinHint":
        "Sie legen ein kostenloses Lernkonto an und tippen den Code ein oder öffnen den Einladungslink, der sie direkt in die Klasse bringt.",
    "classroom.intro.play": "Alle spielen, die Lehrkraft schaut mit",
    "classroom.intro.playHint":
        "Gespielt wird im echten Spiel. Die Lehrkraft sieht, wer welches Level geschafft hat, samt Sternen, sobald der Fortschritt synchronisiert ist.",
    "classroom.intro.teacherCta": "Lehrkraft-Konto erstellen",
    "classroom.intro.studentCta": "Ich habe einen Klassencode",
    "classroom.intro.free": "Konten sind kostenlos und brauchen keine E-Mail-Adresse. Schon ein Konto?",
    "classroom.intro.signIn": "Anmelden",

    // Übersicht für Lernende
    "classroom.student.firstTitle": "Tritt deiner Klasse bei",
    "classroom.student.firstLead":
        "Deine Lehrkraft hat einen Klassencode wie ABCD-EF23 oder einen Link, der dich direkt hinbringt. Tipp den Code hier ein.",
    "classroom.student.noClassYet": "Noch in keiner Klasse? Alle Level kannst du trotzdem spielen.",
    "classroom.student.playAnyway": "Zu den Leveln",
    "classroom.student.classesTitle": "Deine Klassen",
    "classroom.student.refresh": "Klassen neu laden",
    "classroom.student.joinAnother": "Einer weiteren Klasse beitreten",
    "classroom.student.joinAnotherHint": "Neuen Code von einer Lehrkraft bekommen? Tipp ihn hier ein.",
    "classroom.student.limit":
        "Ein Konto kann in höchstens {max} Klassen sein. Verlass eine, um einer neuen beizutreten.",
    "classroom.student.done": "Alles geschafft",
    "classroom.student.next": "Als Nächstes:",
    "classroom.student.continue": "Weiter",
    "classroom.student.continueIn": "Weiter in {class}",
    "classroom.student.progressLabel": "Fortschritt in {class}",

    // Das Feld für den Klassencode
    "classroom.join.codeLabel": "Klassencode",
    "classroom.join.codeHint": "8 Buchstaben und Ziffern. Großbuchstaben und Bindestrich kommen von selbst.",
    "classroom.join.lookalike":
        "Klassencodes enthalten nie I, L, O, 0 oder 1. Prüf, ob sich ein ähnlich aussehendes Zeichen eingeschlichen hat.",
    "classroom.join.action": "Beitreten",
    "classroom.join.joining": "Beitritt läuft…",
    "classroom.join.joined": "Beigetreten",
    "classroom.join.findClass": "Klasse suchen",

    // Die Einladungsseite
    "classroom.join.title": "Einer Klasse beitreten",
    "classroom.join.manualLead": "Tipp den Klassencode ein, den du von deiner Lehrkraft bekommen hast.",
    "classroom.join.badLink":
        "Der Code in diesem Link ist unvollständig. Vergleich ihn mit dem Code von deiner Lehrkraft.",
    "classroom.join.lead":
        "Du bist in diese Klasse eingeladen. Tritt bei und spiel die Level, die deine Lehrkraft dafür ausgesucht hat.",
    "classroom.join.privacy":
        "Deine Lehrkraft sieht deinen Benutzernamen und deinen Fortschritt in den Leveln der Klasse. Sonst nichts, und andere Lernende sehen dich überhaupt nicht.",
    "classroom.join.register": "Konto erstellen & beitreten",
    "classroom.join.signIn": "Anmelden & beitreten",
    "classroom.join.accountNote":
        "Konten sind kostenlos und brauchen keine E-Mail-Adresse. Sobald du angemeldet bist, trittst du der Klasse bei.",
    "classroom.join.joinClass": "Der Klasse beitreten",
    "classroom.join.asUser": "Du trittst als {name} bei.",
    "classroom.join.notYou": "Nicht du?",
    "classroom.join.closedNotice":
        "Diese Klasse nimmt gerade niemanden neu auf. Bist du schon drin, kannst du sie hier trotzdem öffnen.",
    "classroom.join.openClass": "Klasse öffnen",
    "classroom.join.signInOpen": "Anmelden & öffnen",
    "classroom.join.signedInAs": "Angemeldet als {name}.",
    "classroom.join.notMember":
        "Mit diesem Konto bist du nicht in der Klasse, und sie nimmt gerade niemanden neu auf. Bitte deine Lehrkraft, den Beitritt zu öffnen.",
    "classroom.join.teacherTitle": "Lehrkraft-Konten können keiner Klasse beitreten",
    "classroom.join.teacherBody":
        "Du bist mit einem Lehrkraft-Konto angemeldet. Um einer Klasse beizutreten, melde dich mit einem Lernkonto an oder stell dieses Konto in den Kontoeinstellungen auf „Ich lerne“ um.",
    "classroom.join.accountSettings": "Kontoeinstellungen",
    "classroom.join.toClasses": "Zu deinen Klassen",
    "classroom.join.unknownTitle": "Keine Klasse mit diesem Code",

    // Die Klassenseite
    "classroom.class.back": "Alle Klassen",
    "classroom.class.teacher": "Lehrkraft: {name}",
    "classroom.class.noteFrom": "Notiz von {name}",
    "classroom.class.progress.one": "{done} von {count} Level geschafft",
    "classroom.class.progress.other": "{done} von {count} Leveln geschafft",
    "classroom.class.continue": "Weiter: {level}",
    "classroom.class.pending": "Deine Lehrkraft sieht neuen Fortschritt, sobald er synchronisiert ist.",
    "classroom.class.emptyTitle": "Noch keine Level",
    "classroom.class.emptyBody":
        "Deine Lehrkraft hat dieser Klasse noch keine Level hinzugefügt. Sobald es welche gibt, stehen sie hier.",
    "classroom.class.levelsTitle": "Level",
    "classroom.class.sequentialHint": "Der Reihe nach: Jedes Level öffnet sich, sobald das davor geschafft ist.",
    "classroom.class.graphHidden":
        "Deine Lehrkraft hat den Commit-Graphen für diese Klasse ausgeblendet. Du arbeitest also nur im Terminal.",
    "classroom.class.graphViewOnly":
        "Deine Lehrkraft hat den Graphen für diese Klasse auf „nur ansehen“ gestellt: Er zeigt dir, was passiert, aber Befehle kannst du darüber nicht ausführen.",
    "classroom.class.visualOff":
        "Deine Lehrkraft hat den visuellen Modus für diese Klasse ausgeschaltet. Du spielst die Level also im Terminal.",

    // Zustände der Level auf der Klassenseite, nach dem Levelnamen vorgelesen
    "classroom.rail.done": "geschafft, {stars} von 3 Sternen",
    "classroom.rail.next": "als Nächstes dran",
    "classroom.rail.open": "offen",
    "classroom.rail.locked": "gesperrt, bis das Level davor geschafft ist",

    // Alle Level der Klasse geschafft
    "classroom.complete.title": "Klasse geschafft",
    "classroom.complete.body.one": "Du hast das einzige Level von {class} geschafft. Stark gemacht!",
    "classroom.complete.body.other": "Du hast alle {count} Level von {class} geschafft. Stark gemacht!",
    "classroom.complete.stars": "{stars} von {max} Sternen",

    // Eine Klasse verlassen
    "classroom.leave.label": "Diese Klasse verlassen",
    "classroom.leave.action": "Klasse verlassen",
    "classroom.leave.title": "„{class}“ verlassen?",
    "classroom.leave.body":
        "Deine Lehrkraft sieht deinen Fortschritt dann nicht mehr. Der Fortschritt selbst bleibt dir, und mit dem Klassencode kommst du jederzeit zurück.",
    "classroom.leave.confirm": "Verlassen",
    "classroom.leave.stay": "Bleiben",

    // Eine Lehrkraft schaut sich die eigene Klasse an
    "classroom.preview.banner":
        "Vorschau für Lernende: deine Klasse, wie Lernende sie sehen, mit deinem eigenen Fortschritt.",
    "classroom.preview.back": "Zurück zur Lehrkraft-Ansicht",
    "classroom.preview.chip": "Vorschau",

    // Klasse nicht gefunden, abgemeldet
    "classroom.missing.title": "Klasse nicht gefunden",
    "classroom.missing.body":
        "Diese Klasse gibt es nicht mehr, oder dein Konto gehört nicht dazu. Mit einem Code kannst du im Klassenraum beitreten.",
    "classroom.missing.back": "Zum Klassenraum",
    "classroom.signedOut.title": "Melde dich an, um diese Klasse zu sehen",
    "classroom.signedOut.body":
        "Klassen gehören zu Konten. Melde dich mit dem Konto an, mit dem du beigetreten bist oder unterrichtest.",

    // Der Klassenstreifen über einem Level
    "classroom.banner.label": "Klasse",
    "classroom.banner.position": "Level {index} von {total}",
    "classroom.banner.back": "Zur Klasse",
    "classroom.banner.dismiss": "Ohne die Klasse weiterspielen",

    // Abgabetermine
    "classroom.due.upcoming": "Fällig am {date}",
    "classroom.due.soon": "Fällig {when}",
    "classroom.due.overdue": "War fällig am {date}",

    // Rolle in den Kontoeinstellungen
    "classroom.role.title": "Kontoart",
    "classroom.role.switchToTeacher": "Auf Lehrkraft-Konto umstellen",
    "classroom.role.switchToStudent": "Auf Lernkonto umstellen",
    "classroom.role.confirmTeacher":
        "Mit einem Lehrkraft-Konto kannst du Klassen anlegen und den Fortschritt deiner Lernenden verfolgen. Selbst beitreten kannst du dann keiner Klasse. Zurückwechseln geht jederzeit.",
    "classroom.role.confirmStudent":
        "Mit einem Lernkonto trittst du Klassen mit einem Code bei. Zurückwechseln geht jederzeit.",
    "classroom.role.confirmAction": "Ja, umstellen",
    "classroom.role.switched": "Kontoart geändert: {role}.",
    "classroom.role.openClasses": "Zu deinen Klassen",
};

export default classroom;
