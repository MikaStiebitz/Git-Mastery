/**
 * Klassenraum: Übersicht, Beitritt, die Klassenseite für Lernende, Rollen und Fehler.
 * Reine Lehrkraft-Ansichten stehen in `classroomTeacher.ts` (Schlüssel `classroom.teacher.*`).
 */
const classroom = {
    // Rollen, bei der Registrierung gewählt
    "classroom.role.label": "Wofür nutzt du Git Mastery?",
    "classroom.role.student": "Ich lerne",
    "classroom.role.studentHint": "Spiel Level und tritt mit einem Code der Klasse deiner Lehrkraft bei.",
    "classroom.role.teacher": "Ich unterrichte",
    "classroom.role.teacherHint": "Stell eine Klasse aus beliebigen Leveln zusammen und verfolge den Fortschritt aller.",
    "classroom.role.required": "Wähle aus, ob du lernst oder unterrichtest.",
    "classroom.role.nameStudent": "Lernende:r",
    "classroom.role.nameTeacher": "Lehrkraft",

    // Fehler der Klassenraum-API
    "classroom.error.not_teacher": "Nur Lehrkraft-Konten können Klassen anlegen und verwalten.",
    "classroom.error.not_student": "Lehrkraft-Konten können keiner Klasse beitreten. Stell deine Rolle zuerst in den Kontoeinstellungen auf „Ich lerne“ um.",
    "classroom.error.invalid_name": "Gib der Klasse einen Namen mit höchstens 60 Zeichen.",
    "classroom.error.invalid_note": "Die Notiz für die Klasse darf höchstens 500 Zeichen lang sein.",
    "classroom.error.invalid_due": "Dieses Abgabedatum ist kein gültiges Datum.",
    "classroom.error.unknown_level": "Eines der Level gibt es nicht mehr. Lade die Seite neu und versuch es noch einmal.",
    "classroom.error.too_many_levels": "Eine Klasse kann höchstens 120 Level enthalten.",
    "classroom.error.too_many_classes": "Du hast die maximale Anzahl an Klassen für ein Konto erreicht.",
    "classroom.error.class_not_found": "Zu diesem Code gibt es keine Klasse. Prüf ihn auf Tippfehler.",
    "classroom.error.class_closed": "Diese Klasse nimmt gerade niemanden auf. Bitte deine Lehrkraft, den Beitritt zu öffnen.",
    "classroom.error.class_full": "Diese Klasse ist voll.",
    "classroom.error.invalid_code": "Ein Klassencode hat 8 Buchstaben und Ziffern, zum Beispiel ABCD-EF23.",
    "classroom.error.member_not_found": "Diese Person ist nicht mehr in der Klasse.",
    "classroom.error.owns_classes": "Lösche zuerst deine Klassen, bevor du zu einem Lernenden-Konto wechselst.",
    "classroom.error.rate_limited": "Zu viele Versuche. Warte eine Minute und versuch es noch einmal.",
    "classroom.error.network_error": "Der Server ist nicht erreichbar. Prüf deine Verbindung und versuch es noch einmal.",
    "classroom.error.storage_quota_exhausted": "Speichern ist für heute pausiert. Versuch es später noch einmal.",
    "classroom.error.unauthorized": "Du bist abgemeldet. Melde dich wieder an, um weiterzumachen.",
    "classroom.error.accounts_disabled": "Klassenräume sind in dieser Version der Seite nicht verfügbar.",
    "classroom.error.unknown": "Da ist etwas schiefgelaufen. Versuch es noch einmal.",
};

export default classroom;
