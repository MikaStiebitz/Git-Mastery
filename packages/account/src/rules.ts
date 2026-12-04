/**
 * The account rules the Worker enforces, checked in the browser first so that a typo is pointed
 * out at once and in the person's language instead of after a round trip. The Worker stays the
 * judge: moderation, reserved names and the common-password list only run there.
 */

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 256;

export type UsernameProblem = "required" | "too_short" | "too_long" | "charset" | "needs_letter_or_digit";
export type PasswordProblem = "required" | "too_short" | "too_long";

/** The username's shape, in the order the Worker checks it. `null` means it may be sent. */
export function usernameProblem(raw: string): UsernameProblem | null {
    const name = raw.trim();
    if (name.length === 0) return "required";
    if (name.length < USERNAME_MIN_LENGTH) return "too_short";
    if (name.length > USERNAME_MAX_LENGTH) return "too_long";
    if (!/^[A-Za-z0-9_-]+$/.test(name)) return "charset";
    if (!/[A-Za-z0-9]/.test(name)) return "needs_letter_or_digit";
    return null;
}

/** A new password's length. Signing in only needs one at all; the Worker judges the rest. */
export function passwordProblem(password: string, mode: "new" | "current"): PasswordProblem | null {
    if (password.length === 0) return "required";
    if (mode === "current") return null;
    if (password.length < PASSWORD_MIN_LENGTH) return "too_short";
    if (password.length > PASSWORD_MAX_LENGTH) return "too_long";
    return null;
}
