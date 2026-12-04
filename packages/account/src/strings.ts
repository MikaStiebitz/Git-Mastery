import { fillTemplate } from "@mastery/i18n/fillTemplate";

/**
 * The account dialog's own strings, in every language an app using it may need. An app passes its
 * active language; a language not listed here falls back to English, and an app can override any
 * string (or add a whole language) with `messages`.
 *
 * The wording follows Git Mastery's account dialog, so the two games describe the same account in
 * the same words. What differs is what differs in fact: the account is shared by every Mastery app,
 * progress is saved per app, and deleting the account deletes all of it.
 */

export const accountStringsEn = {
    title: "Save your progress",
    description:
        "An account is optional. Everything you play is already saved on this device. With an account you can pick it up on another device, and the same account works in every Mastery app.",
    tabsLabel: "Sign in or create an account",
    tabSignIn: "Sign in",
    tabRegister: "Create account",
    sharedAccountNote: "Already have a Git Mastery account? Sign in with it here.",
    username: "Username",
    usernameHint: "3 to 20 characters: letters, numbers, hyphens and underscores.",
    usernameChecking: "Checking the name…",
    usernameAvailable: "This name is available.",
    password: "Password",
    passwordHint: "At least 8 characters.",
    noRecoveryWarning:
        "There is no email and no password reset. If you forget your password, the account cannot be recovered, so pick something you will remember or write it down.",
    signInAction: "Sign in",
    registerAction: "Create account",
    continueWithout: "Keep playing without an account",
    close: "Close",

    manageTitle: "Your account",
    manageDescription: "Your {app} progress is saved to your account automatically while you play.",
    syncNow: "Sync now",
    signOut: "Sign out",
    signOutHint: "Signing out leaves your progress on this device untouched.",
    save: "Save",
    cancel: "Cancel",

    changeUsername: "Change username",
    usernameChanged: "Username changed.",
    changePassword: "Change password",
    newPassword: "New password",
    passwordChanged: "Password changed.",
    passwordChangeHint: "Changing your password signs you out on every other device.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    copyPassword: "Copy password",
    passwordCopied: "Password copied",

    dangerZone: "Careful from here",
    resetApp: "Reset {app} progress",
    resetAppHint: "Clears your {app} progress in your account and on this device. Your other Mastery apps keep theirs.",
    resetAppConfirm: "Reset all of your {app} progress? Every level starts again without stars. This cannot be undone.",
    resetAppAction: "Yes, reset",
    appReset: "{app} progress reset.",
    deleteAccount: "Delete account",
    deleteHint:
        "Deleting your account removes it from the server, together with the progress of every Mastery app saved to it. The progress on this device stays.",
    deleteWarningTitle: "This deletes your progress in every Mastery app.",
    deleteWarningBody:
        "Your account goes, and with it everything saved to it in Git Mastery, SQL Mastery and every other Mastery app. The progress on this device stays. This cannot be undone.",
    deletePasswordLabel: "Enter your password to confirm",
    deleteForever: "Delete permanently",
    deleted: "Account deleted.",

    "status.idle": "Not signed in",
    "status.syncing": "Saving to your account…",
    "status.synced": "Progress saved to your account",
    "status.offline": "Offline. Your progress will be saved when you are back online.",
    "status.paused": "Saving is paused. Try again later.",
    "status.pending": "{count} waiting",

    "error.invalid_credentials": "That username and password do not match.",
    "error.username_taken": "That username is already taken.",
    "error.weak_password": "Pick a longer or less common password (at least 8 characters).",
    "error.rate_limited": "Too many attempts. Wait a moment and try again.",
    "error.network_error": "Could not reach the server. Your progress is still saved on this device.",
    "error.storage_quota_exhausted": "Saving is paused for today. Your progress stays on this device.",
    "error.accounts_disabled": "Accounts are not available in this build.",
    "error.server_misconfigured": "The server is not set up correctly yet.",
    "error.unauthorized": "You are signed out. Sign in again to keep saving.",
    "error.unknown_app": "This app cannot save to accounts yet. Your progress is still saved on this device.",
    "error.unknown": "Something went wrong. Your progress is still saved on this device.",
    roleLabel: "What brings you here?",
    roleStudent: "I'm learning",
    roleStudentHint: "Play levels and join your teacher's class with a code.",
    roleTeacher: "I'm teaching",
    roleTeacherHint: "Build a class from any levels and follow every student's progress.",
    roleRequired: "Choose whether you are learning or teaching.",
    "error.username.required": "Enter a username.",
    "error.username.too_short": "That username is too short (at least 3 characters).",
    "error.username.too_long": "That username is too long (at most 20 characters).",
    "error.username.charset": "Use only letters, numbers, hyphens and underscores.",
    "error.username.inappropriate": "Please pick a different username.",
    "error.username.reserved": "That username is reserved.",
    "error.username.needs_letter_or_digit": "Usernames need at least one letter or number.",
    "error.password.required": "Enter your password.",
    "error.password.too_short": "Your password needs at least 8 characters.",
    "error.password.too_long": "That password is too long (at most 256 characters).",
} as const;

