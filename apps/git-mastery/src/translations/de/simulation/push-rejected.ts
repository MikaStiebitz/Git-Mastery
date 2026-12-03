const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push abgelehnt",
    "sim.pushRejected.teaser":
        "GitHub lehnt meinen Push ab, und ich will eigentlich nur nach Hause. Es ist ein Commit! 😩",

    "sim.pushRejected.intro1":
        "Hey, hast du kurz? Mein Rate Limiting für `/login` ist fertig. Ein Commit, dann bin ich weg.",
    "sim.pushRejected.intro2":
        "Aber `git push` geht nicht durch, irgendwas mit „fetch first“. Aylin hat heute früh auf main gepusht, liegt's daran?",
    "sim.pushRejected.intro3":
        "Kannst du meinen Commit auf main bringen? Nur bitte kein Force-Push, da versteht Jonas keinen Spaß 😅",

    "sim.pushRejected.q.rules": "Gibt's bei euch Regeln für main?",
    "sim.pushRejected.a.rules":
        "Kleine Sachen gehen direkt auf main, ohne Pull Request. Jonas will main als gerade Linie, also möglichst keine Merge-Commits. Und niemals Force-Push auf main: Alle pullen davon.",
    "sim.pushRejected.q.pr": "Soll das über einen Pull Request laufen?",
    "sim.pushRejected.a.pr":
        "Nee, nicht in lumo-api. Kleine Änderungen gehen direkt auf main, das passt so. Ein extra Branch würde da nur rumliegen.",
    "sim.pushRejected.q.aylin": "Was hat Aylin gepusht?",
    "sim.pushRejected.a.aylin":
        "Payment-Kram, hat sie heute früh in den Channel geschrieben. Hat nichts mit Login zu tun, sollte sich also nicht mit meiner Änderung beißen.",

    "sim.pushRejected.hint1":
        "Git sagt „fetch first“. GitHub hat also Commits, die ich noch nicht hab. Können wir die erst reinholen, ohne meinen zu verlieren?",
    "sim.pushRejected.hint2":
        "Dafür gibt's `git pull`: Das holt die Commits von GitHub und bringt sie mit meinem zusammen. Mit `--rebase` kommt mein Commit oben drauf, statt dass ein Merge-Commit entsteht, so wie Jonas es mag.",
    "sim.pushRejected.hint3":
        "Mein main hat jetzt alles von GitHub plus meinen Commit oben drauf. Für GitHub ist das ein einfacher Fast-Forward: `git push`. Falls wieder jemand schneller war: nochmal `git pull --rebase` und `git push`.",
    "sim.pushRejected.hint4":
        "Alles zusammen: `git pull --rebase` (Commits von GitHub rein, meiner oben drauf), dann `git push`. Wieder abgelehnt? Dann hat jemand dazwischen gepusht: nochmal `git pull --rebase` und `git push`, so oft wie nötig. Niemals `--force` auf main.",

    "sim.pushRejected.goal.team": "Mein Push lässt alles, was das Team auf `main` hat, genau so, wie es war",
    "sim.pushRejected.goal.pushed": "Mein Rate Limiting ist auf `main` bei GitHub",
    "sim.pushRejected.goal.synced": "Mein `main` ist wieder genau wie auf GitHub, ohne Reste",
    "sim.pushRejected.bonus": "Jonas will `main` ohne Merge-Commits: eine gerade Linie",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: kurzer Hotfix auf main gepusht, CORS hat den Checkout blockiert. Sorry fürs Dazwischenfunken.",

    "sim.pushRejected.r.leaseSaved":
        "Oh, `--force-with-lease` weigert sich: GitHub hat Commits, die wir nie gefetcht haben. Zum Glück, ein normales `--force` hätte die einfach plattgemacht.",
    "sim.pushRejected.r.rejectedAgain":
        "Schon WIEDER?! 😩 Ah, Moment, Jonas hat gerade einen Hotfix gepusht. Natürlich.",
    "sim.pushRejected.r.malikGone":
        "Moment… wo ist mein Rate Limiting hin?! 😰 Sag mir bitte, dass Git das noch irgendwo hat.",
    "sim.pushRejected.r.aylinUndone":
        "Stopp: Was jetzt gestaged ist, würde Aylins Payment-Änderungen rückgängig machen. Mein Commit soll ihre Dateien nicht anfassen!",
    "sim.pushRejected.r.forcedOk":
        "Okay, ging gut, weil diesmal nichts überschrieben wurde. Aber `--force` auf main bitte nicht zur Gewohnheit machen. Eine Sekunde später, und die Arbeit von jemand anderem wäre weg.",
    "sim.pushRejected.r.mergeCommit":
        "Hm, ein Merge-Commit. Die mag Jonas auf main nicht so… Geht's auch ohne? Muss aber nicht.",
    "sim.pushRejected.r.malikBack": "Puh, wieder da. Erschreck mich doch nicht so 😅",
    "sim.pushRejected.r.otherBranch":
        "Ein eigener Branch? Für kleine Sachen machen wir in lumo-api keine Pull Requests. Das muss direkt auf `main`.",
    "sim.pushRejected.r.fetchedAgain":
        "Gut, dass du erst nochmal den neuesten Stand von GitHub geholt hast. Jonas war einfach schneller als wir.",
    "sim.pushRejected.r.config": "Lass meine Git-Config bitte in Ruhe 😄 Machen wir's diesmal einfach von Hand.",
    "sim.pushRejected.r.look":
        "Sieht doch normal aus: mein Commit oben auf dem, was ich gestern gepullt hab. Was hat GitHub denn für ein Problem?",

    "sim.pushRejected.f.aylinLost.line1": "Moment. Aylins Commits sind auf GitHub nicht mehr auf main?! 😱",
    "sim.pushRejected.f.aylinLost.line2": "Das merkt sie, sobald sie pullt. Und Jonas merkt es noch vor ihr.",
    "sim.pushRejected.f.aylinLost.explanation":
        "Ein Force-Push ersetzt den Branch auf GitHub durch deine Version, und jeder Commit, den nur GitHub hatte, fliegt einfach raus. Hier waren das Aylins Payment-Änderungen. Wer jetzt pullt, bekommt ein main ohne sie, und wer sie schon hatte, hat plötzlich eine Historie, die nicht mehr zu GitHub passt. Deshalb verbieten Teams Force-Pushes auf geteilten Branches: erst integrieren (`git pull --rebase`), dann ganz normal pushen.",
    "sim.pushRejected.f.aylinLost.rescue":
        "Endgültig weg ist nichts: Aylin hat ihre zwei Commits noch auf ihrem Laptop. Sag ihr und dem Team sofort Bescheid, bevor noch jemand pullt. Aylin macht dann `git fetch`, `git rebase origin/main` und `git push`: Ihre Commits landen wieder oben auf dem neuen main, ganz ohne weiteren Force-Push. Nicht `git pull --rebase`: Das merkt sich, dass ihre Commits schon auf GitHub waren, hält sie für absichtlich entfernt und wirft sie auch auf ihrem Laptop raus.",
    "sim.pushRejected.f.jonasLost.line1":
        "Moment. Jonas hat doch gerade geschrieben, dass er einen Hotfix gepusht hat… und der ist jetzt weg von main?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "Das war der CORS-Fix für den Checkout. Der Checkout ist wieder kaputt.",
    "sim.pushRejected.f.jonasLost.explanation":
        "Ein Force-Push ersetzt `main` auf GitHub durch deine Version, egal was dort gerade liegt. Jonas hatte seinen Hotfix Sekunden vorher gepusht, also flog er einfach raus, und der Checkout war wieder kaputt. Genau deshalb force-pusht niemand auf geteilte Branches: Du siehst nicht, was vor einer Sekunde angekommen ist. Ein normaler Push wäre abgelehnt worden und hätte den Hotfix gerettet: Dann pullst du nochmal und pushst noch einmal.",
    "sim.pushRejected.f.jonasLost.rescue":
        "Jonas hat seinen Hotfix noch auf seinem Laptop, endgültig verloren ist er also nicht. Sag ihm sofort Bescheid, bevor jemand pullt. Er macht `git fetch`, `git rebase origin/main` und `git push`, und der Fix ist wieder oben auf main, ganz ohne weiteren Force-Push. Nicht `git pull --rebase`: Das merkt sich, dass der Hotfix schon auf GitHub war, hält ihn für absichtlich entfernt und wirft ihn auch auf seinem Laptop raus.",

    "sim.pushRejected.outro1": "Es ist durch! Rate Limiting ist live auf main 🎉",
    "sim.pushRejected.outro2":
        "Und die Sachen von Aylin und Jonas sind auch alle noch da. Danke dir, ich bin dann mal weg 👋",

    "sim.pushRejected.debrief.summary":
        "Kaputt war nichts. Aylin hatte zwei Commits auf main gepusht, die Malik noch nicht hatte, und GitHub lehnt jeden Push ab, der Commits verwerfen würde, die es schon hat. Ihre Commits reinholen und Maliks Commit oben drauf setzen machte seinen Push zum Fast-Forward. Dann hat Jonas dazwischen einen Hotfix gepusht, also passierte es nochmal, und derselbe Fix half nochmal.",
    "sim.pushRejected.debrief.tip":
        "„Rejected, fetch first“ heißt: Jemand war schneller, nicht: Etwas ist kaputt. Pullen, nochmal pushen, so oft wie nötig. `git pull --rebase` setzt deine Commits oben drauf und hält main gerade; aktuelles Git führt ein einfaches `git pull` bei auseinandergelaufenen Branches nicht mal aus, bevor du dich für Merge oder Rebase entscheidest. Und niemals `--force` auf einen geteilten Branch: Du siehst nicht, was vor einer Sekunde gepusht wurde.",
};

export default pushRejected;
