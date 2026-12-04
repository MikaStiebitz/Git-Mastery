<div align="center">
  <h1>Dev Mastery</h1>

  <p><b>Learn the tools developers use by playing with them.</b><br/>
  Two browser games so far: <a href="https://gitmastery.me">Git Mastery</a> and <a href="https://sqlmastery.app">SQL Mastery</a>. Free, no ads, nothing to install.</p>

  <p>
    <a href="https://gitmastery.me"><b>Play Git Mastery</b></a> ·
    <a href="https://sqlmastery.app"><b>Play SQL Mastery</b></a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#contributing">Contributing</a> ·
    <a href="#support-this-project">Sponsor</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Git%20Mastery-gitmastery.me-B7F652?style=for-the-badge&labelColor=0C091F" alt="Git Mastery at gitmastery.me" />
    <img src="https://img.shields.io/badge/SQL%20Mastery-sqlmastery.app-FFA93A?style=for-the-badge&labelColor=0A1530" alt="SQL Mastery at sqlmastery.app" />
    <img src="https://img.shields.io/github/stars/MikaStiebitz/Dev-Mastery?style=for-the-badge&labelColor=0C091F&color=FDC94B" alt="GitHub stars" />
  </p>
</div>

<p align="center">
  <a href="https://gitmastery.me"><img src="./docs/screenshots/git-mastery-home.webp" alt="Git Mastery: a self-playing terminal next to a growing commit graph" width="49%" /></a>
  <a href="https://sqlmastery.app"><img src="./docs/screenshots/sql-mastery-home.webp" alt="SQL Mastery: Learn SQL by playing, with a console on the Byte Shop database" width="49%" /></a>
</p>

---

## 🎮 What it is

Most tutorials are something you read. These you **play**. You type real commands, the game
answers like the real tool, and nothing you break is ever real.

