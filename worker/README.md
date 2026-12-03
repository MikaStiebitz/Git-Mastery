# GitMastery accounts

The optional account API. Username and password, no email, no recovery.

The game does not need this. GitMastery is a static export on GitHub Pages and stores progress in
`localStorage`; an account only lets someone pick that progress up on another device. If this
Worker is never deployed, or goes down, or the site is built without `NEXT_PUBLIC_ACCOUNT_API_URL`,
the game behaves exactly as it did before accounts existed.

## Deploying it, first time

```bash
cd worker
npm install
npx wrangler login
```

Generate the password pepper and store it. **Write it down somewhere safe first** — it is not
recoverable and not derivable, and losing it makes every existing password unverifiable:

```bash
openssl rand -base64 32
npx wrangler secret put PASSWORD_PEPPER
```

Paste the value at the prompt. Do not pass it with `--value=`; that puts it in your shell history.

The database already exists (`gitmastery-accounts`, id in `wrangler.jsonc`). Apply the schema and
deploy:

```bash
npx wrangler d1 migrations apply gitmastery-accounts --remote
npx wrangler deploy
```

`wrangler deploy` prints the Worker's URL. Set it as a **repository variable** (not a secret) named
`ACCOUNT_API_URL` under Settings → Secrets and variables → Actions → Variables, next to the
`CLOUDFLARE_ANALYTICS_TOKEN` that is already there. The deploy workflow passes it to the build as
`NEXT_PUBLIC_ACCOUNT_API_URL`.

Then check it answers:

```bash
curl https://<your-worker-url>/v1/health
```

## Everyday commands

```bash
npm run dev             # local Worker at :8787, against a local D1 file
npm run typecheck
npm test                # the anti-cheat and moderation tests
npm run deploy
npm run funnel          # where players give up, per level (see "Level funnel" below)
```

Local development needs its own pepper. Create `worker/.dev.vars` (gitignored):

```
PASSWORD_PEPPER="any-long-random-string-for-local-use"
```

Do not also create a `.env` — if `.dev.vars` exists, `.env` is silently ignored and you will spend
an afternoon wondering why an edit had no effect.

## What is safe to commit

`wrangler.jsonc` is committed, `database_id` and all. That id is not a secret: D1 has no public
endpoint, so it is inert without an account-scoped API token, and `wrangler d1 create` writes it
into your config for you. `account_id` is deliberately absent — `wrangler login` supplies it.

`PASSWORD_PEPPER` is the only real secret, it lives only in Cloudflare's secret store and in
`.dev.vars`, and it has **no fallback default in code**. A deploy that forgets it returns 500 from
every authenticated route, loudly, which is the correct failure: a `?? "dev-secret"` would publish
the production key to a public repository the first time one deploy missed the secret.

Session tokens need no secret at all — they are random values whose SHA-256 is stored — so there is
nothing else here that could leak.

## How the anti-cheat works

The wire protocol has no coins field. Not a validated one, not a signed one — none.

A sync request says what the player _did_ ("cleared intro/3", "bought golden-terminal") and the
server prices it from `src/catalog.ts`. So editing `coins: 999999` in localStorage does not fail
validation; it has nowhere to go. There is no field it could travel in.

The ledger in D1 is append-only with `PRIMARY KEY (user_id, key)`, and **the server builds every
key itself** from a catalog-validated fact. That is what caps the economy: the key space is finite —
one row per level, minigame, shop item and egg — so the most an account can ever mint at the
standard rate is 785 coins: every level, every minigame's advertised reward and the egg, as
`maxEarnableCoins()` in `src/catalog.ts` adds them up. No row is ever worth more than twice its base
(`MAX_COIN_MULTIPLIER`), so 1,570 coins with every row earned doubled. Not "hard to exceed";
arithmetically unable to. The whole shop costs 1,045, so the ceiling is load-bearing rather than
decorative: a full-price player cannot own everything without having played through a doubling.
It holds without the three limited themes too: the permanent items alone cost 805. That matters,
because a limited theme is only on sale a few weeks a year and is charged no more than the balance
can cover, so it cannot be what keeps the ceiling below the shop.
`src/test/worker/catalog-parity.test.ts` checks the numbers in this paragraph against the catalog, so
they cannot go stale.

