/**
 * SQL Mastery's own strings around the optional account: the navbar button. The account dialog
 * brings its own strings (packages/account/src/strings.ts).
 */

const en = {
    "account.nav.signIn": "Sign in",
    "account.nav.signInHint": "Sign in to save your progress to an account",
    "account.nav.account": "Account: {username}",
    "account.nav.saved": "Saved",
    "account.nav.status.idle": "Not signed in",
    "account.nav.status.synced": "Progress saved to your account",
    "account.nav.status.syncing": "Saving to your account",
    "account.nav.status.offline": "Offline, your progress will be saved later",
    "account.nav.status.paused": "Saving is paused",
} as const;

const de: Record<keyof typeof en, string> = {
    "account.nav.signIn": "Anmelden",
    "account.nav.signInHint": "Melde dich an, um deinen Fortschritt in einem Konto zu speichern",
    "account.nav.account": "Konto: {username}",
    "account.nav.saved": "Gespeichert",
    "account.nav.status.idle": "Nicht angemeldet",
    "account.nav.status.synced": "Fortschritt im Konto gespeichert",
    "account.nav.status.syncing": "Wird im Konto gespeichert",
    "account.nav.status.offline": "Offline, dein Fortschritt wird später gespeichert",
    "account.nav.status.paused": "Speichern pausiert",
};

export const accountTranslations = { en, de };
