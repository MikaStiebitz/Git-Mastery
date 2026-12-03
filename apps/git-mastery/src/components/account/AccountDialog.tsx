"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
    type Ref,
    type SyntheticEvent,
} from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import {
    AlertTriangle,
    ArrowLeftRight,
    Check,
    CloudOff,
    GraduationCap,
    Loader2,
    LogOut,
    Presentation,
    RefreshCw,
    Trash2,
    UserRound,
    type LucideIcon,
} from "lucide-react";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { PasswordInput } from "~/components/ui/password-input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { MergeDialog } from "~/components/account/MergeDialog";
import { useClassError } from "~/components/classroom/useClassError";
import type { Role } from "~/lib/accountApi";
import { fillTemplate } from "~/lib/fillTemplate";
import { cn } from "~/lib/utils";

/**
 * Signing in, registering, and managing an account.
 *
 * The framing throughout is that this is optional. The game does not gate anything behind it, so
 * the dialog opens by saying what an account is for rather than asking to be let in, and the
 * "carry on without one" path is always one visible click away.
 */

/** Turn an API error code into something a person can act on. */
function useErrorMessage() {
    const { t } = useLanguage();
    return (code: string, reason?: string): string => {
        if (code === "invalid_username" && reason) {
            const key = `account.error.username.${reason}`;
            const translated = t(key);
            if (translated !== key) return translated;
        }
        const key = `account.error.${code}`;
        const translated = t(key);
        return translated === key ? t("account.error.unknown") : translated;
    };
}

function StatusLine() {
    const { status, pendingCount } = useAuth();
    const { t } = useLanguage();

    const shown = {
        syncing: { icon: Loader2, className: "text-gm-cyan animate-spin", label: t("account.status.syncing") },
        synced: { icon: Check, className: "text-gm-lime", label: t("account.status.synced") },
        offline: { icon: CloudOff, className: "text-gm-gold", label: t("account.status.offline") },
        paused: { icon: AlertTriangle, className: "text-gm-gold", label: t("account.status.paused") },
        idle: { icon: Check, className: "text-gm-ink-dim", label: t("account.status.idle") },
    }[status];

    const Icon = shown.icon;

    return (
        <p className="text-gm-ink-dim flex items-center gap-2 text-sm">
            <Icon className={`h-4 w-4 shrink-0 ${shown.className}`} aria-hidden="true" />
            <span>{shown.label}</span>
            {pendingCount > 0 && (
                <span className="text-gm-ink-dim">
                    · {t("account.status.pending").replace("{count}", String(pendingCount))}
                </span>
            )}
        </p>
    );
}

const ROLE_OPTIONS: readonly { role: Role; icon: LucideIcon }[] = [
    { role: "student", icon: GraduationCap },
    { role: "teacher", icon: Presentation },
];

/**
 * The one question registration asks besides a name and a password: learning or teaching.
 *
 * Two keycaps in a native radio group, so arrow keys, the group's name and the checked state all
 * come from the platform. The chosen key latches down onto its edge and gains a check, so the
 * choice reads by shape as well as by the lime it turns. Nothing is chosen until the person
 * chooses: a default would quietly turn every teacher who skims the form into a student.
 */
