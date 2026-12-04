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
npm test                # the anti-cheat, moderation and classroom tests
npm run deploy
npm run funnel          # where players give up, per level (see "Level funnel" below)
```

Local development needs its own pepper. Create `worker/.dev.vars` (gitignored):

```
PASSWORD_PEPPER="any-long-random-string-for-local-use"
```

Do not also create a `.env` — if `.dev.vars` exists, `.env` is silently ignored and you will spend
an afternoon wondering why an edit had no effect.

To point the site at this local Worker, put `NEXT_PUBLIC_ACCOUNT_API_URL=http://localhost:8787` in
`apps/git-mastery/.env.local`, not in a `.env.local` at the repository root: Next reads env files
from the app's folder, and without the variable the account UI silently stays hidden.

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
`apps/git-mastery/src/test/worker/catalog-parity.test.ts` checks the numbers in this paragraph
against the catalog, so they cannot go stale.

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
  `apps/git-mastery/src/lib/seasonalEvents.ts`, and
  `apps/git-mastery/src/test/worker/seasonal-parity.test.ts` walks both across two years of
  instants, because a disagreement about when December starts would move a signed-in player's
  balance on sync.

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
  computed in `src/achievements.ts`, and `apps/git-mastery/src/test/worker/achievements-parity.test.ts` runs
  the game's and the Worker's rules over the same generated saves so a badge cannot differ between your
  screen and the board. The snapshot is kept in memory for an hour. The only write the board ever causes is
  a player flipping the opt-out switch (`POST /v1/account/leaderboard`, column `users.leaderboard_hidden`).
  Accounts are visible by default, with the notice shown at registration. Hiding takes effect at once: each
  response re-checks the (at most ~100) listed accounts by primary key, so a stale snapshot never shows
  someone who has opted out or still shows an old name.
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

## Classrooms

Teachers make a class from any mix of levels, students join it with a code, and the teacher sees how
far each student got. Like the leaderboard, a class reads progress that already exists. It is never
a second copy of it, and it cannot touch the ledger or the coin ceiling.

- **Roles.** Every account states at registration whether it learns or teaches (`users.role`,
  migration `0004`). Accounts from before then, and registrations from older clients that send no
  role, are students. Teachers still play and sync like anyone else; the role only decides who may
  create classes (teachers) and who may join them (students). `POST /v1/account/role` switches it,
  and refuses with `owns_classes` while a teacher still owns classes and with `member_of_classes`
  while a student is still in one (a teacher's screens list only the classes they teach, so those
  would drop out of sight). Both guards sit inside the UPDATE, as the role checks sit inside the
  INSERTs that create and join a class, so a switch racing a create or a join cannot both win.
- **What is stored.** A class is one row in `classes` (name, note, the ordered level list as JSON,
  `sequential`, `join_open`, `due_at`, and `graph_visible`/`graph_interactive` and `visual_mode` (migration
  `0005`), which the student's browser applies to the commit graph and the cards board on the class's
  levels) and one row per member in
  `class_members`. Those rows are
  all a class ever writes: written when the class is created or its settings change, one when a
  student joins, deleted when they leave or the class goes. Playing a level writes exactly what it
  wrote before classes existed. `src/classroom.ts` holds the rules
  (codes, limits, validation) as a pure module, `src/classes.ts` the routes, `src/db.ts` the SQL.
- **Join codes.** Eight characters from a 31-letter alphabet without I, L, O, 0 or 1, drawn with
  `crypto.getRandomValues` and rejection sampling (bytes 248 to 255 are thrown away rather than
  folded onto the first letters), inserted with `ON CONFLICT(code) DO NOTHING` and redrawn on a
  collision, at most five times. That is about 40 bits, so the throttles on joining and previewing
  are there against load, not guessing. A new code stops the old one at once; closing joining keeps
  the code and refuses newcomers, while existing members are untouched.
- **The dashboard.** For its owner, `GET /v1/classes/:id` runs two statements in one batch: the
  members with their cursor, and the members' `events` and `level_stars` rows for the class's
  levels. The levels go in as one JSON parameter that `json_each` unpacks, so each member's ledger is
  probed by primary key once per class level. Nobody's ledger is scanned, no statement runs per
  member, and nothing binds one parameter per level (D1 allows 100 per statement). The tests assert
  that the statement count does not grow with the class and that both query plans use only indexes.
- **Privacy.** A student sees the class, its note, its levels and the teacher's username, and never
  another student. The teacher sees each member's username and their progress on the class's
  levels only: when each was first cleared, its stars, which class level the student is on right
  now and when they last cleared one of them. Where they play outside the class, and when, stays
  out: the cursor counts only while it is on a class level, and never with its time, which is the
  time of the last sync (an arcade game, a purchase or a sign-in sets it too). Not their score, coins, purchases, arcade results or any other level. Progress
  made before joining counts, which the join page says before anyone joins. Asked about by anyone
  else, a class answers `class_not_found`, word for word what a class that does not exist answers,
  so the sequential ids reveal nothing. Leaving, being removed, deleting a class and deleting an
  account all take the membership rows with them (`ON DELETE CASCADE`).
