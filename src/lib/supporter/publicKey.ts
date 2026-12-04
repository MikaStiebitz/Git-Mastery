/**
 * The public half of the key that signs supporter codes, as base64url of the raw 32-byte Ed25519 key.
 *
 * Public by construction: it can only check a signature, never make one, so it belongs in the
 * client bundle. `npm run supporter:init` creates the key pair, keeps the private half on the
 * maintainer's own machine and rewrites this file. Until that has run it is empty, and the app
 * behaves as if supporter codes did not exist (no code field, no perk list).
 */
export const SUPPORTER_PUBLIC_KEY = "A2zoLwNAMvCwukVQvhVaOxDWidRwO-sN_2AqBFBU7xY";
