"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from "react";
import {
    AlertTriangle,
    Check,
    CloudOff,
    GraduationCap,
    Loader2,
    LogOut,
    Presentation,
    RefreshCw,
    RotateCcw,
    Trash2,
    UserRound,
} from "lucide-react";

import { Button } from "@mastery/ui/button";
import { cn } from "@mastery/ui/cn";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@mastery/ui/dialog";
import { Input } from "@mastery/ui/input";
import { Label } from "@mastery/ui/label";

import { useAccount } from "../AuthProvider";
import type { ApiResult, Role } from "../client";
import { passwordProblem, usernameProblem, USERNAME_MAX_LENGTH } from "../rules";
import { describeAccountError, type AccountTranslate } from "../strings";
import { PasswordInput } from "./PasswordInput";

/**
 * Signing in, registering, and managing the account, ported from Git Mastery's account dialog.
 *
 * The framing throughout is that this is optional. The game does not gate anything behind it, so
 * the dialog opens by saying what an account is for rather than asking to be let in, and the
 * "carry on without one" path is always one visible click away.
 */

/** Wait after the last keystroke before asking the server whether a name is free. */
export const USERNAME_CHECK_DEBOUNCE_MS = 500;

type Mode = "signIn" | "register";

/** An `aria-describedby` value from the ids that apply, or nothing when none do. */
function describedByIds(...ids: (string | false | null | undefined)[]): string | undefined {
    return ids.filter(Boolean).join(" ") || undefined;
}

function usePasswordLabels(t: AccountTranslate) {
    return useMemo(
        () => ({
            show: t("showPassword"),
            hide: t("hidePassword"),
            copy: t("copyPassword"),
            copied: t("passwordCopied"),
        }),
        [t],
    );
}