export type AccountStringKey = keyof typeof accountStringsEn;
export type AccountStrings = Readonly<Record<AccountStringKey, string>>;

export const accountStringsDe: AccountStrings = {
    title: "Speichere deinen Fortschritt",
    description:
        "Ein Konto ist freiwillig. Alles, was du spielst, ist schon auf diesem Gerät gespeichert. Mit einem Konto machst du auf einem anderen Gerät weiter, und dasselbe Konto gilt in allen Mastery-Apps.",
    tabsLabel: "Anmelden oder Konto erstellen",
    tabSignIn: "Anmelden",
    tabRegister: "Konto erstellen",
    sharedAccountNote: "Du hast schon ein Konto bei Git Mastery? Melde dich hier einfach damit an.",
    username: "Benutzername",
    usernameHint: "3 bis 20 Zeichen: Buchstaben, Zahlen, Binde- und Unterstriche.",
    usernameChecking: "Der Name wird geprüft…",
    usernameAvailable: "Dieser Name ist noch frei.",
    password: "Passwort",
    passwordHint: "Mindestens 8 Zeichen.",
    noRecoveryWarning:
        "Es gibt keine E-Mail-Adresse und kein Zurücksetzen des Passworts. Wenn du dein Passwort vergisst, lässt sich das Konto nicht wiederherstellen. Wähle also eines, das du dir merkst, oder schreib es dir auf.",
    signInAction: "Anmelden",
    registerAction: "Konto erstellen",
    continueWithout: "Ohne Konto weiterspielen",
    close: "Schließen",

    manageTitle: "Dein Konto",
    manageDescription: "Dein Fortschritt in {app} wird beim Spielen automatisch in deinem Konto gespeichert.",
    syncNow: "Jetzt synchronisieren",
    signOut: "Abmelden",
    signOutHint: "Beim Abmelden bleibt dein Fortschritt auf diesem Gerät erhalten.",
    save: "Speichern",
    cancel: "Abbrechen",

    changeUsername: "Benutzernamen ändern",
    usernameChanged: "Benutzername geändert.",
    changePassword: "Passwort ändern",
    newPassword: "Neues Passwort",
    passwordChanged: "Passwort geändert.",
    passwordChangeHint: "Wenn du dein Passwort änderst, wirst du auf allen anderen Geräten abgemeldet.",
    showPassword: "Passwort anzeigen",
    hidePassword: "Passwort verbergen",
    copyPassword: "Passwort kopieren",
    passwordCopied: "Passwort kopiert",

    dangerZone: "Ab hier bitte vorsichtig",
    resetApp: "Fortschritt in {app} zurücksetzen",
    resetAppHint:
        "Löscht deinen Fortschritt in {app} im Konto und auf diesem Gerät. Deine anderen Mastery-Apps behalten ihren.",
    resetAppConfirm:
        "Deinen gesamten Fortschritt in {app} zurücksetzen? Alle Level beginnen wieder ohne Sterne. Das lässt sich nicht rückgängig machen.",
    resetAppAction: "Ja, zurücksetzen",
    appReset: "Fortschritt in {app} zurückgesetzt.",
    deleteAccount: "Konto löschen",
    deleteHint:
        "Beim Löschen wird dein Konto vom Server entfernt, zusammen mit dem Fortschritt aller Mastery-Apps darin. Der Fortschritt auf diesem Gerät bleibt erhalten.",
    deleteWarningTitle: "Damit löschst du deinen Fortschritt in allen Mastery-Apps.",
    deleteWarningBody:
        "Dein Konto wird gelöscht und mit ihm alles, was darin gespeichert ist: in Git Mastery, in SQL Mastery und in jeder anderen Mastery-App. Der Fortschritt auf diesem Gerät bleibt erhalten. Das lässt sich nicht rückgängig machen.",
    deletePasswordLabel: "Gib zur Bestätigung dein Passwort ein",
    deleteForever: "Endgültig löschen",
    deleted: "Konto gelöscht.",

    "status.idle": "Nicht angemeldet",
    "status.syncing": "Wird im Konto gespeichert…",
    "status.synced": "Fortschritt im Konto gespeichert",
    "status.offline": "Offline. Dein Fortschritt wird gespeichert, sobald du wieder online bist.",
    "status.paused": "Speichern pausiert. Versuch es später nochmal.",
    "status.pending": "{count} ausstehend",

    "error.invalid_credentials": "Benutzername und Passwort passen nicht zusammen.",
    "error.username_taken": "Dieser Benutzername ist schon vergeben.",
    "error.weak_password": "Wähle ein längeres oder weniger verbreitetes Passwort (mindestens 8 Zeichen).",
    "error.rate_limited": "Zu viele Versuche. Warte einen Moment und versuch es nochmal.",
    "error.network_error":
        "Der Server war nicht erreichbar. Dein Fortschritt ist weiterhin auf diesem Gerät gespeichert.",
    "error.storage_quota_exhausted": "Das Speichern ist für heute pausiert. Dein Fortschritt bleibt auf diesem Gerät.",
    "error.accounts_disabled": "Konten sind in dieser Version nicht verfügbar.",
    "error.server_misconfigured": "Der Server ist noch nicht richtig eingerichtet.",
    "error.unauthorized": "Du bist abgemeldet. Melde dich wieder an, um weiter zu speichern.",
    "error.unknown_app":
        "Diese App kann noch nicht im Konto speichern. Dein Fortschritt ist weiterhin auf diesem Gerät gespeichert.",
    "error.unknown": "Da ist etwas schiefgelaufen. Dein Fortschritt ist weiterhin auf diesem Gerät gespeichert.",
    roleLabel: "Was führt dich her?",
    roleStudent: "Ich lerne",
    roleStudentHint: "Spiele Level und tritt der Klasse deiner Lehrkraft mit einem Code bei.",
    roleTeacher: "Ich unterrichte",
    roleTeacherHint: "Stelle aus beliebigen Levels eine Klasse zusammen und verfolge den Fortschritt aller Lernenden.",
    roleRequired: "Wähle, ob du lernst oder unterrichtest.",
    "error.username.required": "Gib einen Benutzernamen ein.",
    "error.username.too_short": "Dieser Benutzername ist zu kurz (mindestens 3 Zeichen).",
    "error.username.too_long": "Dieser Benutzername ist zu lang (höchstens 20 Zeichen).",
    "error.username.charset": "Verwende nur Buchstaben, Zahlen, Binde- und Unterstriche.",
    "error.username.inappropriate": "Bitte wähle einen anderen Benutzernamen.",
    "error.username.reserved": "Dieser Benutzername ist reserviert.",
    "error.username.needs_letter_or_digit": "Benutzernamen brauchen mindestens einen Buchstaben oder eine Zahl.",
    "error.password.required": "Gib dein Passwort ein.",
    "error.password.too_short": "Dein Passwort braucht mindestens 8 Zeichen.",
    "error.password.too_long": "Dieses Passwort ist zu lang (höchstens 256 Zeichen).",
};

