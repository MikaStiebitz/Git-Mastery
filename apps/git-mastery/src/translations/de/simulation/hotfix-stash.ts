const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Hotfix mitten im Feature",
    "sim.hotfixStash.teaser":
        "Der Shop zeigt `19.9 €`, der Fix ist eine Zeile, und Git lässt mich nicht mal auf main wechseln. Meine Wishlist ist halb fertig 😬",

    "sim.hotfixStash.intro1":
        "Hey, hast du kurz Zeit? Es ist dringend 😬 Der Shop zeigt Preise wie `19.9 €`, und der Support hat schon drei Tickets.",
    "sim.hotfixStash.intro2":
        "Der Fehler steckt in `src/price.js`: `toFixed(1)` muss `toFixed(2)` sein. In lumo-shop pushen wir direkt auf `main`, nie mit Force, und jeder Push auf main wird automatisch deployt.",
    "sim.hotfixStash.intro3":
        "Der Haken: Ich bin mitten in der Wishlist auf `feature/wishlist`, und Git lässt mich nicht auf main wechseln. Meine Wishlist-Änderungen sind nicht committet und dürfen nicht verloren gehen. Kriegst du den Fix raus und gibst mir danach meine Wishlist zurück?",

    "sim.hotfixStash.q.commit": "Kannst du das nicht einfach committen?",
    "sim.hotfixStash.a.commit":
        "Lieber nicht. Das ist halb fertig und läuft noch nicht mal. Ich will keinen kaputten Commit in meiner History, auch nicht auf meinem eigenen Branch. Wenn wir fertig sind, soll alles genau wie jetzt sein: geändert, nicht committet.",
    "sim.hotfixStash.q.main": "Was darf auf main?",
    "sim.hotfixStash.a.main":
        "Nur der Fix, am besten als ein kleiner Commit: Wenn er Ärger macht, reverten wir genau den. Alles auf main ist eine Minute später live. Und kein Force-Push, main ist das, was live ist und worauf alle aufbauen.",
    "sim.hotfixStash.q.ship": "Wann geht die Wishlist live?",
    "sim.hotfixStash.a.ship":
        "In zwei Wochen, zum Sprint-Ende. Bis dahin geht keine einzige Zeile davon live. Der Fix kann also nicht auf meinen Branch warten, er muss allein raus.",

    "sim.hotfixStash.hint1":
        "Gibt es nicht so eine Schublade für halbe Sachen? `git stash` räumt den Schreibtisch frei, und mit `-u` nimmt es auch `wishlist.css` mit, die Git noch gar nicht kennt. Danach klappt `git switch main`.",
    "sim.hotfixStash.hint2":
        'Auf main: Zeile mit `nano src/price.js` fixen, dann `git commit -am "Fix: show prices with two decimals"` und `git push`. `-a` nimmt nur Dateien, die Git schon kennt, also kann nichts aus der Wishlist in den Hotfix rutschen.',
    "sim.hotfixStash.hint3":
        "Der Fix ist live! Jetzt zurück mit `git switch feature/wishlist`, dann `git stash pop`: Das legt meine Änderungen zurück in die Dateien und nimmt sie aus dem Stash. Falls sie stattdessen in einem Commit gelandet sind: `git reset HEAD~1` nimmt den Commit zurück und lässt die Dateien, wie sie sind.",
    "sim.hotfixStash.hint4":
        'Alles der Reihe nach: `git stash -u` (Schreibtisch frei), `git switch main`, `nano src/price.js` (fixen), `git commit -am "Fix: show prices with two decimals"`, `git push` (Deploy), `git switch feature/wishlist`, `git stash pop` (Wishlist zurück).',

    "sim.hotfixStash.goal.fix": "Der Fix ist live: `main` auf GitHub zeigt Preise mit zwei Nachkommastellen",
    "sim.hotfixStash.goal.clean": "Mit dem Hotfix ist nichts von meiner Wishlist rausgegangen",
    "sim.hotfixStash.goal.back":
        "Danach bin ich zurück auf `feature/wishlist`, mit meinen Änderungen genau wie vorher, nicht committet",
    "sim.hotfixStash.bonus": "Der Hotfix ist ein einziger Commit, der nur `src/price.js` ändert",

    "sim.hotfixStash.r.stylesInHotfix":
        "Stopp: `wishlist.css` im Hotfix? Die gehört zur Wishlist, die darf nicht live gehen!",
    "sim.hotfixStash.r.workOnMain":
        "Äh, meine halbe Wishlist auf main? Da gehört sie nicht hin, die gehört auf meinen Branch.",
    "sim.hotfixStash.r.fixOnFeature":
        "Hm, jetzt hängt der Fix oben auf meinen Wishlist-Commits. Die gehen erst in zwei Wochen live!",
    "sim.hotfixStash.r.whereIsMyWork": "Moment, wo ist meine Wishlist?! Das ist mein halber Tag! 😰",
    "sim.hotfixStash.r.workBack": "Puh, da ist sie. Genau wie vorher.",
    "sim.hotfixStash.r.wipCommitted":
        "Mein halbfertiger Code ist jetzt ein Commit 😬 Kannst du den Commit zurücknehmen, aber meine Änderungen in den Dateien lassen?",
    "sim.hotfixStash.r.deployed":
        "Deploy läuft… `19.90 €` statt `19.9 €` 🎉 Jetzt brauch ich nur noch meine Wishlist zurück.",
    "sim.hotfixStash.r.switchRefused": "Siehst du? Genau das sagt mir Git die ganze Zeit.",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, gute Idee! Das gibt es hier aber nicht. Parken wir meinen Kram lieber im Stash.",
    "sim.hotfixStash.r.editor":
        "Für schnelle Änderungen nehm ich immer `nano`, was anderes ist hier nicht installiert.",
    "sim.hotfixStash.r.status":
        "Genau: `wishlist.js` halb umgeschrieben, `wishlist.css` ganz neu. Das ist mein kompletter Nachmittag.",

    "sim.hotfixStash.f.mainRewritten.line1": "Moment, main auf GitHub hat gerade Commits verloren?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "Und das Deploy baut genau das gerade…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "Ein Force-Push ersetzt `main` auf GitHub durch deine Version und wirft jeden Commit weg, der darin fehlt. Hier wird main automatisch deployt, also ging der Shop ohne sie live, und alle, die vorher gepullt haben, haben jetzt eine History, die nicht mehr passt. Ein Hotfix ist immer ein neuer Commit obendrauf, gepusht ohne Force. Und wenn etwas mitgerutscht ist, nimmt ein weiterer Commit es wieder raus.",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "Die verlorenen Commits gibt es auf diesem Laptop noch: `git reflog` zeigt sie, und der Push hat die alte ID ausgegeben. Merge sie zurück (`git merge <alte-id>`) und pushe normal, dann hat main wieder alles, ohne noch einen Force-Push. Und sag im Team-Channel Bescheid, bevor jemand pullt.",
    "sim.hotfixStash.f.workLost.line1": "Meine Wishlist… ist weg. Nicht im Stash, in keinem Commit, nirgends. 😶",
    "sim.hotfixStash.f.workLost.line2": "Das war mein ganzer Tag.",
    "sim.hotfixStash.f.workLost.explanation":
        "Nicht committete Änderungen gibt es an genau einer Stelle: in den Dateien auf der Platte. `switch -f`, `checkout -f`, `restore` und `reset --hard` überschreiben sie ohne Nachfrage, und `git stash drop` oder `clear` werfen einen Stash weg, bevor jemand ihn gepoppt hat. Was Git nie gespeichert hat, kann es nicht zurückholen. Erst parken mit `git stash -u` (oder einem Commit), und auf dem Branch poppen, zu dem die Arbeit gehört.",
    "sim.hotfixStash.f.workLost.rescue":
        "Erst außerhalb von Git suchen: Viele Editoren haben eine lokale History jeder Datei (VS Code: Timeline, JetBrains: Local History). Ein gedroppter Stash existiert noch eine Weile: Die Zeile `Dropped … (<id>)` zeigt seine ID, und `git stash apply <id>` holt ihn zurück. Änderungen, die nie gestasht, gestaged oder committet waren, muss man neu schreiben.",

    "sim.hotfixStash.outro1": "Deploy ist durch: überall wieder `19.90 €` 🎉",
    "sim.hotfixStash.outro2":
        "Und meine Wishlist ist genau da, wo ich sie gelassen hab, nicht mal committet. Du hast meinen Nachmittag gerettet, danke!",

    "sim.hotfixStash.debrief.summary":
        "Kenjis halbe Wishlist waren nicht committete Änderungen, und die gehören zu keinem Branch: Git nimmt sie mit, wenn es kann (die neue `wishlist.css`), und weigert sich zu wechseln, wenn es sie überschreiben müsste (`wishlist.js`, das es auf main nicht gibt). `git stash -u` hat beides beiseitegelegt, main bekam einen einzeiligen Hotfix ganz für sich, und `git stash pop` zurück auf seinem Branch hat alles wiederhergestellt.",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` wieder zu `toFixed(2)`",
    "sim.hotfixStash.debrief.tip":
        "Nicht committete Arbeit liegt auf deinem Schreibtisch, nicht auf einem Branch. Bevor du für etwas Dringendes wechselst: `git stash -u` (das `-u` nimmt auch neue Dateien mit), danach `git stash pop` auf demselben Branch. Hotfixes mit `git commit -a` committen oder die Dateien beim Namen nennen, denn `git add .` sammelt alles ein, was gerade rumliegt. Im echten Job gibt dir `git worktree add ../hotfix main` außerdem einen zweiten Checkout, und dein Schreibtisch bleibt genau, wie er ist.",
};

export default hotfixStash;
