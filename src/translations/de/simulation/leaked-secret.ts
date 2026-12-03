const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Live-Key im Commit",
    "sim.leakedSecret.teaser":
        "Fast hätte ich unseren Live-Key für Zahlungen auf GitHub gepusht. Er steckt in einem meiner Commits 🙈",

    "sim.leakedSecret.intro1": "Hey, kannst du kurz rüberkommen? Ich brauch ein zweites Paar Augen, bevor ich pushe 😬",
    "sim.leakedSecret.intro2":
        "Mein Payment-Webhook ist fertig, zwei Commits. Ich hab sie mir ein letztes Mal angeschaut, und da ist sie: Meine `.env` steckt im Config-Commit. Mit unserem Live-Key für den Zahlungsanbieter.",
    "sim.leakedSecret.intro3":
        "Gepusht ist noch nichts. Kriegst du den Key aus meinen Commits raus, damit ich den Branch pushen und den PR aufmachen kann? Wenn der Key auf GitHub landet, muss ich ihn sofort beim Zahlungsanbieter sperren lassen.",

    "sim.leakedSecret.q.pushed": "Ist davon schon was auf GitHub?",
    "sim.leakedSecret.a.pushed":
        "Nein, ich hab direkt vor `git push` aufgehört. Und so muss es bleiben: Sobald der Key auf GitHub ist, auch nur eine Minute, gilt er als öffentlich. Dann muss ich ihn sperren lassen und überall austauschen, und das will ich Jonas lieber nicht erklären.",
    "sim.leakedSecret.q.env": "Können wir die `.env` nicht einfach löschen?",
    "sim.leakedSecret.a.env":
        "Bitte nicht! Ohne `.env` startet die App auf meinem Laptop nicht, da stehen meine Datenbank und der Key zum Testen drin. Sie darf nur nie in Git landen.",
    "sim.leakedSecret.q.commits": "Ist es schlimm, wenn aus deinen zwei Commits einer wird?",
    "sim.leakedSecret.a.commits":
        "Der Key ist wichtiger. Aber wenn's geht, lass es zwei: Jonas reviewt Commit für Commit, und Config und Webhook sind zwei verschiedene Dinge.",

    "sim.leakedSecret.hint1":
        "Der Key steckt im älteren meiner zwei Commits. Ein neuer Commit, der `.env` löscht, hilft nicht, der alte geht beim Push trotzdem mit hoch. Wir müssen genau diesen Commit ändern. Gepusht ist nichts, also dürfen wir das.",
    "sim.leakedSecret.hint2":
        "Zwei Wege kenn ich: `git rebase -i HEAD~2` hält bei einem älteren Commit an, wenn du ihn mit `edit` markierst, und dort kannst du ihn ändern. Oder `git reset --soft HEAD~2` nimmt beide Commits auseinander, und du committest neu. So oder so: `git rm --cached .env` nimmt die Datei aus Git raus, lässt sie aber auf meiner Platte.",
    "sim.leakedSecret.hint3":
        "Der Key ist raus aus meinen Commits. Jetzt gehört `.env` in die `.gitignore`, damit sie sich nicht wieder reinschleicht: `nano .gitignore`, eine Zeile `.env` dazu, dann `git add .gitignore` und committen. Danach `git push -u origin feature/payment-webhook`. Erst der Push zeigt GitHub irgendwas, deshalb kommt er zuletzt.",
    "sim.leakedSecret.hint4":
        "Alles am Stück: `git rebase -i HEAD~2` und vor 'Add payment provider config' `pick` in `edit` ändern. Wenn Git dort anhält: `git rm --cached .env`, `nano .gitignore` (`.env` dazuschreiben), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`. Dann `git push -u origin feature/payment-webhook`. Der Rebase schreibt den alten Commit neu, als wäre `.env` nie drin gewesen, und spielt den Webhook-Commit obendrauf.",

    "sim.leakedSecret.goal.key": "Der Key steckt in keinem Commit auf meinem Laptop mehr, auch nicht in einem älteren",
    "sim.leakedSecret.goal.work": "Mein Branch hat noch meine Config und meinen Webhook, nur ohne `.env`",
    "sim.leakedSecret.goal.ignore": "`.env` steht in der committeten `.gitignore`, damit das nicht wieder passiert",
    "sim.leakedSecret.goal.env": "Meine lokale `.env` bleibt auf meinem Laptop, unverändert, und Git ignoriert sie",
    "sim.leakedSecret.goal.pushed": "Der Branch ist komplett auf GitHub, damit ich den PR aufmachen kann",
    "sim.leakedSecret.bonus": "Meine zwei Commits bleiben zwei Commits mit ihren Nachrichten, nur ohne `.env`",

    "sim.leakedSecret.r.workGone":
        "Moment, wo sind meine Config und mein Webhook? Die sind weder auf dem Branch noch in meinen Dateien 😰",
    "sim.leakedSecret.r.envGone":
        "Moment, was ist mit meiner lokalen `.env` passiert? Ohne die startet die App nicht 😟 Ich brauch sie genau so wie vorher, nur eben nicht in Git.",
    "sim.leakedSecret.r.removedOnTop":
        "Hm, aber im Commit davor steckt der Key doch noch. Wenn ich jetzt pushe, liegt er trotzdem auf GitHub, nur einen Commit tiefer.",
    "sim.leakedSecret.r.keyElsewhere":
        "Mein Branch ist jetzt sauber. Aber ein anderer Branch oder Tag hier hat noch die alten Commits mit dem Key. Ein `git push --all`, und er ist doch draußen. Können wir den loswerden?",
    "sim.leakedSecret.r.ignoredButTracked":
        "Moment, `.env` steht jetzt in der `.gitignore`, ist aber trotzdem noch im Commit?! Ich dachte, genau dafür ist die `.gitignore` da. Oder gilt die nur für Dateien, die Git noch nicht kennt?",
    "sim.leakedSecret.r.nano": "Das gibt's in diesem Terminal nicht. Ich bearbeite Dateien sowieso immer mit `nano`.",
    "sim.leakedSecret.r.filterRepo":
        "Das ist das große Geschütz für History, die schon auf GitHub liegt. Brauchen wir nicht: Gepusht ist noch nichts, es sind nur meine zwei lokalen Commits.",
    "sim.leakedSecret.r.look":
        "Gute Idee, erst mal zu schauen. Die `.env` steckt in 'Add payment provider config', dem älteren. Der Webhook-Commit danach ist in Ordnung.",

    "sim.leakedSecret.f.keyOnGitHub.line1": "Nein… der Key ist jetzt auf GitHub. 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "Aufräumen bringt jetzt nichts mehr. Ich muss sofort beim Zahlungsanbieter anrufen und ihn sperren lassen.",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "Ein Push schickt jeden Commit des Branches, nicht nur den neuesten. Solange ein älterer Commit den Key hat, ändert ein Commit, der die Datei löscht, daran nichts. Sobald ein Secret auf GitHub liegt, gilt es als geleakt: Bots durchsuchen neue Pushes innerhalb von Minuten nach Keys, und Clones, Forks und Caches behalten Kopien, an die kein Umschreiben der History mehr rankommt. Also: vor dem Push aus den Commits holen, und wenn es dafür zu spät ist, sperren.",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "Zuerst den Key beim Anbieter sperren und einen neuen ausstellen, der nur in die lokale `.env` oder den Secret Store des Teams kommt. Dann aufräumen: den Branch ohne `.env` neu schreiben (oder `git filter-repo` nehmen, wenn sie tief in der History steckt), force-pushen und den GitHub-Support bitten, zwischengespeicherte Ansichten zu löschen. In den Logs des Anbieters prüfen, wofür der alte Key benutzt wurde, und dem Team Bescheid sagen.",

    "sim.leakedSecret.outro1": "Gepusht, und vom Key keine Spur 🙌 Ich mach gleich den PR auf.",
    "sim.leakedSecret.outro2":
        "Und mit `.env` in der `.gitignore` kann das auch niemand anderem mehr passieren. Danke dir!",

    "sim.leakedSecret.debrief.summary":
        "Aylins `.env` mit dem Live-Key war in ihren Config-Commit gerutscht, und ihr Webhook-Commit lag obendrauf. Ein Commit, der die Datei löscht, hätte nicht geholfen: Ein Push schickt die ganze History, und der ältere Commit hätte den Key trotzdem zu GitHub gebracht. Weil noch nichts gepusht war, ließ sich genau dieser Commit ohne `.env` neu schreiben, und die `.gitignore` hält sie jetzt dauerhaft draußen.",
    "sim.leakedSecret.debrief.note.edit": "`edit` vor „Add payment provider config“ setzen",
    "sim.leakedSecret.debrief.note.ignore": "die Zeile `.env` eintragen",
    "sim.leakedSecret.debrief.tip":
        "Schau dir an, was du gleich pushst (`git log -p` oder `git show --stat`), und trag `.env` in die `.gitignore` ein, bevor du das erste Mal committest. Ungepushte History kannst du umschreiben. Ist ein Secret erst gepusht: zuerst sperren, dann aufräumen. Und verlass dich nicht auf die Push Protection von GitHub: Die erkennt nur bekannte Key-Formate.",
};

export default leakedSecret;
