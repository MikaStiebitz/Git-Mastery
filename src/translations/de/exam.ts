// Abschlussprüfung: die Bildschirme drumherum und jede Prüfungsaufgabe (exam.task.<id>.*).
const exam = {
    "exam.title": "Abschlussprüfung",

    // Briefing
    "exam.briefing.lead":
        "Vier echte Git-Situationen, eine Uhr, keine Hinweise. Bestehst du, gehört das Zertifikat dir.",
    "exam.rules.time.title": "{minutes} Minuten",
    "exam.rules.time.body":
        "Eine Uhr für die ganze Prüfung. Sie läuft weiter, auch wenn du neu lädst oder die Seite verlässt.",
    "exam.rules.tasks.title": "{count} Aufgaben",
    "exam.rules.tasks.body": "Eine aus jedem Teil des Kurses. Du kannst jederzeit zwischen ihnen wechseln.",
    "exam.rules.hints.title": "Keine Hinweise",
    "exam.rules.hints.body":
        "Kein Hinweis-Button, keine Checkliste, die sich selbst abhakt, kein Visual Mode. Nur du und das Terminal.",
    "exam.rules.pass.title": "Bestanden ab {passMark} von {count}",
    "exam.rules.pass.body":
        "Eine Aufgabe zählt, sobald das Repository im richtigen Zustand ist. Jeder Weg, den echtes Git akzeptiert, ist erlaubt.",
    "exam.start": "Prüfung starten",
    "exam.locked.title": "Wird nach dem letzten Level freigeschaltet",
    "exam.locked.body": "Schließe zuerst alle Level dieses Kurses ab. Du hast {done} von {total} geschafft.",
    "exam.locked.cta": "Kurs fortsetzen",
    "exam.backToCourse": "Zurück zum Kurs",
    "exam.best.passed": "Bestanden am {date} · bestes Ergebnis {solved} von {total}",
    "exam.best.notPassed": "Bisher bestes Ergebnis: {solved} von {total} Aufgaben · Versuche: {attempts}",
    "exam.grandfathered":
        "Dein Zertifikat wurde vor der Prüfung ausgestellt und bleibt gültig. Bestehst du die Prüfung, steht sie zusätzlich darauf.",
    "exam.rail.label": "Dein Weg zum Zertifikat",
    "exam.rail.certificate": "Zertifikat",
    "exam.rail.stageDone": "{done} von {total} Level",

    // Laufende Prüfung
    "exam.hud.tasks": "Prüfungsaufgaben",
    "exam.hud.taskButton": "Aufgabe {n}: {title}, {state}",
    "exam.hud.solved": "gelöst",
    "exam.hud.open": "offen",
    "exam.hud.progress": "{solved} von {total} gelöst · {passMark} zum Bestehen",
    "exam.clock.label": "Restzeit",
    "exam.clock.lastMinute": "Letzte Minute",
    "exam.clock.announceFive": "Noch 5 Minuten.",
    "exam.clock.announceOne": "Noch 1 Minute.",
    "exam.submit": "Abgeben",
    "exam.task.counter": "Aufgabe {n} von {total}",
    "exam.task.goals": "Ziel",
    "exam.task.solvedTitle": "Gelöst",
    "exam.task.solvedBody": "Das Repository ist im Zielzustand. Diese Aufgabe zählt.",
    "exam.task.next": "Nächste Aufgabe",
    "exam.task.reset": "Aufgabe neu starten",
    "exam.task.tabTask": "Aufgabe",
    "exam.task.tabGraph": "Graph",
    "exam.task.keepsState":
        "Jede Aufgabe hat ihr eigenes Repository. Es bleibt erhalten, wenn du wechselst oder die Seite neu lädst.",
    "exam.reset.title": "Diese Aufgabe neu starten?",
    "exam.reset.body": "Ihr Repository geht zurück auf den Anfang. Die Uhr läuft weiter.",
    "exam.reset.confirm": "Neu starten",
    "exam.keepWorking": "Weiterarbeiten",
    "exam.submitDialog.title": "Jetzt abgeben?",
    "exam.submitDialog.pass": "Du hast {solved} von {total} gelöst. Das reicht zum Bestehen.",
    "exam.submitDialog.fail": "Du hast {solved} von {total} gelöst. Zum Bestehen brauchst du {passMark}.",
    "exam.announce.solved": "Aufgabe {n} gelöst.",
    "exam.terminal.intro": "Abschlussprüfung · Aufgabe {n}: {title}",
    "exam.terminal.solved": "✓ Aufgabe gelöst. Sie zählt, auch wenn du hier weitertippst.",
    "exam.terminal.noHints": "Hier gibt es keine Hinweise. Die Aufgabe ist gelöst, sobald das Repository stimmt.",
    "exam.terminal.noNext": "In der Prüfung gibt es kein 'next'. Wähle oben eine andere Aufgabe oder gib ab.",
    "exam.terminal.opening": "Öffne {file} im Editor...",
    "exam.terminal.unlocked":
        "🎓 Die Abschlussprüfung ist freigeschaltet: {count} Aufgaben, {minutes} Minuten, keine Hinweise.",
    "exam.terminal.redirecting": "Weiter zur Prüfungsübersicht...",

    // Ergebnis
    "exam.result.passed": "Bestanden!",
    "exam.result.failed": "Noch nicht bestanden",
    "exam.result.passedBody":
        "Du hast {solved} von {total} Aufgaben in {time} gelöst. Dein Zertifikat ist freigeschaltet.",
    "exam.result.failedBody":
        "Du hast {solved} von {total} Aufgaben gelöst. Zum Bestehen brauchst du {passMark}, und ein neuer Versuch bringt eine neue Mischung an Aufgaben.",
    "exam.result.timeout": "Die Zeit ist abgelaufen.",
    "exam.result.score": "Gelöste Aufgaben",
    "exam.result.time": "Benötigte Zeit",
    "exam.result.taskSolved": "gelöst",
    "exam.result.taskMissed": "nicht gelöst",
    "exam.result.getCertificate": "Zertifikat holen",
    "exam.result.retry": "Neuen Versuch starten",
    "exam.result.practice": "Level üben",

    // Zertifikate und Stage-Map
    "exam.certificate.pending": "Abschlussprüfung ausstehend",
    "exam.certificate.pendingBody":
        "Alle Level geschafft. Bestehe die Abschlussprüfung, um dieses Zertifikat freizuschalten.",
    "exam.certificate.take": "Zur Abschlussprüfung",
    "exam.certificate.passed": "Prüfung bestanden · {solved}/{total}",
    "exam.map.facts": "{minutes} Min · {count} Aufgaben · ohne Hinweise",
    "exam.map.locked": "Wird freigeschaltet, sobald alle Level darüber geschafft sind ({done} von {total}).",
    "exam.map.ready": "Alle Level sind geschafft. Nur noch ein Schritt trennt dich von deinem Zertifikat.",
    "exam.map.passed": "Bestanden mit {solved} von {total} Aufgaben. Wiederhole sie jederzeit, um schneller zu werden.",
    "exam.map.grandfathered":
        "Dein Zertifikat bleibt gültig. Bestehe die Prüfung, damit sie zusätzlich auf dem Zertifikat steht.",
    "exam.map.open": "Zur Prüfung",
    "exam.map.passedChip": "Bestanden",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "Dein erster Commit",
    "exam.task.beginner-first-commit.brief":
        "Robins Portfolio-Seite mit `index.html` und `style.css` steht noch nicht unter Versionskontrolle. Mach aus dem Ordner ein Git-Repository und halte beide Dateien in einem ersten Commit auf `main` fest.",
    "exam.task.beginner-first-commit.goal.repo": "Der Ordner ist ein Git-Repository auf dem Branch `main`",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` und `style.css` sind auf `main` committet",
    "exam.task.beginner-first-commit.goal.clean": "Es bleibt nichts uncommittet",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "Nur Fertiges committen",
    "exam.task.beginner-partial-commit.brief":
        "Deine Änderung an `src/app.js` (leere To-dos werden jetzt ignoriert) ist fertig, `src/experiment.js` dagegen ist ein halbfertiges Experiment. Committe die fertige Änderung auf `main`, aber halte das Experiment aus allen Commits heraus, ohne es zu verlieren.",
    "exam.task.beginner-partial-commit.goal.app": "Die fertige Änderung an `src/app.js` ist auf `main` committet",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js` ist in keinem Commit auf `main`, liegt aber noch im Arbeitsverzeichnis",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "Teamnotizen verschieben",
    "exam.task.beginner-rename-file.brief":
        "Die Teamnotizen in `notes.txt` gehören als Markdown in den Ordner `docs`. Verschiebe die Datei nach `docs/notes.md`, ohne ihren Inhalt zu ändern, und committe die Verschiebung auf `main`.",
    "exam.task.beginner-rename-file.goal.moved":
        "`docs/notes.md` ist mit dem ursprünglichen Inhalt auf `main` committet",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` ist nicht mehr Teil von `main`",
    "exam.task.beginner-rename-file.goal.clean": "Es bleibt nichts uncommittet",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "Verirrte Logdatei entfernen",
    "exam.task.beginner-remove-file.brief":
        "Jemand aus dem Team hat versehentlich `debug.log` committet, und Logdateien haben im Repository nichts verloren. Entferne die Datei mit einem Commit aus `main`, lösche sie auch von deiner Festplatte und behalte alle anderen Dateien.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` ist nicht mehr Teil von `main`",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` existiert nicht mehr in deinem Arbeitsverzeichnis",
    "exam.task.beginner-remove-file.goal.others":
        "`README.md`, `package.json` und `src/server.js` sind weiterhin committet",
    "exam.task.beginner-remove-file.goal.clean": "Es bleibt nichts uncommittet",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "Einen Feature-Branch anlegen",
    "exam.task.beginner-feature-branch.brief":
        "Du hast eine Kontaktseite gebaut, `contact.html`, aber sie ist noch nicht reif für `main`. Committe sie auf einem neuen Branch `feature/contact` und lass `main` genau da, wo er ist.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html` ist auf dem Branch `feature/contact` committet",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` zeigt noch auf denselben Commit wie vorher",
    "exam.task.beginner-feature-branch.goal.clean": "Es bleibt nichts uncommittet",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "Alte Branches aufräumen",
    "exam.task.beginner-branch-cleanup.brief":
        "Zeit zum Aufräumen: `feature/old-header` ist schon in `main` gemergt, und die Idee aus `experiment/dark-mode` wurde endgültig verworfen. Lösche beide Branches, aber behalte `feature/search`, an dem noch gearbeitet wird, und lass `main`, wie er ist.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "Der gemergte Branch `feature/old-header` ist gelöscht",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` ist gelöscht, und kein anderer Branch enthält seinen Commit",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` existiert noch, unverändert",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` ist unverändert",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "Deinen Branch veröffentlichen",
    "exam.task.beginner-publish-branch.brief":
        "Deine zwei Commits auf `feature/login` gibt es bisher nur auf deinem Rechner, und dein letzter Fix an `src/login.js` ist noch nicht einmal committet. Eine Kollegin möchte alles reviewen: Bring alles als `feature/login` nach `origin` und richte `origin/feature/login` als Upstream deines lokalen Branches ein.",
    "exam.task.beginner-publish-branch.goal.fix": "Der Fix in `src/login.js` ist auf `feature/login` committet",
    "exam.task.beginner-publish-branch.goal.pushed":
        "`origin` hat `feature/login`, auf demselben Stand wie dein lokaler Branch",
    "exam.task.beginner-publish-branch.goal.tracking":
        "Dein lokaler Branch `feature/login` hat `origin/feature/login` als Upstream",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "Mit GitHub verbinden",
    "exam.task.beginner-connect-remote.brief":
        "Dein Portfolio gab es bisher nur auf deinem Laptop. Du hast gerade ein leeres Repository unter `https://github.com/robin/portfolio.git` angelegt: Trag es als `origin` ein, bring `main` dorthin und richte `origin/main` als Upstream deines lokalen `main` ein.",
    "exam.task.beginner-connect-remote.goal.remote":
        "Ein Remote namens `origin` zeigt auf `https://github.com/robin/portfolio.git`",
    "exam.task.beginner-connect-remote.goal.pushed": "`origin` hat `main`, auf demselben Stand wie dein lokaler `main`",
    "exam.task.beginner-connect-remote.goal.tracking": "Dein lokaler Branch `main` hat `origin/main` als Upstream",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "Merge mit Konflikt",
    "exam.task.advanced-merge-conflict.brief":
        "`feature/pricing` erhöht den Pro-Preis auf `$12 / month`, während `main` direkt darüber die neue Überschrift `Plans for growing teams` bekommen hat. Übernimm `feature/pricing` in `main`, sodass `pricing.html` die Überschrift von `main` behält und nur noch den neuen Preis zeigt.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main` enthält den Commit `Raise Pro price to $12` aus `feature/pricing`",
    "exam.task.advanced-merge-conflict.goal.content":
        "`pricing.html` auf `main`: Überschrift von `main`, nur der Preis `$12 / month`, keine Konfliktmarker",
    "exam.task.advanced-merge-conflict.goal.finished":
        "Kein Merge, Rebase oder anderer Git-Vorgang ist mehr offen, und alles ist committet",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "Merge zu Ende bringen",
    "exam.task.advanced-finish-merge.brief":
        'Ein Merge von `hotfix/timeout` in `main` ist an einem Konflikt in `config.json` hängen geblieben. Bring ihn zu Ende, sodass `config.json` auf `main` gültiges JSON ist: mit `"timeout": 30` aus dem Hotfix, dem neuen `"retries": 3` aus `main` und allen anderen Einstellungen unverändert.',
    "exam.task.advanced-finish-merge.goal.merged": "`main` enthält den Commit aus `hotfix/timeout`",
    "exam.task.advanced-finish-merge.goal.config":
        '`config.json` auf `main`: gültiges JSON, `"timeout": 30`, `"retries": 3`, Rest unverändert',
    "exam.task.advanced-finish-merge.goal.finished":
        "Kein Merge, Rebase oder anderer Git-Vorgang ist mehr offen, und alles ist committet",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "Gepushten Commit zurücknehmen",
    "exam.task.advanced-revert-public.brief":
        "Der neueste Commit auf `main`, `Enable experimental cache`, ist schon auf `origin` und hat die Produktion lahmgelegt. Nimm genau die Änderungen dieses Commits zurück, ohne die veröffentlichte History umzuschreiben, und bring die Korrektur auch auf `origin/main`.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` ist weiterhin in der History von `main`",
    "exam.task.advanced-revert-public.goal.undone":
        "Auf `main` ist `experimentalCache` wieder `false` und `src/cache.js` ist weg",
    "exam.task.advanced-revert-public.goal.health":
        "Der `/health`-Endpoint aus dem Commit davor ist weiterhin auf `main`",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` hat die Korrektur auch: Es zeigt auf denselben Commit wie `main`",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "Secret aus dem Commit entfernen",
    "exam.task.advanced-undo-local-commit.brief":
        "Dein neuester Commit auf `main` ist noch nicht gepusht, hat aber neben der gewollten Änderung an `src/app.js` auch `secrets.env` mitgenommen. Sorg dafür, dass kein Commit auf `main` `secrets.env` enthält und Git die Datei nicht mehr trackt, während die Änderung an `src/app.js` committet bleibt und die Datei selbst auf deiner Festplatte bleibt.",
    "exam.task.advanced-undo-local-commit.goal.no-secret":
        "Kein Commit in der History von `main` enthält `secrets.env`",
    "exam.task.advanced-undo-local-commit.goal.change": "Die Retry-Änderung an `src/app.js` ist auf `main` committet",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` liegt weiter auf deiner Festplatte, wird von Git aber weder getrackt noch gestagt",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "Schneller Fix zwischendurch",
    "exam.task.advanced-stash-hotfix.brief":
        "Du steckst auf `feature/profile` mitten in der Arbeit an `src/profile.js`, als jemand die Überschrift `Instalation` in der `README.md` auf `main` entdeckt. Korrigier sie in einem Commit auf `main` zu `Installation` und mach dann weiter, wo du warst: zurück auf `feature/profile`, deine unfertige Arbeit weiterhin nicht committet (ein übrig gebliebener Stash-Eintrag ist okay).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "Auf `main` ist `Installation` in `README.md` committet, ohne deine `src/profile.js`-Arbeit",
    "exam.task.advanced-stash-hotfix.goal.back":
        "Du bist zurück auf `feature/profile`, und der Branch zeigt noch auf denselben Commit",
    "exam.task.advanced-stash-hotfix.goal.work":
        "Deine unfertige Arbeit an `src/profile.js` ist wieder im Arbeitsverzeichnis, nicht committet",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "Den richtigen Stash wählen",
    "exam.task.advanced-stash-apply-branch.brief":
        "Dein Stash hat zwei Einträge: `search filter` mit Arbeit an `src/search.js` und darüber `debug logging`. Bring die Suchfilter-Arbeit als Commit auf einen neuen Branch `feature/search-filter`, lass `main` unverändert und heb das Debug-Logging für später im Stash auf.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` enthält die Suchfilter-Arbeit als Commit, ohne das Debug-Logging",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` zeigt weiterhin auf denselben Commit",
    "exam.task.advanced-stash-apply-branch.goal.clean":
        "Im Arbeitsverzeichnis gibt es keine uncommitteten Änderungen mehr",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept":
        "Die Änderungen aus `debug logging` liegen weiterhin im Stash",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "Erst aufholen, dann pushen",
    "exam.task.advanced-pull-before-push.brief":
        "Dein Commit `Add coupon support to cart` auf `main` ist noch nicht gepusht, und inzwischen hat eine Kollegin `Validate shipping address` auf `origin/main` gepusht. Bring deinen Commit auf `origin/main`, ohne ihren zu verlieren, sodass `main` und `origin/main` am Ende auf demselben Commit stehen.",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main` enthält deine Coupon-Änderung und weiterhin `Validate shipping address`",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` und `origin/main` zeigen auf denselben Commit",
    "exam.task.advanced-pull-before-push.goal.finished":
        "Kein Merge, Rebase oder anderer Git-Vorgang ist mehr offen, und alles ist committet",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "Release 2.0 ausliefern",
    "exam.task.advanced-release-tag.brief":
        "Die QA hat `release/2.0` freigegeben. Liefere es aus: Alles aus `release/2.0` kommt auf `main` (das inzwischen einen eigenen Fix bekommen hat), der Tag `v2.0.0` markiert die neue Spitze von `main`, und der Release-Branch wird danach gelöscht.",
    "exam.task.advanced-release-tag.goal.merged":
        "Alles aus `release/2.0` ist auf `main`, und `main` hat keinen seiner Commits verloren",
    "exam.task.advanced-release-tag.goal.tagged": "Der Tag `v2.0.0` zeigt auf die Spitze von `main`",
    "exam.task.advanced-release-tag.goal.deleted": "Der Branch `release/2.0` existiert nicht mehr",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "Feature-Branch aktualisieren",
    "exam.task.pro-rebase-onto-main.brief":
        "Während du an `feature/api` gearbeitet hast, sind auf `origin` zwei Commits eines Kollegen in `main` gelandet, die dein lokaler `main` noch nicht hat. Bring deinen lokalen `main` auf den neuesten Stand und setz `feature/api` dann mit linearer Historie darauf, ohne einen deiner beiden Commits zu verlieren.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "Dein lokaler `main` ist auf dem Stand von `main` auf `origin`",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api` baut auf den beiden neuen Commits deines Kollegen auf",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` hat eine lineare Historie ohne Merge-Commits",
    "exam.task.pro-rebase-onto-main.goal.commits": "Deine beiden Commits sind samt Änderungen noch auf `feature/api`",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "Branch trotz Konflikt aktualisieren",
    "exam.task.pro-rebase-conflict.brief":
        "Auf `main` ist in `src/config.js` die neue Einstellung `retries` dazugekommen, genau in der Zeile, in der dein Branch `feature/currency` `currency` ergänzt hat. Setz deinen Branch mit linearer Historie auf den aktuellen `main`, behalte beide Einstellungen und deine beiden Commits und lass nichts halb fertig zurück.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "`feature/currency` baut mit linearer Historie auf dem aktuellen `main` auf",
    "exam.task.pro-rebase-conflict.goal.commits": "Deine beiden Commits sind noch auf `feature/currency`",
    "exam.task.pro-rebase-conflict.goal.config":
        'Auf `feature/currency` hat `src/config.js` `retries: 3` und `currency: "EUR"`, ohne Konfliktmarker',
    "exam.task.pro-rebase-conflict.goal.finished": "Nichts ist halb fertig, alles ist committet",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "Unordentlichen Branch aufräumen",
    "exam.task.pro-squash-wip.brief":
        "Räum `feature/checkout` vor dem Review auf: Aus den vier Commits (einem echten, zwei WIP-Commits und einem Tippfehler-Fix) soll ein einziger Commit namens `Add checkout page` werden, der direkt auf `main` aufsetzt. Die Dateien müssen genau so bleiben, wie sie jetzt sind.",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout` ist genau einen Commit vor `main`",
    "exam.task.pro-squash-wip.goal.subject": "Dieser Commit heißt `Add checkout page`",
    "exam.task.pro-squash-wip.goal.content": "Die Dateien auf `feature/checkout` sind genau wie vorher",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "Commit aus der Historie entfernen",
    "exam.task.pro-drop-commit.brief":
        "Der mittlere Commit auf `feature/reports`, `Add debug logging`, war ein Fehler. Entferne ihn vor dem Pull Request so aus dem Branch, als hätte es ihn nie gegeben, und behalte die anderen beiden Commits samt Code.",
    "exam.task.pro-drop-commit.goal.no-commit":
        "Die Historie von `feature/reports` enthält `Add debug logging` nicht mehr",
    "exam.task.pro-drop-commit.goal.no-code": "Weder `src/debug.js` noch ein Debug-Aufruf ist auf dem Branch übrig",
    "exam.task.pro-drop-commit.goal.kept": "`Add monthly report` und `Export report as CSV` sind samt Code noch da",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "Verlorenen Commit retten",
    "exam.task.pro-reflog-rescue.brief":
        "Gestern ist dein Commit `Add payment validation` versehentlich verloren gegangen: Kein Branch zeigt mehr darauf, und seitdem hast du `Document setup steps` committet. Hol den verlorenen Commit zurück auf `main`, ohne den neueren zu verlieren.",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` enthält den Commit `Add payment validation` wieder",
    "exam.task.pro-reflog-rescue.goal.code": "`src/payment.js` auf `main` hat wieder die Funktion `validateCard`",
    "exam.task.pro-reflog-rescue.goal.kept":
        "`Document setup steps` samt Änderungen an `README.md` ist noch auf `main`",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "Gelöschten Branch zurückholen",
    "exam.task.pro-restore-deleted-branch.brief":
        "Du hast `feature/search` versehentlich gelöscht und danach `main` aktualisiert. Der Branch war nie auf `origin`, seine zwei Commits gibt es also nirgends sonst. Hol ihn genau so zurück, wie er war, mit seinem letzten Commit `Rank title matches first`, sichere ihn diesmal auf `origin` und lass `main`, wie er ist.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` existiert wieder und zeigt auf `Rank title matches first`",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "`origin` hat `feature/search` auf genau diesem Commit",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` ist unverändert",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "Nur den Hotfix ausliefern",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "Der Sicherheitsfix `Fix XSS in comments` liegt auf `develop` zwischen zwei Commits eines unfertigen Feed-Features. Liefere nur diesen Fix aus: Bring ihn auf `main`, tagge ihn als `v1.0.1` und veröffentliche `main` samt Tag auf `origin`.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix": "`main` hat den Commit `Fix XSS in comments` samt Escaping-Code",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "Keine der Feed-Änderungen aus `develop` ist auf `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "Der Tag `v1.0.1` zeigt auf den neuesten Commit auf `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin` hat den aktualisierten `main` und den Tag `v1.0.1`",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "Release-Commit korrigieren",
    "exam.task.pro-amend-release.brief":
        "Dein neuester Commit `Prepare relase` hat einen Tippfehler, und ihm fehlt `CHANGELOG.md`, das noch untracked ist. Er ist noch nicht auf `origin`, also korrigierst du genau diesen Commit, statt einen weiteren hinzuzufügen: Nachricht `Prepare release`, Changelog inklusive. Markiere ihn danach mit einem annotierten Tag `v3.0.0`.",
    "exam.task.pro-amend-release.goal.message": "Der neueste Commit auf `main` heißt `Prepare release`",
    "exam.task.pro-amend-release.goal.changelog":
        "Er enthält `CHANGELOG.md` und hebt `package.json` weiterhin auf `3.0.0` an",
    "exam.task.pro-amend-release.goal.no-extra":
        "Kein zusätzlicher Commit: Er sitzt weiterhin direkt auf `Add PDF export`",
    "exam.task.pro-amend-release.goal.tag": "Ein annotierter Tag `v3.0.0` zeigt auf diesen Commit",
};

export default exam;
