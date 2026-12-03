// Reflog Rescue minigame.
//
// Los marcadores como {hash}, {selector} y {branch} los rellena el componente. El texto entre
// `comillas invertidas` se muestra como código. Comandos, opciones, hashes, mensajes de Git y
// asuntos de commit quedan en inglés: es lo que Git imprime.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "Rescate del reflog",
    "minigame.reflogRescue.description":
        "Encuentra el commit perdido en el reflog con los menos movimientos posibles y recupéralo",
    "minigame.reflogRescue.category": "Recuperación",

    "minigame.reflogRescue.intro.pitch":
        "Cinco accidentes de Git, cinco commits perdidos. Lee el reflog, descubre qué se perdió con los menos movimientos posibles y elige el comando que lo recupera.",
    "minigame.reflogRescue.intro.read":
        "Primero, lee: los mensajes del reflog delatan a la mayoría de los commits perdidos.",
    "minigame.reflogRescue.intro.inspect":
        "Inspeccionar una entrada con `git show` cuesta un movimiento. Equivocarte, también.",
    "minigame.reflogRescue.intro.rescue":
        "¿Lo encontraste? Elige el comando que lo recupera. Un rescate rápido y correcto gana un pequeño bonus.",
    "minigame.reflogRescue.intro.meta": "{rounds} rondas · hasta {max} puntos",
    "minigame.reflogRescue.intro.path": "Ruta de aprendizaje: {path}",
    "minigame.reflogRescue.start": "Empezar el rescate",

    "minigame.reflogRescue.hud.round": "Ronda {round} de {total}",
    "minigame.reflogRescue.hud.moves": "Movimientos en esta ronda: {moves}",
    "minigame.reflogRescue.hud.bonus": "Bonus de velocidad: quedan {seconds} segundos",
    "minigame.reflogRescue.hud.score": "Puntuación: {score}",

    "minigame.reflogRescue.reflog": "Entradas del reflog",
    "minigame.reflogRescue.entry.inspected": "inspeccionada",
    "minigame.reflogRescue.entry.wrong": "no es el commit perdido",
    "minigame.reflogRescue.entry.found": "el commit perdido",
    "minigame.reflogRescue.console.idle": "Elige una entrada. Inspecciónala o señálala directamente si ya lo sabes.",
    "minigame.reflogRescue.console.ready": "{selector} está seleccionada. Inspeccionarla cuesta un movimiento.",
    "minigame.reflogRescue.console.announce": "{selector} inspeccionado: “{subject}”, {date}, {summary}.",
    "minigame.reflogRescue.action.inspect": "Inspeccionar {selector} con git show. Cuesta un movimiento.",
    "minigame.reflogRescue.action.cost": "+1 movimiento",
    "minigame.reflogRescue.action.shown": "mostrada",
    "minigame.reflogRescue.action.pick": "Este es el commit perdido",
    "minigame.reflogRescue.wrongPick": "No es {selector}.",

    "minigame.reflogRescue.why.current": "HEAD está ahora mismo en {hash}, así que no está perdido.",
    "minigame.reflogRescue.why.reachable": "{hash} sigue en {branch}, así que ahí no se ha perdido nada.",
    "minigame.reflogRescue.why.rewritten":
        "{hash} es la copia antigua de un commit que el rebase volvió a aplicar como {copy}. Sus cambios siguen en {branch}.",

    "minigame.reflogRescue.found.title": "¡Encontrado! {selector} es el commit perdido.",
    "minigame.reflogRescue.found.perfect": "Directo desde el reflog, sin desperdiciar ni un movimiento.",
    "minigame.reflogRescue.found.moves": "Encontrado en {moves} movimientos.",
    "minigame.reflogRescue.rescue.question": "¿Qué comando lo recupera?",
    "minigame.reflogRescue.rescue.right": "¡Rescatado!",
    "minigame.reflogRescue.rescue.wrong": "Eso no lo rescata.",
    "minigame.reflogRescue.rescue.answer": "El rescate:",
    "minigame.reflogRescue.points": "+{points} puntos",
    "minigame.reflogRescue.score.base": "{points} base",
    "minigame.reflogRescue.score.moves": "{points} movimientos extra",
    "minigame.reflogRescue.score.wrong": "{points} comando incorrecto",
    "minigame.reflogRescue.score.floor": "{points} mínimo",
    "minigame.reflogRescue.score.speed": "{points} bonus de velocidad",
    "minigame.reflogRescue.next": "Siguiente accidente",
    "minigame.reflogRescue.toResults": "Ver los resultados",

    "minigame.reflogRescue.results.title": "Informe de rescate",
    "minigame.reflogRescue.results.outOf": "de {max} puntos",
    "minigame.reflogRescue.results.moves.one": "1 movimiento",
    "minigame.reflogRescue.results.moves.other": "{moves} movimientos",
    "minigame.reflogRescue.results.rescued": "rescatado",
    "minigame.reflogRescue.results.missed": "comando equivocado",
    "minigame.reflogRescue.verdict.flawless":
        "Impecable. Encontraste cada commit directamente en el reflog y lo recuperaste con el comando correcto.",
    "minigame.reflogRescue.verdict.solid": "Buen trabajo de rescate. Algún rodeo, pero te mueves bien por el reflog.",
    "minigame.reflogRescue.verdict.learning":
        "Cada rodeo te enseña algo del reflog. Juega otra vez y lee los mensajes antes de inspeccionar.",

    "minigame.reflogRescue.graph.lost":
        "Grafo de commits: el commit perdido cuelga junto a {branch}, sin que nada apunte a él.",
    "minigame.reflogRescue.graph.rescued.extend": "Grafo de commits: {branch} ha avanzado hasta el commit rescatado.",
    "minigame.reflogRescue.graph.rescued.move":
        "Grafo de commits: {branch} se ha movido de lado hasta el commit rescatado, y su antigua punta queda colgando.",
    "minigame.reflogRescue.graph.rescued.copy":
        "Grafo de commits: una copia del commit perdido, {copy}, es la nueva punta de {branch}. El original sigue colgando.",
    "minigame.reflogRescue.graph.rescued.branch":
        "Grafo de commits: la nueva rama {branch} guarda el commit rescatado, y HEAD se queda donde estaba.",

    // One HEAD~ too far
    "minigame.reflogRescue.s.resetTooFar.title": "Un HEAD~ de más",
    "minigame.reflogRescue.s.resetTooFar.story":
        "Querías quitar tu commit de depuración con `git reset --hard HEAD~1`, pero escribiste `HEAD~2`. El formulario de pago que acababas de terminar se fue con él.",
    "minigame.reflogRescue.s.resetTooFar.goal": "Encuentra “Add payment form”.",
    "minigame.reflogRescue.s.resetTooFar.why.debug":
        "{hash} es el commit de depuración del que te querías deshacer. Deja que siga perdido.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "La rama `main` vuelve al formulario de pago, y el commit de depuración que querías quitar sigue fuera.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "Eso también recupera el commit de depuración, porque `HEAD@{1}` es justo ese. Volverías al punto de partida.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "`git revert` añade un commit nuevo que deshace “Update checkout copy”. No vuelve nada.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "Verías el commit en un HEAD desacoplado, pero `main` seguiría apuntando al equivocado.",

    // Deleted before merged
    "minigame.reflogRescue.s.deletedBranch.title": "Borrada antes del merge",
    "minigame.reflogRescue.s.deletedBranch.story":
        "Mientras ordenabas, borraste a la fuerza `feature/search` con `git branch -D`. Nunca se fusionó: dos commits de trabajo en la búsqueda han desaparecido.",
    "minigame.reflogRescue.s.deletedBranch.goal":
        "Encuentra la punta de `feature/search`, el último commit que hiciste en ella.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} estaba en `feature/search`, pero no es la punta. Si lo rescatas, “Add search filters” sigue perdido.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip":
        "La rama vuelve exactamente a donde estaba, con los dos commits.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "Eso crea una rama nueva en `main`, sin nada del trabajo en la búsqueda.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "Eso arrastra `main` al trabajo de búsqueda sin fusionar y tira “Bump version to 2.3.1”.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "Casi, pero `0b8c5d2` es el commit más antiguo. La rama volvería sin “Add search filters”.",

    // The greedy amend
    "minigame.reflogRescue.s.greedyAmend.title": "El amend glotón",
    "minigame.reflogRescue.s.greedyAmend.story":
        "Querías guardar el restablecimiento de contraseña como un commit nuevo, pero escribiste `git commit --amend`. Tu commit “Add login form” quedó engullido.",
    "minigame.reflogRescue.s.greedyAmend.goal": "Encuentra “Add login form” tal como era antes del amend.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} es el commit enmendado, el que tienes ahora. Necesitas la versión de antes del amend.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "La rama `auth` vuelve al commit del formulario de inicio de sesión, y el restablecimiento de contraseña queda en el stage, listo para su propio commit.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "El formulario de inicio de sesión vuelve, pero `--hard` tira los cambios del restablecimiento de contraseña.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert":
        "Eso deshace todo el commit enmendado, formulario de inicio de sesión incluido.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "Otro amend solo reescribe el commit una vez más. El original sigue perdido.",

    // One line too many
    "minigame.reflogRescue.s.droppedInRebase.title": "Una línea de más",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "Durante `git rebase -i origin/main` borraste una línea de más de la lista de tareas. El rebase terminó sin decir nada, y “Add CSV export” ha desaparecido.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "Encuentra el commit original “Add CSV export”.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "`git cherry-pick` vuelve a aplicar el commit descartado como un commit nuevo encima de `report`, como si nunca hubieras borrado la línea.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "El rebase ya terminó, así que no hay nada que abortar. Git solo responde `No rebase in progress?`.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "Eso devuelve `report` al commit de la exportación a CSV de antes del rebase: el rebase y “Add chart legend” desaparecen.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "`git revert` deshace un commit de tu rama, y la exportación a CSV ni siquiera está en `report`. No hay nada que deshacer, y no vuelve nada.",

    // Left behind on a detached HEAD
    "minigame.reflogRescue.s.detachedHead.title": "Abandonado en un HEAD desacoplado",
    "minigame.reflogRescue.s.detachedHead.story":
        "Para probar un hotfix, hiciste checkout de la etiqueta `v2.0.0` y confirmaste el arreglo ahí mismo. Luego `git switch main` te avisó de que dejabas un commit atrás. No lo leíste.",
    "minigame.reflogRescue.s.detachedHead.goal": "Encuentra el commit que hiciste con HEAD desacoplado.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "Una rama le da nombre al arreglo, para que no se vuelva a perder. Es justo lo que sugiere el propio aviso de Git.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "Eso crea la rama a partir de `main`, donde estás ahora, no de tu arreglo.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "Volverías a ver el arreglo, pero en un HEAD desacoplado. Seguiría sin haber una rama que lo guarde.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "Eso devuelve `main` a `v2.0.0` más el arreglo y tira todo lo que llegó después de la etiqueta.",

    // The panic reset
    "minigame.reflogRescue.s.undoneMerge.title": "El reset del pánico",
    "minigame.reflogRescue.s.undoneMerge.story":
        "Fusionaste `feature/invoices` en `main` y borraste la rama. Falló un test, te entró el pánico y ejecutaste `git reset --hard HEAD~1`. El test solo era inestable, y ahora el merge ha desaparecido.",
    "minigame.reflogRescue.s.undoneMerge.goal": "Encuentra el commit de merge.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} era trabajo de la rama borrada `feature/invoices`. Rescatarlo recupera la rama, no el merge que deshiciste.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "La rama `main` vuelve a apuntar al merge, con todos los commits de facturas en su sitio.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "La rama está borrada, así que Git responde `not something we can merge`.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "`git revert` deshace “Fix tax rounding” con un commit nuevo. El merge sigue perdido.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "Hacer cherry-pick de un merge falla sin `-m`, e incluso con él obtendrías una copia plana en lugar del merge real.",
};

export default reflogRescue;