/** A field's message line: a hint, or the problem with what was typed, read out when it appears. */
function FieldMessage({ id, tone, children }: { id: string; tone: "hint" | "error" | "ok"; children: ReactNode }) {
    return (
        <p
            id={id}
            className={cn(
                "flex items-start gap-1.5 text-xs leading-relaxed",
                tone === "error" ? "text-gm-coral" : tone === "ok" ? "text-gm-lime" : "text-gm-ink-dim",
            )}>
            {tone === "error" && <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {tone === "ok" && <Check className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            <span>{children}</span>
        </p>
    );
}

type Availability =
    | { state: "idle" }
    | { state: "checking"; name: string }
    | { state: "available"; name: string }
    | { state: "unavailable"; name: string; message: string };

/**
 * Asks the server whether a name is free, once typing pauses. The endpoint shares the registration
 * rate limit, so it only runs for names that pass the local rules, and a failed or rate-limited
 * check says nothing at all: registering will give the real answer anyway.
 */
function useUsernameAvailability(username: string, active: boolean): Availability {
    const { checkUsername, t } = useAccount();
    const [availability, setAvailability] = useState<Availability>({ state: "idle" });
    const name = username.trim();

    useEffect(() => {
        if (!active || usernameProblem(name) !== null) {
            setAvailability({ state: "idle" });
            return;
        }
        let current = true;
        setAvailability({ state: "checking", name });
        const timer = setTimeout(async () => {
            const result = await checkUsername(name);
            if (!current) return;
            if (!result.ok) setAvailability({ state: "idle" });
            else if (result.available) setAvailability({ state: "available", name });
            else {
                const message = result.reason
                    ? describeAccountError(t, "invalid_username", result.reason)
                    : t("error.username_taken");
                setAvailability({ state: "unavailable", name, message });
            }
        }, USERNAME_CHECK_DEBOUNCE_MS);
        return () => {
            current = false;
            clearTimeout(timer);
        };
    }, [active, checkUsername, name, t]);

    return availability;
}

const ROLE_OPTIONS = [
    { role: "student", icon: GraduationCap, name: "roleStudent", hint: "roleStudentHint" },
    { role: "teacher", icon: Presentation, name: "roleTeacher", hint: "roleTeacherHint" },
] as const;

/**
 * The one question registration asks besides a name and a password: learning or teaching, as in
 * Git Mastery. A native radio group, so arrow keys, the group's name and the checked state come
 * from the platform. Nothing is chosen until the person chooses: a default would quietly turn every
 * teacher who skims the form into a learner. (It can be switched later, on the Classes page.)
 */
function RolePicker({
    value,
    onChange,
    invalid,
    errorId,
}: {
    value: Role | null;
    onChange: (role: Role) => void;
    invalid: boolean;
    errorId: string;
}) {
    const { t } = useAccount();
    return (
        <fieldset aria-describedby={invalid ? errorId : undefined} className="space-y-2.5">
            <legend className="text-gm-ink-soft mb-2.5 text-sm leading-none font-semibold">{t("roleLabel")}</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
                {ROLE_OPTIONS.map(({ role, icon: Icon, name, hint }) => {
                    const checked = value === role;
                    return (
                        <label
                            key={role}
                            className={cn(
                                "bg-gm-void has-[:focus-visible]:outline-gm-cyan relative block cursor-pointer rounded-[0.75rem] border-2 p-3 transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2",
                                checked
                                    ? "border-gm-lime-edge"
                                    : invalid
                                      ? "border-gm-coral-edge"
                                      : "border-gm-line hover:border-gm-grape-hi",
                            )}>
                            <input
                                type="radio"
                                name="account-role"
                                value={role}
                                checked={checked}
                                onChange={() => onChange(role)}
                                className="sr-only"
                            />
                            <span className="flex items-center gap-2.5 pe-7">
                                <span
                                    className={cn(
                                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.5rem] border-2",
                                        checked
                                            ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                            : "border-gm-grape-edge bg-gm-grape text-gm-ink",
                                    )}
                                    aria-hidden="true">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <span className="text-gm-ink min-w-0 text-base leading-snug font-semibold">
                                    {t(name)}
                                </span>
                            </span>
                            <span className="text-gm-ink-dim mt-2 block text-xs leading-relaxed text-pretty">
                                {t(hint)}
                            </span>
                            {checked && (
                                <span
                                    className="border-gm-lime-edge bg-gm-lime text-gm-void absolute end-3 top-3.5 flex h-6 w-6 items-center justify-center rounded-full border-2"
                                    aria-hidden="true">
                                    <Check className="h-3.5 w-3.5" strokeWidth={4} />
                                </span>
                            )}
                        </label>
                    );
                })}
            </div>
            {invalid && (
                <p id={errorId} role="alert" className="text-gm-coral flex items-center gap-1.5 text-sm">
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("roleRequired")}
                </p>
            )}
        </fieldset>
    );
}

