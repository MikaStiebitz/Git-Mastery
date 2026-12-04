<div align="center">
  <a href="https://gitmastery.me">
    <img src="./apps/git-mastery/public/og-cover.jpg" alt="GitMastery — Master Git through play" width="100%" />
  </a>

  <h1>GitMastery</h1>

  <p><b>Master Git through play.</b><br/>
  A browser game where you type real Git commands and watch the commit graph react.</p>

  <p>
    <a href="https://gitmastery.me"><b>Play now</b></a> ·
    <a href="#features">Features</a> ·
    <a href="#getting-started">Getting started</a> ·
    <a href="#contributing">Contributing</a> ·
    <a href="#support-this-project">Sponsor</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/play-gitmastery.me-B7F652?style=for-the-badge&labelColor=0C091F" alt="Play at gitmastery.me" />
    <img src="https://img.shields.io/badge/no%20account-needed-9455EF?style=for-the-badge&labelColor=0C091F" alt="No account needed" />
    <img src="https://img.shields.io/github/stars/MikaStiebitz/Git-Mastery?style=for-the-badge&labelColor=0C091F&color=FDC94B" alt="GitHub stars" />
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js%2016-0C091F?style=flat-square&logo=next.js&logoColor=F5F4FD" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-0C091F?style=flat-square&logo=typescript&logoColor=44DDFB" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS%204-0C091F?style=flat-square&logo=tailwindcss&logoColor=44DDFB" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/GSAP-0C091F?style=flat-square&logo=greensock&logoColor=B7F652" alt="GSAP" />
  </p>
</div>

---

## 🎮 What it is

Most Git tutorials are something you read. GitMastery is something you **play**.

```console
$ git switch -c feature
Switched to a new branch 'feature'
$ git commit -am "add cat gifs"
[feature 7b2d410] add cat gifs        ★ +50 XP
```

Every level runs a full Git simulation in your browser: you type real commands into a real
terminal, the commit graph grows as you go, and nothing you break is ever real. No install, no
account, no ads — just `git init` and go.

