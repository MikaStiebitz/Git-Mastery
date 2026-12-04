# Supporter codes

Supporters of GitMastery get cosmetic thank-yous: the **Barista** terminal theme, the secret `coffee`
command and a filled heart in the top bar (and the support reminders stop). They are unlocked with a
code. Nothing that teaches or grades is behind a code.

## How it works

A code looks like `GM1.<payload>.<signature>`. The payload is a tiny JSON object (`{"v":1,"n":"Ada"}`,
the name is optional) and the signature is Ed25519 over it. The app only holds the **public** key
(`apps/git-mastery/src/lib/supporter/publicKey.ts`), so it can recognise a code but not make one. There is no server
and no database: the player's browser checks the code and remembers `gitmastery-supporter` in
localStorage. It is deliberately not a licence system. A leaked code unlocks a coffee theme for
strangers, which costs nothing; if that ever bothers you, create a new key pair.

Until a key pair exists the public key is empty and the app behaves as if codes did not exist (no
code field, no perk list, no Barista tile).

## One-time setup

```bash
npm run supporter:init
```

This creates the key pair, keeps the **private** key in `~/.gitmastery-supporter-key` (mode 600, or
wherever `GITMASTERY_SUPPORTER_KEY` points) and writes the public key into
`apps/git-mastery/src/lib/supporter/publicKey.ts`. Commit that file, never the private key. Back the private key up:
without it you can still verify old codes, but you cannot make new ones, and a second `init` refuses
to overwrite it (`--force` replaces it and invalidates every code handed out so far).

If the private key already exists (a second checkout, a fresh clone), run `npm run supporter:sync`
instead: it writes the matching public key into `apps/git-mastery/src/lib/supporter/publicKey.ts`.

## Handing out codes

```bash
npm run supporter:issue            # one code for everyone
npm run supporter:issue -- "Ada"   # a code that greets "Ada" by name
```

The simplest set-up needs no manual work per supporter: put the anonymous code into the **welcome
message** of the GitHub Sponsors tiers and into the Buy Me a Coffee **thank-you message**. Supporters
paste it under the heart in the top bar, "I have a supporter code".

## The support reminder

Defined in `apps/git-mastery/src/lib/support/nudge.ts`: it appears on the home page (a dialog) and under a solved
level (a small card) after five solved levels and ten minutes, never for supporters or pupils in a
class, and every showing counts, so the next one waits longer (2, 5, 10, 21, then every 30 days). A
tap on a sponsor link pauses it for 60 days.
