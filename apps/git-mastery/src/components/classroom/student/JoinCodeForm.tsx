"use client";

import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type ClipboardEvent, type FormEvent } from "react";
import { Check, Loader2, LogIn } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { CODE_ALPHABET, CODE_LENGTH, isValidCode, normalizeCode } from "~/lib/classroom";
import { joinClass, type StudentClassSummary } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { useClassError } from "../useClassError";
import { codeFromPaste } from "./pendingJoin";

/** Where the dash sits: the code is read out as two groups of four. */
const GROUP = CODE_LENGTH / 2;

/** "ABCDE" → "ABCD-E": the dash appears as soon as the second group starts, never before. */
export function displayCode(code: string): string {
    return code.length > GROUP ? `${code.slice(0, GROUP)}-${code.slice(GROUP)}` : code;
}

/** The caret's place in the displayed text for `chars` code characters in front of it. */
function displayCaret(chars: number): number {
    return chars > GROUP ? chars + 1 : chars;
}

/**
 * The class code field: one input that takes a code however it arrives.
 *
 * Typing is upper-cased and the dash is drawn in, pasting accepts "abcd efgh", "ABCD-EFGH" or the
 * whole invite link, and the caret stays where the person was editing instead of jumping to the
 * end on every keystroke. Under the field, eight slots fill as the code is typed and turn coral
 * on a character no code ever contains (I, L, O, 0, 1), which is the mistake people actually make
 * when copying a code off a projector.
 *
 * By default it joins the class itself. With `onCode` it only hands the checked code over, for
 * places that show the class before joining it.
 */
export function JoinCodeForm({
    onJoined,
    onCode,
    initialCode = "",
    autoFocus = false,
    submitLabel,
}: {
    onJoined?: (joined: StudentClassSummary) => void;
    onCode?: (code: string) => void;
    initialCode?: string;
    autoFocus?: boolean;
    submitLabel?: string;
}) {
    const { t } = useLanguage();
    const auth = useAuth();
    const describe = useClassError();
    const id = useId();

    const [code, setCode] = useState(() => normalizeCode(initialCode).slice(0, CODE_LENGTH));
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<"idle" | "busy" | "joined">("idle");
    // Bumped on every edit, so the caret is put back even when the code itself did not change
    // (a stray "-" typed mid-code is dropped, and React restores the old text under the caret).
    const [edits, setEdits] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const caret = useRef<number | null>(null);

    useLayoutEffect(() => {
        const input = inputRef.current;
        if (caret.current === null || !input || document.activeElement !== input) return;
        input.setSelectionRange(caret.current, caret.current);
        caret.current = null;
    }, [code, edits]);

    const take = (next: string, charsBeforeCaret: number) => {
        caret.current = displayCaret(Math.min(charsBeforeCaret, next.length));
        setCode(next);
        setEdits(count => count + 1);
        setError(null);
    };

    const onChange = (event: ChangeEvent<HTMLInputElement>) => {
        const raw = event.target.value;
        const at = event.target.selectionStart ?? raw.length;
        let next = normalizeCode(raw).slice(0, CODE_LENGTH);
        let before = normalizeCode(raw.slice(0, at)).length;

        // Deleting the dash alone would change nothing and leave the key feeling dead, so it
        // takes the character on the far side of the dash with it, the way the key was meant.
        if (next === code && raw.length < displayCode(code).length) {
            const kind = (event.nativeEvent as InputEvent).inputType;
            if (kind === "deleteContentBackward" && before > 0) {
                next = code.slice(0, before - 1) + code.slice(before);
                before -= 1;
            } else if (kind === "deleteContentForward" && before < code.length) {
                next = code.slice(0, before) + code.slice(before + 1);
            }
        }
        take(next, before);
    };

    const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData("text");
        // Only a pasted link needs help; anything else goes through onChange like typing does.
        if (!/[?&]code=/i.test(text)) return;
        event.preventDefault();
        const next = normalizeCode(codeFromPaste(text)).slice(0, CODE_LENGTH);
        take(next, next.length);
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (status !== "idle") return;
        if (!isValidCode(code)) {
            setError(code.length === CODE_LENGTH ? t("classroom.join.lookalike") : t("classroom.error.invalid_code"));
            inputRef.current?.focus();
            return;
        }
        if (onCode) {
            onCode(code);
            return;
        }

        setStatus("busy");
        setError(null);
        const result = await auth.authed(token => joinClass(token, code));
        if (result.ok) {
            // Stays "joined" while the caller moves on to the class; a second press would only
            // repeat a join the Worker already treats as done.
            setStatus("joined");
            onJoined?.(result.class);
        } else {
            setStatus("idle");
            setError(describe(result));
        }
    };

    const hasLookalike = [...code].some(char => !CODE_ALPHABET.includes(char));
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;

    return (
        <form onSubmit={submit} noValidate className="space-y-2">
            <label htmlFor={`${id}-code`} className="text-gm-ink-soft block text-sm leading-none font-semibold">
                {t("classroom.join.codeLabel")}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1 sm:max-w-[17rem]">
                    <input
                        ref={inputRef}
                        id={`${id}-code`}
                        name="class-code"
                        dir="ltr"
                        value={displayCode(code)}
                        onChange={onChange}
                        onPaste={onPaste}
                        placeholder="ABCD-EF23"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        enterKeyHint="go"
                        autoFocus={autoFocus}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? `${errorId} ${hintId}` : hintId}
                        className="gm-field h-13 [font-family:var(--font-code)] text-xl tracking-[0.2em] uppercase placeholder:tracking-[0.2em]"
                    />
                    {/* Eight slots, two groups of four like the code itself. */}
                    <span
                        dir="ltr"
                        className="mt-2 grid grid-cols-[repeat(4,minmax(0,1fr))_0.5rem_repeat(4,minmax(0,1fr))] gap-1 px-1"
                        aria-hidden="true">
                        {Array.from({ length: CODE_LENGTH }, (_, index) => {
                            const char = code[index];
                            return (
                                <span
                                    key={index}
                                    className={cn(
                                        "h-1.5 rounded-full transition-colors duration-150",
                                        index === GROUP && "col-start-6",
                                        char === undefined
                                            ? "bg-gm-line"
                                            : CODE_ALPHABET.includes(char)
                                              ? "bg-gm-lime"
                                              : "bg-gm-coral",
                                    )}
                                />
                            );
                        })}
                    </span>
                </div>
                <Button type="submit" size="lg" disabled={status !== "idle"} className="w-full sm:w-auto">
                    {status === "busy" ? (
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : status === "joined" ? (
                        <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                    ) : (
                        <LogIn className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                    )}
                    {status === "busy"
                        ? t("classroom.join.joining")
                        : status === "joined"
                          ? t("classroom.join.joined")
                          : (submitLabel ?? t("classroom.join.action"))}
                </Button>
            </div>

            <p id={hintId} className="text-gm-ink-dim text-xs leading-relaxed" aria-live="polite">
                {hasLookalike && !error ? (
                    <span className="text-gm-coral">{t("classroom.join.lookalike")}</span>
                ) : (
                    t("classroom.join.codeHint")
                )}
            </p>
            {error && (
                <p id={errorId} role="alert" className="text-gm-coral text-sm">
                    {error}
                </p>
            )}
        </form>
    );
}
