import { SUPPORTER_PUBLIC_KEY } from "./publicKey";

/**
 * Supporter codes: a thank-you the maintainer can hand out, and the app can check, without a server.
 *
 * A code is `GM1.<payload>.<signature>`, both parts base64url. The payload is a small JSON object
 * (`{"v":1,"n":"Ada"}`, the name is optional) and the signature is Ed25519 over the payload's bytes.
 * The maintainer signs with a private key that never leaves their machine; the app only holds the
 * public key, so it can recognise a code but not make one.
 *
 * What a code unlocks is cosmetic (a terminal theme, a command, a badge) and nothing that teaches or
 * grades, so this is deliberately not a licence system: a code posted publicly would unlock a coffee
 * theme for strangers, which costs nothing. If one ever does leak, the answer is a new key pair.
 */

export const CODE_PREFIX = "GM1";
export const MAX_NAME_LENGTH = 40;

export interface SupporterPayload {
    v: 1;
    /** The name to thank, when the code was issued to one person. */
    n?: string;
}

export type CodeCheck =
    | { ok: true; payload: SupporterPayload }
    | { ok: false; reason: "not-configured" | "malformed" | "unsupported" | "invalid" };

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

export function toBase64Url(bytes: Uint8Array): string {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | null {
    if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) return null;
    const padded = text.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (text.length % 4)) % 4);
    try {
        const binary = atob(padded);
        return Uint8Array.from(binary, char => char.charCodeAt(0));
    } catch {
        return null;
    }
}

/** What people paste: stray spaces, line breaks from an email, quotes from a chat client. */
export function cleanCode(input: string): string {
    return input.replace(/[\s"'“”‘’`]+/g, "");
}

/** A name safe to print: no control characters, no markup, bounded. `undefined` when nothing is left. */
export function cleanName(name: unknown): string | undefined {
    if (typeof name !== "string") return undefined;
    // eslint-disable-next-line no-control-regex
    const cleaned = name
        .replace(/[\u0000-\u001f\u007f<>]/g, "")
        .trim()
        .slice(0, MAX_NAME_LENGTH);
    return cleaned === "" ? undefined : cleaned;
}

/** Whether this build can check codes at all (false until the maintainer has created a key). */
export function supporterCodesConfigured(publicKey: string = SUPPORTER_PUBLIC_KEY): boolean {
    return publicKey !== "";
}

export function encodeSupporterCode(payload: SupporterPayload, signature: Uint8Array): string {
    return `${CODE_PREFIX}.${toBase64Url(encoder.encode(JSON.stringify(payload)))}.${toBase64Url(signature)}`;
}

/** Checks a code against the public key. Never throws: a browser without Ed25519 reads as "invalid". */
export async function verifySupporterCode(input: string, publicKey: string = SUPPORTER_PUBLIC_KEY): Promise<CodeCheck> {
    if (!supporterCodesConfigured(publicKey)) return { ok: false, reason: "not-configured" };

    const parts = cleanCode(input).split(".");
    if (parts.length !== 3 || parts[0] !== CODE_PREFIX) return { ok: false, reason: "malformed" };
    const payloadBytes = fromBase64Url(parts[1]!);
    const signature = fromBase64Url(parts[2]!);
    if (!payloadBytes || !signature || signature.length !== 64) return { ok: false, reason: "malformed" };

    let payload: SupporterPayload;
    try {
        const parsed: unknown = JSON.parse(decoder.decode(payloadBytes));
        if (typeof parsed !== "object" || parsed === null) return { ok: false, reason: "malformed" };
        const record = parsed as Record<string, unknown>;
        // A version this build does not know is a code from a newer app, not a forgery.
        if (record.v !== 1) return { ok: false, reason: "unsupported" };
        const name = cleanName(record.n);
        payload = name === undefined ? { v: 1 } : { v: 1, n: name };
    } catch {
        return { ok: false, reason: "malformed" };
    }

    try {
        const keyBytes = fromBase64Url(publicKey);
        if (!keyBytes) return { ok: false, reason: "not-configured" };
        const key = await crypto.subtle.importKey("raw", keyBytes, { name: "Ed25519" }, false, ["verify"]);
        const valid = await crypto.subtle.verify({ name: "Ed25519" }, key, signature, payloadBytes);
        return valid ? { ok: true, payload } : { ok: false, reason: "invalid" };
    } catch {
        return { ok: false, reason: "invalid" };
    }
}