function RolePicker({
    value,
    onChange,
    invalid,
    errorId,
    firstRef,
}: {
    value: Role | null;
    onChange: (role: Role) => void;
    invalid: boolean;
    errorId: string;
    firstRef: Ref<HTMLInputElement>;
}) {
    const { t } = useLanguage();

    return (
        <fieldset aria-describedby={invalid ? errorId : undefined} className="space-y-2.5">
            <legend className="text-gm-ink-soft mb-2.5 text-sm leading-none font-semibold">
                {t("classroom.role.label")}
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
                {ROLE_OPTIONS.map(({ role, icon: Icon }, index) => {
                    const checked = value === role;
                    return (
                        <label
                            key={role}
                            className={cn(
                                "relative block cursor-pointer rounded-[1rem] border-2 p-3",
                                "transition-[transform,box-shadow,border-color,background-color] duration-150 ease-[var(--ease-out-expo)]",
                                "has-[:focus-visible]:outline-gm-cyan has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-4",
                                "bg-gm-void motion-reduce:translate-y-0 motion-reduce:transition-[border-color] motion-reduce:hover:translate-y-0",
                                checked
                                    ? "border-gm-lime-edge translate-y-[3px] shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                                    : cn(
                                          "hover:border-gm-grape-hi shadow-[0_4px_0_var(--color-gm-line)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-line)]",
                                          "motion-reduce:hover:shadow-[0_4px_0_var(--color-gm-line)]",
                                          invalid ? "border-gm-coral-edge" : "border-gm-line",
                                      ),
                            )}>
                            <input
                                ref={index === 0 ? firstRef : undefined}
                                type="radio"
                                name="account-role"
                                value={role}
                                checked={checked}
                                onChange={() => onChange(role)}
                                className="sr-only"
                            />
                            {/* Icon and name on one line, the hint across the full width below:
                                the dialog already asks for a name and a password, so the question
                                in front of them should cost as little height as it can. */}
                            <span className="flex items-center gap-2.5 pe-7">
                                <span
                                    className={cn(
                                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] border-2 transition-colors duration-150",
                                        checked
                                            ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                            : "border-gm-grape-edge bg-gm-grape text-gm-ink",
                                    )}
                                    aria-hidden="true">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <span className="text-gm-ink min-w-0 text-base leading-snug font-semibold">
                                    {t(`classroom.role.${role}`)}
                                </span>
                            </span>
                            <span className="text-gm-ink-dim mt-2 block text-xs leading-relaxed text-pretty">
                                {t(`classroom.role.${role}Hint`)}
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
                    {t("classroom.role.required")}
                </p>
            )}
        </fieldset>
    );
}

