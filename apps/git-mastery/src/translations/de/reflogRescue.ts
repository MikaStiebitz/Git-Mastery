// Reflog Rescue minigame.
//
// Platzhalter wie {hash}, {selector} und {branch} füllt die Komponente. Text in `Backticks` wird
// als Code dargestellt. Befehle, Flags, Hashes, Git-Meldungen und Commit-Betreffs bleiben
// englisch: Genau so gibt Git sie aus.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "Reflog-Rettung",
    "minigame.reflogRescue.description":
        "Finde den verlorenen Commit im Reflog mit so wenigen Zügen wie möglich und hol ihn zurück",
    "minigame.reflogRescue.category": "Wiederherstellung",

    "minigame.reflogRescue.intro.pitch":
        "Fünf Git-Unfälle, fünf verlorene Commits. Lies das Reflog, finde mit so wenigen Zügen wie möglich heraus, was verloren ging, und wähle dann den Befehl, der es zurückholt.",
    "minigame.reflogRescue.intro.read": "Erst lesen: Die Reflog-Meldungen verraten die meisten verlorenen Commits.",
    "minigame.reflogRescue.intro.inspect":
        "Einen Eintrag mit `git show` anzusehen kostet einen Zug. Ein falscher Tipp auch.",
    "minigame.reflogRescue.intro.rescue":
        "Gefunden? Wähle den Befehl, der ihn zurückholt. Wer schnell und richtig rettet, bekommt einen kleinen Bonus.",
    "minigame.reflogRescue.intro.meta": "{rounds} Runden · bis zu {max} Punkte",
    "minigame.reflogRescue.intro.path": "Lernpfad: {path}",
    "minigame.reflogRescue.start": "Rettung starten",

    "minigame.reflogRescue.hud.round": "Runde {round} von {total}",
    "minigame.reflogRescue.hud.moves": "Züge in dieser Runde: {moves}",
    "minigame.reflogRescue.hud.bonus": "Tempobonus: noch {seconds} Sekunden",
    "minigame.reflogRescue.hud.score": "Punkte: {score}",

    "minigame.reflogRescue.reflog": "Reflog-Einträge",
    "minigame.reflogRescue.entry.inspected": "angesehen",
    "minigame.reflogRescue.entry.wrong": "nicht der verlorene Commit",
    "minigame.reflogRescue.entry.found": "der verlorene Commit",
    "minigame.reflogRescue.console.idle":
        "Wähle einen Eintrag. Sieh ihn dir an oder tippe direkt, wenn du es schon weißt.",
    "minigame.reflogRescue.console.ready": "{selector} ist ausgewählt. Ihn anzusehen kostet einen Zug.",
    "minigame.reflogRescue.console.announce": "{selector} angesehen: „{subject}“, {date}, {summary}.",
    "minigame.reflogRescue.action.inspect": "{selector} mit git show ansehen. Kostet einen Zug.",
    "minigame.reflogRescue.action.cost": "+1 Zug",
    "minigame.reflogRescue.action.shown": "angezeigt",
    "minigame.reflogRescue.action.pick": "Das ist der verlorene Commit",
    "minigame.reflogRescue.wrongPick": "{selector} ist es nicht.",

    "minigame.reflogRescue.why.current": "Auf {hash} steht HEAD gerade, also ist er nicht verloren.",
    "minigame.reflogRescue.why.reachable": "{hash} liegt noch auf {branch}, da ist nichts verloren.",
    "minigame.reflogRescue.why.rewritten":
        "{hash} ist die alte Kopie eines Commits, den der Rebase als {copy} neu angelegt hat. Seine Änderungen sind noch auf {branch}.",

    "minigame.reflogRescue.found.title": "Gefunden: {selector} ist der verlorene Commit.",
    "minigame.reflogRescue.found.perfect": "Direkt aus dem Reflog, ohne einen einzigen verschwendeten Zug.",
    "minigame.reflogRescue.found.moves": "Gefunden in {moves} Zügen.",
    "minigame.reflogRescue.rescue.question": "Welcher Befehl holt ihn zurück?",
    "minigame.reflogRescue.rescue.right": "Gerettet!",
    "minigame.reflogRescue.rescue.wrong": "Damit rettest du ihn nicht.",
    "minigame.reflogRescue.rescue.answer": "Die Rettung:",
    "minigame.reflogRescue.points": "+{points} Punkte",
    "minigame.reflogRescue.score.base": "{points} Basis",
    "minigame.reflogRescue.score.moves": "{points} Extrazüge",
    "minigame.reflogRescue.score.wrong": "{points} falscher Befehl",
    "minigame.reflogRescue.score.floor": "{points} Minimum",
    "minigame.reflogRescue.score.speed": "{points} Tempobonus",
    "minigame.reflogRescue.next": "Nächster Unfall",
    "minigame.reflogRescue.toResults": "Zu den Ergebnissen",

    "minigame.reflogRescue.results.title": "Rettungsbericht",
    "minigame.reflogRescue.results.outOf": "von {max} Punkten",
    "minigame.reflogRescue.results.moves.one": "1 Zug",
    "minigame.reflogRescue.results.moves.other": "{moves} Züge",
    "minigame.reflogRescue.results.rescued": "gerettet",
    "minigame.reflogRescue.results.missed": "falscher Befehl",
    "minigame.reflogRescue.verdict.flawless":
        "Makellos. Jeden Commit direkt im Reflog gefunden und mit dem richtigen Befehl zurückgeholt.",
    "minigame.reflogRescue.verdict.solid": "Solide Rettungsarbeit. Ein paar Umwege, aber im Reflog kennst du dich aus.",
    "minigame.reflogRescue.verdict.learning":
        "Jeder Umweg bringt dir das Reflog näher. Spiel noch mal und lies die Meldungen, bevor du Einträge ansiehst.",

    "minigame.reflogRescue.graph.lost":
        "Commit-Graph: Der verlorene Commit hängt neben {branch}, und nichts zeigt auf ihn.",
    "minigame.reflogRescue.graph.rescued.extend": "Commit-Graph: {branch} ist auf den geretteten Commit vorgerückt.",
    "minigame.reflogRescue.graph.rescued.move":
        "Commit-Graph: {branch} ist seitlich auf den geretteten Commit gewechselt, und die alte Spitze hängt jetzt lose daneben.",
    "minigame.reflogRescue.graph.rescued.copy":
        "Commit-Graph: Eine Kopie des verlorenen Commits, {copy}, ist die neue Spitze von {branch}. Das Original hängt weiter lose daneben.",
    "minigame.reflogRescue.graph.rescued.branch":
        "Commit-Graph: Der neue Branch {branch} hält den geretteten Commit, und HEAD bleibt, wo er war.",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "Ein HEAD~ zu weit",
    "minigame.reflogRescue.s.resetTooFar.story":
        "Du wolltest deinen Debug-Commit mit `git reset --hard HEAD~1` loswerden, hast aber `HEAD~2` getippt. Das gerade fertige Zahlungsformular ist mit verschwunden.",
    "minigame.reflogRescue.s.resetTooFar.goal": "Finde „Add payment form“.",
    "minigame.reflogRescue.s.resetTooFar.why.debug":
        "{hash} ist der Debug-Commit, den du loswerden wolltest. Der darf verloren bleiben.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "Der Branch `main` springt zurück zum Zahlungsformular, und der Debug-Commit, den du loswerden wolltest, bleibt weg.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "Damit kommt auch der Debug-Commit zurück, denn `HEAD@{1}` ist genau der. Du wärst wieder da, wo du angefangen hast.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert` legt einen neuen Commit an, der „Update checkout copy“ rückgängig macht. Zurück kommt nichts.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "Du würdest dir den Commit auf einem detached HEAD ansehen, aber `main` zeigt weiter auf den falschen.",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "Gelöscht, bevor gemergt",
    "minigame.reflogRescue.s.deletedBranch.story":
        "Beim Aufräumen hast du `feature/search` mit `git branch -D` gelöscht. Der Branch war nie gemergt: Zwei Commits Arbeit an der Suche sind weg.",
    "minigame.reflogRescue.s.deletedBranch.goal":
        "Finde die Spitze von `feature/search`, also den letzten Commit, den du darauf gemacht hast.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} war auf `feature/search`, ist aber nicht die Spitze. Rettest du ihn, bleibt „Add search filters“ verloren.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip":
        "Der Branch ist genau da zurück, wo er war, mit beiden Commits.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "Damit startest du einen frischen Branch auf `main`, ganz ohne die Arbeit an der Suche.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "Das zieht `main` auf die ungemergte Arbeit an der Suche und wirft „Bump version to 2.3.1“ weg.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "Knapp daneben: `0b8c5d2` ist der ältere Commit. Der Branch käme ohne „Add search filters“ zurück.",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "Das gierige Amend",
    "minigame.reflogRescue.s.greedyAmend.story":
        "Du wolltest den Passwort-Reset als neuen Commit anlegen, hast aber `git commit --amend` getippt. Dein Commit „Add login form“ wurde verschluckt.",
    "minigame.reflogRescue.s.greedyAmend.goal": "Finde „Add login form“ so, wie er vor dem Amend war.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} ist der geänderte Commit, also der, den du jetzt hast. Du brauchst die Version von vor dem Amend.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "Der Branch `auth` geht zurück zum Commit mit dem Login-Formular, und der Passwort-Reset bleibt gestagt, bereit für einen eigenen Commit.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "Das Login-Formular kommt zurück, aber `--hard` wirft die Änderungen für den Passwort-Reset weg.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert":
        "Damit machst du den ganzen geänderten Commit rückgängig, samt Login-Formular.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "Noch ein Amend schreibt den Commit nur ein weiteres Mal um. Das Original bleibt verloren.",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "Eine Zeile zu viel",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "Bei `git rebase -i origin/main` hast du eine Zeile zu viel aus der Todo-Liste gelöscht. Der Rebase lief kommentarlos durch, und „Add CSV export“ ist weg.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "Finde den ursprünglichen Commit „Add CSV export“.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick` spielt den verlorenen Commit als neuen Commit oben auf `report` ein, als hättest du die Zeile nie gelöscht.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "Der Rebase ist schon fertig, da gibt es nichts abzubrechen. Git antwortet nur `No rebase in progress?`.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "Das setzt `report` auf den CSV-Export-Commit von vor dem Rebase zurück: Der Rebase und „Add chart legend“ sind weg.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` macht einen Commit auf deinem Branch rückgängig, aber der CSV-Export ist gar nicht auf `report`. Es gibt nichts rückgängig zu machen, und zurück kommt auch nichts.",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "Zurückgelassen auf einem detached HEAD",
    "minigame.reflogRescue.s.detachedHead.story":
        "Um einen Hotfix zu testen, hast du den Tag `v2.0.0` ausgecheckt und den Fix direkt dort committet. Dann hat `git switch main` gewarnt, dass du einen Commit zurücklässt. Gelesen hast du es nicht.",
    "minigame.reflogRescue.s.detachedHead.goal": "Finde den Commit, den du bei detached HEAD gemacht hast.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "Ein Branch gibt dem Fix einen Namen, damit er nicht wieder verloren geht. Genau das schlägt auch Gits eigene Warnung vor.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "Damit zweigst du von `main` ab, wo du gerade bist, nicht von deinem Fix.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "Du würdest den Fix wiedersehen, aber auf einem detached HEAD. Noch immer hält ihn kein Branch.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "Das zieht `main` zurück auf `v2.0.0` plus den Fix und wirft alles weg, was seit dem Tag dazugekommen ist.",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "Der Panik-Reset",
    "minigame.reflogRescue.s.undoneMerge.story":
        "Du hast `feature/invoices` in `main` gemergt und den Branch gelöscht. Ein Test schlug fehl, du hast Panik bekommen und `git reset --hard HEAD~1` ausgeführt. Der Test war nur flaky, und jetzt ist der Merge weg.",
    "minigame.reflogRescue.s.undoneMerge.goal": "Finde den Merge-Commit.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} war Arbeit auf dem gelöschten Branch `feature/invoices`. Ihn zu retten bringt den Branch zurück, nicht den Merge, den du rückgängig gemacht hast.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "Der Branch `main` zeigt wieder auf den Merge, und jeder Rechnungs-Commit ist zurück an seinem Platz.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "Der Branch ist gelöscht, also antwortet Git `not something we can merge`.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert` macht „Fix tax rounding“ mit einem neuen Commit rückgängig. Der Merge bleibt verloren.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "Einen Merge zu cherry-picken scheitert ohne `-m`, und selbst damit bekämst du eine flache Kopie statt des echten Merges.",
};

export default reflogRescue;
