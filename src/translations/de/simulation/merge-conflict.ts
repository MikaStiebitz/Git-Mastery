const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Konflikt im Pull Request",
    "sim.mergeConflict.teaser":
        "Mein Pull Request hat Konflikte, und gleich ist die Demo beim Kunden. Hilfst du mir? 😬",

    "sim.mergeConflict.intro1":
        "Hey, hast du kurz? Gleich ist die Demo beim Kunden, und mein Banner-PR lässt sich nicht mergen 😬",
    "sim.mergeConflict.intro2":
        "GitHub sagt „This branch has conflicts that must be resolved“. Also hab ich gefetcht und `origin/main` in meinen Branch gemergt, und jetzt sagt Git CONFLICT. Guck mal ins Terminal.",
    "sim.mergeConflict.intro3":
        "Tim hat auf main einen Gutschein-Link ins Banner gebaut, während ich die Überschrift geändert hab. Ich brauch beides. Kannst du den Merge fertig machen und meinen Branch `feature/new-banner` wieder zu GitHub hochladen?",

    "sim.mergeConflict.q.result": "Wie soll das Banner am Ende aussehen?",
    "sim.mergeConflict.a.result":
        "Oben meine neue Überschrift, direkt darunter Tims Gutschein-Link. Der Kunde will in der Demo beides sehen. Nur das alte „Welcome to Lumo“ kann weg.",
    "sim.mergeConflict.q.branch": "Arbeitet noch jemand auf deinem Branch?",
    "sim.mergeConflict.a.branch":
        "Nein, `feature/new-banner` gehört nur mir. Tim und Jonas reviewen nur den Pull Request. Wenn du darauf was umschreiben musst, nur zu.",
    "sim.mergeConflict.q.main": "Können wir das nicht einfach direkt auf main packen?",
    "sim.mergeConflict.a.main":
        "Nein, main ist geschützt. Alles geht über einen Pull Request, auch bei Jonas. GitHub lässt mich erst mergen, wenn mein Branch alles von main drin hat.",

    "sim.mergeConflict.hint1":
        "Tims Änderungen sind wieder raus aus meinem Branch. Die müssen erst wieder rein, bevor wir was lösen können: `git merge origin/main` startet den Merge neu, samt Konflikt.",
    "sim.mergeConflict.hint2":
        "Git konnte sich zwischen zwei benachbarten Zeilen nicht entscheiden und hat deshalb beide Versionen in `src/banner.js` geschrieben, zwischen `<<<<<<<` und `>>>>>>>`. Öffne die Datei mit `nano src/banner.js`, behalte meine Überschrift und Tims Gutschein-Link und lösch die alte Überschrift und die drei Markerzeilen.",
    "sim.mergeConflict.hint3":
        "Die Datei stimmt jetzt, aber Git weiß das noch nicht. `git add src/banner.js` markiert den Konflikt als gelöst, `git commit` (oder `git merge --continue`) schließt den Merge ab, und `git push` aktualisiert den Pull Request. Nach einem Rebase ist es `git rebase --continue` und dann `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "Alles der Reihe nach: `nano src/banner.js` (meine Überschrift und Tims Link, keine Marker), `git add src/banner.js`, `git merge --continue`, `git push`.",

    "sim.mergeConflict.goal.merged":
        "Der Merge ist fertig: Mein Branch hat den neuesten Stand von main, mit Tims Commit, und meine ganze Arbeit",
    "sim.mergeConflict.goal.banner":
        "Das Banner hat meine neue Überschrift und Tims Gutschein-Link, keine Konfliktmarker, und sonst ging nichts verloren",
    "sim.mergeConflict.goal.pushed": "Mein Branch ist auf GitHub, damit der Pull Request gemergt werden kann",
    "sim.mergeConflict.bonus":
        "Kein Commit mit `<<<<<<<` landet je auf GitHub. Letztes Mal standen die auf der Live-Seite 🙈",

    "sim.mergeConflict.r.markersCommitted1": "Moment, im Commit stehen ja noch diese `<<<<<<<`-Zeilen! 😱",
    "sim.mergeConflict.r.markersCommitted2":
        "Letztes Mal sind die auf der Live-Seite gelandet. Die dürfen da echt nicht drinbleiben.",
    "sim.mergeConflict.r.couponLost":
        "Hm, jetzt ist der Gutschein-Link weg. Ich brauch beides, meine Überschrift und Tims Link!",
    "sim.mergeConflict.r.headlineLost":
        "Moment, jetzt ist meine neue Überschrift weg 😅 Ich brauch beides, meine Überschrift und Tims Link.",
    "sim.mergeConflict.r.twoHeadlines":
        "Die Marker sind weg, super. Aber jetzt gibt es zwei Überschriften: Das alte „Welcome to Lumo“ muss raus.",
    "sim.mergeConflict.r.notMarked": "Aber die Datei ist doch fertig… Muss man Git das extra sagen?",
    "sim.mergeConflict.r.mergeUndone":
        "Okay, alles wieder wie vor dem Merge. Aber ohne Merge gibt's kein neues Banner in der Demo 😅",
    "sim.mergeConflict.r.status":
        "„both modified“: Also haben Tim und ich beide `banner.js` geändert. Und den Rest hat Git schon selbst gemergt?",
    "sim.mergeConflict.r.pushMain":
        "main nimmt nichts direkt an, das ist geschützt. Meine Änderungen gehen auf `feature/new-banner` hoch, den Rest macht der Pull Request.",
    "sim.mergeConflict.r.editor":
        "So was haben wir auf dem Laptop nicht eingerichtet. Ich bearbeite Dateien einfach mit `nano` oder im Tab „Dateien“.",

    "sim.mergeConflict.outro1": "GitHub sagt „This branch has no conflicts with the base branch“ ✅",
    "sim.mergeConflict.outro2": "Ich merge gleich. Überschrift und Gutschein, beides in der Demo. Tausend Dank!",

    "sim.mergeConflict.debrief.summary":
        "Während Sofia auf ihrem Branch die Banner-Überschrift geändert hat, hat Tim auf main einen Gutschein-Link eingebaut, direkt in der Zeile darunter. Änderungen an verschiedenen Stellen merged Git von selbst (das Stylesheet und Lenas Newsletter-Fix gingen ohne Rückfrage durch), aber Änderungen an benachbarten Zeilen brauchen einen Menschen. Beide Änderungen blieben drin, `git add` hat den Konflikt als gelöst markiert, ein Merge-Commit hat ihn abgeschlossen, und der Push hat den Pull Request auf den Stand von main gebracht.",
    "sim.mergeConflict.debrief.note.resolve": "beides behalten, neue Headline und Coupon-Link, und die Marker löschen",
    "sim.mergeConflict.debrief.tip":
        "Ein Konflikt ist kein Fehler, sondern eine Frage von Git: Welche Zeilen gehören ins Ergebnis? Lies beide Seiten, behalte, was beide gemeint haben, und lösch jede Markerzeile. Such die Datei vor `git add` noch einmal nach `<<<<<<<` ab: Git prüft das nicht für dich.",
};

export default mergeConflict;
