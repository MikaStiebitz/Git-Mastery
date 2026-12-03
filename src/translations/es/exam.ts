// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam = {
    "exam.title": "Examen final",

    // Briefing
    "exam.briefing.lead":
        "Cuatro situaciones reales de Git, un solo reloj, sin pistas. Apruébalo y el certificado es tuyo.",
    "exam.rules.time.title": "{minutes} minutos",
    "exam.rules.time.body":
        "Un solo reloj para todo el examen. Sigue corriendo aunque recargues o salgas de la página.",
    "exam.rules.tasks.title": "{count} tareas",
    "exam.rules.tasks.body": "Una de cada parte del curso. Puedes cambiar entre ellas cuando quieras.",
    "exam.rules.hints.title": "Sin pistas",
    "exam.rules.hints.body":
        "Sin botón de pistas, sin lista de objetivos que se marque sola, sin modo visual. Solo tú y la terminal.",
    "exam.rules.pass.title": "Apruebas con {passMark} de {count}",
    "exam.rules.pass.body":
        "Una tarea cuenta en cuanto el repositorio está en el estado correcto. Cualquier camino que acepte el Git real es válido.",
    "exam.start": "Comenzar examen",
    "exam.locked.title": "Se desbloquea al terminar el último nivel",
    "exam.locked.body": "Primero supera todos los niveles de este curso. Llevas {done} de {total}.",
    "exam.locked.cta": "Continuar el curso",
    "exam.backToCourse": "Volver al curso",
    "exam.best.passed": "Aprobado el {date} · mejor resultado: {solved} de {total}",
    "exam.best.notPassed": "Mejor resultado hasta ahora: {solved} de {total} tareas · intentos: {attempts}",
    "exam.grandfathered":
        "Tu certificado se emitió antes de que existiera el examen y sigue siendo válido. Si apruebas el examen, quedará registrado en tu certificado.",
    "exam.rail.label": "Tu camino al certificado",
    "exam.rail.certificate": "Certificado",
    "exam.rail.stageDone": "{done} de {total} niveles",

    // Running
    "exam.hud.tasks": "Tareas del examen",
    "exam.hud.taskButton": "Tarea {n}: {title}, {state}",
    "exam.hud.solved": "resuelta",
    "exam.hud.open": "pendiente",
    "exam.hud.progress": "{solved} de {total} resueltas · {passMark} para aprobar",
    "exam.clock.label": "Tiempo restante",
    "exam.clock.lastMinute": "Último minuto",
    "exam.clock.announceFive": "Quedan 5 minutos.",
    "exam.clock.announceOne": "Queda 1 minuto.",
    "exam.submit": "Entregar",
    "exam.task.counter": "Tarea {n} de {total}",
    "exam.task.goals": "Objetivo",
    "exam.task.solvedTitle": "Resuelta",
    "exam.task.solvedBody": "El repositorio está tal como debe estar. Esta tarea ya cuenta.",
    "exam.task.next": "Siguiente tarea",
    "exam.task.reset": "Reiniciar tarea",
    "exam.task.tabTask": "Tarea",
    "exam.task.tabGraph": "Grafo",
    "exam.task.keepsState":
        "Cada tarea tiene su propio repositorio, que se queda tal como lo dejaste aunque cambies de tarea o recargues la página.",
    "exam.reset.title": "¿Reiniciar esta tarea?",
    "exam.reset.body": "El repositorio de esta tarea vuelve al punto de partida. El reloj sigue corriendo.",
    "exam.reset.confirm": "Reiniciar tarea",
    "exam.keepWorking": "Seguir trabajando",
    "exam.submitDialog.title": "¿Entregar ahora?",
    "exam.submitDialog.pass": "Has resuelto {solved} de {total}. Con eso apruebas.",
    "exam.submitDialog.fail": "Has resuelto {solved} de {total}. Necesitas {passMark} para aprobar.",
    "exam.announce.solved": "Tarea {n} resuelta.",
    "exam.terminal.intro": "Examen final · tarea {n}: {title}",
    "exam.terminal.solved": "✓ Tarea resuelta. Cuenta aunque sigas escribiendo aquí.",
    "exam.terminal.noHints": "Aquí no hay pistas. La tarea queda resuelta en cuanto el repositorio esté bien.",
    "exam.terminal.noNext": "En el examen no existe 'next'. Elige otra tarea arriba o entrega el examen.",
    "exam.terminal.opening": "Abriendo {file} en el editor...",
    "exam.terminal.unlocked": "🎓 El examen final está desbloqueado: {count} tareas, {minutes} minutos, sin pistas.",
    "exam.terminal.redirecting": "Redirigiendo a las instrucciones del examen...",

    // Results
    "exam.result.passed": "¡Aprobado!",
    "exam.result.failed": "Aún no has aprobado",
    "exam.result.passedBody": "Has resuelto {solved} de {total} tareas en {time}. Tu certificado ya está desbloqueado.",
    "exam.result.failedBody":
        "Has resuelto {solved} de {total} tareas. Necesitas {passMark} para aprobar, y cada intento nuevo trae otra combinación de tareas.",
    "exam.result.timeout": "Se acabó el tiempo.",
    "exam.result.score": "Tareas resueltas",
    "exam.result.time": "Tiempo empleado",
    "exam.result.taskSolved": "resuelta",
    "exam.result.taskMissed": "sin resolver",
    "exam.result.getCertificate": "Obtener tu certificado",
    "exam.result.retry": "Empezar un nuevo intento",
    "exam.result.practice": "Practicar los niveles",

    // Certificates and the stage map
    "exam.certificate.pending": "Examen final pendiente",
    "exam.certificate.pendingBody":
        "Todos los niveles superados. Aprueba el examen final para desbloquear este certificado.",
    "exam.certificate.take": "Hacer el examen final",
    "exam.certificate.passed": "Examen aprobado · {solved}/{total}",
    "exam.map.facts": "{minutes} min · {count} tareas · sin pistas",
    "exam.map.locked": "Se desbloquea cuando superes todos los niveles de arriba ({done} de {total}).",
    "exam.map.ready": "Has superado todos los niveles. Solo te queda un paso para conseguir tu certificado.",
    "exam.map.passed": "Aprobado con {solved} de {total} tareas. Repítelo cuando quieras para mejorar tu tiempo.",
    "exam.map.grandfathered": "Tu certificado sigue siendo válido. Aprueba el examen para que también figure en él.",
    "exam.map.open": "Abrir el examen",
    "exam.map.passedChip": "Aprobado",

    // Exam tasks, in pool order (src/levels/exams): title, brief and one line per goal
    // beginner-first-commit
    "exam.task.beginner-first-commit.title": "Tu primer commit",
    "exam.task.beginner-first-commit.brief":
        "El portafolio web de Robin (`index.html` y `style.css`) todavía no está bajo control de versiones. Convierte la carpeta en un repositorio Git y registra ambos archivos en un primer commit en `main`.",
    "exam.task.beginner-first-commit.goal.repo": "La carpeta es un repositorio Git en la rama `main`",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` y `style.css` están confirmados en `main`",
    "exam.task.beginner-first-commit.goal.clean": "No queda nada sin confirmar",

    // beginner-partial-commit
    "exam.task.beginner-partial-commit.title": "Confirma solo lo que está listo",
    "exam.task.beginner-partial-commit.brief":
        "Tu cambio en `src/app.js` (ahora se ignoran los to-dos vacíos) está terminado, pero `src/experiment.js` es un experimento a medias. Confirma el cambio terminado en `main` y deja el experimento fuera de todos los commits, sin perderlo.",
    "exam.task.beginner-partial-commit.goal.app": "El cambio terminado en `src/app.js` está confirmado en `main`",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js` no está en ningún commit de `main`, pero sigue en tu directorio de trabajo",

    // beginner-rename-file
    "exam.task.beginner-rename-file.title": "Mueve las notas del equipo",
    "exam.task.beginner-rename-file.brief":
        "Las notas del equipo de `notes.txt` deben estar en la carpeta `docs`, en formato Markdown. Mueve el archivo a `docs/notes.md` sin cambiar su contenido y confirma ese cambio en `main`.",
    "exam.task.beginner-rename-file.goal.moved": "`docs/notes.md` está confirmado en `main` con el contenido original",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` ya no forma parte de `main`",
    "exam.task.beginner-rename-file.goal.clean": "No queda nada sin confirmar",

    // beginner-remove-file
    "exam.task.beginner-remove-file.title": "Elimina un archivo de log que se coló",
    "exam.task.beginner-remove-file.brief":
        "Alguien del equipo confirmó `debug.log` por accidente, y los archivos de log no deben estar en el repositorio. Elimínalo de `main` con un commit, bórralo también de tu disco y conserva todos los demás archivos.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` ya no forma parte de `main`",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` ya no existe en tu directorio de trabajo",
    "exam.task.beginner-remove-file.goal.others": "`README.md`, `package.json` y `src/server.js` siguen confirmados",
    "exam.task.beginner-remove-file.goal.clean": "No queda nada sin confirmar",

    // beginner-feature-branch
    "exam.task.beginner-feature-branch.title": "Empieza una rama de funcionalidad",
    "exam.task.beginner-feature-branch.brief":
        "Has creado una página de contacto, `contact.html`, pero todavía no está lista para `main`. Confírmala en una nueva rama `feature/contact` y deja `main` exactamente donde está.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html` está confirmado en la rama `feature/contact`",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "`main` sigue apuntando al mismo commit que antes",
    "exam.task.beginner-feature-branch.goal.clean": "No queda nada sin confirmar",

    // beginner-branch-cleanup
    "exam.task.beginner-branch-cleanup.title": "Limpia las ramas antiguas",
    "exam.task.beginner-branch-cleanup.brief":
        "Es hora de poner orden: `feature/old-header` ya se fusionó en `main`, y la idea de `experiment/dark-mode` se descartó definitivamente. Elimina ambas ramas, pero conserva `feature/search`, que sigue en desarrollo, y deja `main` como está.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "La rama fusionada `feature/old-header` está eliminada",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` está eliminada y ninguna otra rama conserva su commit",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` sigue existiendo, sin cambios",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "`main` sigue sin cambios",

    // beginner-publish-branch
    "exam.task.beginner-publish-branch.title": "Publica tu rama",
    "exam.task.beginner-publish-branch.brief":
        "Tus dos commits en `feature/login` solo existen en tu máquina, y tu última corrección en `src/login.js` ni siquiera está confirmada todavía. Alguien de tu equipo quiere revisar todo el trabajo: haz que llegue completo a `origin` como `feature/login` y que tu rama local rastree `origin/feature/login`.",
    "exam.task.beginner-publish-branch.goal.fix": "La corrección en `src/login.js` está confirmada en `feature/login`",
    "exam.task.beginner-publish-branch.goal.pushed": "`origin` tiene `feature/login`, sincronizada con tu rama local",
    "exam.task.beginner-publish-branch.goal.tracking": "Tu `feature/login` local rastrea `origin/feature/login`",

    // beginner-connect-remote
    "exam.task.beginner-connect-remote.title": "Conéctate a GitHub",
    "exam.task.beginner-connect-remote.brief":
        "Tu portafolio siempre ha vivido solo en tu laptop. Acabas de crear un repositorio vacío en `https://github.com/robin/portfolio.git`: regístralo como `origin`, lleva `main` allí y haz que tu `main` local rastree `origin/main`.",
    "exam.task.beginner-connect-remote.goal.remote":
        "Un remoto llamado `origin` apunta a `https://github.com/robin/portfolio.git`",
    "exam.task.beginner-connect-remote.goal.pushed": "`origin` tiene `main`, sincronizada con tu `main` local",
    "exam.task.beginner-connect-remote.goal.tracking": "Tu `main` local rastrea `origin/main`",

    // advanced-merge-conflict
    "exam.task.advanced-merge-conflict.title": "Fusión con conflicto",
    "exam.task.advanced-merge-conflict.brief":
        "`feature/pricing` aumenta el precio del plan Pro a `$12 / month`, mientras que `main` recibió el nuevo encabezado `Plans for growing teams` justo en la línea de arriba. Integra `feature/pricing` en `main` para que `pricing.html` conserve el encabezado de `main` y muestre solo el precio nuevo.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "`main` contiene el commit `Raise Pro price to $12` de `feature/pricing`",
    "exam.task.advanced-merge-conflict.goal.content":
        "`pricing.html` en `main`: el encabezado de `main`, solo el precio `$12 / month` y sin marcadores de conflicto",
    "exam.task.advanced-merge-conflict.goal.finished":
        "No queda a medias ninguna fusión, rebase ni otra operación de Git, y no hay nada sin confirmar",

    // advanced-finish-merge
    "exam.task.advanced-finish-merge.title": "Terminar una fusión interrumpida",
    "exam.task.advanced-finish-merge.brief":
        'Una fusión de `hotfix/timeout` en `main` se detuvo con un conflicto en `config.json`. Termínala para que `config.json` en `main` sea un JSON válido con el `"timeout": 30` del hotfix, el nuevo `"retries": 3` de `main` y todos los demás ajustes sin cambios.',
    "exam.task.advanced-finish-merge.goal.merged": "`main` contiene el commit de `hotfix/timeout`",
    "exam.task.advanced-finish-merge.goal.config":
        '`config.json` en `main`: JSON válido, `"timeout": 30`, `"retries": 3` y los demás ajustes intactos',
    "exam.task.advanced-finish-merge.goal.finished":
        "No queda a medias ninguna fusión, rebase ni otra operación de Git, y no hay nada sin confirmar",

    // advanced-revert-public
    "exam.task.advanced-revert-public.title": "Deshacer un commit ya subido",
    "exam.task.advanced-revert-public.brief":
        "El commit más reciente de `main`, `Enable experimental cache`, ya está en `origin` y rompió producción. Deshaz exactamente lo que cambió ese commit sin reescribir el historial publicado, y lleva también la corrección a `origin/main`.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` sigue en el historial de `main`",
    "exam.task.advanced-revert-public.goal.undone":
        "En `main`, `experimentalCache` vuelve a ser `false` y `src/cache.js` ya no existe",
    "exam.task.advanced-revert-public.goal.health": "El endpoint `/health` del commit anterior sigue en `main`",
    "exam.task.advanced-revert-public.goal.pushed":
        "`origin/main` también tiene la corrección: apunta al mismo commit que `main`",

    // advanced-undo-local-commit
    "exam.task.advanced-undo-local-commit.title": "Sacar un secreto de un commit",
    "exam.task.advanced-undo-local-commit.brief":
        "Tu commit más reciente en `main` todavía no se ha subido, pero junto con el cambio que querías en `src/app.js` también se coló `secrets.env`. Asegúrate de que ningún commit de `main` contenga `secrets.env` y de que Git deje de rastrearlo. El cambio en `src/app.js` debe seguir confirmado, y el archivo en sí, quedarse en tu disco.",
    "exam.task.advanced-undo-local-commit.goal.no-secret":
        "Ningún commit del historial de `main` contiene `secrets.env`",
    "exam.task.advanced-undo-local-commit.goal.change":
        "El cambio de reintentos en `src/app.js` está confirmado en `main`",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` sigue en tu disco, pero Git no lo rastrea ni lo tiene preparado",

    // advanced-stash-hotfix
    "exam.task.advanced-stash-hotfix.title": "Arreglo rápido sin perder el hilo",
    "exam.task.advanced-stash-hotfix.brief":
        "Llevas `src/profile.js` a medio hacer en `feature/profile` cuando alguien detecta el encabezado `Instalation` en el `README.md` de `main`. Corrígelo para que diga `Installation` con un commit en `main` y luego retoma lo que estabas haciendo: de vuelta en `feature/profile`, con tu trabajo a medias todavía sin confirmar (no pasa nada si queda una entrada en el stash).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`README.md` en `main` dice `Installation`, confirmado sin tu trabajo en `src/profile.js`",
    "exam.task.advanced-stash-hotfix.goal.back":
        "Estás de vuelta en `feature/profile`, que sigue apuntando al mismo commit",
    "exam.task.advanced-stash-hotfix.goal.work":
        "Tu trabajo a medias en `src/profile.js` vuelve a estar en el directorio de trabajo, sin confirmar",

    // advanced-stash-apply-branch
    "exam.task.advanced-stash-apply-branch.title": "Elegir el stash correcto",
    "exam.task.advanced-stash-apply-branch.brief":
        "Tu stash tiene dos entradas: `search filter`, con trabajo en `src/search.js`, y encima de ella `debug logging`. Confirma el trabajo del filtro de búsqueda en una nueva rama `feature/search-filter`, deja `main` como está y conserva el registro de depuración en el stash para más adelante.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` tiene confirmado el trabajo del filtro de búsqueda, sin el registro de depuración",
    "exam.task.advanced-stash-apply-branch.goal.main": "`main` sigue apuntando al mismo commit",
    "exam.task.advanced-stash-apply-branch.goal.clean": "No queda nada sin confirmar en el directorio de trabajo",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "Los cambios de `debug logging` siguen en el stash",

    // advanced-pull-before-push
    "exam.task.advanced-pull-before-push.title": "Ponerse al día antes de subir",
    "exam.task.advanced-pull-before-push.brief":
        "Tu commit `Add coupon support to cart` en `main` todavía no se ha subido y, mientras tanto, una compañera subió `Validate shipping address` a `origin/main`. Lleva tu commit a `origin/main` sin perder el suyo, para que `main` y `origin/main` terminen en el mismo commit.",
    "exam.task.advanced-pull-before-push.goal.published":
        "`origin/main` tiene tu cambio de cupones y conserva `Validate shipping address`",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` y `origin/main` apuntan al mismo commit",
    "exam.task.advanced-pull-before-push.goal.finished":
        "No queda a medias ninguna fusión, rebase ni otra operación de Git, y no hay nada sin confirmar",

    // advanced-release-tag
    "exam.task.advanced-release-tag.title": "Lanzar la versión 2.0",
    "exam.task.advanced-release-tag.brief":
        "QA ya dio el visto bueno a `release/2.0`. Lánzala: todo lo de `release/2.0` pasa a `main` (que mientras tanto recibió una corrección propia), la etiqueta `v2.0.0` marca el commit en el que queda `main` y, al final, se elimina la rama de lanzamiento.",
    "exam.task.advanced-release-tag.goal.merged":
        "Todo lo de `release/2.0` está en `main`, y `main` no perdió ninguno de sus commits",
    "exam.task.advanced-release-tag.goal.tagged": "La etiqueta `v2.0.0` apunta al último commit de `main`",
    "exam.task.advanced-release-tag.goal.deleted": "La rama `release/2.0` ya no existe",

    // pro-rebase-onto-main
    "exam.task.pro-rebase-onto-main.title": "Actualizar una rama de funcionalidad",
    "exam.task.pro-rebase-onto-main.brief":
        "Mientras trabajabas en `feature/api`, llegaron a `main` en `origin` dos commits de un compañero, y tu `main` local todavía no los tiene. Pon al día tu `main` local y luego coloca `feature/api` encima de él con un historial lineal, conservando tus dos commits.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "Tu `main` local está al día con `main` en `origin`",
    "exam.task.pro-rebase-onto-main.goal.based": "`feature/api` se basa en los dos commits nuevos de tu compañero",
    "exam.task.pro-rebase-onto-main.goal.linear": "`feature/api` tiene un historial lineal, sin commits de fusión",
    "exam.task.pro-rebase-onto-main.goal.commits": "Tus dos commits siguen en `feature/api`, con sus cambios",

    // pro-rebase-conflict
    "exam.task.pro-rebase-conflict.title": "Actualizar una rama pese a un conflicto",
    "exam.task.pro-rebase-conflict.brief":
        "`main` recibió un nuevo ajuste `retries` en `src/config.js`, justo en la misma línea donde tu rama `feature/currency` añadió `currency`. Coloca tu rama encima de `main` tal como está ahora, con un historial lineal, conservando ambos ajustes y tus dos commits, y no dejes nada a medias.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "`feature/currency` se basa en el estado actual de `main`, con un historial lineal",
    "exam.task.pro-rebase-conflict.goal.commits": "Tus dos commits siguen en `feature/currency`",
    "exam.task.pro-rebase-conflict.goal.config":
        'En `feature/currency`, `src/config.js` tiene `retries: 3` y `currency: "EUR"`, sin marcadores de conflicto',
    "exam.task.pro-rebase-conflict.goal.finished": "No queda nada a medias ni sin confirmar",

    // pro-squash-wip
    "exam.task.pro-squash-wip.title": "Poner orden en una rama caótica",
    "exam.task.pro-squash-wip.brief":
        "Antes de la revisión, limpia `feature/checkout`: sus cuatro commits (uno de verdad, dos commits WIP y la corrección de una errata) deben convertirse en un único commit llamado `Add checkout page` encima de `main`. Los archivos deben quedar exactamente como están ahora.",
    "exam.task.pro-squash-wip.goal.one-commit": "`feature/checkout` está exactamente un commit por delante de `main`",
    "exam.task.pro-squash-wip.goal.subject": "Ese commit se llama `Add checkout page`",
    "exam.task.pro-squash-wip.goal.content": "Los archivos de `feature/checkout` están exactamente como antes",

    // pro-drop-commit
    "exam.task.pro-drop-commit.title": "Quitar un commit del historial",
    "exam.task.pro-drop-commit.brief":
        "El commit del medio de `feature/reports`, `Add debug logging`, fue un error. Antes de abrir el Pull Request, quítalo de la rama como si nunca hubiera existido y conserva los otros dos commits con su código.",
    "exam.task.pro-drop-commit.goal.no-commit": "El historial de `feature/reports` ya no contiene `Add debug logging`",
    "exam.task.pro-drop-commit.goal.no-code": "En la rama no queda ni `src/debug.js` ni ninguna llamada de depuración",
    "exam.task.pro-drop-commit.goal.kept": "`Add monthly report` y `Export report as CSV` siguen ahí, con su código",

    // pro-reflog-rescue
    "exam.task.pro-reflog-rescue.title": "Rescatar un commit perdido",
    "exam.task.pro-reflog-rescue.brief":
        "Ayer tu commit `Add payment validation` se descartó por error: ya ninguna rama apunta a él, y desde entonces confirmaste `Document setup steps`. Devuelve el commit perdido a `main` sin perder el más reciente.",
    "exam.task.pro-reflog-rescue.goal.restored": "`main` vuelve a contener el commit `Add payment validation`",
    "exam.task.pro-reflog-rescue.goal.code": "`src/payment.js` en `main` vuelve a tener la función `validateCard`",
    "exam.task.pro-reflog-rescue.goal.kept": "`Document setup steps` y sus cambios en `README.md` siguen en `main`",

    // pro-restore-deleted-branch
    "exam.task.pro-restore-deleted-branch.title": "Recuperar una rama eliminada",
    "exam.task.pro-restore-deleted-branch.brief":
        "Borraste `feature/search` por error y luego pusiste `main` al día. La rama nunca llegó a `origin`, así que sus dos commits no existen en ningún otro lugar. Recupérala exactamente como estaba, en su último commit `Rank title matches first`; esta vez, respáldala en `origin` y deja `main` como está.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "`feature/search` vuelve a existir y apunta a `Rank title matches first`",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "`origin` tiene `feature/search` en ese mismo commit",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "`main` no ha cambiado",

    // pro-cherry-pick-hotfix
    "exam.task.pro-cherry-pick-hotfix.title": "Lanzar solo el hotfix",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "La corrección de seguridad `Fix XSS in comments` está en `develop`, entre dos commits de una funcionalidad de feed sin terminar. Lanza solo esa corrección: llévala a `main`, etiquétala como `v1.0.1` y publica `main` y la etiqueta en `origin`.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix":
        "`main` tiene el commit `Fix XSS in comments` con su código de escapado",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "En `main` no hay nada del trabajo del feed de `develop`",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "La etiqueta `v1.0.1` apunta al commit más reciente de `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "`origin` tiene `main` actualizado y la etiqueta `v1.0.1`",

    // pro-amend-release
    "exam.task.pro-amend-release.title": "Corregir el commit de lanzamiento",
    "exam.task.pro-amend-release.brief":
        "Tu commit más reciente, `Prepare relase`, tiene una errata y le falta `CHANGELOG.md`, que sigue sin seguimiento. Todavía no ha llegado a `origin`, así que corrige ese mismo commit en lugar de añadir otro: mensaje `Prepare release`, con el changelog incluido. Después, márcalo con una etiqueta anotada `v3.0.0`.",
    "exam.task.pro-amend-release.goal.message": "El commit más reciente de `main` se llama `Prepare release`",
    "exam.task.pro-amend-release.goal.changelog":
        "Contiene `CHANGELOG.md` y sigue actualizando `package.json` a `3.0.0`",
    "exam.task.pro-amend-release.goal.no-extra": "Sin commits extra: sigue justo encima de `Add PDF export`",
    "exam.task.pro-amend-release.goal.tag": "Una etiqueta anotada `v3.0.0` apunta a ese commit",
};

export default exam;