function AuthForm({
    mode,
    onDone,
    panelId,
    tabId,
}: {
    mode: Mode;
    onDone: () => void;
    panelId: string;
    tabId: string;
}) {
    const { signIn, register, t, sessionExpired } = useAccount();
    const passwordLabels = usePasswordLabels(t);
    const ids = useId();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [touched, setTouched] = useState({ username: false, password: false });
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [role, setRole] = useState<Role | null>(null);
    const [roleMissing, setRoleMissing] = useState(false);
    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);

    const registering = mode === "register";
    const availability = useUsernameAvailability(username, registering);

    const nameProblem = usernameProblem(username);
    // Signing in only needs something typed: an old account may predate today's rules.
    const nameError =
        (registering || nameProblem === "required") && nameProblem ? t(`error.username.${nameProblem}`) : null;
    const passProblem = passwordProblem(password, registering ? "new" : "current");
    const passError = passProblem ? t(`error.password.${passProblem}`) : null;
    const taken = availability.state === "unavailable" && availability.name === username.trim();

    const showNameError = (touched.username || submitted) && nameError !== null;
    const showPassError = (touched.password || submitted) && passError !== null;

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        setError(null);
        if (nameError || taken) {
            usernameRef.current?.focus();
            return;
        }
        if (passError) {
            passwordRef.current?.focus();
            return;
        }
        if (registering && role === null) {
            setRoleMissing(true);
            return;
        }
        setBusy(true);
        const result =
            registering && role !== null ? await register(username, password, role) : await signIn(username, password);
        setBusy(false);
        if (result.ok) onDone();
        else setError(describeAccountError(t, result.code, result.reason));
    };

    const nameHintId = `${ids}-username-hint`;
    const nameMessageId = `${ids}-username-message`;
    const passHintId = `${ids}-password-hint`;
    const passMessageId = `${ids}-password-message`;

    const nameMessage = showNameError ? (
        <FieldMessage id={nameMessageId} tone="error">
            {nameError}
        </FieldMessage>
    ) : taken ? (
        <FieldMessage id={nameMessageId} tone="error">
            {availability.message}
        </FieldMessage>
    ) : availability.state === "checking" ? (
        <FieldMessage id={nameMessageId} tone="hint">
            {t("usernameChecking")}
        </FieldMessage>
    ) : availability.state === "available" && availability.name === username.trim() ? (
        <FieldMessage id={nameMessageId} tone="ok">
            {t("usernameAvailable")}
        </FieldMessage>
    ) : null;

    return (
        <form
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            onSubmit={submit}
            noValidate
            className="mt-4 space-y-4">
            {!registering && sessionExpired && (
                <p role="status" className="gm-inset text-gm-gold p-3 text-sm leading-relaxed">
                    {t("error.unauthorized")}
                </p>
            )}
            {!registering && <p className="text-gm-ink-dim text-xs leading-relaxed">{t("sharedAccountNote")}</p>}

            <div className="space-y-2">
                <Label htmlFor={`${ids}-username`}>{t("username")}</Label>
                <Input
                    ref={usernameRef}
                    id={`${ids}-username`}
                    name="username"
                    value={username}
                    onChange={event => {
                        setUsername(event.target.value);
                        setError(null);
                    }}
                    onBlur={() => setTouched(current => ({ ...current, username: true }))}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={USERNAME_MAX_LENGTH}
                    aria-invalid={showNameError || taken}
                    aria-describedby={describedByIds(registering && nameHintId, nameMessage && nameMessageId)}
                />
                {registering && (
                    <FieldMessage id={nameHintId} tone="hint">
                        {t("usernameHint")}
                    </FieldMessage>
                )}
                <div aria-live="polite">{nameMessage}</div>
            </div>

            <div className="space-y-2">
                <Label htmlFor={`${ids}-password`}>{t("password")}</Label>
                <PasswordInput
                    ref={passwordRef}
                    id={`${ids}-password`}
                    name="password"
                    value={password}
                    onChange={event => {
                        setPassword(event.target.value);
                        setError(null);
                    }}
                    onBlur={() => setTouched(current => ({ ...current, password: true }))}
                    autoComplete={registering ? "new-password" : "current-password"}
                    aria-invalid={showPassError}
                    aria-describedby={describedByIds(registering && passHintId, showPassError && passMessageId)}
                    labels={passwordLabels}
                />
                {registering && (
                    <FieldMessage id={passHintId} tone="hint">
                        {t("passwordHint")}
                    </FieldMessage>
                )}
                <div aria-live="polite">
                    {showPassError && (
                        <FieldMessage id={passMessageId} tone="error">
                            {passError}
                        </FieldMessage>
                    )}
                </div>
            </div>

            {registering && (
                <RolePicker
                    value={role}
                    onChange={next => {
                        setRole(next);
                        setRoleMissing(false);
                    }}
                    invalid={roleMissing}
                    errorId={`${ids}-role-error`}
                />
            )}

            {registering && (
                // Said plainly and up front, because there is no email and therefore no way back.
                <p className="gm-inset text-gm-gold p-3 text-xs leading-relaxed">{t("noRecoveryWarning")}</p>
            )}

            {error && (
                <p role="alert" className="text-gm-coral text-sm leading-relaxed">
                    {error}
                </p>
            )}

            <Button type="submit" disabled={busy} className="w-full">
                {busy && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                {registering ? t("registerAction") : t("signInAction")}
            </Button>
        </form>
    );
}