function SignInForm({
    mode,
    onDone,
    initialRole = null,
}: {
    mode: "signIn" | "register";
    onDone: () => void;
    initialRole?: Role | null;
}) {
    const { t } = useLanguage();
    const { signIn, register } = useAuth();
    const describe = useErrorMessage();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<Role | null>(initialRole);
    const [roleMissing, setRoleMissing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const firstRole = useRef<HTMLInputElement>(null);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);

        if (mode === "register" && role === null) {
            // The choice sits above the name, so this is the one field the browser's own
            // validation never reached. Point at it rather than leave the person guessing.
            setRoleMissing(true);
            firstRole.current?.focus();
            return;
        }

        setBusy(true);
        const result =
            mode === "register" && role !== null
                ? await register(username, password, role)
                : await signIn(username, password);

        setBusy(false);
        if (result.ok) onDone();
        else setError(describe(result.code, result.reason));
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
                <RolePicker
                    value={role}
                    onChange={next => {
                        setRole(next);
                        setRoleMissing(false);
                    }}
                    invalid={roleMissing}
                    errorId="register-role-error"
                    firstRef={firstRole}
                />
            )}

            <div className="space-y-2">
                <Label htmlFor={`${mode}-username`}>{t("account.username")}</Label>
                <Input
                    id={`${mode}-username`}
                    value={username}
                    onChange={event => setUsername(event.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={20}
                    required
                />
                {mode === "register" && <p className="text-gm-ink-dim text-xs">{t("account.usernameHint")}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor={`${mode}-password`}>{t("account.password")}</Label>
                <PasswordInput
                    id={`${mode}-password`}
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    minLength={8}
                    required
                />
                {mode === "register" && <p className="text-gm-ink-dim text-xs">{t("account.passwordHint")}</p>}
            </div>

            {mode === "register" && (
                /* Said plainly and up front, because there is no email and therefore no way back. */
                <>
                    <p className="gm-inset text-gm-gold p-3 text-xs leading-relaxed">
                        {t("account.noRecoveryWarning")}
                    </p>
                    {/* The username is public from the first level, so that is said before it is chosen. */}
                    <p className="text-gm-ink-dim text-xs leading-relaxed">{t("account.leaderboardNotice")}</p>
                </>
            )}

            {error && (
                <p role="alert" className="text-gm-coral text-sm">
                    {error}
                </p>
            )}

            <Button type="submit" disabled={busy} className="w-full">
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {mode === "register" ? t("account.registerAction") : t("account.signInAction")}
            </Button>
        </form>
    );
}

/**
 * Learner or teacher, and the way to change it.
 *
 * Switching is a deliberate act with consequences (a teacher cannot join classes, a learner
 * cannot run them), so it asks once before acting. The Worker has the last word: it refuses to
 * turn a teacher who still owns classes into a learner (`owns_classes`), and a learner who is still
 * in a class into a teacher (`member_of_classes`). Either refusal is shown right here, with the way
 * to the classes that are in the way.
 */
function RoleSetting({ onClose }: { onClose: () => void }) {
    const { t } = useLanguage();
    const auth = useAuth();
    const describeClass = useClassError();

    // A session restored from before roles existed has none stored yet. Every account from that
    // time is a learner on the server, so that is what it is called here too.
    const current: Role = auth.role ?? "student";
    const other: Role = current === "teacher" ? "student" : "teacher";
    const CurrentIcon = current === "teacher" ? Presentation : GraduationCap;

    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState<{ ok: boolean; code?: string; text: string } | null>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (confirming) confirmRef.current?.focus();
    }, [confirming]);

    const roleName = (role: Role) =>
        t(role === "teacher" ? "classroom.role.nameTeacher" : "classroom.role.nameStudent");

    const confirm = async () => {
        setBusy(true);
        setFeedback(null);
        const result = await auth.setRole(other);
        // Committed before focusing: the toggle is disabled while busy, and a disabled button
        // ignores focus(), which would leave the keyboard user on the dialog itself.
        flushSync(() => {
            setBusy(false);
            setConfirming(false);
        });
        toggleRef.current?.focus();
        if (result.ok) {
            setFeedback({
                ok: true,
                text: fillTemplate(t("classroom.role.switched"), { role: roleName(result.role) }),
            });
        } else {
            setFeedback({ ok: false, code: result.code, text: describeClass(result) });
        }
    };

    return (
        <section aria-labelledby="account-role-title" className="space-y-3">
            <h3 id="account-role-title" className="text-gm-ink-soft text-sm leading-none font-semibold">
                {t("classroom.role.title")}
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-gm-ink flex items-center gap-2.5 font-semibold">
                    <span
                        className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] border-2"
                        aria-hidden="true">
                        <CurrentIcon className="h-4 w-4" />
                    </span>
                    {roleName(current)}
                </p>
                <Button
                    ref={toggleRef}
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    aria-expanded={confirming}
                    aria-controls="account-role-confirm"
                    onClick={() => {
                        setFeedback(null);
                        setConfirming(open => !open);
                    }}>
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    {t(other === "teacher" ? "classroom.role.switchToTeacher" : "classroom.role.switchToStudent")}
                </Button>
            </div>

            {confirming && (
                <div id="account-role-confirm" className="gm-inset space-y-3 p-3">
                    <p className="text-gm-ink text-sm leading-relaxed">
                        {t(other === "teacher" ? "classroom.role.confirmTeacher" : "classroom.role.confirmStudent")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Button ref={confirmRef} size="sm" onClick={() => void confirm()} disabled={busy}>
                            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                            {t("classroom.role.confirmAction")}
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            disabled={busy}
                            onClick={() => {
                                setConfirming(false);
                                toggleRef.current?.focus();
                            }}>
                            {t("account.cancel")}
                        </Button>
                    </div>
                </div>
            )}

            {feedback && (
                <p
                    role={feedback.ok ? "status" : "alert"}
                    className={cn("text-sm leading-relaxed", feedback.ok ? "text-gm-lime" : "text-gm-coral")}>
                    {feedback.text}
                    {(feedback.code === "owns_classes" || feedback.code === "member_of_classes") && (
                        <>
                            {" "}
                            <Link
                                href="/classroom"
                                onClick={onClose}
                                className="text-gm-ink focus-visible:outline-gm-cyan rounded font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2">
                                {t("classroom.role.openClasses")}
                            </Link>
                        </>
                    )}
                </p>
            )}
        </section>
    );
}