- **Limits.** 30 classes per teacher, 200 members per class, 20 classes per student, 120 levels per
  class, names of 1 to 60 characters, notes of up to 500. Each cap is checked inside the INSERT that
  would cross it (`INSERT ... SELECT ... WHERE (SELECT COUNT(*) ...) < cap`), so two students taking
  the last seat at once cannot both get it. Names and notes are stored in NFC with control and format
  characters removed, except the zero-width joiner and non-joiner that Persian words and emoji need.
  `apps/git-mastery/src/test/worker/classroom-parity.test.ts` checks the client's copy of the
  limits, the alphabet, code normalisation and the level list against this Worker.

What a dashboard load costs: about 4 rows read per member, plus about 3 per class level a member has
cleared. Measured in local D1, a class of 30 students and 20 levels with every level cleared and
starred reads about 2,000 rows; the largest class the limits allow (200 students, all 55 levels, all
cleared) about 34,000, under 1% of the daily 5M. The cost follows the class and never the number of
accounts, but it is paid on every load: a dashboard refreshed once a minute through a six-hour school
day is 360 loads, about 700,000 rows for that class of 30, and more than the whole daily quota for
the largest one. So the teacher's Progress tab refreshes itself every 3 minutes, only while the
browser tab is visible (plus once on coming back to it, if the last load is older than that), and
stops refreshing itself after 90 minutes in which nobody touched the page; the refresh button always
works. For the class of 30 students and 20 levels that is at most 20 loads, about 40,000 rows, per
hour on screen, and a dashboard left open on a projector stops after about 30 loads (60,000 rows).
The largest class would read about 680,000 rows an hour, which is what the idle stop is for. The
timing lives in `apps/git-mastery/src/components/classroom/teacher/autoRefresh.ts` in the game. The
client's manners are not the bound, though: `RL_CLASS_READ` lets one account open a class (and save
one, since a save answers with the dashboard) 12 times a minute, so a script cannot loop the largest
dashboard faster than about 400,000 rows a minute per account. `GET /v1/classes` reads each class an
account teaches plus its member range for the count, and each class it has joined.

Deploying it: apply migration `0004` **before** deploying the Worker that uses it. The new Worker
reads `users.role` with every session, so the other order turns every signed-in request into a 500
until the migration lands.

```bash
npx wrangler d1 migrations apply gitmastery-accounts --remote
npx wrangler deploy
```

The new rate-limit bindings are optional and fail open like the others: `RL_CLASS_JOIN` (namespace
1006, 10 a minute: joining per account), `RL_CLASS_WRITE` (1007, 30 a minute: a teacher's writes and
role switches, per account), `RL_CLASS_PREVIEW` (1008, 120 a minute: previewing a code per IP, sized
for a whole class opening the invite link from one school address) and `RL_CLASS_READ` (1009, 12 a
minute: opening or saving a class, per account).

## Other apps (SQL Mastery)

One account serves every Mastery app. Identity is shared: registration, sign-in, sign-out, the
password, the username, the role and deleting the account are the routes above, unchanged, and their
answers keep carrying Git's `state` for the deployed Git client. Another app ignores that `state`
and asks for its own progress under `/v1/apps/:app`. Each app runs on its own origin, so it keeps its
own token (`sql-mastery-token`, `sql-mastery-username`, `sql-mastery-role` in `localStorage`) and the
player signs in once per app. Like Git, the app shows no account UI at all unless it was built with
`NEXT_PUBLIC_ACCOUNT_API_URL`.

| Route                      | Body                                                    | Answer                              |
| -------------------------- | ------------------------------------------------------- | ----------------------------------- |
| `GET /v1/apps/:app/state`  |                                                         | `{ app, levels, cursor }`           |
| `POST /v1/apps/:app/sync`  | `{ levels: [{ id, stars, at }], cursor? }`, at most 100 | `{ app, levels, cursor, rejected }` |
| `POST /v1/apps/:app/reset` |                                                         | `{ app, levels: {}, cursor: null }` |

`levels` in an answer is `{ [levelId]: { stars: 1 | 2 | 3, at: ISO 8601 } }`, and `cursor` is a level
id or `null`. All three need the bearer token (`401 unauthorized` without one), carry the same CORS
headers as every route, and spend the same per-account `RL_SYNC_USER` budget as `/v1/sync`
(`429 rate_limited`, `Retry-After: 10`). A spent D1 quota answers `503 storage_quota_exhausted`.

- **Which apps.** `:app` must be in the registry in `src/apps.ts`; today that is only `sql`. Git and
  every unknown id answer `404 unknown_app`. Git is left out on purpose: its progress is the ledger
  behind `/v1/sync`, which prices levels and feeds the leaderboard and the classrooms. The reverse
  holds too: **an app other than Git must never write through `/v1/sync`.** The ledger would accept
  its levels at zero reward, and they would show up in Git's `completedLevels`, inflate the
  leaderboard's level count and grow the ledger every Git sync reads.
