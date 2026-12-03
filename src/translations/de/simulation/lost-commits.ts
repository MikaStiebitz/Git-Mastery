const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "Einen Commit rückgängig, drei weg",
    "sim.lostCommits.teaser": "Ich wollte nur meinen letzten Commit rückgängig machen. Jetzt sind alle drei weg 😱",

    "sim.lostCommits.intro1": "Hi! Hast du kurz Zeit? Ich glaub, ich hab gerade meinen ganzen Vormittag gelöscht 😬",
    "sim.lostCommits.intro2":
        "Ich hatte drei Commits auf `feature/dark-mode`. Der letzte, die Neon-Akzentfarbe, sah furchtbar aus, also hab ich `git reset --hard HEAD~1` gemacht. In meinem Editor hat sich nichts geändert, also hab ich's nochmal gemacht. Und sicherheitshalber ein drittes Mal.",
    "sim.lostCommits.intro3":
        "Jetzt sieht das Log aus, als hätte ich nie angefangen. Auf Stack Overflow steht, `{command}` macht einen Reset rückgängig, aber heute tippe ich nichts mehr, was ich nicht verstehe. Kannst du meinen Toggle und die dunklen Farben zurückholen? Nur das Neon soll weg bleiben.",

    "sim.lostCommits.q.pushed": "Hast du den Branch gepusht?",
    "sim.lostCommits.a.pushed":
        "Nein, den gibt's nur auf diesem Laptop. Sonst hat ihn niemand, ich wollte den Pull Request erst nach dem Design-Review aufmachen.",
    "sim.lostCommits.q.intent": "Was wolltest du eigentlich machen?",
    "sim.lostCommits.a.intent":
        "Nur den Neon-Commit wegwerfen und die zwei davor behalten. Der Toggle und die dunklen Flächen sind gut, nur das Neongrün muss weg.",
    "sim.lostCommits.q.urgent": "Ist es dringend?",
    "sim.lostCommits.a.urgent":
        "Ein bisschen: Heute Nachmittag ist Design-Review, und da wollte ich den Dark Mode zeigen. Ohne Neon, bitte 🙈",

    "sim.lostCommits.hint1":
        "Ich hab mal gelesen, dass Git Commits nicht sofort löscht, sondern nur nicht mehr anzeigt. Und dass es eine Art Tagebuch führt, über alles, was HEAD gemacht hat. Könnten meine drei da noch drinstehen?",
    "sim.lostCommits.hint2":
        "`git reflog` ist dieses Tagebuch: jede Bewegung von HEAD, die neueste oben. Unter meinen drei Resets und dem Neon steht `commit: Add dark surface colors`, mein Branch direkt vor dem Neon. `git reset --hard <id>`, mit der ID vorne in dieser Zeile, setzt den Branch genau dorthin, und der Toggle kommt mit, weil er darunter liegt.",
    "sim.lostCommits.hint3":
        "Beide guten Commits sind wieder da! Jetzt muss der Branch bei `Add dark surface colors` enden, ohne geänderte Dateien. Neon noch obendrauf? `git reset --hard HEAD~1`, diesmal nur einmal: Sonst hat niemand den Branch, also darf das Neon einfach verschwinden. Dateien als geändert markiert? `git reset --hard` ohne etwas dahinter bringt sie wieder auf den Stand des Commits.",
    "sim.lostCommits.hint4":
        "Der ganze Weg: `git reflog`, die Zeile `commit: Add dark surface colors` suchen, dann `git reset --hard <id>` mit der ID vorne aus dieser Zeile. Sagt Git „detached HEAD“, erst `git switch feature/dark-mode`, dann der Reset. Danach sagt `git status`, dass alles sauber ist, und `git log` endet mit meinen zwei guten Commits.",

    "sim.lostCommits.goal.back": "Meine zwei guten Commits sind wieder auf `feature/dark-mode`",
    "sim.lostCommits.goal.neonGone": "Nur das Neon ist weg: Mein Branch ist ausgecheckt, genau wie direkt davor",
    "sim.lostCommits.bonus":
        "Kein extra Undo-Commit: Der Branch war nie gepusht, also darf das Neon einfach verschwinden",

    "sim.lostCommits.r.revert":
        "Geht auch! Aber der Branch war nie gepusht. Brauchen wir echt einen Extra-Commit, der das Neon rückgängig macht?",
    "sim.lostCommits.r.detached": "Moment, da steht „detached HEAD“. Bin ich jetzt abgekoppelt? Ist das schlimm? 😅",
    "sim.lostCommits.r.filesChanged": "Hm, warum stehen meine Dateien jetzt als geändert da? Ich hab nichts angefasst.",
    "sim.lostCommits.r.oneBack": "Einer ist wieder da! 🎉 Aber `Add dark surface colors` fehlt noch…",
    "sim.lostCommits.r.goneAgain":
        "Moment, jetzt ist wieder alles weg 😵 Jeder Schritt landet woanders. Können wir vor dem nächsten erst mal nachschauen?",
    "sim.lostCommits.r.allBack": "Alle drei wieder da!! Jetzt nur noch das Neon weg, diesmal ganz vorsichtig.",
    "sim.lostCommits.r.reflog": "Moment, Git hat mitgeschrieben, was ich gemacht hab?! Das gibt's? 😮",
    "sim.lostCommits.r.look":
        "Siehst du? Keine Spur von meinen drei Commits. Wo landet ein Commit eigentlich, wenn er „weg“ ist?",
    "sim.lostCommits.r.noSuchTool":
        "Das gibt's auf meinem Laptop nicht, glaub ich. Ich hab hier nur Git, und nano zum Bearbeiten.",

    "sim.lostCommits.outro1":
        "Toggle wieder da, dunkle Flächen wieder da, Neon weg. Gerade rechtzeitig fürs Design-Review 🌙",
    "sim.lostCommits.outro2":
        "Und `git reflog` kommt auf einen Post-it. Nächstes Mal schau ich nach, bevor ich dreimal dasselbe tippe.",

    "sim.lostCommits.debrief.summary":
        "Jedes `git reset --hard HEAD~1` hat funktioniert: Jedes hat `feature/dark-mode` um einen Commit zurückgesetzt (der Editor hatte nur nicht neu geladen), bis der Branch wieder auf `main` stand. Gelöscht waren die Commits nie. `git reflog` listet jeden Ort, an dem HEAD war, also war der Branch von direkt vor dem Neon nur ein `git reset --hard` entfernt. Der Befehl von Stack Overflow hätte nur den letzten der drei Resets rückgängig gemacht.",
    "sim.lostCommits.debrief.tip":
        "Wenn Commits weg scheinen: erst `git reflog` lesen, dann tippen. Es listet jeden Ort, an dem HEAD war, und `git reset --hard` mit einer ID daraus bringt dich zurück. Kopier Reflog-Befehle nicht blind: Die Nummern verschieben sich mit jedem Schritt, die ID vorne in der Zeile nicht. Und Reset ist für History, die nur du hast; ist ein Branch gepusht, nimm revert.",
};

export default lostCommits;