**[→ Start at gitmastery.me](https://gitmastery.me)**

## 📣 Creators found it on their own

Nobody was paid for these. They just liked the game.

| Creator                                                                  | Reel                                                                                                                |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| [@softwarewithnick](https://www.instagram.com/softwarewithnick/)         | ["Master git easily 😎"](https://www.instagram.com/reel/DWoi-4RDliT/)                                               |
| [@softwarewithnick](https://www.instagram.com/softwarewithnick/)         | ["Master git easily 😎" — second reel](https://www.instagram.com/reel/DWojk9kgqUC/)                                 |
| [@staxx_ai](https://www.instagram.com/staxx_ai/)                         | ["Website no one really talks about… but should 👀"](https://www.instagram.com/reel/DXMVbNOEmWh/)                   |
| [@shivaconceptsolution](https://www.instagram.com/shivaconceptsolution/) | ["Want to master Git without crying over lost commits ever again? 😭"](https://www.instagram.com/reel/DRcloKUDRAd/) |

Posted about it somewhere? [Open an issue](https://github.com/MikaStiebitz/Git-Mastery/issues/new)
and it goes on the list.

<a id="features"></a>

## ✨ Features

### Learn by doing

|                                 |                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------- |
| 🖥️ **Real terminal**            | A simulated Git environment that answers like the real thing                      |
| 🌳 **Live commit graph**        | Every level draws your repository as you type — tap a node for details            |
| 🃏 **Visual mode**              | Prefer clicking to typing? Play Git commands as cards, like Oh My Git!            |
| 🎯 **Structured path**          | Stages that build on each other, from `git init` to `rebase` and `bisect`         |
| 🎮 **Playground**               | A free sandbox with no level goals, plus a printable cheat sheet                  |
| 📈 **Progress tracking**        | Points, completed levels and your current stage, saved locally                    |
| ⭐ **Stars and ranks**          | Up to three stars per level for clean solves, and a rank that follows XP          |
| 🏅 **Achievements**             | Sixteen milestones with progress bars, shown on a leaderboard for accounts        |
| 🎓 **Final exams**              | Four timed tasks per course, no hints, graded on the repository you leave         |
| 🛟 **Help, I …**                | An emergency finder for real Git mishaps, most with a level to practise the fix   |
| 🌍 **Seven languages**          | English, German, Spanish, Persian, Hindi, Turkish and Portuguese (Brazil)         |
| ♿ **Graph as text**            | The commit graph in words, for screen readers and anyone who wants it spelled out |
| 📲 **Install and play offline** | Add it to your home screen; levels keep working on the train, progress included   |

### Play for it

|                        |                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| 🏪 **Shop**            | Spend earned coins on terminal themes, a mascot and power-ups                               |
| 🎨 **Terminal themes** | Matrix green, Golden luxury and Dark blue — they repaint the whole terminal                 |
| 🎉 **Seasonal events** | Code Freeze, Git Birthday and Open Source October pay double coins and sell a limited theme |
| 🎲 **Mini games**      | Branch Master, Graph Puzzle, Commit Champion, Merge Master and Reflog Rescue                |
| 🏆 **Badges**          | Achievement tokens that show up in the navbar                                               |
| ⚡ **Double XP**       | A weekend multiplier, if you buy it                                                         |

## 🛠️ Tech stack

**Next.js 16** (App Router, static export) · **TypeScript** · **Tailwind CSS 4** · **GSAP** ·
**Radix UI** · **Lucide** — with a full Git simulation, level engine and progress system written
from scratch, and React Context plus `localStorage` holding the state. The only backend is an
optional account API (a Cloudflare Worker with a D1 database, in [`worker/`](./worker)) that carries
progress between devices and feeds the leaderboard; the game plays fully without it. No tracking
beyond privacy-friendly analytics and an anonymous level funnel that stores no ids and stays off
under Do Not Track or Global Privacy Control.

The visual system is documented in [DESIGN.md](./DESIGN.md); the product decisions behind it
live in [PRODUCT.md](./PRODUCT.md).

<a id="getting-started"></a>

## 🚦 Getting started

```bash
git clone https://github.com/MikaStiebitz/Git-Mastery
cd Git-Mastery
npm install
npm run dev
```

Then open <http://localhost:3000>. Node 20 or newer; SQL Mastery and the account Worker's tests
need Node 22.

The game needs no environment variables. If you set any, such as `NEXT_PUBLIC_ACCOUNT_API_URL` for
a local account Worker, put them in `apps/git-mastery/.env.local`. Next reads env files from the
app's folder, so a `.env.local` at the repository root is ignored.

| Command            | What it does                             |
| ------------------ | ---------------------------------------- |
| `npm run dev`      | Dev server with hot reload               |
| `npm run build`    | Static export to `apps/git-mastery/out/` |
| `npm run test`     | Vitest in watch mode                     |
| `npm run test:run` | The suite once, the way CI runs it       |
| `npm run format`   | Prettier over the repo                   |

## 📚 Documentation

- [Commands](./apps/git-mastery/src/commands/COMMANDS.md) — how Git commands are implemented and how to add one
- [Levels](./apps/git-mastery/src/levels/LEVELS.md) — how stages and levels work, and how to write a new one
- [Translations](./apps/git-mastery/src/translations/TRANSLATIONS.md) — how to add or fix a language
- [Design system](./DESIGN.md) — tokens, components and the rules they follow

<a id="contributing"></a>

## 🤝 Contributing

Pull requests are welcome — new levels and translations especially.

1. Fork the repository
2. Branch off: `git checkout -b feature/amazing-feature`
3. Make your changes, then `npm run test:run` and `npm run build`
4. Commit and push, then open a pull request

CI has to stay green: build, typecheck and the full test suite run on every pull request. The
translation parity test will fail if a language is missing a key, so add new strings to all seven.

<a id="support-this-project"></a>

## ⭐ Support this project

GitMastery is free, has no ads and needs no account. Sponsors pay for the domain, the hosting
and the time that goes into new levels — and keep the whole thing open source.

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
fighting their first merge conflict helps even more.

## 📈 Star history

<div align="center">
  <a href="https://star-history.dera.page/#MikaStiebitz/Git-Mastery&Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=MikaStiebitz/Git-Mastery&type=Date&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=MikaStiebitz/Git-Mastery&type=Date" />
      <img alt="Star history chart" src="https://star-history.dera.page/svg?repos=MikaStiebitz/Git-Mastery&type=Date" width="600" />
    </picture>
  </a>
</div>

## 📜 License

Restricted Use License — see [LICENSE](./LICENSE).

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/MikaStiebitz">Mika Stiebitz</a>
</p>