function ManageAccount({ onClose }: { onClose: () => void }) {
    const { t } = useLanguage();
    const auth = useAuth();
    const describe = useErrorMessage();

    const [notice, setNotice] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
    const [busy, setBusy] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const [newUsername, setNewUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [deletePassword, setDeletePassword] = useState("");

    const run = async (
        action: () => Promise<{ ok: true } | { ok: false; code: string; reason?: string }>,
        successKey: string,
    ) => {
        setBusy(true);
        setNotice(null);
        const result = await action();
        setBusy(false);
        if (result.ok) setNotice({ tone: "ok", text: t(successKey) });
        else setNotice({ tone: "bad", text: describe(result.code, result.reason) });
        return result.ok;
    };

    return (
        <div className="space-y-6">
            <div className="gm-inset space-y-2 p-4">
                <p className="text-gm-ink flex items-center gap-2 font-semibold">
                    <UserRound className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                    {auth.username}
                </p>
                <StatusLine />
                <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={() => void auth.syncNow()} disabled={busy}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        {t("account.syncNow")}
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                            await auth.signOut();
                            onClose();
                        }}>
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        {t("account.signOut")}
                    </Button>
                </div>
                {/* Signing out is not a reset, and people assume it might be. */}
                <p className="text-gm-ink-dim text-xs">{t("account.signOutHint")}</p>
            </div>

            {notice && (
                <p role="status" className={notice.tone === "ok" ? "text-gm-lime text-sm" : "text-gm-coral text-sm"}>
                    {notice.text}
                </p>
            )}

            <RoleSetting onClose={onClose} />

            <form
                className="space-y-3"
                onSubmit={async event => {
                    event.preventDefault();
                    const ok = await run(() => auth.changeUsername(newUsername), "account.usernameChanged");
                    if (ok) setNewUsername("");
                }}>
                <Label htmlFor="new-username">{t("account.changeUsername")}</Label>
                <div className="flex gap-2">
                    <Input
                        id="new-username"
                        value={newUsername}
                        onChange={event => setNewUsername(event.target.value)}
                        placeholder={auth.username ?? ""}
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={20}
                        required
                    />
                    <Button type="submit" variant="outline" disabled={busy}>
                        {t("account.save")}
                    </Button>
                </div>
            </form>

            <form
                className="space-y-3"
                onSubmit={async event => {
                    event.preventDefault();
                    const ok = await run(() => auth.changePassword(newPassword), "account.passwordChanged");
                    if (ok) setNewPassword("");
                }}>
                <Label htmlFor="new-password">{t("account.changePassword")}</Label>
                <div className="flex gap-2">
                    <PasswordInput
                        id="new-password"
                        value={newPassword}
                        onChange={event => setNewPassword(event.target.value)}
                        placeholder={t("account.newPassword")}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />
                    <Button type="submit" variant="outline" disabled={busy}>
                        {t("account.save")}
                    </Button>
                </div>
                <p className="text-gm-ink-dim text-xs">{t("account.passwordChangeHint")}</p>
            </form>

            <div className="border-gm-line space-y-3 border-t pt-5">
                <Label className="text-gm-coral">{t("account.dangerZone")}</Label>

                <div className="flex flex-wrap gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => void run(() => auth.resetCloudProgress(), "account.cloudReset")}>
                        {t("account.resetCloud")}
                    </Button>
                </div>
                <p className="text-gm-ink-dim text-xs">{t("account.resetCloudHint")}</p>

                {confirmingDelete ? (
                    <form
                        className="gm-inset space-y-3 p-3"
                        onSubmit={async event => {
                            event.preventDefault();
                            const ok = await run(() => auth.deleteAccount(deletePassword), "account.deleted");
                            if (ok) onClose();
                        }}>
                        <p className="text-gm-ink text-sm">{t("account.deleteConfirm")}</p>
                        <PasswordInput
                            value={deletePassword}
                            onChange={event => setDeletePassword(event.target.value)}
                            placeholder={t("account.password")}
                            autoComplete="current-password"
                            required
                        />
                        <div className="flex gap-2">
                            <Button type="submit" variant="destructive" size="sm" disabled={busy}>
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                {t("account.deleteForever")}
                            </Button>
                            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmingDelete(false)}>
                                {t("account.cancel")}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <Button
                        size="sm"
                        variant="ghost"
                        className="text-gm-coral"
                        onClick={() => setConfirmingDelete(true)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {t("account.deleteAccount")}
                    </Button>
                )}
                <p className="text-gm-ink-dim text-xs">{t("account.deleteHint")}</p>
            </div>
        </div>
    );
}

