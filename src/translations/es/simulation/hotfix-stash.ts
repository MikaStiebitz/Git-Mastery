const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Hotfix en medio de una feature",
    "sim.hotfixStash.teaser":
        "La tienda muestra `19.9 €`, el fix es una línea y Git ni siquiera me deja cambiar a main. Mi wishlist está a medias 😬",

    "sim.hotfixStash.intro1":
        "Oye, ¿tienes un minuto? Es urgente 😬 La tienda muestra precios como `19.9 €` y soporte ya tiene tres tickets.",
    "sim.hotfixStash.intro2":
        "El bug está en `src/price.js`: `toFixed(1)` tiene que ser `toFixed(2)`. En lumo-shop hacemos push directo a `main`, nunca con force, y cada push a main se despliega automáticamente.",
    "sim.hotfixStash.intro3":
        "El problema: estoy en medio de la wishlist en `feature/wishlist` y Git no me deja cambiar a main. Mis cambios de la wishlist están sin commitear y no se pueden perder. ¿Puedes sacar el fix y después devolverme mi wishlist?",

    "sim.hotfixStash.q.commit": "¿No puedes hacer commit y ya?",
    "sim.hotfixStash.a.commit":
        "Prefiero que no. Está a medias y ni siquiera funciona todavía. No quiero un commit roto en mi historial, ni siquiera en mi propia rama. Cuando terminemos, tiene que quedar exactamente como ahora: con los cambios, sin commitear.",
    "sim.hotfixStash.q.main": "¿Qué puede ir a main?",
    "sim.hotfixStash.a.main":
        "Solo el fix, idealmente en un solo commit pequeño: si da problemas, revertimos justo ese. Todo lo que entra en main está en producción un minuto después. Y nada de force push: main es lo que está en producción y de donde parte todo el mundo.",
    "sim.hotfixStash.q.ship": "¿Cuándo sale la wishlist?",
    "sim.hotfixStash.a.ship":
        "En dos semanas, al final del sprint. Hasta entonces, ni una línea de eso sale a producción. Así que el fix no puede esperar a mi rama, tiene que salir solo.",

    "sim.hotfixStash.hint1":
        "¿No hay un cajón para el trabajo a medias? `git stash` despeja el escritorio, y con `-u` también se lleva `wishlist.css`, que Git todavía no rastrea. Después, `git switch main` funciona.",
    "sim.hotfixStash.hint2":
        'En main: arregla la línea con `nano src/price.js`, después `git commit -am "Fix: show prices with two decimals"` y `git push`. `-a` solo toma archivos que Git ya rastrea, así que nada de la wishlist se puede colar en el hotfix.',
    "sim.hotfixStash.hint3":
        "¡El fix está en producción! Ahora vuelve con `git switch feature/wishlist` y después `git stash pop`: devuelve mis cambios a los archivos y los quita del stash. Si en cambio terminaron en un commit, `git reset HEAD~1` deshace el commit y conserva los archivos.",
    "sim.hotfixStash.hint4":
        'Todo en orden: `git stash -u` (despejar el escritorio), `git switch main`, `nano src/price.js` (arreglar), `git commit -am "Fix: show prices with two decimals"`, `git push` (deploy), `git switch feature/wishlist`, `git stash pop` (vuelve la wishlist).',

    "sim.hotfixStash.goal.fix": "El fix está en producción: `main` en GitHub muestra precios con dos decimales",
    "sim.hotfixStash.goal.clean": "Nada de mi wishlist salió con el hotfix",
    "sim.hotfixStash.goal.back":
        "Después vuelvo a estar en `feature/wishlist`, con mis cambios exactamente como los dejé, sin commitear",
    "sim.hotfixStash.bonus": "El hotfix es un único commit que solo cambia `src/price.js`",

    "sim.hotfixStash.r.stylesInHotfix":
        "Alto: ¿`wishlist.css` en el hotfix? Es parte de la wishlist, ¡no puede salir a producción!",
    "sim.hotfixStash.r.workOnMain": "Eh, ¿mi wishlist a medias en main? Ahí no va, va en mi rama.",
    "sim.hotfixStash.r.fixOnFeature":
        "Mmm, ahora el fix quedó encima de mis commits de la wishlist. ¡Esos no salen hasta dentro de dos semanas!",
    "sim.hotfixStash.r.whereIsMyWork": "Espera, ¡¿dónde está mi wishlist?! ¡Es medio día de trabajo! 😰",
    "sim.hotfixStash.r.workBack": "Uf, ahí está. Exactamente como la dejé.",
    "sim.hotfixStash.r.wipCommitted":
        "Mi código a medias ahora es un commit 😬 ¿Puedes deshacer ese commit, pero dejar mis cambios en los archivos?",
    "sim.hotfixStash.r.deployed":
        "El deploy está corriendo… `19.90 €` en vez de `19.9 €` 🎉 Ahora solo me falta recuperar mi wishlist.",
    "sim.hotfixStash.r.switchRefused": "¿Ves? Es justo lo que me dice todo el tiempo.",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, ¡buena idea! Pero este Git no lo tiene. Mejor guardemos mis cosas en el stash.",
    "sim.hotfixStash.r.editor": "Para cambios rápidos siempre uso `nano`, aquí no hay nada más instalado.",
    "sim.hotfixStash.r.status":
        "Eso: `wishlist.js` está medio reescrito y `wishlist.css` es completamente nuevo. Es toda mi tarde.",

    "sim.hotfixStash.f.mainRewritten.line1": "Espera, ¡¿main en GitHub acaba de perder commits?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "Y justo eso es lo que se está desplegando ahora mismo…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "Un force push reemplaza `main` en GitHub por tu versión y descarta todos los commits que no estén en ella. Aquí main se despliega automáticamente, así que la tienda salió a producción sin ellos, y todos los que hicieron pull antes ahora tienen un historial que ya no encaja. Un hotfix siempre es un commit nuevo encima, subido sin force. Y si se coló algo, otro commit lo vuelve a sacar.",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "Los commits descartados todavía existen en esta laptop: `git reflog` los muestra, y el push imprimió el id anterior. Vuelve a integrarlos con un merge (`git merge <old-id>`) y haz un push normal, así main vuelve a tener todo sin otro force push. Y avisa al equipo en el canal antes de que alguien haga pull.",
    "sim.hotfixStash.f.workLost.line1": "Mi wishlist… ya no está. Ni en el stash, ni en un commit, en ningún lado. 😶",
    "sim.hotfixStash.f.workLost.line2": "Ahí se fue todo mi día.",
    "sim.hotfixStash.f.workLost.explanation":
        "Los cambios sin commitear existen en un solo lugar: los archivos en el disco. `switch -f`, `checkout -f`, `restore` y `reset --hard` los sobrescriben sin preguntar, y `git stash drop` o `clear` descartan un stash antes de que alguien le haga pop. Git no puede recuperar lo que nunca guardó. Primero aparta el trabajo con `git stash -u` (o con un commit) y haz pop en la rama a la que pertenece.",
    "sim.hotfixStash.f.workLost.rescue":
        "Busca primero fuera de Git: muchos editores guardan un historial local de cada archivo (VS Code: Timeline, JetBrains: Local History). Un stash descartado todavía existe por un tiempo: la línea `Dropped … (<id>)` muestra su id, y `git stash apply <id>` lo recupera. Los cambios que nunca estuvieron en un stash, en staging ni en un commit hay que escribirlos de nuevo.",

    "sim.hotfixStash.outro1": "Deploy terminado: otra vez `19.90 €` en todas partes 🎉",
    "sim.hotfixStash.outro2":
        "Y mi wishlist está exactamente donde la dejé, ni siquiera tiene commit. Me salvaste la tarde, ¡gracias!",

    "sim.hotfixStash.debrief.summary":
        "La wishlist a medias de Kenji eran cambios sin commitear, y esos no pertenecen a ninguna rama: Git los lleva consigo cuando puede (el nuevo `wishlist.css`) y se niega a cambiar de rama cuando tendría que sobrescribirlos (`wishlist.js`, que main no tiene). `git stash -u` apartó las dos cosas, main recibió un hotfix de una línea por sí solo, y `git stash pop`, de vuelta en su rama, devolvió todo tal como estaba.",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` de vuelta a `toFixed(2)`",
    "sim.hotfixStash.debrief.tip":
        "El trabajo sin commitear está en tu escritorio, no en una rama. Antes de cambiar de rama por algo urgente: `git stash -u` (el `-u` también se lleva los archivos nuevos), y después `git stash pop` en la misma rama. Haz commit de los hotfixes con `git commit -a` o nombrando los archivos, porque `git add .` arrastra todo lo que esté por ahí. En un trabajo real, `git worktree add ../hotfix main` también te da un segundo checkout, y tu escritorio se queda exactamente como está.",
};

export default hotfixStash;