Accepting a client-chosen `key` would void all of this, which is why `ClientEvent` in `types.ts`
does not have one.

What this does **not** stop: the server has no Git simulator, so it cannot tell a real completion
from a forged POST. Someone who reads this repository can unlock the whole game without playing it.
That is deliberate — the design converts unbounded, trivial cheating (edit one number) into
bounded, deliberate cheating (read the source, forge a request, gain at most what an honest player
could have earned), in a game with no prizes.

## Double XP and seasonal events

Two things double a row's coins, and each is priced by the server from the fact's own timestamp:

- **Double XP**, the shop item, doubles score and coins for seven days from the purchase.
- **A seasonal event** doubles coins only, never score: XP is what the leaderboard ranks, and where
  someone ranks should not depend on the month they played in. The calendar is `SEASONAL_EVENTS` in
  `src/catalog.ts` — Git Birthday (7–13 April), Open Source October (1–31 October) and Code Freeze
  (1–31 December), whole UTC days, start and end inclusive, every year. It is a copy of the game's
  `src/lib/seasonalEvents.ts`, and `src/test/worker/seasonal-parity.test.ts` walks both across two
  years of instants, because a disagreement about when December starts would move a signed-in
  player's balance on sync.

They never stack. A row's coins are priced at the _larger_ of the two multipliers, not their product,
so an event during Double XP is still 2x, not 4x, and the ceiling above is the one Double XP alone
always implied. Imported history (the first merge of an anonymous save) is priced at 1x, as before.
`multiplier` on a ledger row records the coin multiplier, i.e. what `coins_delta` was priced at; score
needs no column of its own because `score_delta` is stored as paid. Before events existed the two
were always equal, so every older row already means exactly this and no migration is needed.

Each event sells one limited terminal theme (`frost-terminal`, `confetti-terminal`,
`lantern-terminal`, 80 coins each). The game only offers one while its event runs, but the server
does not refuse one bought outside the window: it is cosmetic, an honest client already gates it,
and an offline outbox can deliver a purchase made on 31 December days into January. Refusing that
would take a bought theme back off a player who did nothing wrong, to stop a cheat that gains nothing.

For the same reason a limited theme is never refused for want of coins: it costs what the balance
can still cover, up to its price (`isLimitedItem` in `src/catalog.ts`). The client only sells one to a
player who could pay, so a shortfall means the two sides priced the coins differently — typically a
December save merged into a new account, whose history is imported at 1x — and a refusal would delete
a theme that cannot be bought again for up to a year. A regular item can be bought again, so it is
still refused. The balance never goes below zero and purchases only remove coins, so neither the
ceiling nor the leaderboard moves.

When a signed-in balance can still move on sync: the game and the Worker price a fact by the same
rule at the same instant, so an ordinary sync changes nothing. The instant can differ, though. Imported
history is priced at 1x. And the watermark below clamps a fact forward, which can carry it out of its
window: a device that played offline on 31 December and syncs after another device already synced on
1 January, or a device clock running ahead of the server's in the first minutes of an event. The
clamp wins on purpose — pricing by the claimed time would let any fact be backdated into any event
since the account was created — so in those cases the balance drops by the doubled share.

What backdating can do: a fact's time is clamped to no earlier than the account's creation or the last
fact it synced, and no later than now. A forged client that has not synced since November can therefore claim its
January levels happened in December and be paid 2x for them — exactly what Double XP would have paid,
and still inside the 1,570 ceiling. That is the same bounded, deliberate cheating as everything above.

**Deploy the Worker before the site.** The site deploys on every push to `main`; this Worker is deployed
by hand (`npm run deploy` here). A site that knows about seasonal events talking to a Worker that does
not would pay double locally while the old Worker prices every in-window fact at 1x, so each signed-in
balance would drop by ten coins per level on the next sync — and the old Worker does not know the
limited themes either, so it would grant them for nothing and the balance would jump back up. Ship the
Worker first, then merge the site; with an event running, do it the same day.