/**
 * Sign in or create an account, as a two-key switch with tab semantics: arrow keys move between
 * the two, and only the chosen form is in the tab order.
 */
function SignedOut({ initialMode, onDone }: { initialMode: Mode; onDone: () => void }) {
    const { t } = useAccount();
    const [mode, setMode] = useState<Mode>(initialMode);
    const ids = useId();
    const refs = { signIn: useRef<HTMLButtonElement>(null), register: useRef<HTMLButtonElement>(null) };
    const modes: readonly Mode[] = ["signIn", "register"];

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const index = modes.indexOf(mode);
        let next: Mode | undefined;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") next = modes[(index + 1) % modes.length];
        else if (event.key === "Home") next = modes[0];
        else if (event.key === "End") next = modes[modes.length - 1];
        if (!next) return;
        event.preventDefault();
        setMode(next);
        refs[next].current?.focus();
    };

    return (
        <div className="mt-5">
            <div role="tablist" aria-label={t("tabsLabel")} className="gm-inset flex w-full gap-1 p-1.5">
                {modes.map(option => {
                    const selected = option === mode;
                    return (
                        <button
                            key={option}
                            ref={refs[option]}
                            type="button"
                            role="tab"
                            id={`${ids}-tab-${option}`}
                            aria-selected={selected}
                            // Only the chosen form is mounted, so only its tab may point at a panel.
                            aria-controls={selected ? `${ids}-panel-${option}` : undefined}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => setMode(option)}
                            onKeyDown={onKeyDown}
                            className={cn(
                                "focus-visible:outline-gm-cyan inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[0.7rem] px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2",
                                selected
                                    ? "bg-gm-grape text-gm-ink"
                                    : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink",
                            )}>
                            {option === "signIn" ? t("tabSignIn") : t("tabRegister")}
                        </button>
                    );
                })}
            </div>
            {/* Keyed so switching starts the other form fresh rather than carrying half an entry over. */}
            <AuthForm
                key={mode}
                mode={mode}
                onDone={onDone}
                panelId={`${ids}-panel-${mode}`}
                tabId={`${ids}-tab-${mode}`}
            />
        </div>
    );
}

export function StatusLine() {
    const { status, pendingCount, t } = useAccount();

    const shown = {
        syncing: {
            icon: Loader2,
            className: "text-gm-cyan animate-spin motion-reduce:animate-none",
            label: t("status.syncing"),
        },
        synced: { icon: Check, className: "text-gm-lime", label: t("status.synced") },
        offline: { icon: CloudOff, className: "text-gm-gold", label: t("status.offline") },
        paused: { icon: AlertTriangle, className: "text-gm-gold", label: t("status.paused") },
        idle: { icon: Check, className: "text-gm-ink-dim", label: t("status.idle") },
    }[status];
    const Icon = shown.icon;

    return (
        <p role="status" className="text-gm-ink-soft flex items-start gap-2 text-sm leading-relaxed">
            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", shown.className)} aria-hidden="true" />
            <span>
                {shown.label}
                {pendingCount > 0 && status !== "synced" && (
                    <span className="text-gm-ink-dim"> · {t("status.pending", { count: pendingCount })}</span>
                )}
            </span>
        </p>
    );
}

type Outcome = { ok: true } | { ok: false; code: string; reason?: string };

