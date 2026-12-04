const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push rechazado",
    "sim.pushRejected.teaser": "GitHub rechazó mi push, y yo solo quiero irme a casa. ¡Es un solo commit! 😩",

    "sim.pushRejected.intro1":
        "Oye, ¿tienes un segundo? Mi rate limiting para `/login` está listo. Un commit y me voy.",
    "sim.pushRejected.intro2":
        "Pero `git push` no pasa, dice algo de «fetch first». Aylin hizo push a main esta mañana, ¿será por eso?",
    "sim.pushRejected.intro3":
        "¿Puedes meter mi commit en main? Pero sin force push, por favor. Con eso Jonas no perdona 😅",

    "sim.pushRejected.q.rules": "¿Aquí hay alguna regla para main?",
    "sim.pushRejected.a.rules":
        "Lo pequeño va directo a main, sin pull request. Jonas quiere main como una línea recta, así que nada de commits de merge si se puede evitar. Y nunca force push a main: todos hacen pull de ahí.",
    "sim.pushRejected.q.pr": "¿Esto debería ir por pull request?",
    "sim.pushRejected.a.pr":
        "No, en lumo-api no. Los cambios pequeños van directo a main, así está bien. Una rama aparte se quedaría ahí olvidada.",
    "sim.pushRejected.q.aylin": "¿Qué subió Aylin?",
    "sim.pushRejected.a.aylin":
        "Cosas de pagos, lo avisó en el canal esta mañana. Nada que ver con el login, así que no debería chocar con mi cambio.",

    "sim.pushRejected.hint1":
        "Git dijo «fetch first». O sea que GitHub tiene commits que yo todavía no tengo. ¿Podemos traerlos primero, sin perder el mío?",
    "sim.pushRejected.hint2":
        "Para eso está `git pull`: trae los commits de GitHub y los junta con el mío. Con `--rebase`, mi commit queda encima en vez de crear un commit de merge, como le gusta a Jonas.",
    "sim.pushRejected.hint3":
        "Mi main ya tiene todo lo de GitHub, más mi commit encima. Para GitHub eso es un simple fast-forward: `git push`. Si alguien volvió a ganarnos, otra vez `git pull --rebase` y `git push`.",
    "sim.pushRejected.hint4":
        "Todo junto: `git pull --rebase` (entran los commits de GitHub, el mío encima), después `git push`. ¿Rechazado otra vez? Entonces alguien hizo push en medio: `git pull --rebase` y `git push` de nuevo, las veces que haga falta. Nunca `--force` en main.",

    "sim.pushRejected.goal.team": "Mi push conserva todo lo que el equipo puso en `main`, tal cual lo escribieron",
    "sim.pushRejected.goal.pushed": "Mi rate limiting está en `main` en GitHub",
    "sim.pushRejected.goal.synced": "Mi `main` vuelve a coincidir con el de GitHub, sin nada de sobra",
    "sim.pushRejected.bonus": "Jonas quiere `main` sin commits de merge: una sola línea recta",

    "sim.pushRejected.jonasHotfix":
        "#lumo-api: acabo de subir un hotfix rápido a main, CORS estaba bloqueando el checkout. Perdón por meterme en medio.",

    "sim.pushRejected.r.leaseSaved":
        "Vaya, `--force-with-lease` se negó: GitHub tiene commits que nunca trajimos. Menos mal, un `--force` normal los habría borrado.",
    "sim.pushRejected.r.rejectedAgain": "¡¿Otra vez?! 😩 Ah, espera, Jonas acaba de subir un hotfix. Cómo no.",
    "sim.pushRejected.r.malikGone":
        "Espera… ¡¿dónde está mi rate limiting?! 😰 Por favor dime que Git todavía lo tiene en algún lado.",
    "sim.pushRejected.r.aylinUndone":
        "Un momento: lo que está en staging ahora desharía los cambios de pagos de Aylin. ¡Mi commit no debería tocar sus archivos!",
    "sim.pushRejected.r.forcedOk":
        "Bueno, funcionó, porque esta vez no se sobrescribió nada. Pero por favor no te acostumbres a usar `--force` en main. Un segundo después y el trabajo de alguien se habría perdido.",
    "sim.pushRejected.r.mergeCommit":
        "Mmm, un commit de merge. A Jonas no le gustan en main… ¿Se puede hacer sin él? Aunque no es obligatorio.",
    "sim.pushRejected.r.malikBack": "Uf, volvió. No me asustes así 😅",
    "sim.pushRejected.r.otherBranch":
        "¿Una rama aparte? En lumo-api no hacemos pull requests para cosas pequeñas. Tiene que ir directo a `main`.",
    "sim.pushRejected.r.fetchedAgain":
        "Bien pensado traer primero lo último de GitHub. Jonas se nos acaba de adelantar.",
    "sim.pushRejected.r.config": "Deja mi config de Git en paz, por favor 😄 Esta vez hagámoslo a mano.",
    "sim.pushRejected.r.look":
        "A mí me parece normal: mi commit encima de lo que bajé ayer. ¿Entonces cuál es el problema de GitHub?",

    "sim.pushRejected.f.aylinLost.line1": "Espera. ¡¿Los commits de Aylin ya no están en main en GitHub?! 😱",
    "sim.pushRejected.f.aylinLost.line2":
        "Se va a dar cuenta en cuanto haga pull. Y Jonas se va a dar cuenta antes que ella.",
    "sim.pushRejected.f.aylinLost.explanation":
        "Un force push reemplaza la rama en GitHub por tu versión, y cualquier commit que solo tenía GitHub simplemente se descarta. Aquí eran los cambios de pagos de Aylin. Todos los que hagan pull ahora reciben un main sin ellos, y quienes ya los tenían se quedan con un historial que ya no encaja con el de GitHub. Por eso los equipos prohíben el force push en ramas compartidas: primero integra (`git pull --rebase`), luego haz un push normal.",
    "sim.pushRejected.f.aylinLost.rescue":
        "No se perdió nada para siempre: Aylin todavía tiene sus dos commits en su laptop. Avísales enseguida a ella y al equipo, antes de que alguien más haga pull. Luego Aylin ejecuta `git fetch`, `git rebase origin/main` y `git push`: sus commits vuelven a quedar encima del nuevo main, sin otro force push. No `git pull --rebase`: recuerda que sus commits ya estuvieron en GitHub, los da por eliminados a propósito y también los quita de su laptop.",
    "sim.pushRejected.f.jonasLost.line1":
        "Espera. Jonas acaba de escribir que subió un hotfix… ¡¿y ahora ya no está en main?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "Era el fix de CORS para el checkout. El checkout está roto otra vez.",
    "sim.pushRejected.f.jonasLost.explanation":
        "Un force push reemplaza `main` en GitHub por tu versión, sin importar lo que haya ahí. Jonas había subido su hotfix segundos antes, así que simplemente se descartó y el checkout volvió a romperse. Por eso nadie hace force push a una rama compartida: no puedes ver lo que llegó hace un segundo. Un push normal habría sido rechazado y lo habría mantenido a salvo: entonces haces pull otra vez y vuelves a hacer push.",
    "sim.pushRejected.f.jonasLost.rescue":
        "Jonas todavía tiene su hotfix en su laptop, así que no se perdió para siempre. Avísale enseguida, antes de que alguien haga pull. Él ejecuta `git fetch`, `git rebase origin/main` y `git push`, y el fix vuelve a quedar encima de main, sin otro force push. No `git pull --rebase`: recuerda que el hotfix ya estuvo en GitHub, lo da por eliminado a propósito y también lo quita de su laptop.",

    "sim.pushRejected.outro1": "¡Pasó! El rate limiting ya está en main 🎉",
    "sim.pushRejected.outro2": "Y todo lo de Aylin y Jonas sigue ahí. Gracias, me voy a casa 👋",

    "sim.pushRejected.debrief.summary":
        "No había nada roto. Aylin había subido a main dos commits que Malik todavía no tenía, y GitHub rechaza cualquier push que descarte commits que ya tiene. Traer sus commits y poner el de Malik encima convirtió su push en un fast-forward. Después Jonas subió un hotfix en medio, así que pasó una vez más, y la misma solución funcionó una vez más.",
    "sim.pushRejected.debrief.tip":
        "«Rejected, fetch first» significa que alguien fue más rápido, no que algo se rompió. Haz pull y vuelve a hacer push, las veces que haga falta. `git pull --rebase` pone tus commits encima y mantiene main como una línea recta; el Git actual ni siquiera ejecuta un `git pull` simple con ramas divergentes hasta que elijas merge o rebase. Y nunca uses `--force` en una rama compartida: no puedes ver lo que se subió hace un segundo.",
};

export default pushRejected;