|                                              |                                                                                     |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| 🌿 **[Git Mastery](https://gitmastery.me)**  | A full Git simulation in your browser. Type commands, watch the commit graph react. |
| 🗄️ **[SQL Mastery](https://sqlmastery.app)** | A real SQLite database in your browser. Write queries against a little game shop.   |

Both run on the same design system, account system and learning engine, so an improvement to the
platform shows up in every app.

## 🌿 Git Mastery

<p align="center">
  <img src="./docs/screenshots/git-mastery-level-graph.webp" alt="A Git Mastery level: terminal on the left, the commit graph explaining what the last command did on the right" width="80%" />
</p>

```console
$ git switch -c feature
Switched to a new branch 'feature'
$ git commit -am "add cat gifs"
[feature 7b2d410] add cat gifs        ★ +50 XP
```

- 🖥️ **Real terminal and live commit graph.** The graph explains what each command did, and you can drag HEAD and branches around in it.
- 🎯 **Three courses**, from `git init` to `rebase` and `bisect`, plus a playground and a printable cheat sheet.
- 🃏 **Visual mode** for people who prefer clicking: play commands as cards.
- 🛟 **Help, I …** is an emergency finder for 31 real Git mishaps. **Real cases** lets you fix a colleague's repo while they chat with you.
- 🎓 **Final exam** at the end of every course: timed, no hints, graded on the repository you leave. Pass it to get the certificate.
- 🎲 **Play for it:** coins, a shop with terminal themes, five mini games, seasonal events, ranks and achievements.
- 🌍 **Seven languages:** English, German, Spanish, Persian, Hindi, Turkish and Portuguese (Brazil).
- 📲 **Installable and offline.** Add it to your home screen and keep playing on the train.

## 🗄️ SQL Mastery

<p align="center">
  <img src="./docs/screenshots/sql-mastery-level.webp" alt="A SQL Mastery level: the console shows the result grid and a Level complete banner" width="80%" />
</p>

- 🗃️ **Real SQLite** (official WebAssembly build). Everything runs on your device, nothing you type is sent anywhere.
- 📚 **Two courses, 41 levels:** Beginner (18) and Advanced (23), from `SELECT` to joins, subqueries and `GROUP BY`.
- ✅ **Graded on the result, not the wording.** Your query also runs on a hidden second dataset, so hard-coded answers fail.
- 🧱 **Query builder:** click your statement together and see the SQL it writes.
- 🔎 **Tables view** shows what an `INSERT`, `UPDATE` or `DELETE` changed, row by row.
- 🎓 **Basics pages** for people starting from zero: keys, relationships, ER diagrams and a join lab you can step through.
- 🌍 English and German.

<p align="center">
  <img src="./docs/screenshots/sql-mastery-joins.webp" alt="The SQL Mastery join lab: a LEFT JOIN drawn between two tables, with the real SQLite result below" width="80%" />
</p>

## 👥 For classes

One account works in every app (sign-up is optional, everything also works without). Teachers can
build a **class** from any mix of levels, share a join code and see where each student is stuck.

## 📣 Creators found it on their own

Nobody was paid for these. They just liked the game.

| Creator                                                                  | Reel                                                                                                                |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| [@softwarewithnick](https://www.instagram.com/softwarewithnick/)         | ["Master git easily 😎"](https://www.instagram.com/reel/DWoi-4RDliT/)                                               |
| [@softwarewithnick](https://www.instagram.com/softwarewithnick/)         | ["Master git easily 😎" — second reel](https://www.instagram.com/reel/DWojk9kgqUC/)                                 |
| [@staxx_ai](https://www.instagram.com/staxx_ai/)                         | ["Website no one really talks about… but should 👀"](https://www.instagram.com/reel/DXMVbNOEmWh/)                   |
| [@shivaconceptsolution](https://www.instagram.com/shivaconceptsolution/) | ["Want to master Git without crying over lost commits ever again? 😭"](https://www.instagram.com/reel/DRcloKUDRAd/) |

Posted about it somewhere? [Open an issue](https://github.com/MikaStiebitz/Dev-Mastery/issues/new)
and it goes on the list.

## 🧱 How it's built

An npm-workspaces monorepo. **Next.js 16** (static export), **TypeScript**, **Tailwind CSS 4**,
with the Git simulation, the SQL engine and the level system written from scratch.

| Folder                                   | What's in it                                                 |
| ---------------------------------------- | ------------------------------------------------------------ |
| [`apps/git-mastery`](./apps/git-mastery) | The Git game (gitmastery.me, GitHub Pages)                   |
| [`apps/sql-mastery`](./apps/sql-mastery) | The SQL game (sqlmastery.app, Cloudflare)                    |
| [`packages/`](./packages)                | Shared UI, translations, account client and the SQL engine   |
| [`worker/`](./worker)                    | Optional account API: a Cloudflare Worker with a D1 database |

The only backend is that account API, which carries progress between devices and feeds the
leaderboard. The games play fully without it. There is no tracking beyond privacy-friendly
analytics and an anonymous level funnel that stores no ids and stays off under Do Not Track or
Global Privacy Control.

The visual system is documented in [DESIGN.md](./DESIGN.md); the product decisions behind it live
in [PRODUCT.md](./PRODUCT.md).

<a id="getting-started"></a>

## 🚦 Getting started

```bash
git clone https://github.com/MikaStiebitz/Dev-Mastery
cd Dev-Mastery
npm install
npm run dev        # Git Mastery on http://localhost:3000
npm run dev:sql    # SQL Mastery on http://localhost:3001
```

Node 20 or newer. SQL Mastery and the account Worker's tests need Node 22.

The games need no environment variables. If you set any, such as `NEXT_PUBLIC_ACCOUNT_API_URL` for
a local account Worker, put them in the app's folder (`apps/git-mastery/.env.local`). Next reads env
files from there, so a `.env.local` at the repository root is ignored.

| Command             | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Git Mastery dev server                                  |
| `npm run dev:sql`   | SQL Mastery dev server                                  |
| `npm run build`     | Static export of Git Mastery to `apps/git-mastery/out/` |
| `npm run build:sql` | Static export of SQL Mastery to `apps/sql-mastery/out/` |
| `npm run test:run`  | Every test suite once, the way CI runs it               |
| `npm run typecheck` | TypeScript across all workspaces                        |
| `npm run format`    | Prettier over the repo                                  |

## 📚 Documentation

- [Commands](./apps/git-mastery/src/commands/COMMANDS.md): how Git commands are implemented and how to add one
- [Levels](./apps/git-mastery/src/levels/LEVELS.md): how stages and levels work, and how to write a new one
- [Translations](./apps/git-mastery/src/translations/TRANSLATIONS.md): how to add or fix a language
- [Design system](./DESIGN.md): tokens, components and the rules they follow
- [Deploying SQL Mastery](./apps/sql-mastery/DEPLOY.md)

<a id="contributing"></a>

## 🤝 Contributing

Pull requests are welcome, new levels and translations especially.

1. Fork the repository
2. Branch off: `git checkout -b feature/amazing-feature`
3. Make your changes, then `npm run test:run` and `npm run build`
4. Commit and push, then open a pull request

CI has to stay green: build, typecheck and the full test suite run on every pull request. The
translation parity test fails if a language is missing a key, so add new Git Mastery strings to all
seven.

<a id="support-this-project"></a>

## ⭐ Support this project

Dev Mastery is free, has no ads and needs no account. Sponsors pay for the domains, the hosting and
the time that goes into new levels, and keep the whole thing open source.

<p align="center">
  <a href="https://github.com/sponsors/MikaStiebitz">
    <img src="https://img.shields.io/badge/Sponsor%20on%20GitHub-FDC94B?style=for-the-badge&logo=github&logoColor=0C091F&labelColor=FDC94B" alt="Sponsor on GitHub" />
  </a>
  <a href="https://buymeacoffee.com/mika.stiebitz">
    <img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-0C091F?style=for-the-badge&logo=buymeacoffee&logoColor=FDC94B" alt="Buy me a coffee" />
  </a>
</p>

Supporters get a small, purely cosmetic thank-you: the Barista terminal theme, a secret
`coffee` command and a filled heart in the top bar. Nothing that teaches or grades is ever locked.
How the codes work: [docs/supporter-codes.md](docs/supporter-codes.md).

Not in a position to sponsor? A star helps just as much, and sharing it with someone who is
fighting their first merge conflict or their first `JOIN` helps even more.

## 📈 Star history

<div align="center">
  <a href="https://star-history.dera.page/#MikaStiebitz/Dev-Mastery&Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=MikaStiebitz/Dev-Mastery&type=Date&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=MikaStiebitz/Dev-Mastery&type=Date" />
      <img alt="Star history chart" src="https://star-history.dera.page/svg?repos=MikaStiebitz/Dev-Mastery&type=Date" width="600" />
    </picture>
  </a>
</div>

## 📜 License

Restricted Use License, see [LICENSE](./LICENSE).

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/MikaStiebitz">Mika Stiebitz</a>
</p>