function ManageAccount({ onClose }: { onClose: () => void }) {
    const account = useAccount();
    const { t, appName } = account;
    const passwordLabels = usePasswordLabels(t);
    const ids = useId();

    const [notice, setNotice] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
    const [busy, setBusy] = useState(false);
    const [confirming, setConfirming] = useState<"reset" | "delete" | null>(null);

    const [newUsername, setNewUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    const [fieldError, setFieldError] = useState<{ field: "username" | "password" | "delete"; text: string } | null>(
        null,
    );

    const resetRef = useRef<HTMLButtonElement>(null);
    const deleteRef = useRef<HTMLButtonElement>(null);
    const confirmResetRef = useRef<HTMLButtonElement>(null);
    const deletePasswordRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (confirming === "reset") confirmResetRef.current?.focus();
        if (confirming === "delete") deletePasswordRef.current?.focus();
    }, [confirming]);

    const run = async (action: () => Promise<ApiResult<unknown>>, success: string): Promise<boolean> => {
        setBusy(true);
        setNotice(null);
        const result = (await action()) as Outcome;
        setBusy(false);
        if (result.ok) setNotice({ tone: "ok", text: success });
        else setNotice({ tone: "bad", text: describeAccountError(t, result.code, result.reason) });
        return result.ok;
    };

    const fieldMessage = (field: "username" | "password" | "delete") =>
        fieldError?.field === field ? (
            <FieldMessage id={`${ids}-${field}-error`} tone="error">
                {fieldError.text}
            </FieldMessage>
        ) : null;
    const describedBy = (field: "username" | "password" | "delete", hint?: string) =>
        describedByIds(hint, fieldError?.field === field && `${ids}-${field}-error`);

    const closeConfirm = (back: "reset" | "delete") => {
        setConfirming(null);
        setFieldError(null);
        // The trigger is back once the confirmation closes; put the keyboard user there.
        requestAnimationFrame(() => (back === "reset" ? resetRef : deleteRef).current?.focus());
    };

    return (
        <div className="mt-5 space-y-6">
            <div className="gm-inset space-y-3 p-4">
                <p className="text-gm-ink flex min-w-0 items-center gap-2 font-semibold">
                    <UserRound className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{account.username}</span>
                </p>
                <StatusLine />
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="outline"
                        onClick={() => void account.syncNow()}
                        disabled={busy || account.status === "syncing"}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        {t("syncNow")}
                    </Button>
                    <Button
                        variant="ghost"
                        onClick={async () => {
                            await account.signOut();
                            onClose();
                        }}>
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        {t("signOut")}
                    </Button>
                </div>
                {/* Signing out is not a reset, and people assume it might be. */}
                <p className="text-gm-ink-dim text-xs leading-relaxed">{t("signOutHint")}</p>
            </div>

            <div aria-live="polite">
                {notice && (
                    <p
                        role={notice.tone === "ok" ? "status" : "alert"}
                        className={cn(
                            "text-sm leading-relaxed",
                            notice.tone === "ok" ? "text-gm-lime" : "text-gm-coral",
                        )}>
                        {notice.text}
                    </p>
                )}
            </div>

            <form
                className="space-y-2"
                noValidate
                onSubmit={async event => {
                    event.preventDefault();
                    const problem = usernameProblem(newUsername);
                    if (problem) {
                        setFieldError({ field: "username", text: t(`error.username.${problem}`) });
                        return;
                    }
                    setFieldError(null);
                    if (await run(() => account.changeUsername(newUsername), t("usernameChanged"))) setNewUsername("");
                }}>
                <Label htmlFor={`${ids}-new-username`}>{t("changeUsername")}</Label>
                <div className="flex gap-2">
                    <Input
                        id={`${ids}-new-username`}
                        value={newUsername}
                        onChange={event => setNewUsername(event.target.value)}
                        placeholder={account.username ?? ""}
                        autoComplete="username"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        maxLength={USERNAME_MAX_LENGTH}
                        aria-invalid={fieldError?.field === "username"}
                        aria-describedby={describedBy("username")}
                        className="min-w-0 flex-1"
                    />
                    <Button type="submit" variant="outline" disabled={busy}>
                        {t("save")}
                    </Button>
                </div>
                {fieldMessage("username")}
            </form>

            <form
                className="space-y-2"
                noValidate
                onSubmit={async event => {
                    event.preventDefault();
                    const problem = passwordProblem(newPassword, "new");
                    if (problem) {
                        setFieldError({ field: "password", text: t(`error.password.${problem}`) });
                        return;
                    }
                    setFieldError(null);
                    if (await run(() => account.changePassword(newPassword), t("passwordChanged"))) setNewPassword("");
                }}>
                <Label htmlFor={`${ids}-new-password`}>{t("changePassword")}</Label>
                <div className="flex gap-2">
                    <div className="min-w-0 flex-1">
                        <PasswordInput
                            id={`${ids}-new-password`}
                            value={newPassword}
                            onChange={event => setNewPassword(event.target.value)}
                            placeholder={t("newPassword")}
                            autoComplete="new-password"
                            aria-invalid={fieldError?.field === "password"}
                            aria-describedby={describedBy("password", `${ids}-password-hint`)}
                            labels={passwordLabels}
                        />
                    </div>
                    <Button type="submit" variant="outline" disabled={busy}>
                        {t("save")}
                    </Button>
                </div>
                {fieldMessage("password")}
                <FieldMessage id={`${ids}-password-hint`} tone="hint">
                    {t("passwordChangeHint")}
                </FieldMessage>
            </form>

            <section aria-labelledby={`${ids}-danger`} className="border-gm-line space-y-4 border-t-2 pt-5">
                <h3 id={`${ids}-danger`} className="text-gm-coral text-sm leading-none font-semibold">
                    {t("dangerZone")}
                </h3>

                <div className="space-y-2">
                    {confirming === "reset" ? (
                        <div className="gm-inset space-y-3 p-3">
                            <p className="text-gm-ink text-sm leading-relaxed">
                                {t("resetAppConfirm", { app: appName })}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    ref={confirmResetRef}
                                    variant="destructive"
                                    disabled={busy}
                                    onClick={async () => {
                                        if (await run(() => account.resetProgress(), t("appReset", { app: appName })))
                                            closeConfirm("reset");
                                    }}>
                                    {busy && (
                                        <Loader2
                                            className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {t("resetAppAction")}
                                </Button>
                                <Button variant="ghost" disabled={busy} onClick={() => closeConfirm("reset")}>
                                    {t("cancel")}
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Button
                            ref={resetRef}
                            variant="outline"
                            disabled={busy}
                            aria-describedby={`${ids}-reset-hint`}
                            onClick={() => {
                                setNotice(null);
                                setConfirming("reset");
                            }}
                            className="h-auto min-h-11 text-start whitespace-normal">
                            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("resetApp", { app: appName })}
                        </Button>
                    )}
                    <FieldMessage id={`${ids}-reset-hint`} tone="hint">
                        {t("resetAppHint", { app: appName })}
                    </FieldMessage>
                </div>

                <div className="space-y-2">
                    {confirming === "delete" ? (
                        <form
                            className="border-gm-coral-edge space-y-3 rounded-[1rem] border-2 p-3"
                            noValidate
                            onSubmit={async event => {
                                event.preventDefault();
                                if (deletePassword.length === 0) {
                                    setFieldError({ field: "delete", text: t("error.password.required") });
                                    deletePasswordRef.current?.focus();
                                    return;
                                }
                                setFieldError(null);
                                if (await run(() => account.deleteAccount(deletePassword), t("deleted"))) onClose();
                            }}>
                            <p className="text-gm-coral flex items-start gap-2 text-sm leading-snug font-bold">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                {t("deleteWarningTitle")}
                            </p>
                            <p id={`${ids}-delete-warning`} className="text-gm-ink text-sm leading-relaxed">
                                {t("deleteWarningBody")}
                            </p>
                            <div className="space-y-2">
                                <Label htmlFor={`${ids}-delete-password`}>{t("deletePasswordLabel")}</Label>
                                <PasswordInput
                                    ref={deletePasswordRef}
                                    id={`${ids}-delete-password`}
                                    value={deletePassword}
                                    onChange={event => setDeletePassword(event.target.value)}
                                    autoComplete="current-password"
                                    aria-invalid={fieldError?.field === "delete"}
                                    aria-describedby={describedBy("delete", `${ids}-delete-warning`)}
                                    labels={passwordLabels}
                                />
                                {fieldMessage("delete")}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button type="submit" variant="destructive" disabled={busy}>
                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    {t("deleteForever")}
                                </Button>
                                <Button type="button" variant="ghost" onClick={() => closeConfirm("delete")}>
                                    {t("cancel")}
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <Button
                            ref={deleteRef}
                            variant="ghost"
                            className="text-gm-coral hover:text-gm-coral"
                            aria-describedby={`${ids}-delete-hint`}
                            onClick={() => {
                                setNotice(null);
                                setConfirming("delete");
                            }}>
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                            {t("deleteAccount")}
                        </Button>
                    )}
                    <FieldMessage id={`${ids}-delete-hint`} tone="hint">
                        {t("deleteHint")}
                    </FieldMessage>
                </div>
            </section>
        </div>
    );
}

