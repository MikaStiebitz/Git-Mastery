#!/usr/bin/env node
/**
 * Supporter codes for GitMastery (see src/lib/supporter/code.ts for the format).
 *
 *   npm run supporter:init                 create the key pair, rewrite src/lib/supporter/publicKey.ts
 *   npm run supporter:sync                 write the public key of an existing key into publicKey.ts
 *   npm run supporter:issue                one code for everyone (put it in the sponsor welcome message)
 *   npm run supporter:issue -- "Ada"       a code that thanks "Ada" by name
 *
 * The private key stays on this machine, in ~/.gitmastery-supporter-key (mode 600), or wherever
 * GITMASTERY_SUPPORTER_KEY points. Never commit it. Whoever holds it can make codes.
 */
import { createPublicKey, generateKeyPairSync, sign, createPrivateKey } from "node:crypto";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicKeyFile = process.env.GITMASTERY_PUBLIC_KEY_FILE ?? join(root, "src/lib/supporter/publicKey.ts");
const keyFile = process.env.GITMASTERY_SUPPORTER_KEY ?? join(homedir(), ".gitmastery-supporter-key");

const toBase64Url = buffer => Buffer.from(buffer).toString("base64url");

function init() {
    if (existsSync(keyFile) && !process.argv.includes("--force")) {
        console.error(
            `A key already exists at ${keyFile}. Use "npm run supporter:sync" to write its public key into the repo.`,
        );
        console.error("Issuing codes with a new key would invalidate every code");
        console.error("handed out so far. Pass --force only if you really want that.");
        process.exit(1);
    }
    const { publicKey, privateKey } = generateKeyPairSync("ed25519");
    // The last 32 bytes of the SPKI encoding are the raw public key the browser imports.
    const raw = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
    writeFileSync(keyFile, privateKey.export({ format: "pem", type: "pkcs8" }), { mode: 0o600 });
    chmodSync(keyFile, 0o600);

    const source = readFileSync(publicKeyFile, "utf8").replace(
        /export const SUPPORTER_PUBLIC_KEY = "[^"]*";/,
        `export const SUPPORTER_PUBLIC_KEY = "${toBase64Url(raw)}";`,
    );
    writeFileSync(publicKeyFile, source);
    console.log(`Private key written to ${keyFile} (keep it, back it up, never commit it).`);
    console.log(`Public key written to ${publicKeyFile} — commit that file.`);
    console.log("Now run: npm run supporter:issue");
}

/** Rewrite publicKey.ts from the private key already on this machine (e.g. in a fresh checkout). */
function sync() {
    if (!existsSync(keyFile)) {
        console.error(`No private key at ${keyFile}. Run: npm run supporter:init`);
        process.exit(1);
    }
    const raw = createPublicKey(createPrivateKey(readFileSync(keyFile)))
        .export({ format: "der", type: "spki" })
        .subarray(-32);
    const source = readFileSync(publicKeyFile, "utf8").replace(
        /export const SUPPORTER_PUBLIC_KEY = "[^"]*";/,
        `export const SUPPORTER_PUBLIC_KEY = "${toBase64Url(raw)}";`,
    );
    writeFileSync(publicKeyFile, source);
    console.log(`Public key of ${keyFile} written to ${publicKeyFile} — commit that file.`);
}

function issue(name) {
    if (!existsSync(keyFile)) {
        console.error(`No private key at ${keyFile}. Run: npm run supporter:init`);
        process.exit(1);
    }
    const payload = { v: 1 };
    if (name) payload.n = name.slice(0, 40);
    const payloadBytes = Buffer.from(JSON.stringify(payload), "utf8");
    const signature = sign(null, payloadBytes, createPrivateKey(readFileSync(keyFile)));
    console.log(`GM1.${toBase64Url(payloadBytes)}.${toBase64Url(signature)}`);
}

const [command, ...rest] = process.argv.slice(2);
if (command === "init") init();
else if (command === "sync") sync();
else if (command === "issue")
    issue(
        rest
            .filter(arg => !arg.startsWith("--"))
            .join(" ")
            .trim(),
    );
else {
    console.error("Usage: supporter-code.mjs init | sync | issue [name]");
    process.exit(1);
}