## Stars, ranks and the leaderboard

None of these touch the ledger, so none of them can move the coin ceiling above.

- **Ranks** and **achievements** are derived on the client from the save. Nothing is stored for them.
- **Stars** (`level_stars`, migration `0002`) rate how cleanly a level was solved. Cosmetic and unpriced,
  so the table holds claims, not ledger rows. Only two- and three-star results are sent, one row per
  level at most, written when first earned or improved. The upsert's `WHERE excluded.stars >
level_stars.stars` makes a non-improving write a no-op, so a replay costs no written rows. Claims for
  levels the catalog does not know are dropped.
- **The leaderboard** (`GET /v1/leaderboard`) writes nothing. It has an overall board (XP), an arcade board
  per minigame and an all-games arcade total. Each listed player carries their unlocked achievements, and
  the response has a small profile per listed player (since, XP, levels, achievements, arcade bests), so
  opening a profile in the UI needs no second request. Everything is built from tables that already exist:
  `SUM(score_delta)` over the ledger for the overall board (one scan), `minigame_best` for the arcade
  boards (a small table), and the listed players' own rows for their achievements. Achievements are
  computed in `src/achievements.ts`, and `src/test/worker/achievements-parity.test.ts` runs the game's and
  the Worker's rules over the same generated saves so a badge cannot differ between your screen and the
  board. The snapshot is kept in memory for an hour. The only write the board ever causes is a player
  flipping the opt-out switch (`POST /v1/account/leaderboard`, column `users.leaderboard_hidden`). Accounts
  are visible by default, with the notice shown at registration. Hiding takes effect at once: each response
  re-checks the (at most ~100) listed accounts by primary key, so a stale snapshot never shows someone who
  has opted out or still shows an old name.
- **Arcade scores are clamped.** `minigame_best` is reported by the client, so `MINIGAME_SCORE_CEILING` in
  `src/catalog.ts` holds the highest score each game can produce (derivations in the comment), and a
  `bests` value above it is clamped. Unknown game ids are dropped. Ties on a board go to whoever set the
  score first (`achieved_at`, migration `0003`). A best is only written when it improves, so resending all
  of them on every sync no longer rewrites every row.

What the board costs: one scan of `events` per refresh per Worker isolate, i.e. roughly (ledger rows) x
(refreshes per day). The refresh interval is `LEADERBOARD_TTL_SECONDS` (default 3600, minimum 60) and is
stretched automatically so one isolate stays under `LEADERBOARD_DAILY_READ_BUDGET` (default 1,000,000 rows
a day) as the table grows: the board gets staler instead of the site getting slower. Isolates do not share
the cache, so this is a per-isolate bound, not a global one. D1's free read quota is a hard stop that
takes logins down with it, so watch `rows_read` after launch.

What it is not: **refereed**. The Worker cannot replay a level or a minigame run, so both are claims, and
a forged request can reach the top of a board. The design caps how far: one score per level and a finite
set of levels, and a ceiling per minigame, so forging reaches the best an honest run could score and no
higher, with ties ordered by who got there first. Treat the boards as friendly competition, which is also
what the page says. Stars are left off the boards for the same reason.

Deploying it: apply the migrations (`0002` and `0003`) first (`npx wrangler d1 migrations apply gitmastery-accounts --remote`),
then deploy. The new rate-limit binding `RL_LEADERBOARD_IP` is optional and fails open like the others.

## Level funnel: where players give up

`POST /v1/telemetry` collects an anonymous funnel per level, so the levels that lose people can be
found and reworked first: how many players start a level, open its hints, reset it, clear it, or
leave without clearing it, and how far into the level's objectives they got before they left.
`npm run funnel` turns it into a ranked table.

It is not part of the account system and does not touch D1. It writes to a Workers Analytics Engine
dataset, which has its own free quota, so it can never spend the 100k written rows a day that saving
progress depends on. It needs no secret and is routed before the pepper check.

### What is collected, and what is not

One data point per event. The event kinds are `start`, `hint` (the hints panel was opened),
`reset`, `complete` and `abandon`. Each carries:

| Column               | Meaning                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `index1`             | `stage/level`, e.g. `rebase/3`                                                               |
| `blob1`–`blob6`      | kind, stage, level, UI language, `terminal` or `visual`, course the player picked            |
| `double1`            | visible seconds spent on the level in this tab (a hidden tab does not count)                 |
| `double2`, `double3` | commands entered, commands the star rating counts as mistakes                                |
| `double4`            | 1 if the hints panel was opened during the attempt                                           |
| `double5`            | first objective not yet done, from 0 (`hint`, `reset`; `abandon`: furthest reached), else -1 |
| `double6`            | stars, on `complete`                                                                         |
| `double7`, `double8` | 1 and the replaced abandon's objective, when an event supersedes an earlier abandon          |
| `double9`            | schema version (1)                                                                           |

**Not collected:** no user or account id, no session or device id, no random per-visit token, no
IP address, no user agent, no cookies, no URL, no typed commands. The Worker sees the IP only as the
rate limiter's in-memory key; `src/funnelEvents.ts` has no field any of these could travel in, and
`test/telemetry.test.ts` checks that none reaches the dataset. Analytics Engine keeps data for three
months.

**Privacy signals switch it off.** There is no consent prompt: on the production site the funnel
runs for every visitor whose browser does not object, which is why it collects nothing that could
identify anyone. The game sends nothing when the browser sends Global Privacy Control or Do Not
Track, when the build has no `NEXT_PUBLIC_ACCOUNT_API_URL`, or in a development build or on
`localhost`. Its only storage is a small `sessionStorage` record per level, which dies with the tab.

A level counts once per tab session: a reload continues the attempt instead of starting another,
and a level that was already cleared is a replay and not tracked at all. A browser has no reliable
"leaving for good" event, only "the page is now hidden", which every tab switch fires too. So the
game sends an abandon when the page is hidden, and if the player comes back, the clear (or a later
abandon from further in) carries `double7 = 1` and supersedes it. The report subtracts those, so
every attempt nets out to exactly one clear or one abandon, stuck at the objective where the player
really stopped. That objective is the furthest the attempt reached: a reload, a reset or coming back
to the level later sets the level up again and puts its checklist back to the start, and without
this every reload would move the level's "stuck at" to objective 1.

Leaving a level inside the game settles only after five seconds, because the level page can drop a
level and show it again a moment later (React StrictMode remounts it, and "Next level" briefly shows
the previous level while the router loads the new URL); coming straight back is not giving up.

### What it costs

A first attempt at a level is two data points (start, then clear or abandon), plus one if the hints
were opened, plus one for each time the tab was hidden after making progress, plus resets (at most
five per attempt). Typically two to four, so a player clearing a whole course of about twenty
levels writes sixty to eighty. The free plan's 100,000 data points a day cover roughly 25,000 to 50,000
level attempts a day. The game never waits on a write, so reaching the ceiling can only cost funnel
rows, never gameplay or saving. A report run is two SQL queries against a free allowance of 10,000
a day.

The worst case is someone writing on purpose. The endpoint is anonymous, so the per-IP limiter
`RL_TELEMETRY_IP` is what bounds that, and it counts data points, not requests: 60 a minute per
address and Cloudflare location. One address can therefore write at most 86,400 a day, under the
quota, so a single script cannot blank a day's funnel on its own; it would take two addresses about
fourteen hours. Many addresses at once can, as with any anonymous endpoint, and the cost is still
only that day's funnel rows. Each request also counts towards the Worker's own request allowance,
like any other call to the account API; the game sends one request per batch, about one to three
per level played.

### Turning it on

The binding is already in `wrangler.jsonc` (`LEVEL_FUNNEL`, dataset `gitmastery_level_funnel`), with
an optional per-IP limiter `RL_TELEMETRY_IP` (60 data points a minute; a player writes one or two a
minute, so a classroom of about thirty behind one address still fits; it fails open like the
others). Deploy:

```bash
npx wrangler deploy
```

There is nothing to create by hand: the dataset appears with the first data point written. The site
needs nothing new either; it sends to the same `NEXT_PUBLIC_ACCOUNT_API_URL` the accounts use. To
switch the funnel off, delete the `analytics_engine_datasets` block and deploy: the endpoint then
answers 204 and discards everything, and the game cannot tell the difference.

### Reading it

Create a token for the SQL API: [API tokens](https://dash.cloudflare.com/profile/api-tokens) →
**Create Token** → **Create Custom Token**, one permission, **Account** → **Account Analytics** →
**Read**, limited to this account. The account id is on the Workers overview page.

```bash
cd worker
export CLOUDFLARE_ACCOUNT_ID=<account id>
export CLOUDFLARE_API_TOKEN=<that token>
npm run funnel                     # last 30 days, Markdown
npm run funnel -- --days 14        # any window up to 90 days
npm run funnel -- --json > funnel.json
npm run funnel -- --min-starts 50  # rank only levels with at least 50 starts
```

The report needs Node 22.18 or later, because it runs `src/funnelReport.ts` straight from
TypeScript. It ranks levels by an attention score: 60% the share of starts that gave up, 25% the
share that opened the hints, 15% failed commands per clear (five or more counts as the maximum). It
also shows the clear rate, the median and average time to clear, and the objective most abandons
stopped at. Levels with fewer than 20 starts (`--min-starts`) are listed as "not enough data"
instead of ranked, because two players leaving a level says nothing yet. Counts are weighted by
`_sample_interval`, since Analytics Engine samples at high volume.

### Trying it locally

`wrangler dev` accepts `POST /v1/telemetry` but discards Analytics Engine writes. To see what the
game sends, build or run the site with `NEXT_PUBLIC_ACCOUNT_API_URL` set, open it on `localhost`,
opt in once in the browser console, and watch the network panel for `/v1/telemetry`:

```js
localStorage.setItem("gitgud-funnel-dev", "1");
```

Events leave in one request about two seconds after the last one, so a start shows up a moment after
the level opens. An abandon from leaving a level inside the game waits five seconds more for the
level to come back. One from closing or reloading the page leaves at once by `sendBeacon`, after the
page is gone: turn on "Preserve log" to see it.

The flag only lifts the "not a production build of the real site" rule; Global Privacy Control and
Do Not Track still switch everything off.

## Things that will cost you an afternoon if you do not know them

- **PBKDF2 is capped at 100,000 iterations in production, and the cap is not enforced locally.**
  `wrangler dev`, Miniflare and vitest all happily run 600,000; production throws
  `DOMNotSupportedError` on the first registration. `src/crypto.ts` uses 50,000 and a test asserts
  it stays under the cap. `node:crypto.pbkdf2` is not a way around it — same check.
- **`crypto.subtle.timingSafeEqual` throws on a length mismatch** rather than returning false, so a
  truncated stored hash would 500 the login endpoint. `verifyPassword` checks lengths first.
- **D1's free daily limits became hard failures on 2026-09-01** (5M rows read, 100k written, per
  account, resetting at 00:00 UTC). The Worker returns `storage_quota_exhausted` and the client
  keeps its queue rather than discarding progress. Every index costs an extra written row on every
  insert, which is why `events` has none beyond its primary key.
- **`COLLATE NOCASE` and SQLite's `lower()` are ASCII-only**, so neither can make usernames unique
  case-insensitively for non-ASCII input. Folding happens in JS, into `username_key`.
- **`PRAGMA foreign_keys = OFF` silently does nothing** in D1 — it returns success and changes
  nothing. Cascades always apply.

## Moderation word lists

`src/moderation/wordlists.ts` is generated. Edit `scripts/gen-wordlists.mjs` — which holds the
curated additions, the reserved names and the false-positive exclusions — and regenerate:

```bash
node scripts/gen-wordlists.mjs
```

Source data is [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words),
CC-BY-4.0, kept as a devDependency so its licence stays out of the runtime tree.

The filter will occasionally reject a real name. `test/username.test.ts` has a list of surnames it
must not reject — add to it when someone reports one, then add the fragment to `NAME_WHITELIST`.
Renaming someone by hand is one query:

```sql
UPDATE users SET username = 'NewName', username_key = 'newname' WHERE username_key = 'oldname';
```