export const accountStrings: Readonly<Record<string, AccountStrings>> = {
    en: accountStringsEn,
    de: accountStringsDe,
};

export type AccountTranslate = (key: AccountStringKey, values?: Readonly<Record<string, string | number>>) => string;

/**
 * A `t` for the account UI in one language. `messages` wins over the built-in strings, so an app
 * can adjust a sentence or supply a language this package does not have yet.
 */
export function createAccountTranslator(
    language: string,
    messages?: Partial<Record<AccountStringKey, string>>,
): AccountTranslate {
    const own = accountStrings[language];
    return (key, values) => {
        const template = messages?.[key] ?? own?.[key] ?? accountStringsEn[key];
        return values ? fillTemplate(template, values, language) : template;
    };
}

function isKey(key: string): key is AccountStringKey {
    return Object.hasOwn(accountStringsEn, key);
}

/** Turns an API error code (and the reason some carry) into something a person can act on. */
export function describeAccountError(t: AccountTranslate, code: string, reason?: string): string {
    if (code === "invalid_username" && reason) {
        const key = `error.username.${reason}`;
        if (isKey(key)) return t(key);
    }
    if (code === "invalid_username") return t("usernameHint");
    // A Worker without this app's routes answers a plain 404; it means the same to the person.
    if (code === "not_found") return t("error.unknown_app");
    const key = `error.${code}`;
    return isKey(key) ? t(key) : t("error.unknown");
}
