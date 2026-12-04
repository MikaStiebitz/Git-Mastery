/**
 * A class code waiting for its account.
 *
 * Someone who opens an invite link while signed out has to make an account (or sign in) before
 * they can join, and that happens in a dialog that knows nothing about classes. The code waits
 * here meanwhile, and the join page finishes the job the moment a session appears. sessionStorage
 * on purpose: it belongs to this tab's invite and should not resurface in tomorrow's visit.
 */

const PENDING_JOIN_KEY = "gm-pending-join";

export function rememberPendingJoin(code: string): void {
    try {
        sessionStorage.setItem(PENDING_JOIN_KEY, code);
    } catch {
        // Without storage the student simply presses "Join" once they are signed in.
    }
}

export function readPendingJoin(): string | null {
    try {
        return sessionStorage.getItem(PENDING_JOIN_KEY);
    } catch {
        return null;
    }
}

export function forgetPendingJoin(): void {
    try {
        sessionStorage.removeItem(PENDING_JOIN_KEY);
    } catch {
        // Nothing to forget if storage was never reachable.
    }
}

/**
 * The code inside whatever was pasted: a bare code, a code with a dash or spaces, or the whole
 * invite link (`…/classroom/join/?code=ABCDEFGH`). Not normalised; the caller does that.
 */
export function codeFromPaste(text: string): string {
    const match = /[?&]code=([^&#\s]*)/i.exec(text);
    if (!match) return text;
    try {
        return decodeURIComponent(match[1]!);
    } catch {
        return match[1]!;
    }
}
