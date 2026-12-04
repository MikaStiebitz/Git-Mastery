const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "Direkt auf main committet",
    "sim.wrongBranch.teaser":
        "Ich hab aus Versehen direkt auf main committet, und jetzt lehnt GitHub meinen Push ab 😅",

    "sim.wrongBranch.intro1": "Hey, hast du kurz Zeit? Ich glaub, ich hab was kaputt gemacht 😅",
    "sim.wrongBranch.intro2":
        "Mein Fix fürs Newsletter-Formular ist fertig, zwei Commits. Aber beim Push sagt GitHub nein. Guck mal ins Terminal.",
    "sim.wrongBranch.intro3":
        "Jonas meinte heute früh, bei uns geht nichts direkt auf main, sondern alles über einen Branch und einen Pull Request. Kannst du meine zwei Commits auf `fix/newsletter-form` schieben und den Branch hochladen?",

    "sim.wrongBranch.q.pushed": "Ist schon was auf GitHub gelandet?",
    "sim.wrongBranch.a.pushed":
        "Nein, der Push wurde ja abgelehnt. Die zwei Commits gibt es nur hier auf meinem Laptop.",
    "sim.wrongBranch.q.why": "Warum lehnt GitHub ab?",
    "sim.wrongBranch.a.why":
        "Unser main ist geschützt: Alles muss über einen Pull Request rein, damit vorher jemand drüberschaut. Nicht mal Jonas darf direkt auf main pushen.",
    "sim.wrongBranch.q.keep": "Willst du die Commits behalten?",
    "sim.wrongBranch.a.keep": "Ja, unbedingt! Die Validierung funktioniert. Sie gehört nur nicht auf main.",

    "sim.wrongBranch.hint1":
        "Jemand meinte mal, ein Branch ist nur ein Zettel an einem Commit. Können wir einen neuen Zettel an meinen letzten Commit kleben? So was wie `git branch fix/newsletter-form`.",
    "sim.wrongBranch.hint2":
        "Meine Commits sind jetzt auf dem Branch sicher. Mein main soll wieder genau wie das auf GitHub aussehen, und `origin/main` ist der Stand von GitHub: `git reset --hard origin/main`, während du auf main bist.",
    "sim.wrongBranch.hint3":
        "Jetzt muss der Branch nur noch hoch. Beim ersten Mal muss Git wissen, wohin er gehört: `git push -u origin fix/newsletter-form`. Das `-u` merkt sich das fürs nächste Mal.",
    "sim.wrongBranch.hint4":
        "Alles der Reihe nach: `git branch fix/newsletter-form` (sichern), `git reset --hard origin/main` (main aufräumen), `git push -u origin fix/newsletter-form` (hochladen).",

    "sim.wrongBranch.goal.branch": "Meine zwei Commits sind auf einem Branch namens `fix/newsletter-form`",
    "sim.wrongBranch.goal.main": "Mein main ist wieder wie auf GitHub, ohne Reste von mir",
    "sim.wrongBranch.goal.pushed": "Der Branch ist auf GitHub, damit ich den Pull Request aufmachen kann",
    "sim.wrongBranch.bonus": "Meine Commits sind nie weg, auch nicht kurz",

    "sim.wrongBranch.r.lost1": "Moment… wo sind meine zwei Commits hin?! 😰",
    "sim.wrongBranch.r.lost2": "Sag mir bitte, dass die nicht weg sind.",
    "sim.wrongBranch.r.recovered": "Puh, da sind sie wieder! Wie hast du die gefunden?",
    "sim.wrongBranch.r.pushMainAgain": "Siehst du? Genau das hab ich auch bekommen. main nimmt nichts direkt an.",
    "sim.wrongBranch.r.upstreamMismatch":
        "Ah, weil der Branch vorher main war, hängt er noch an `origin/main`. Git will wissen, wohin er jetzt soll.",
    "sim.wrongBranch.r.status": "„Your branch is ahead of 'origin/main' by 2 commits“: Das sind meine zwei, oder?",
    "sim.wrongBranch.r.log": "Genau, die oberen zwei sind von mir. Der Rest ist vom Team.",
    "sim.wrongBranch.r.wrongName":
        "Oh, der Branch ist da! Nur meinte Jonas, Fix-Branches heißen bei uns immer `fix/…`. Kannst du ihn in `fix/newsletter-form` umbenennen?",
    "sim.wrongBranch.r.branchCreated": "Oh cool, der Branch ist da! Aber main hat meine Commits ja immer noch, oder?",
    "sim.wrongBranch.r.mainClean": "Und main ist wieder sauber. Jetzt nur noch hochladen?",

    "sim.wrongBranch.outro1": "Er ist da! Ich mach gleich den Pull Request auf.",
    "sim.wrongBranch.outro2": "Danke, du hast mir echt den Tag gerettet 🙌",

    "sim.wrongBranch.debrief.summary":
        "Lenas zwei Commits waren in Ordnung, sie lagen nur auf ihrem lokalen main, und GitHub nimmt main nur über Pull Requests an. Ein Branch ist nur ein Zeiger auf einen Commit, also musste nichts kopiert werden: Ein neuer Branch zeigte auf ihre Arbeit, main ging zurück auf `origin/main`, und der Branch ging zu GitHub.",
    "sim.wrongBranch.debrief.tip":
        "Erst sichern, dann zurücksetzen. Solange ein Branch auf deine Arbeit zeigt, kann `git reset --hard` sie nicht verlieren. Und falls doch: `git reflog` kennt jeden Commit, auf dem HEAD je war.",
};

export default wrongBranch;
