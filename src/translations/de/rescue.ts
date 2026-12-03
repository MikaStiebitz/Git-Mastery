/**
 * Der Notfall-Finder („Hilfe, ich …“). Schlüsselschema: siehe src/lib/rescue/keys.ts.
 *
 * Jede `phrase` setzt den Satz fort, den `rescue.prefix` beginnt, damit die Seite „Hilfe, ich“
 * in der Display-Schrift und den Rest in der Fließtextschrift setzen kann. Jede Schritt-Notiz gehört zum
 * Befehl darüber; die Befehle selbst stehen in src/lib/rescue/situations.ts und werden nie
 * übersetzt.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "Notfall-Finder",
    "rescue.prefix": "Hilfe, ich",
    "rescue.intro":
        "Echte Git-Pannen und die Befehle, die dich da wieder rausholen. Jede Lösung wurde mit echtem Git getestet, und die meisten führen direkt in ein Level, in dem du sie üben kannst.",
    "rescue.searchLabel": "Beschreib, was passiert ist, oder füge die Fehlermeldung ein",
    "rescue.searchHint": "Beschreib es mit eigenen Worten oder füge ein, was Git ausgegeben hat.",
    "rescue.searchShortcut": "Mit / suchst du von überall aus.",
    "rescue.count": "{count} Lösungen",
    "rescue.results": "{count} Treffer",
    "rescue.resultsOne": "1 Treffer",
    "rescue.noResultsStatus": "Keine Treffer",
    "rescue.clear": "Suche leeren",
    "rescue.categoriesLabel": "Zu einem Thema springen",
    "rescue.emptyTitle": "Keine Treffer für „{query}“",
    "rescue.emptyText":
        "Versuch es mit weniger oder anderen Wörtern, oder füge die genaue Zeile ein, die Git ausgegeben hat. Fehlermeldungen führen oft am schnellsten zum Ziel.",
    "rescue.showAll": "Alle Lösungen anzeigen",
    "rescue.suggest": "Panne auf GitHub vorschlagen",
    "rescue.missing": "Ist dein Schlamassel nicht dabei?",
    "rescue.back": "Alle Lösungen",
    "rescue.gitSays": "Was Git sagt",
    "rescue.fixTitle": "Die Lösung",
    "rescue.whyTitle": "Warum das funktioniert",
    "rescue.relatedTitle": "Kommt oft als Nächstes",
    "rescue.practiceTitle": "Gefahrlos üben",
    "rescue.practiceText":
        "Übe die Befehle hinter dieser Lösung in einem Level. Dort kannst du nichts Echtes kaputt machen.",
    "rescue.practiceButton": "Level spielen",
    "rescue.playgroundTitle": "Im Playground ausprobieren",
    "rescue.playgroundText":
        "Stell die Situation in einem Sandbox-Repository nach und führe die Lösung aus, bis sie zur Routine wird. Dort ist nichts echt.",
    "rescue.playgroundButton": "Playground öffnen",
    "rescue.copy": "Kopieren",
    "rescue.copied": "Kopiert",
    "rescue.copyFailed": "Kopieren fehlgeschlagen",
    "rescue.examplesHint": "ist ein Beispiel. Setz stattdessen deinen eigenen Wert ein.",
    "rescue.danger.discards": "Verwirft nicht committete Änderungen",
    "rescue.danger.rewrites": "Schreibt gepushte Historie um",
    "rescue.variant.local": "Noch nicht gepusht",
    "rescue.variant.pushed": "Schon gepusht",

    // Categories
    "rescue.category.setup": "Erste Schritte",
    "rescue.category.commits": "Commits",
    "rescue.category.undo": "Rückgängig machen und wiederherstellen",
    "rescue.category.conflicts": "Konflikte",
    "rescue.category.branches": "Branches und HEAD",
    "rescue.category.remote": "Push und Pull",
    "rescue.category.history": "Detektivarbeit",

    // Before/after graph
    "rescue.graph.title": "Was mit deiner Historie passiert",
    "rescue.graph.before": "Vorher",
    "rescue.graph.after": "Nachher",
    "rescue.graph.points": "{ref} zeigt auf {commit}.",
    "rescue.graph.headOn": "HEAD steht auf {branch}.",
    "rescue.graph.detached": "HEAD ist losgelöst und zeigt direkt auf {commit}.",
    "rescue.graph.new": "Neuer Commit: {commits}.",
    "rescue.graph.gone": "Auf keinem Branch mehr, aber noch im Reflog: {commits}.",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "bekomme „not a git repository“",
    "rescue.not-a-git-repository.summary":
        "Git findet weder in diesem Ordner noch in einem Ordner darüber ein Repository. Fast immer fehlt dir nur ein `cd`.",
    "rescue.not-a-git-repository.why":
        "Git sucht einen versteckten `.git`-Ordner, zuerst im aktuellen Ordner und dann in jedem übergeordneten. Findet es keinen, gibt es mit dieser Meldung auf. Nach `git clone` liegt das Repository in dem neuen Ordner, der dabei angelegt wurde, also wechsle zuerst mit `cd` hinein. Nur wenn das Projekt wirklich neu ist, solltest du `git init` ausführen, und niemals in deinem Home-Ordner: Damit würdest du dein ganzes Home-Verzeichnis in ein einziges riesiges Repository verwandeln.",
    "rescue.not-a-git-repository.terms":
        "falscher Ordner, falsches Verzeichnis, kein Repo, Repository nicht gefunden, kein Git-Repository, Ordner wechseln, Projektordner, nach dem Klonen, git init, keine git repo",
    "rescue.not-a-git-repository.default.1":
        "Wechsle in den Ordner, in dem dein Projekt liegt. Nach `git clone` ist das der Ordner, der dabei gerade neu angelegt wurde.",
    "rescue.not-a-git-repository.default.2":
        "Jetzt klappt es. Falls nicht, sollte `ls -a` hier einen `.git`-Ordner zeigen.",

    "rescue.author-identity-unknown.phrase": "bekomme beim Committen „Please tell me who you are“",
    "rescue.author-identity-unknown.summary":
        "Jeder Commit speichert einen Autor, und Git kennt deinen noch nicht. Zwei Config-Zeilen lösen das ein für alle Mal.",
    "rescue.author-identity-unknown.why":
        "Git schreibt in jeden Commit einen Namen und eine E-Mail-Adresse und weigert sich, sie zu raten. Mit `--global` speicherst du sie einmal für alle Repositories auf diesem Computer. Lässt du `--global` weg, setzt du eine andere Identität nur für ein einzelnes Repository, zum Beispiel deine Arbeits-E-Mail in einem Arbeitsprojekt. Nimm die E-Mail-Adresse, die dein Git-Host kennt, damit deine Commits mit deinem Konto verknüpft werden.",
    "rescue.author-identity-unknown.terms":
        "Name, E-Mail, Identität, Autor, Benutzername, Git einrichten, erster Commit, wer bist du, user.email, user.name",
    "rescue.author-identity-unknown.default.1": "Dein Name, so wie er in jedem Commit stehen soll.",
    "rescue.author-identity-unknown.default.2":
        "Nimm die E-Mail-Adresse deines GitHub- oder GitLab-Kontos, damit deine Commits als deine angezeigt werden.",
    "rescue.author-identity-unknown.default.3":
        "Führe den fehlgeschlagenen Commit noch einmal aus. Jetzt geht er durch.",

    "rescue.stuck-in-editor.phrase": "hänge nach git commit in Vim fest",
    "rescue.stuck-in-editor.summary":
        "`git commit` ohne `-m` öffnet einen Editor, oft Vim. So speicherst du den Commit oder brichst ihn ab, und so landest du nie wieder dort.",
    "rescue.stuck-in-editor.why":
        'Ohne Nachricht öffnet Git deinen Standard-Editor, damit du eine schreiben kannst, und auf vielen Systemen ist das Vim. Vim startet in einem Modus, in dem Tippen keinen Text einfügt, deshalb fühlt es sich an, als hinge alles fest. Übergib die Nachricht beim nächsten Mal direkt mit `git commit -m "message"`, oder stell einmalig einen freundlicheren Editor ein: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "Nur `:cq` bricht sicher ab. `:q!` bricht ein normales git commit ab, weil die Nachricht noch leer ist. Bei amend, merge, revert oder rebase hat Git aber schon eine Nachricht eingetragen, und `:q!` macht damit einfach weiter. Nach einem Merge stoppt `:cq` nur den Commit: `git merge --abort` macht danach den Merge rückgängig. Nach einem Revert erledigt das `git reset --merge`.",
    "rescue.stuck-in-editor.terms":
        "Vim beenden, Vim verlassen, aus Vim rauskommen, Editor schließen, Editor schliessen, kann nicht tippen, hängt fest, Commit-Nachricht speichern, Escape",
    "rescue.stuck-in-editor.save.label": "Commit speichern",
    "rescue.stuck-in-editor.save.1":
        "Holt dich aus dem aktuellen Modus, egal welcher es ist. Zweimal drücken schadet nicht.",
    "rescue.stuck-in-editor.save.2":
        "Einfügemodus. Tipp deine Commit-Nachricht in die erste, leere Zeile, über den Zeilen, die mit `#` beginnen.",
    "rescue.stuck-in-editor.save.3": "Zurück in den Normalmodus.",
    "rescue.stuck-in-editor.save.4": "Speichern und beenden. Git speichert den Commit mit deiner Nachricht.",
    "rescue.stuck-in-editor.cancel.label": "Commit abbrechen",
    "rescue.stuck-in-editor.cancel.1": "Zuerst zurück in den Normalmodus.",
    "rescue.stuck-in-editor.cancel.2":
        "Beendet Vim mit einem Fehler, deshalb bricht Git den Commit ab. Was du gestagt hast, bleibt gestagt.",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "habe auf den falschen Branch committet",
    "rescue.committed-to-wrong-branch.summary":
        "Dein Commit ist auf main gelandet statt auf deinem Feature-Branch. Verschieb ihn, ohne etwas zu verlieren.",
    "rescue.committed-to-wrong-branch.why":
        "Ein Branch ist nur ein Etikett, das auf einen Commit zeigt. Der Commit selbst ist in Ordnung, er trägt nur das falsche Etikett. Also klebst du das richtige Etikett drauf, entweder einen ganz neuen Branch oder eine Kopie auf einem bestehenden, und setzt main danach um einen Commit zurück. Dabei wird nichts gelöscht.",
    "rescue.committed-to-wrong-branch.warning":
        "Nur für Commits, die du noch nicht gepusht hast. Hat main auf dem Remote den Commit schon, mach ihn stattdessen auf main mit revert rückgängig und hol ihn per cherry-pick auf deinen Branch.",
    "rescue.committed-to-wrong-branch.terms":
        "falscher Branch, falscher Zweig, auf main committet, auf master committet, Commit verschieben, auf anderen Branch verschieben, aus Versehen committet, falschen branch comittet",
    "rescue.committed-to-wrong-branch.new-branch.label": "Auf einen neuen Branch verschieben",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "Erstellt den Branch genau dort, wo du gerade bist, und wechselt auf ihn. Dein Commit ist jetzt darauf, und nicht committete Änderungen kommen mit.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "Setzt main um einen Commit zurück, ohne deine Dateien anzufassen. Drei falsche Commits? Nimm `HEAD~3`.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "Auf einen bestehenden Branch verschieben",
    "rescue.committed-to-wrong-branch.existing-branch.1": "Wechsle auf den Branch, auf den der Commit gehört.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "Kopiert den neuesten Commit von main auf diesen Branch. Bei einem Konflikt: Konflikt in der Datei lösen, sie mit `git add` stagen, dann `git cherry-pick --continue`. Solange etwas gestagt ist, verweigert Git das: Führ erst `git stash` aus und ganz am Ende `git stash pop`.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "Zurück auf main.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "Setzt main um einen Commit zurück. Anders als `--hard` bricht `--keep` ab, statt nicht committete Änderungen zu überschreiben.",

    "rescue.typo-in-commit-message.phrase": "habe mich in meiner letzten Commit-Nachricht vertippt",
    "rescue.typo-in-commit-message.summary":
        "Korrigier die Nachricht deines letzten Commits mit einem einzigen Befehl und erfahre, wann du die Änderung gefahrlos pushen kannst.",
    "rescue.typo-in-commit-message.why":
        "Commits lassen sich nicht bearbeiten. `--amend` baut deshalb einen neuen Commit mit denselben Änderungen und deiner neuen Nachricht und setzt ihn an die Stelle des alten. Darum ändert sich der Hash. Hat noch niemand den alten Commit, merkt das keiner. Hast du ihn schon gepusht, hat das Remote noch den alten. Deshalb brauchst du einen Force-Push, und deshalb solltest du das nur auf einem Branch machen, auf dem sonst niemand arbeitet.",
    "rescue.typo-in-commit-message.terms":
        "Commit-Nachricht ändern, Tippfehler, Nachricht korrigieren, Commit umbenennen, Commit Message ändern, vertippt, Rechtschreibfehler im Commit, reword",
    "rescue.typo-in-commit-message.local.1":
        "Ersetzt den letzten Commit durch eine Kopie mit der neuen Nachricht. Alles, was du gestagt hast, kommt mit hinein, also prüf vorher `git status`.",
    "rescue.typo-in-commit-message.pushed.1": "Dieselbe Lösung wie vor dem Pushen: eine korrigierte Kopie des Commits.",
    "rescue.typo-in-commit-message.pushed.2":
        "Überschreibt den Branch auf dem Remote, weigert sich aber, wenn jemand aus deinem Team etwas gepusht hat, das du noch nicht gesehen hast. Nur auf deinem eigenen Branch: Auf einem geteilten Branch lebst du besser mit dem Tippfehler.",

    "rescue.forgot-file-in-commit.phrase": "habe vergessen, eine Datei zu meinem letzten Commit hinzuzufügen",
    "rescue.forgot-file-in-commit.summary":
        "Füg die fehlende Datei zu dem Commit hinzu, den du gerade gemacht hast, oder schieb einen zweiten Commit hinterher, wenn er schon gepusht ist.",
    "rescue.forgot-file-in-commit.why":
        "`--amend` ersetzt deinen letzten Commit durch einen neuen, der alles enthält, was jetzt gestagt ist, und `--no-edit` behält die Nachricht bei. Weil der Commit ersetzt wird, mach das nur vor dem Pushen. Sobald andere ihn haben könnten, ist ein kleiner Folge-Commit die ehrliche und sichere Lösung.",
    "rescue.forgot-file-in-commit.terms":
        "Datei vergessen, fehlende Datei, Datei nachträglich hinzufügen, zum letzten Commit hinzufügen, nachreichen, vergessene Datei, Datei fehlt im Commit, amend",
    "rescue.forgot-file-in-commit.local.1": "Stage die vergessene Datei.",
    "rescue.forgot-file-in-commit.local.2":
        "Packt sie in den letzten Commit und behält die Nachricht. Alles andere, was gestagt ist, kommt auch mit hinein.",
    "rescue.forgot-file-in-commit.pushed.1": "Stage die vergessene Datei.",
    "rescue.forgot-file-in-commit.pushed.2": "Ein kleiner Folge-Commit. Nichts wird umgeschrieben.",
    "rescue.forgot-file-in-commit.pushed.3": "Ein normaler Push, auf jedem Branch sicher.",

    "rescue.squash-commits.phrase": "habe zu viele Mini-Commits gemacht und will sie squashen",
    "rescue.squash-commits.summary":
        "Mach aus „wip“, „fix typo“ und „wip 2“ einen sauberen Commit, bevor jemand deinen Branch reviewt.",
    "rescue.squash-commits.why":
        'Ein interaktiver Rebase spielt deine letzten Commits einzeln neu ab und lässt dich für jeden entscheiden, was mit ihm passiert. `squash` verschmilzt einen Commit mit dem darüber, deshalb muss die erste Zeile `pick` bleiben. Es gibt auch eine Abkürzung ohne Editor: `git reset --soft HEAD~3`, gefolgt von `git commit -m "Add login form"`, macht aus den letzten drei Commits einen einzigen.',
    "rescue.squash-commits.warning":
        "Das schreibt die Commits neu. Hast du sie schon gepusht, pushe sie erneut mit `git push --force-with-lease`, und das nur auf deinem eigenen Branch.",
    "rescue.squash-commits.terms":
        "zusammenfassen, Commits zusammenführen, squashen, zu viele Commits, mehrere Commits zu einem, Historie aufräumen, aufräumen, interaktiver Rebase, fixup",
    "rescue.squash-commits.default.1":
        "Öffnet deine letzten drei Commits im Editor, den ältesten oben. Für mehr oder weniger nimm eine andere Zahl.",
    "rescue.squash-commits.default.2":
        "Lass die erste Zeile auf `pick`. Ändere in jeder anderen Zeile `pick` in `squash` (oder einfach `s`). Speichern und schließen.",
    "rescue.squash-commits.default.3":
        "Git öffnet den Editor noch einmal mit allen Nachrichten. Schreib eine gute Nachricht, dann speichern und schließen. Fertig.",

    "rescue.committed-a-secret.phrase": "habe ein Passwort oder einen API-Key committet",
    "rescue.committed-a-secret.summary":
        "Mach zuerst die Zugangsdaten ungültig und hol sie dann aus deiner Historie. Was dafür nötig ist, hängt davon ab, ob du schon gepusht hast.",
    "rescue.committed-a-secret.why":
        "Die Datei in einem neuen Commit zu löschen reicht nicht: Jeder ältere Commit enthält sie noch. Deshalb schreibt die Lösung entweder den letzten Commit um (vor dem Pushen) oder jeden Commit (nach dem Pushen). Aber das Umschreiben der Historie kann nicht zurückholen, was schon öffentlich war: Klone, Forks und Bots, die neue Commits nach Keys durchsuchen, haben es vielleicht schon. Die eigentliche Lösung ist, den Key zu widerrufen. Das Aufräumen der Historie verhindert nur, dass er sich weiter verbreitet.",
    "rescue.committed-a-secret.warning":
        "Widerruf zuerst den Key oder ändere das Passwort. Was einmal gepusht wurde, behandelst du als öffentlich, auch nachdem du die Historie bereinigt hast.",
    "rescue.committed-a-secret.terms":
        "Passwort, Kennwort, API-Key, API-Schlüssel, Token, Zugangsdaten, .env-Datei, geleakt, aus der Historie entfernen, Secret gepusht",
    "rescue.committed-a-secret.local.1":
        "Widerruf oder erneuere die Zugangsdaten trotzdem, falls auch nur die Möglichkeit besteht, dass sie deinen Rechner verlassen haben.",
    "rescue.committed-a-secret.local.2": "Nimmt die Datei aus Git heraus, lässt sie aber auf deinem Rechner.",
    "rescue.committed-a-secret.local.3":
        "Trägt die Datei in einer eigenen Zeile in `.gitignore` ein, damit Git sie ab jetzt ignoriert.",
    "rescue.committed-a-secret.local.4": "Stage die neue Ignore-Regel.",
    "rescue.committed-a-secret.local.5":
        "Schreibt den letzten Commit ohne die Datei neu. Reicht nur, wenn die Datei mit genau diesem Commit dazugekommen ist: `git log --oneline -- .env` sollte genau einen Commit auflisten, und zwar denselben, den `git log --oneline -1` zeigt.",
    "rescue.committed-a-secret.pushed.1":
        "Widerruf den Key und erstell einen neuen, und zwar sofort. Bots durchsuchen öffentliche Repositories innerhalb von Minuten nach Keys.",
    "rescue.committed-a-secret.pushed.2":
        "filter-repo funktioniert nur in einem frischen Klon, also leg einen an. Dein aktueller Ordner bleibt als Backup unangetastet.",
    "rescue.committed-a-secret.pushed.3": "Arbeite ab hier im frischen Klon weiter.",
    "rescue.committed-a-secret.pushed.4":
        "Entfernt die Datei aus jedem Commit. `git filter-repo` ist ein eigenes Tool (`pip install git-filter-repo`). Es entfernt das Remote `origin` absichtlich.",
    "rescue.committed-a-secret.pushed.5": "Verbinde das Remote wieder.",
    "rescue.committed-a-secret.pushed.6":
        "Überschreibt jeden Branch auf dem Remote mit der bereinigten Historie. Bei geschützten Branches muss ein Admin das erlauben.",
    "rescue.committed-a-secret.pushed.7": "Dasselbe für Tags.",
    "rescue.committed-a-secret.pushed.8":
        "Alle im Team klonen neu, sonst bringt ein alter Klon die Datei zurück. Kopier deine `.env` in den neuen Klon und trag sie in `.gitignore` ein.",

    "rescue.committed-ignored-file.phrase": "habe eine Datei committet, die eigentlich ignoriert werden sollte",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, Build-Ausgaben oder Logs sind in Git gelandet. Hör auf, sie zu tracken, ohne sie von deinem Rechner zu löschen.",
    "rescue.committed-ignored-file.why":
        "`.gitignore` hält Git nur davon ab, neue Dateien aufzunehmen. Eine Datei, die Git schon trackt, bleibt getrackt, Ignore-Regel hin oder her. `git rm --cached` entfernt sie aus Git, aber nicht von deinem Rechner, und die Ignore-Regel hält sie ab dann draußen. Ältere Commits enthalten sie weiterhin, was bei Build-Ausgaben kein Problem ist. Bei Passwörtern und Keys schon: Lies dazu die Anleitung zu committeten Passwörtern.",
    "rescue.committed-ignored-file.terms":
        "node_modules, Build-Ordner, dist, gitignore funktioniert nicht, gitignore greift nicht, nicht mehr tracken, untracken, große Dateien, Ordner aus Git entfernen",
    "rescue.committed-ignored-file.default.1": "Trägt den Ordner in einer eigenen Zeile in `.gitignore` ein.",
    "rescue.committed-ignored-file.default.2": "Beendet das Tracking. Die Dateien bleiben auf deinem Rechner.",
    "rescue.committed-ignored-file.default.3": "Stage die neue Ignore-Regel, sonst gehört sie nicht zur Lösung.",
    "rescue.committed-ignored-file.default.4":
        "Committe das Entfernen. Achtung: Wenn dein Team das pullt, löscht Git den Ordner auch auf deren Rechnern, also müssen sie `npm install` erneut ausführen.",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "will meinen letzten Commit rückgängig machen, aber die Änderungen behalten",
    "rescue.undo-last-commit.summary":
        "Nimm den letzten Commit zurück und behalte jede Änderung daraus, bereit zum Nachbessern und erneuten Committen.",
    "rescue.undo-last-commit.why":
        "`reset --soft` setzt nur den Branch um einen Commit zurück. Deine Dateien und die Staging-Area bleiben genau so, wie sie waren, also sind die Änderungen aus diesem Commit einfach wieder gestagt. Ist ein Commit erst gepusht, würdest du allen, die ihn haben, den Boden unter den Füßen wegziehen, wenn du den Branch zurücksetzt. `revert` fügt stattdessen einen neuen Commit hinzu, der ihn rückgängig macht, und `cherry-pick --no-commit` holt die Änderungen zurück in dein Arbeitsverzeichnis, damit du daran weiterarbeiten kannst.",
    "rescue.undo-last-commit.terms":
        "Commit rückgängig machen, Commit zurücknehmen, uncommit, Änderungen behalten, soft reset, letzten Commit aufheben, zurücksetzen, rückgängig",
    "rescue.undo-last-commit.local.1":
        "Der Commit ist vom Branch verschwunden, und alle seine Änderungen sind wieder gestagt. Bearbeite sie und committe, wenn du so weit bist.",
    "rescue.undo-last-commit.pushed.1":
        "Fügt einen Commit hinzu, der den letzten rückgängig macht, ohne etwas umzuschreiben, das dein Team schon hat.",
    "rescue.undo-last-commit.pushed.2": "Push den Revert, damit alle ihn bekommen.",
    "rescue.undo-last-commit.pushed.3":
        "Nimm den Hash des Commits, den du mit revert rückgängig gemacht hast: Seine Änderungen kommen als gestagte Arbeit zurück, und du kannst weitermachen.",

    "rescue.throw-away-last-commit.phrase": "will meinen letzten Commit komplett wegwerfen",
    "rescue.throw-away-last-commit.summary":
        "Lösch den letzten Commit samt seinen Änderungen, oder mach ihn mit einem neuen Commit rückgängig, wenn du schon gepusht hast.",
    "rescue.throw-away-last-commit.why":
        "`reset --hard` setzt den Branch zurück und bringt jede getrackte Datei auf denselben Stand. Der Commit wird nicht sofort vernichtet: `git reflog` findet ihn noch eine Weile, falls du es dir anders überlegst. Bei nicht committeten Änderungen an getrackten Dateien sieht das anders aus: Die sind endgültig weg. Ungetrackte Dateien bleiben unberührt. Nach einem Push ist `revert` der sichere Weg: Der Commit bleibt in der Historie, und ein neuer Commit hebt ihn auf.",
    "rescue.throw-away-last-commit.terms":
        "Commit löschen, Commit entfernen, Commit verwerfen, Commit wegwerfen, letzten Commit löschen, hard reset, alles zurücksetzen, drop",
    "rescue.throw-away-last-commit.local.1":
        "Löscht den letzten Commit und setzt alle getrackten Dateien zurück. Der Commit bleibt eine Weile in `git reflog` auffindbar, nicht committete Änderungen nicht.",
    "rescue.throw-away-last-commit.pushed.1":
        "Fügt einen Commit hinzu, der den letzten rückgängig macht. Die Historie bleibt intakt.",
    "rescue.throw-away-last-commit.pushed.2": "Push den Revert, damit alle ihn bekommen.",

    "rescue.undo-pushed-commit.phrase": "habe einen Commit gepusht, der alles kaputt gemacht hat",
    "rescue.undo-pushed-commit.summary":
        "Mach einen gepushten Commit mit `git revert` sicher rückgängig, ohne Historie umzuschreiben, die dein Team schon gepullt hat.",
    "rescue.undo-pushed-commit.why":
        "`revert` löscht nichts. Es erstellt einen neuen Commit, der genau das Gegenteil des fehlerhaften tut, sodass alle ihn einfach pullen können. Damit ist es der richtige Weg, alles rückgängig zu machen, was schon geteilt ist. Du kannst jeden Commit reverten, nicht nur den letzten. Und wenn du die Änderung später doch wieder brauchst, revertest du den Revert.",
    "rescue.undo-pushed-commit.terms":
        "Produktion kaputt, alles kaputt, Rollback, zurückrollen, Push rückgängig machen, fehlerhaftes Deployment, Commit reverten, gepushten Commit rückgängig machen",
    "rescue.undo-pushed-commit.default.1": "Such den Commit, der alles kaputt gemacht hat, und kopier seinen Hash.",
    "rescue.undo-pushed-commit.default.2":
        "Erstellt einen neuen Commit, der genau diesen rückgängig macht. Bei einem Konflikt: Konflikt in der Datei lösen, sie mit `git add` stagen, dann `git revert --continue`. Bei einem Merge-Commit ergänze `-m 1`.",
    "rescue.undo-pushed-commit.default.3": "Bring die Korrektur raus. Ein normaler Push, nichts wird erzwungen.",

    "rescue.lost-commits-after-reset.phrase": "habe nach git reset --hard Commits verloren",
    "rescue.lost-commits-after-reset.summary":
        "Sie sind nicht weg. Das Reflog merkt sich jede Stelle, an der HEAD war, also kannst du direkt dorthin zurückspringen.",
    "rescue.lost-commits-after-reset.why":
        "Ein Commit ist erst wirklich gelöscht, wenn nichts mehr auf ihn zeigt und Git aufräumt, und das dauert Wochen. Bis dahin steht er noch im Reflog, Gits Tagebuch darüber, wo HEAD schon war. Such den Moment vor dem Reset und setz deinen Branch dorthin zurück. Direkt nach dem missglückten Reset bringt dich auch `git reset --hard ORIG_HEAD` dorthin. Nicht committete Änderungen, die `reset --hard` verworfen hat, sind nie in einem Commit gelandet, deshalb kann das Reflog sie nicht zurückholen.",
    "rescue.lost-commits-after-reset.terms":
        "Commits verloren, Commits wiederherstellen, Reset rückgängig machen, Commits weg, Commits verschwunden, Arbeit verloren, alles weg nach reset, reflog",
    "rescue.lost-commits-after-reset.default.1":
        "Listet jede Stelle auf, an der HEAD war, die neueste zuerst. Such die Zeile direkt unter „reset: moving to HEAD~2“ und kopier ihren Hash.",
    "rescue.lost-commits-after-reset.default.2":
        "Setzt deinen Branch dorthin zurück. Statt des Hashs geht auch `HEAD@{1}`, wenn du seit dem Reset nichts anderes gemacht hast.",

    "rescue.deleted-a-branch.phrase": "habe einen Branch gelöscht, den ich noch brauche",
    "rescue.deleted-a-branch.summary":
        "Wer einen Branch löscht, löscht nur das Etikett. Kleb es wieder auf seinen letzten Commit, und alles ist wieder da.",
    "rescue.deleted-a-branch.why":
        "Ein Branch ist nur ein Name für einen Commit. `git branch -D` entfernt den Namen, aber die Commits bleiben wochenlang im Repository. Git hat beim Löschen sogar den Hash des letzten Commits ausgegeben. Ist der schon weggescrollt, steht er im Reflog. Und wenn der Branch vorher gepusht war, legt `git switch feature/login` ihn einfach vom Remote aus neu an.",
    "rescue.deleted-a-branch.terms":
        "Branch gelöscht, Branch wiederherstellen, gelöschten Branch zurückholen, Zweig gelöscht, Löschen rückgängig machen, aus Versehen gelöscht, branch -D",
    "rescue.deleted-a-branch.default.1":
        "Nur nötig, wenn der Hash schon weggescrollt ist. Der letzte Commit des Branches steht in der Zeile direkt unter „checkout: moving from feature/login to …“, nicht in dieser Zeile selbst.",
    "rescue.deleted-a-branch.default.2":
        "Legt den Branch auf diesem Commit neu an, mit dem Hash, den Git beim Löschen des Branches ausgegeben hat.",

    "rescue.discard-local-changes.phrase": "will meine Änderungen an einer Datei verwerfen",
    "rescue.discard-local-changes.summary":
        "Bring eine Datei auf den Stand deines letzten Commits zurück und fang neu an, für eine Datei oder für alle.",
    "rescue.discard-local-changes.why":
        "`git restore` kopiert die Datei aus der Staging-Area zurück, und die entspricht deinem letzten Commit, solange du nichts gestagt hast. Hast du die Änderung schon gestagt? `git restore --staged --worktree index.html` geht ganz zurück bis zum letzten Commit. `git restore .` macht das für jede getrackte Datei. Neue, ungetrackte Dateien fasst nichts davon an: `git clean -nd` listet sie auf, und `git clean -fd` löscht sie.",
    "rescue.discard-local-changes.terms":
        "Änderungen verwerfen, Änderungen rückgängig machen, Datei zurücksetzen, Datei wiederherstellen, neu anfangen, wegwerfen, alles zurück, Datei auschecken, discard",
    "rescue.discard-local-changes.default.1":
        "Wirft deine nicht gestagten Änderungen an dieser Datei weg. Für Änderungen, die nie committet wurden, gibt es kein Zurück.",

    "rescue.staged-wrong-file.phrase": "habe aus Versehen eine Datei gestagt",
    "rescue.staged-wrong-file.summary": "Nimm eine Datei aus dem nächsten Commit heraus, ohne ihren Inhalt anzufassen.",
    "rescue.staged-wrong-file.why":
        "Stagen setzt eine Datei nur auf die Liste für den nächsten Commit. `restore --staged` streicht sie wieder von dieser Liste und lässt deine Änderungen in Ruhe. In einem brandneuen Repository ganz ohne Commits nimm stattdessen `git rm --cached secrets.txt`, weil es noch keinen letzten Commit gibt, aus dem Git wiederherstellen könnte.",
    "rescue.staged-wrong-file.terms":
        "unstagen, aus Staging entfernen, git add rückgängig machen, aus Versehen hinzugefügt, falsche Datei geadded, Staging-Area, Index, unstage",
    "rescue.staged-wrong-file.default.1":
        "Nimmt die Datei aus der Staging-Area. Deine Änderungen daran bleiben genau so, wie sie sind.",

    "rescue.deleted-a-file.phrase": "habe aus Versehen eine Datei gelöscht",
    "rescue.deleted-a-file.summary":
        "Hol eine gelöschte Datei aus Git zurück, egal ob du sie vor einer Minute gelöscht hast oder letzte Woche in einem Commit.",
    "rescue.deleted-a-file.why":
        "Wurde eine Datei auch nur einmal committet, hat Git noch jede committete Version davon. Ist das Löschen noch nicht committet, stell sie aus deinem letzten Commit wieder her. Ist es committet, such den Commit, der sie gelöscht hat, und nimm die Version von direkt davor: `~1` steht für einen Commit früher. Eine Datei, die nie committet wurde, war nie in Git, also kann Git sie auch nicht zurückholen.",
    "rescue.deleted-a-file.terms":
        "Datei gelöscht, Datei wiederherstellen, gelöschte Datei zurückholen, Datei weg, Datei verschwunden, versehentlich gelöscht, rm aus Versehen, Löschen rückgängig",
    "rescue.deleted-a-file.uncommitted.label": "Noch nicht committet",
    "rescue.deleted-a-file.uncommitted.1":
        "Holt die Datei aus deinem letzten Commit zurück, egal ob du sie mit `rm` oder mit `git rm` gelöscht hast.",
    "rescue.deleted-a-file.committed.label": "Löschung committet",
    "rescue.deleted-a-file.committed.1":
        "Die neueste Zeile ist der Commit, der die Datei gelöscht hat. Lass das `--` stehen: Die Datei existiert nicht mehr, also muss Git wissen, dass es ein Pfad ist.",
    "rescue.deleted-a-file.committed.2": "Stellt die Datei so wieder her, wie sie einen Commit vor der Löschung war.",
    "rescue.deleted-a-file.committed.3": "Stage sie wieder.",
    "rescue.deleted-a-file.committed.4": "Und committe sie zurück in die Historie.",

    "rescue.merged-wrong-branch.phrase": "habe den falschen Branch gemergt",
    "rescue.merged-wrong-branch.summary":
        "Mach einen Merge rückgängig, den du nicht wolltest, vor oder nach dem Pushen.",
    "rescue.merged-wrong-branch.why":
        "Vor einem Merge speichert Git als `ORIG_HEAD`, wo dein Branch stand, also macht ein Reset dorthin den Merge in einem Rutsch rückgängig. Mach das sofort: Der nächste reset, rebase oder pull überschreibt `ORIG_HEAD`. Nach dem Pushen revertest du stattdessen den Merge-Commit. Ein Haken: Git hält den Branch danach für gemergt. Willst du ihn später doch wirklich drin haben, reverte zuerst den Revert.",
    "rescue.merged-wrong-branch.terms":
        "Merge rückgängig machen, falscher Merge, Merge reverten, aus Versehen gemergt, versehentlich gemerged, Merge-Commit, Merge zurücknehmen, falschen Branch gemergt",
    "rescue.merged-wrong-branch.local.1":
        "Setzt deinen Branch dorthin zurück, wo er vor dem Merge stand. Setzt außerdem nicht committete Änderungen an getrackten Dateien zurück.",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` ist der Merge-Commit. `-m 1` sagt, welche Seite bleibt: der Branch, in den du gemergt hast.",
    "rescue.merged-wrong-branch.pushed.2": "Push den Revert, damit alle ihn bekommen.",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "habe einen Merge-Konflikt",
    "rescue.merge-conflict.summary":
        "Beide Branches haben dieselben Zeilen geändert, und Git will, dass du entscheidest. Löse ihn in vier Schritten, oder steig aus.",
    "rescue.merge-conflict.why":
        "Git führt alles zusammen, was es selbst kann. Nur wo beide Seiten dieselben Zeilen geändert haben, hält es an und schreibt beide Versionen in die Datei, zwischen `<<<<<<<`, `=======` und `>>>>>>>`. Du entscheidest, was bleibt, `git add` sagt Git, dass die Datei geklärt ist, und der Commit schließt den Merge ab. Dabei geht nichts verloren, und `git merge --abort` bringt dich jederzeit zurück zum Anfang.",
    "rescue.merge-conflict.terms":
        "Konflikt, Merge-Konflikt, Mergekonflikt, Konfliktmarker, Konflikt lösen, Konflikt auflösen, Merge fehlgeschlagen, Merge abbrechen, both modified",
    "rescue.merge-conflict.resolve.label": "Konflikt lösen",
    "rescue.merge-conflict.resolve.1": "Listet die Dateien mit Konflikten unter „both modified“ auf.",
    "rescue.merge-conflict.resolve.2":
        "Öffne jede dieser Dateien. Zwischen `<<<<<<<` und `>>>>>>>` siehst du beide Versionen: Behalte, was bleiben soll, und lösch die drei Markerzeilen.",
    "rescue.merge-conflict.resolve.3": "Markiert die Datei als gelöst. Wiederhole das für jede Datei mit Konflikt.",
    "rescue.merge-conflict.resolve.4":
        "Schließt den Merge mit der von Git vorbereiteten Nachricht ab, ohne einen Editor zu öffnen.",
    "rescue.merge-conflict.abort.label": "Bring mich hier raus",
    "rescue.merge-conflict.abort.1":
        "Bricht den Merge ab und stellt alles wieder so her, wie es war. Deine anderen nicht committeten Änderungen überleben das.",

    "rescue.rebase-conflict.phrase": "hänge in einem Rebase mit Konflikten fest",
    "rescue.rebase-conflict.summary":
        "Ein Rebase ist wegen eines Konflikts auf halbem Weg stehen geblieben. Bring ihn zu Ende oder kehr zum vorherigen Zustand zurück.",
    "rescue.rebase-conflict.why":
        "Ein Rebase spielt deine Commits einzeln auf einem anderen Branch neu ab und pausiert bei jedem, der einen Konflikt hat. Deshalb musst du eventuell mehr als einmal lösen, stagen und fortsetzen. Vorsicht: Bei einem Rebase sind die Seiten im Vergleich zu einem Merge vertauscht. `HEAD` ist der Branch, auf den du rebasest, und deine eigene Änderung ist die andere Seite. `git rebase --abort` geht immer, bis der letzte Commit durch ist.",
    "rescue.rebase-conflict.terms":
        "Rebase hängt, Rebase steckt fest, Rebase fortsetzen, Rebase abbrechen, Konflikt beim Rebase, Konflikt beim Rebasen, interaktiver Rebase Konflikt, could not apply",
    "rescue.rebase-conflict.resolve.label": "Konflikt lösen",
    "rescue.rebase-conflict.resolve.1":
        "Löse die Konflikte in den betroffenen Dateien. Vorsicht: Bei einem Rebase ist die `HEAD`-Seite der Branch, auf den du rebasest, und dein Commit ist die andere.",
    "rescue.rebase-conflict.resolve.2": "Markiert die Datei als gelöst.",
    "rescue.rebase-conflict.resolve.3":
        "Macht mit den restlichen Commits weiter. Öffnet sich der Editor für die Nachricht, speichern und schließen. Wiederhole das für jeden Commit mit Konflikt.",
    "rescue.rebase-conflict.abort.label": "Bring mich hier raus",
    "rescue.rebase-conflict.abort.1": "Dein Branch steht wieder genau da, wo er vor dem Rebase war.",

    "rescue.local-changes-would-be-overwritten.phrase":
        "kann wegen meiner lokalen Änderungen den Branch nicht wechseln",
    "rescue.local-changes-would-be-overwritten.summary":
        "Git wechselt nicht, solange deine nicht committete Arbeit dabei verloren ginge. Leg sie beiseite, wechsle und hol sie später zurück.",
    "rescue.local-changes-would-be-overwritten.why":
        "Ein Branchwechsel schreibt deine Dateien um, und Git weigert sich, wenn dabei Änderungen verloren gingen, die es nirgendwo sonst gibt. `git stash` legt diese Änderungen beiseite und hinterlässt ein sauberes Arbeitsverzeichnis. Ein einfaches `git stash` nimmt nur getrackte Dateien mit: Beschwert sich Git stattdessen über ungetrackte Dateien, nimm `git stash -u`. Holst du die Änderungen auf einem anderen Branch zurück, kann es Konflikte geben. Git behält den Stash dann, also geht nichts verloren.",
    "rescue.local-changes-would-be-overwritten.terms":
        "kann Branch nicht wechseln, Wechseln geht nicht, lokale Änderungen, nicht committete Änderungen, Änderungen zwischenspeichern, stashen, würde überschrieben, checkout Fehler, would be overwritten",
    "rescue.local-changes-would-be-overwritten.default.1":
        "Legt deine nicht committeten Änderungen beiseite. Das Arbeitsverzeichnis ist jetzt sauber.",
    "rescue.local-changes-would-be-overwritten.default.2": "Jetzt klappt der Wechsel.",
    "rescue.local-changes-would-be-overwritten.default.3": "Später, zurück auf deinem eigenen Branch …",
    "rescue.local-changes-would-be-overwritten.default.4": "… holst du die Änderungen wieder hervor.",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "bin im Zustand „detached HEAD“",
    "rescue.detached-head.summary":
        "HEAD zeigt auf einen Commit statt auf einen Branch. Sichere, was du gemacht hast, auf einem neuen Branch, oder geh einfach zurück.",
    "rescue.detached-head.why":
        "Normalerweise zeigt HEAD auf einen Branch, und jeder neue Commit schiebt diesen Branch weiter. Nachdem du direkt einen Commit ausgecheckt hast, zeigt HEAD auf den Commit selbst: Du bist auf keinem Branch. Du kannst dich umsehen und sogar committen, aber sobald du weggehst, hält nichts diese Commits fest. Ein neuer Branch gibt ihnen einen Namen, der genau das tut.",
    "rescue.detached-head.terms":
        "losgelöster HEAD, HEAD losgelöst, kein Branch, auf keinem Branch, Commit ausgecheckt, kopflos, HEAD abgetrennt, detached, HEAD detached at",
    "rescue.detached-head.keep.label": "Behalten, was ich gemacht habe",
    "rescue.detached-head.keep.1":
        "Erstellt einen Branch genau dort, wo du bist. Alles, was du ohne Branch committet hast, ist jetzt darauf sicher.",
    "rescue.detached-head.leave.label": "Einfach zurück",
    "rescue.detached-head.leave.1":
        "Zurück auf main. Git warnt vor Commits, die du zurücklässt, und gibt ihren Hash aus, sodass du sie noch mit `git branch <name> <hash>` retten könntest.",

    "rescue.branch-behind-main.phrase": "brauche den neuesten Stand von main in meinem Feature-Branch",
    "rescue.branch-behind-main.summary":
        "main ist weitergezogen, während du gearbeitet hast. Hol seine neuen Commits per Rebase oder Merge in deinen Branch.",
    "rescue.branch-behind-main.why":
        "Beide Wege enden damit, dass dein Branch alles aus main enthält. Ein Rebase spielt deine Commits auf dem neuesten main neu ab. Das ergibt eine gerade Historie, erzeugt aber neue Commits, also braucht ein Branch, den du schon gepusht hast, einen Force-Push. Ein Merge fügt einen Merge-Commit hinzu und schreibt nichts um. Das ist die sichere Wahl, wenn andere auf demselben Branch arbeiten.",
    "rescue.branch-behind-main.terms":
        "Branch aktualisieren, Branch updaten, mit main synchronisieren, hinter main, veraltet, nicht aktuell, main reinholen, main in Branch mergen, auf main rebasen",
    "rescue.branch-behind-main.rebase.label": "Rebase",
    "rescue.branch-behind-main.rebase.1": "Stell sicher, dass du auf deinem Feature-Branch bist.",
    "rescue.branch-behind-main.rebase.2": "Holt die neuesten Commits vom Remote, ohne deine Dateien zu ändern.",
    "rescue.branch-behind-main.rebase.3":
        "Spielt deine Commits auf dem neuesten main neu ab. Konflikte? Sieh in der Anleitung zu Rebase-Konflikten nach.",
    "rescue.branch-behind-main.rebase.4":
        "Nur wenn du den Branch vorher schon gepusht hattest. Ignorier hier Gits Hinweis, erst zu pullen: Das würde die alten Kopien wieder hineinmergen. `--force-if-includes` stoppt trotzdem, falls jemand aus deinem Team inzwischen auf den Branch gepusht hat.",
    "rescue.branch-behind-main.merge.label": "Merge",
    "rescue.branch-behind-main.merge.1": "Stell sicher, dass du auf deinem Feature-Branch bist.",
    "rescue.branch-behind-main.merge.2": "Holt die neuesten Commits vom Remote, ohne deine Dateien zu ändern.",
    "rescue.branch-behind-main.merge.3":
        "Führt die neuen Commits von main mit einem einzigen Merge-Commit in deinen Branch zusammen. Sicher auf geteilten Branches.",

    "rescue.wrong-branch-name.phrase": "habe meinem Branch den falschen Namen gegeben",
    "rescue.wrong-branch-name.summary":
        "Benenne einen Branch lokal um, und auch auf dem Remote, wenn du ihn schon gepusht hast.",
    "rescue.wrong-branch-name.why":
        "Umbenennen ändert nur das Etikett. Commits und Historie bleiben gleich. Auf dem Remote gibt es kein Umbenennen, also pushst du den neuen Namen und löschst den alten. Das `-u` ist wichtig: Nach dem Umbenennen verfolgt der Branch noch den alten Remote-Namen, und ein einfaches `git push` würde sich weigern, bis du ihn auf den neuen umstellst.",
    "rescue.wrong-branch-name.terms":
        "Branch umbenennen, Branchname ändern, Tippfehler im Branchnamen, Branch Name falsch, Zweig umbenennen, Branch rename, branch -m",
    "rescue.wrong-branch-name.local.1":
        "Benennt den Branch um, auf dem du gerade bist. Für einen anderen Branch: `git branch -m old-name new-name`.",
    "rescue.wrong-branch-name.pushed.1": "Benenne ihn zuerst lokal um.",
    "rescue.wrong-branch-name.pushed.2":
        "Pusht den neuen Namen und macht ihn zum Upstream, sodass ein einfaches `git push` wieder funktioniert.",
    "rescue.wrong-branch-name.pushed.3":
        "Löscht den alten Namen auf dem Remote. Auf GitHub schließt das offene Pull Requests von diesem Branch. Gibt es einen offenen PR, benenne den Branch stattdessen auf GitHub um.",

    "rescue.tagged-wrong-commit.phrase": "habe den falschen Commit getaggt",
    "rescue.tagged-wrong-commit.summary": "Verschieb einen Tag auf den richtigen Commit, lokal und auf dem Remote.",
    "rescue.tagged-wrong-commit.why":
        'Tags sollen an ihrem Platz bleiben, deshalb verschiebt Git keinen stillschweigend. Du löschst ihn und legst ihn neu an. War der alte Tag annotiert, also mit Nachricht? Dann leg ihn mit `git tag -a v1.0 a1b2c3d -m "Release 1.0"` neu an. Wer im Team den alten Tag schon gefetcht hat, behält ihn, bis er `git fetch --tags --force` ausführt.',
    "rescue.tagged-wrong-commit.terms":
        "Tag verschieben, neu taggen, falscher Tag, Release-Tag, Tag löschen, Tag existiert schon, Version falsch getaggt, tag already exists, retag",
    "rescue.tagged-wrong-commit.local.1": "Löscht den Tag. Git gibt aus, auf welchen Commit er gezeigt hat.",
    "rescue.tagged-wrong-commit.local.2": "Legt den Tag neu an, diesmal auf dem richtigen Commit.",
    "rescue.tagged-wrong-commit.pushed.1": "Löscht den Tag lokal.",
    "rescue.tagged-wrong-commit.pushed.2": "Legt ihn auf dem richtigen Commit neu an.",
    "rescue.tagged-wrong-commit.pushed.3": "Löscht den alten Tag auf dem Remote.",
    "rescue.tagged-wrong-commit.pushed.4": "Pusht den korrigierten Tag.",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "bekomme beim Pushen ein „rejected“",
    "rescue.push-rejected.summary":
        "Jemand hat vor dir gepusht. Setz deine Commits obendrauf und pushe noch einmal, ganz ohne Force-Push.",
    "rescue.push-rejected.why":
        "Git nimmt einen Push nur an, wenn er auf dem aufbaut, was das Remote schon hat. Neue Commits aus deinem Team fehlen in deinem Branch, also würde dein Push sie löschen, und Git sagt Nein. `pull --rebase` holt diese Commits und spielt deine obendrauf neu ab, danach ist dein Push ein einfacher Schritt nach vorn. Du hast nicht committete Änderungen? Häng `--autostash` an.",
    "rescue.push-rejected.warning":
        "Steht in der Meldung non-fast-forward, direkt nachdem du schon gepushte Commits mit amend oder rebase geändert hast? Dann würde ein Pull dein Umschreiben rückgängig machen. Nimm stattdessen `git push --force-with-lease` auf deinem eigenen Branch.",
    "rescue.push-rejected.terms":
        "Push abgelehnt, Push zurückgewiesen, kann nicht pushen, Push geht nicht, Remote hat neuere Commits, hinter dem Remote, failed to push, fetch first, non-fast-forward",
    "rescue.push-rejected.default.1":
        "Holt die Commits deines Teams und setzt deine obendrauf. Konflikte? Löse sie wie bei einem Rebase.",
    "rescue.push-rejected.default.2": "Jetzt geht er durch.",

    "rescue.no-upstream-branch.phrase": "kann nicht pushen: „has no upstream branch“",
    "rescue.no-upstream-branch.summary":
        "Dein neuer Branch existiert auf dem Remote noch nicht. Ein Push mit -u legt ihn an und verknüpft die beiden.",
    "rescue.no-upstream-branch.why":
        "Ein neuer lokaler Branch hat kein Gegenstück auf dem Remote, deshalb weiß ein einfaches `git push` nicht, wohin. `-u` (kurz für `--set-upstream`) pusht den Branch und merkt sich die Verknüpfung, danach funktionieren push und pull ohne Argumente. Seit Git 2.37 geht das auch automatisch: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms":
        "kein Upstream, Upstream setzen, Upstream fehlt, erster Push, neuen Branch pushen, Branch fehlt auf Remote, Tracking-Branch, set-upstream",
    "rescue.no-upstream-branch.default.1":
        "Pusht den Branch und macht `origin/feature/login` zu seinem Upstream. Ab jetzt funktionieren `git push` und `git pull` einfach so, ohne weitere Angaben.",

    "rescue.pull-divergent-branches.phrase": "kann nicht pullen: „You have divergent branches“",
    "rescue.pull-divergent-branches.summary":
        "Du und das Remote habt beide neue Commits, und Git will wissen, wie es sie zusammenführen soll. Entscheide dich einmal, und die Meldung ist weg.",
    "rescue.pull-divergent-branches.why":
        "Wenn sich beide Seiten weiterentwickelt haben, kann ein Pull sie mergen oder deine Commits obendrauf neu abspielen. Neuere Git-Versionen wählen nicht mehr stillschweigend eins davon aus, sondern fragen dich. Ein Rebase hält die Historie geradlinig, ein Merge lässt jeden Commit genau so, wie er war. Beides ist in Ordnung, wichtig ist, dass du bewusst wählst.",
    "rescue.pull-divergent-branches.terms":
        "divergierende Branches, auseinandergelaufen, Pull geht nicht, pull rebase, pull merge, nur fast-forward, pull.rebase, divergent branches, reconcile",
    "rescue.pull-divergent-branches.default.1":
        "Spielt deine lokalen Commits auf den Remote-Commits neu ab: eine gerade Historie, kein Merge-Commit.",
    "rescue.pull-divergent-branches.default.2":
        "Optional: Mach es zum Standard und sieh die Meldung nie wieder. Lieber Merges? Nimm `false` statt `true`.",

    "rescue.unrelated-histories.phrase": "bekomme „refusing to merge unrelated histories“",
    "rescue.unrelated-histories.summary":
        "Dein lokales Repository und das Remote haben getrennt angefangen, typischerweise mit einer README, die auf GitHub erstellt wurde. Führ sie einmal zusammen.",
    "rescue.unrelated-histories.why":
        "Die beiden Historien haben keinen gemeinsamen Commit, deshalb weigert sich Git standardmäßig, sie zu mergen, damit du nicht aus Versehen zwei Projekte zusammenwirfst, die nichts miteinander zu tun haben. Ist es wirklich dasselbe Projekt, erlaubt das Flag den Merge einmalig. Haben beide Seiten eine Datei mit demselben Namen, etwa README.md, löst du diesen Konflikt wie jeden anderen.",
    "rescue.unrelated-histories.terms":
        "keine gemeinsame Historie, unabhängige Historien, neues Repository, erster Push, README auf GitHub erstellt, Repo auf GitHub angelegt, Remote hinzugefügt, unrelated histories",
    "rescue.unrelated-histories.default.1":
        "Führt die Remote-Historie, oft nur eine README, mit deiner zusammen. `--no-rebase` macht daraus einen Merge, egal wie pull konfiguriert ist.",
    "rescue.unrelated-histories.default.2": "Pusht die zusammengeführte Historie und verknüpft main mit origin/main.",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "weiß nicht, welcher Commit die App kaputt gemacht hat",
    "rescue.find-breaking-commit.summary":
        "Lass Git den schuldigen Commit per binärer Suche finden: eine Handvoll Tests, selbst bei Hunderten von Commits.",
    "rescue.find-breaking-commit.why":
        "bisect halbiert den verdächtigen Bereich mit jeder Antwort. Liegen zwischen einem guten und einem schlechten Commit 100 Commits, testest du ungefähr siebenmal. Es funktioniert mit jedem Test, den du ausführen kannst: die App öffnen, ein Skript starten. `git bisect run npm test` übernimmt das Testen sogar für dich.",
    "rescue.find-breaking-commit.terms":
        "welcher Commit war es, Fehler finden, Bug suchen, seit wann kaputt, ging vorher noch, Regression, binäre Suche, erster schlechter Commit, bisect",
    "rescue.find-breaking-commit.default.1": "Startet die Suche.",
    "rescue.find-breaking-commit.default.2": "Der Commit, auf dem du gerade bist, ist kaputt.",
    "rescue.find-breaking-commit.default.3":
        "Dieser hier hat noch funktioniert. Git checkt einen Commit in der Mitte dazwischen aus.",
    "rescue.find-breaking-commit.default.4":
        "Teste die App und antworte dann mit `git bisect good` oder `git bisect bad`. Wiederhole das, bis Git den ersten schlechten Commit nennt.",
    "rescue.find-breaking-commit.default.5": "Beendet die Suche und bringt dich dorthin zurück, wo du angefangen hast.",

    "rescue.who-changed-this-line.phrase": "muss wissen, wer diese Zeile geändert hat und warum",
    "rescue.who-changed-this-line.summary":
        "Finde den Commit hinter jeder Codezeile, mit Autor, Datum und dem Grund, warum sie geschrieben wurde.",
    "rescue.who-changed-this-line.why":
        "blame versieht jede Zeile mit dem Commit, der sie zuletzt angefasst hat. Die Nachricht und der Diff dieses Commits verraten dir meist, warum. Um eine Zeile durch alle ihre Änderungen zu verfolgen, nicht nur die letzte, nimm `git log -L 10,20:index.html`. Und mit `-w` überspringt blame Commits, die nur Whitespace geändert haben.",
    "rescue.who-changed-this-line.terms":
        "wer hat das geschrieben, wer hat das geändert, wer war das, Autor einer Zeile, Zeilenhistorie, Änderungshistorie einer Zeile, Schuldigen finden, blame, annotate",
    "rescue.who-changed-this-line.default.1": "Zeigt Commit, Autor und Datum für die Zeilen 10 bis 20.",
    "rescue.who-changed-this-line.default.2":
        "Zeigt die Nachricht und den vollständigen Diff dieses Commits. Lass ein führendes `^` am Hash weg, falls blame eins ausgegeben hat.",
};

export default rescue;
