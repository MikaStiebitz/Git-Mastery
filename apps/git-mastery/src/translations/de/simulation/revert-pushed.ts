const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Kaputt in Produktion",
    "sim.revertPushed.teaser":
        "Der Checkout ist in Produktion kaputt, und ich häng im Incident-Call. Kannst du kurz an meinen Laptop? 🔥",

    "sim.revertPushed.intro1":
        "Hast du kurz Zeit? Der Checkout ist seit dem Deploy gestern in Produktion kaputt: Der Warenkorb zeigt als Summe nur den Preis des letzten Artikels 🔥",
    "sim.revertPushed.intro2":
        "Ich häng im Incident-Call, nimm einfach meinen Laptop. Ich tippe auf irgendwas in `src/cart.js`, aber ich hatte noch keine Zeit reinzuschauen.",
    "sim.revertPushed.intro3":
        "`main` ist gepusht und alle haben es gepullt, also kein Umschreiben der History und kein Force-Push. Jeder Push auf main wird deployt: Finde den Commit, der es kaputt gemacht hat, und bring den Fix raus, ohne dass etwas anderes mit verschwindet.",

    "sim.revertPushed.q.pushed": "Hat seit gestern schon jemand gepullt?",
    "sim.revertPushed.a.pushed":
        "Alle. Das ging mit dem Deploy gestern raus, und das ganze Team hat main seitdem gepullt. Was wir machen, kommt also oben drauf: Niemandes History wird umgeschrieben.",
    "sim.revertPushed.q.coupons": "Gibt es etwas, das auf keinen Fall kaputtgehen darf?",
    "sim.revertPushed.a.coupons":
        "Tims Gutscheincodes. Die sind seit heute früh live, und Marketing hat den Newsletter mit `WELCOME10` schon verschickt. Wenn die nicht mehr gehen, haben wir den nächsten Incident.",
    "sim.revertPushed.q.rollback": "Können wir nicht einfach den Deploy zurückrollen?",
    "sim.revertPushed.a.rollback":
        "Unser Deploy ist einfach das, was auf `main` liegt, einen Rollback-Knopf gibt es nicht. Zurück auf gestern würde auch alles von heute früh offline nehmen. Reparier main, dann zieht Produktion eine Minute später nach.",

    "sim.revertPushed.hint1":
        "Die Summe zählt nur den letzten Artikel, und angefangen hat es mit dem Deploy gestern. Welche Commits von gestern haben `src/cart.js` geändert, und wie? Lass uns den einen Commit finden und nur den rückgängig machen.",
    "sim.revertPushed.hint2":
        "`git log -p -- src/cart.js` oder `git blame src/cart.js` zeigt, wer welche Zeile geändert hat. Und um einen schon gepushten Commit zurückzunehmen, gibt es `git revert`: Das legt einen neuen Commit an, der genau das Gegenteil tut, und alles danach bleibt.",
    "sim.revertPushed.hint3":
        "`git revert` mit der ID von „Simplify cart total“ nimmt genau meine eine Zeile zurück, Tims Gutschein-Zeilen bleiben. Danach ein normales `git push`: Es kommt nur ein Commit oben drauf, also geht es ohne Force durch und deployt den Fix.",
    "sim.revertPushed.hint4":
        "Der ganze Weg: `git log -p -- src/cart.js` (finden), `git revert <id>` (ein neuer Commit, genau das Gegenteil von meinem), `git push` (deployt). Ist schon ein Versuch auf GitHub, nimm den auch mit `git revert` zurück. Ist mein `main` zurückgesprungen, erst `git reset --hard origin/main`. Am Ende soll mein `main` genau wie auf GitHub sein.",

    "sim.revertPushed.goal.history":
        "Die History, die alle gepullt haben, bleibt, wie sie ist: Der Fix kommt oben drauf",
    "sim.revertPushed.goal.fixed":
        "Auf GitHub rechnet der Warenkorb wieder alle Artikel zusammen, und Tims Gutscheine funktionieren noch",
    "sim.revertPushed.goal.synced": "Mein `main` hier hat den Fix auch und ist wie auf GitHub, ohne Reste",
    "sim.revertPushed.bonus": "Ein sauberer Revert: genau ein neuer Commit, der meinen zurücknimmt, sonst nichts",

    "sim.revertPushed.r.couponsLive":
        "Äh, hat jemand an den Gutscheinen rumgespielt? `WELCOME10` geht seit einer Minute auf Prod nicht mehr 😳",
    "sim.revertPushed.r.mainLostCommits":
        "Hm, meinem `main` fehlen jetzt Commits, die seit gestern auf GitHub sind. Die kriegst du da oben nur mit einem Force-Push raus, und das machen wir nicht.",
    "sim.revertPushed.r.couponsGone":
        "Die Summe stimmt wieder, klar. Aber jetzt sind Tims Gutscheine weg! Das ist die ganze Datei von gestern, nicht nur meine Zeile.",
    "sim.revertPushed.r.culprit": "Da: `total =` statt `total +=`. Und der Autor ist… ich. Großartig 🤦",
    "sim.revertPushed.r.forced":
        "Ging durch, aber bitte kein `--force` auf main, auch nicht, wenn zufällig nichts verloren geht. Ein neuer Commit oben drauf geht mit einem normalen `git push` hoch.",
    "sim.revertPushed.r.bisectRun":
        "Für `bisect run` gibt es auf dem Laptop kein Testskript. Markier die Commits von Hand mit `good` oder `bad`: Ein Blick in `src/cart.js` verrät es dir.",
    "sim.revertPushed.r.editor":
        "Auf dem Laptop gibt es nur `nano`, sorry. `nano src/cart.js`, falls du was ändern willst.",
    "sim.revertPushed.r.look": "Gut, erst mal schauen. Ich hab seit einer Stunde nur Dashboards angestarrt, nicht Git.",

    "sim.revertPushed.f.historyRewritten.line1":
        "Stopp. Auf GitHub fehlt in `main` die History, die alle gepullt haben 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "Und deployt ist es auch schon. Jetzt passt kein Laptop im Team mehr zu GitHub, und mein Handy vibriert schon.",
    "sim.revertPushed.f.historyRewritten.explanation":
        "`main` war geteilt: deployt, vom ganzen Team gepullt, und Tim, Malik und Aylin hatten darauf aufgebaut. Wer es auf GitHub umschreibt (Reset oder Rebase plus Force-Push), tauscht die History aller gegen eine andere aus. Weggefallene Commits verschwinden sofort aus Produktion, und beim nächsten Pull kämpfen alle mit einer History, die es nicht mehr gibt: doppelte Commits, Konflikte, oder jemand pusht die alte Version per Force zurück. Ein gepushter Fehler wird mit einem neuen Commit oben drauf rückgängig gemacht: `git revert`.",
    "sim.revertPushed.f.historyRewritten.rescue":
        "Schnell genau das zurückbringen, was da war: Die alte Spitze steht in deinem Reflog (`git reflog`, direkt vor dem Reset). `git push --force-with-lease origin <alte-id>:main` stellt sie wieder her. Sag sofort im Team-Channel Bescheid, damit niemand zwischendurch die umgeschriebene Version pullt oder darauf pusht. Danach richtig: den kaputten Commit mit `git revert` zurücknehmen und normal pushen.",

    "sim.revertPushed.outro1":
        "Deploy ist durch, und der Warenkorb rechnet wieder alle Artikel zusammen ✅ Tims Gutscheine gehen auch noch.",
    "sim.revertPushed.outro2":
        "Ab ins Incident-Doc: Ursache „Simplify cart total“ (von mir 🙈), behoben mit einem neuen Commit oben drauf, nichts umgeschrieben. Danke!",

    "sim.revertPushed.debrief.summary":
        "Der Commit „Simplify cart total“ von Jonas hat aus `total = total + …` ein `total = …` gemacht, also hat die Schleife nur den Preis des letzten Artikels behalten. Er war deployt und von allen gepullt, und heute früh kamen Tims Gutscheincodes in dieselbe Datei, ein paar Zeilen weiter. `git revert` hat einen neuen Commit angelegt, der genau diese Zeile zurücknimmt: Die Gutscheine blieben drin, und niemandes History hat sich geändert.",
    "sim.revertPushed.debrief.note.id": "die ID von „Simplify cart total“ aus dem Log",
    "sim.revertPushed.debrief.tip":
        "Gepusht heißt geteilt: Rückgängig machen mit einem neuen Commit (`git revert`), nie durch Umschreiben der History. Und revertiere den Commit, nicht die Datei: Eine alte Kopie der Datei wirft alles weg, was sich seitdem darin geändert hat.",
};

export default revertPushed;