export interface OpenAccountOptions {
    /** Which form a signed-out visitor sees first. Defaults to signing in. */
    tab?: Mode;
}

interface AccountDialogContextValue {
    openAccount: (options?: OpenAccountOptions) => void;
}

const AccountDialogContext = createContext<AccountDialogContextValue | null>(null);

/** Opens the account dialog from anywhere inside `<AccountDialogProvider>`. */
export function useAccountDialog(): AccountDialogContextValue {
    const context = useContext(AccountDialogContext);
    if (!context) throw new Error("useAccountDialog must be used inside <AccountDialogProvider>");
    return context;
}

/** The dialog opener, or null outside `<AccountDialogProvider>`. */
export function useOptionalAccountDialog(): AccountDialogContextValue | null {
    return useContext(AccountDialogContext);
}

function AccountDialogBody({ request, onClose }: { request: { id: number; tab: Mode }; onClose: () => void }) {
    const { signedIn, t, appName } = useAccount();

    if (signedIn) {
        return (
            <>
                <DialogHeader>
                    <DialogTitle>{t("manageTitle")}</DialogTitle>
                    <DialogDescription>{t("manageDescription", { app: appName })}</DialogDescription>
                </DialogHeader>
                <ManageAccount onClose={onClose} />
            </>
        );
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle>{t("title")}</DialogTitle>
                <DialogDescription>{t("description")}</DialogDescription>
            </DialogHeader>
            {/* Keyed by the request, so opening the dialog again for "create an account" starts there. */}
            <SignedOut key={request.id} initialMode={request.tab} onDone={onClose} />
            <DialogFooter>
                <Button variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                    {t("continueWithout")}
                </Button>
            </DialogFooter>
        </>
    );
}

/**
 * Mounts one account dialog for the whole app. Without accounts in this build the provider still
 * exists, so nothing has to guard against a missing context, but it renders no dialog and
 * `openAccount` does nothing.
 */
export function AccountDialogProvider({ children }: { children: ReactNode }) {
    const { enabled, t } = useAccount();
    const [open, setOpen] = useState(false);
    // Kept after closing: the dialog animates out, and its content should not jump while it does.
    const [request, setRequest] = useState<{ id: number; tab: Mode }>({ id: 0, tab: "signIn" });

    const openAccount = useCallback(
        (options?: OpenAccountOptions) => {
            if (!enabled) return;
            setRequest(current => ({ id: current.id + 1, tab: options?.tab === "register" ? "register" : "signIn" }));
            setOpen(true);
        },
        [enabled],
    );
    const value = useMemo(() => ({ openAccount }), [openAccount]);

    return (
        <AccountDialogContext.Provider value={value}>
            {children}
            {enabled && (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="sm:max-w-md" closeLabel={t("close")}>
                        <AccountDialogBody request={request} onClose={() => setOpen(false)} />
                    </DialogContent>
                </Dialog>
            )}
        </AccountDialogContext.Provider>
    );
}