function AccountDialogBody({ onClose, request }: { onClose: () => void; request: AccountRequest }) {
    const { t } = useLanguage();
    const { signedIn } = useAuth();

    if (signedIn) {
        return (
            <>
                <DialogHeader>
                    <DialogTitle>{t("account.manageTitle")}</DialogTitle>
                    <DialogDescription>{t("account.manageDescription")}</DialogDescription>
                </DialogHeader>
                <ManageAccount onClose={onClose} />
            </>
        );
    }

    return (
        <>
            {/* A classroom call to action already said which account this is for, so the header says
                that too instead of the general "save your progress" pitch. */}
            <DialogHeader>
                <DialogTitle>
                    {t(request.role ? `classroom.account.${request.role}Title` : "account.title")}
                </DialogTitle>
                <DialogDescription>
                    {t(request.role ? `classroom.account.${request.role}Description` : "account.description")}
                </DialogDescription>
            </DialogHeader>

            {/* Keyed by the request, so opening the dialog again for a different purpose (the
                classroom's "create a teacher account") starts on that tab, not the last one. */}
            <Tabs key={request.id} defaultValue={request.tab}>
                <TabsList className="w-full">
                    <TabsTrigger value="signIn" className="flex-1">
                        {t("account.tab.signIn")}
                    </TabsTrigger>
                    <TabsTrigger value="register" className="flex-1">
                        {t("account.tab.register")}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="signIn" className="pt-4">
                    <SignInForm mode="signIn" onDone={onClose} />
                </TabsContent>
                <TabsContent value="register" className="pt-4">
                    <SignInForm mode="register" onDone={onClose} initialRole={request.role} />
                </TabsContent>
            </Tabs>

            <DialogFooter>
                <Button variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                    {t("account.continueWithout")}
                </Button>
            </DialogFooter>
        </>
    );
}

export interface OpenAccountOptions {
    /** Which tab a signed-out visitor sees first. Defaults to signing in. */
    tab?: "signIn" | "register";
    /** Preselect the role on the register tab, for a call to action that already said which. */
    role?: Role;
}

interface AccountRequest {
    id: number;
    tab: "signIn" | "register";
    role: Role | null;
}

interface AccountContextValue {
    /**
     * Open the dialog. Also accepts the click event, so `onClick={openAccount}` keeps working
     * wherever it was wired up before there were options; an event simply means "no options".
     */
    openAccount: (options?: OpenAccountOptions | SyntheticEvent) => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

/** Opens the account dialog from anywhere in the layout. */
export function useAccountDialog(): AccountContextValue {
    const context = useContext(AccountContext);
    if (!context) throw new Error("useAccountDialog must be used inside <AccountProvider>");
    return context;
}

/**
 * Mounts one account dialog for the whole app, next to the merge dialog it can raise.
 *
 * When this build has no account API configured the provider still exists — so nothing has to
 * guard against a missing context — but it renders no dialog and `openAccount` does nothing.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    // Kept after closing: the dialog animates out, and its tabs should not jump while it does.
    const [request, setRequest] = useState<AccountRequest>({ id: 0, tab: "signIn", role: null });
    const { enabled } = useAuth();

    const openAccount = useCallback(
        (options?: OpenAccountOptions | SyntheticEvent) => {
            if (!enabled) return;
            const asked: OpenAccountOptions = options && !("nativeEvent" in options) ? options : {};
            setRequest(current => ({
                id: current.id + 1,
                tab: asked.tab === "register" ? "register" : "signIn",
                role: asked.role === "teacher" || asked.role === "student" ? asked.role : null,
            }));
            setIsOpen(true);
        },
        [enabled],
    );

    const value = useMemo(() => ({ openAccount }), [openAccount]);

    return (
        <AccountContext.Provider value={value}>
            {children}
            {enabled && (
                <>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogContent className="sm:max-w-md">
                            <AccountDialogBody onClose={() => setIsOpen(false)} request={request} />
                        </DialogContent>
                    </Dialog>
                    <MergeDialog />
                </>
            )}
        </AccountContext.Provider>
    );
}
