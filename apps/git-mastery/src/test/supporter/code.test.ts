// @vitest-environment node
import { execFileSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
    CODE_PREFIX,
    cleanCode,
    cleanName,
    encodeSupporterCode,
    fromBase64Url,
    supporterCodesConfigured,
    toBase64Url,
    verifySupporterCode,
    type SupporterPayload,
} from "~/lib/supporter/code";

function makeKeys() {
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    const raw = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
    return { publicKey: toBase64Url(raw), privateKey };
}

function issue(privateKey: ReturnType<typeof makeKeys>["privateKey"], payload: SupporterPayload): string {
    const bytes = Buffer.from(JSON.stringify(payload), "utf8");
    return encodeSupporterCode(payload, sign(null, bytes, privateKey));
}

describe("supporter codes", () => {
    const keys = makeKeys();

    it("accepts a genuine code, with and without a name", async () => {
        const named = await verifySupporterCode(issue(keys.privateKey, { v: 1, n: "Ada" }), keys.publicKey);
        expect(named).toEqual({ ok: true, payload: { v: 1, n: "Ada" } });
        const anonymous = await verifySupporterCode(issue(keys.privateKey, { v: 1 }), keys.publicKey);
        expect(anonymous).toEqual({ ok: true, payload: { v: 1 } });
    });

    it("survives the mangling an email or chat client does to a pasted code", async () => {
        const code = issue(keys.privateKey, { v: 1, n: "Ada" });
        const mangled = `  “${code.slice(0, 30)}\n${code.slice(30)}”  `;
        expect((await verifySupporterCode(mangled, keys.publicKey)).ok).toBe(true);
    });

    it("refuses a code signed by someone else's key", async () => {
        const stranger = makeKeys();
        const result = await verifySupporterCode(issue(stranger.privateKey, { v: 1 }), keys.publicKey);
        expect(result).toEqual({ ok: false, reason: "invalid" });
    });

    it("refuses a payload that was edited after signing", async () => {
        const [prefix, , signature] = issue(keys.privateKey, { v: 1, n: "Ada" }).split(".");
        const forged = `${prefix}.${toBase64Url(new TextEncoder().encode('{"v":1,"n":"Mallory"}'))}.${signature}`;
        expect(await verifySupporterCode(forged, keys.publicKey)).toEqual({ ok: false, reason: "invalid" });
    });

    it.each([
        ["", "malformed"],
        ["hello", "malformed"],
        ["GM1.abc", "malformed"],
        [`${CODE_PREFIX}.!!!.???`, "malformed"],
        [`${CODE_PREFIX}.e30.${"A".repeat(10)}`, "malformed"],
    ])("calls %j malformed rather than throwing", async (input, reason) => {
        expect(await verifySupporterCode(input, keys.publicKey)).toEqual({ ok: false, reason });
    });

    it("tells a code from a newer app apart from a forgery", async () => {
        const future = issue(keys.privateKey, { v: 2 } as unknown as SupporterPayload);
        expect(await verifySupporterCode(future, keys.publicKey)).toEqual({ ok: false, reason: "unsupported" });
    });

    it("does nothing until a key has been created", async () => {
        expect(supporterCodesConfigured("")).toBe(false);
        expect(await verifySupporterCode(issue(keys.privateKey, { v: 1 }), "")).toEqual({
            ok: false,
            reason: "not-configured",
        });
    });

    it("never prints markup or control characters from a name", async () => {
        expect(cleanName("<b>Ada</b>\u0007")).toBe("bAda/b");
        expect(cleanName("   ")).toBeUndefined();
        expect(cleanName(42)).toBeUndefined();
        expect(cleanName("x".repeat(100))).toHaveLength(40);
        const code = issue(keys.privateKey, { v: 1, n: "<script>" });
        const result = await verifySupporterCode(code, keys.publicKey);
        expect(result.ok && result.payload.n).toBe("script");
    });

    it("round-trips base64url and rejects characters outside it", () => {
        const bytes = Uint8Array.from([251, 255, 0, 1, 2, 250]);
        expect([...fromBase64Url(toBase64Url(bytes))!]).toEqual([...bytes]);
        expect(fromBase64Url("a+b")).toBeNull();
        expect(cleanCode(" a b\n“c” ")).toBe("abc");
    });
});

describe("scripts/supporter-code.mjs", () => {
    it("makes codes the app accepts, from the key it just created", async () => {
        const dir = mkdtempSync(join(tmpdir(), "supporter-"));
        const publicKeyFile = join(dir, "publicKey.ts");
        copyFileSync(join(process.cwd(), "src/lib/supporter/publicKey.ts"), publicKeyFile);
        const env = {
            ...process.env,
            GITMASTERY_SUPPORTER_KEY: join(dir, "key"),
            GITMASTERY_PUBLIC_KEY_FILE: publicKeyFile,
        };
        const script = join(process.cwd(), "scripts/supporter-code.mjs");

        execFileSync("node", [script, "init"], { env });
        const publicKey = /SUPPORTER_PUBLIC_KEY = "([^"]+)"/.exec(readFileSync(publicKeyFile, "utf8"))![1]!;
        const code = execFileSync("node", [script, "issue", "Grace Hopper"], { env }).toString().trim();

        expect(await verifySupporterCode(code, publicKey)).toEqual({ ok: true, payload: { v: 1, n: "Grace Hopper" } });

        // `sync` derives the very same public key from the private key, for a fresh checkout.
        copyFileSync(join(process.cwd(), "src/lib/supporter/publicKey.ts"), publicKeyFile);
        execFileSync("node", [script, "sync"], { env });
        expect(/SUPPORTER_PUBLIC_KEY = "([^"]+)"/.exec(readFileSync(publicKeyFile, "utf8"))![1]).toBe(publicKey);

        // A second init must not silently replace the key and orphan every code already sent out.
        expect(() => execFileSync("node", [script, "init"], { env, stdio: "pipe" })).toThrow();
    });
});