- **What a sync may claim.** Level ids must be in the app's catalog (`src/catalogs/sql.ts`). A
  well-formed id that is not (a level the site shipped before this Worker learned of it) is answered
  in `rejected` and not stored; the client keeps it and sends it again later, so the order of deploys
  loses nothing. A malformed entry (an id that is not lowercase words joined by dashes, stars outside
  1 to 3, a time that does not parse), more than 100 entries or a malformed cursor refuse the whole
  body with `400 malformed`; a body over 16 KB is `413 payload_too_large`. Repeats of one id in a
  request are merged. Times from the future are clamped to now, and times before 2024 to 2024. An
  absent or `null` cursor leaves the stored one alone, so a fresh device cannot erase another
  device's position; a cursor outside the catalog is ignored.
- **Stars and times.** Stars only ever go up. The stored time is the first completion: the earliest
  `at` any device has sent for that level, in whole seconds. The upsert's `WHERE` makes a resend that
  changes neither a no-op, so a client sending everything it has costs reads, not writes.
- **Storage.** Migration `0006` adds `app_progress (user_id, app, level_id, stars, completed_at)` and
  `app_cursor (user_id, app, level_id, updated_at)`, both `STRICT, WITHOUT ROWID` with the primary key
  leading with `(user_id, app)`, so a sync writes one row per improved level and nothing else. There
  is deliberately no `CHECK` on `app`: SQLite can only change a CHECK by rebuilding the table, and a
  rebuild of a table other tables reference cascades its deletes in D1. Which apps exist is the
  registry's decision, and a new app needs no migration. The migration also adds `classes.app`
  (default `'git'`), which says which app a class teaches (see the next point).
- **Classes.** Every class belongs to one app. The `/v1/classes` routes take it from `?app=`
  (`?app=sql`); no `app`, or `app=git`, is Git, which is every request the Git client sends, so Git's
  routes and answers are byte for byte what they were. An app outside the registry is
  `404 unknown_app`. A class of another app does not exist for these routes: it is never listed,
  opened, changed or left through them (`404 class_not_found`). Only the two routes that start from a
  code say where the code belongs: `GET /v1/classes/preview` and `POST /v1/classes/join` answer
  `409 { error: "wrong_app", app }`, checked before membership, and nothing is joined. Every class of
  another app carries `app` in its answers, and the list carries it too, which is how the client
  tells this Worker from an older one that ignores `?app=` (it then shows "server outdated" rather
  than Git's classes). An SQL class with no level list follows the whole SQL catalog, in catalog
  order, and its dashboard reads `app_progress` and `app_cursor` for that app only. The caps
  (classes per teacher, classes per student) and the role are shared by all apps.
- **Resetting.** `POST /v1/apps/:app/reset` deletes that app's rows for the account and nothing
  else. `POST /v1/account/reset` stays Git only and never touches another app's progress.
- **Deleting the account deletes every app's progress.** `DELETE /v1/account` cascades to
  `app_progress` and `app_cursor` as well as to Git's rows. The delete dialog of every app has to say
  so. A password change signs out every device of every app, for the same reason.
- **Reserved names.** `sqlmastery`, `sql-mastery` and `mastery` are reserved like `gitmastery`.
  Before deploying, check that nobody holds one already:
  `SELECT username FROM users WHERE username_key IN ('sqlmastery', 'mastery')` (keys are folded, so
  `sql-mastery` is `sqlmastery`). An existing account keeps its name; only new claims are refused.
- **The catalog.** `src/catalogs/sql.ts` is a copy of the game's level ids, not an import, because
  the Worker bundles nothing from the apps.
  `apps/sql-mastery/src/test/worker-catalog.test.ts` fails as soon as the two differ, so a new level
  (the advanced course, for one) is added to both in the same change.

Deploying it, in this order:

```bash
# 1. A backup, and a Time Travel bookmark to come back to.
npx wrangler d1 export gitmastery-accounts --remote --output=backup-before-0006.sql
npx wrangler d1 time-travel info gitmastery-accounts
# 2. The migration, before the Worker that reads it. It only adds tables and a column, so the
#    Worker running now keeps working on the new schema.
npx wrangler d1 migrations apply gitmastery-accounts --remote
# 3. The Worker.
npx wrangler deploy
```

Deployed the other way round, Git keeps working, but every `/v1/apps` route answers 500 until the
migration lands.

**The SQL origin is not in `ALLOWED_ORIGINS` yet**, because SQL Mastery's domain is not decided
(see the TODO in `wrangler.jsonc`). Until it is added there and the Worker redeployed, the deployed
SQL site cannot sign in. Add the exact origins (with and without `www.` if both are served);
Cloudflare Pages preview URLs (`*.pages.dev`) never match an exact list, so sign-in does not work on
previews. Local development needs nothing: SQL Mastery's dev server on `http://localhost:3001` is
allowed by the same localhost rule as Git's whenever the Worker runs under `wrangler dev`.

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
