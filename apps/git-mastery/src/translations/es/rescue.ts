/**
 * El buscador de emergencias ("Socorro, …"). Esquema de claves: ver src/lib/rescue/keys.ts.
 *
 * Cada `phrase` continúa la frase que empieza `rescue.prefix`, para que la página pueda imprimir
 * "Socorro," en la tipografía de cartel y el resto en tipografía de lectura. Cada nota de paso
 * pertenece al comando que tiene encima; los comandos viven en src/lib/rescue/situations.ts y
 * nunca se traducen.
 */
const rescue = {
    // Navigation and page chrome
    "nav.rescue": "Rescate Git",
    "rescue.prefix": "Socorro,",
    "rescue.intro":
        "Percances reales con Git y los comandos que te sacan de ellos. Cada solución se probó con Git de verdad, y la mayoría te lleva directamente a un nivel donde puedes practicarla.",
    "rescue.searchLabel": "Describe lo que pasó o pega el mensaje de error",
    "rescue.searchHint": "Descríbelo con tus palabras o pega lo que mostró Git.",
    "rescue.searchShortcut": "Pulsa / para buscar desde cualquier parte.",
    "rescue.count": "{count} soluciones",
    "rescue.results": "{count} resultados",
    "rescue.resultsOne": "1 resultado",
    "rescue.noResultsStatus": "Sin resultados",
    "rescue.clear": "Borrar búsqueda",
    "rescue.categoriesLabel": "Ir a un tema",
    "rescue.emptyTitle": "Nada coincide con «{query}»",
    "rescue.emptyText":
        "Prueba con menos palabras o con otras, o pega la línea exacta que mostró Git. Los mensajes de error suelen ser el camino más rápido.",
    "rescue.showAll": "Ver todas las soluciones",
    "rescue.suggest": "Sugiere un percance en GitHub",
    "rescue.missing": "¿No encuentras tu lío en la lista?",
    "rescue.back": "Todas las soluciones",
    "rescue.gitSays": "Lo que dice Git",
    "rescue.fixTitle": "La solución",
    "rescue.whyTitle": "Por qué funciona",
    "rescue.relatedTitle": "Suele venir después",
    "rescue.practiceTitle": "Practícalo sin riesgo",
    "rescue.practiceText": "Practica los comandos de esta solución en un nivel, donde nada de lo que rompas es real.",
    "rescue.practiceButton": "Jugar el nivel",
    "rescue.playgroundTitle": "Pruébalo en el playground",
    "rescue.playgroundText":
        "Recrea la situación en un repositorio de prueba y ejecuta la solución hasta que te salga sola. Nada de lo que hay ahí es real.",
    "rescue.playgroundButton": "Abrir el playground",
    "rescue.copy": "Copiar",
    "rescue.copied": "Copiado",
    "rescue.copyFailed": "No se pudo copiar",
    "rescue.examplesHint": "es un ejemplo. Cámbialo por el tuyo.",
    "rescue.danger.discards": "Descarta cambios sin confirmar",
    "rescue.danger.rewrites": "Reescribe historial ya subido",
    "rescue.variant.local": "Todavía sin subir",
    "rescue.variant.pushed": "Ya subido",

    // Categories
    "rescue.category.setup": "Primeros pasos",
    "rescue.category.commits": "Commits",
    "rescue.category.undo": "Deshacer y recuperar",
    "rescue.category.conflicts": "Conflictos",
    "rescue.category.branches": "Ramas y HEAD",
    "rescue.category.remote": "Push y pull",
    "rescue.category.history": "Trabajo de detective",

    // Before/after graph
    "rescue.graph.title": "Qué le pasa a tu historial",
    "rescue.graph.before": "Antes",
    "rescue.graph.after": "Después",
    "rescue.graph.points": "{ref} apunta a {commit}.",
    "rescue.graph.headOn": "HEAD está en {branch}.",
    "rescue.graph.detached": "HEAD está desacoplado en {commit}.",
    "rescue.graph.new": "Commit nuevo: {commits}.",
    "rescue.graph.gone": "Fuera de toda rama, pero aún en el reflog: {commits}.",

    // ── Getting started ────────────────────────────────────────────────────
    "rescue.not-a-git-repository.phrase": "me sale «not a git repository»",
    "rescue.not-a-git-repository.summary":
        "Git no encuentra un repositorio en esta carpeta ni en ninguna de las superiores. Casi siempre estás a un solo `cd` de distancia.",
    "rescue.not-a-git-repository.why":
        "Git busca una carpeta oculta `.git` en la carpeta actual y luego en cada carpeta superior. Si no hay ninguna, se rinde con este mensaje. Después de `git clone`, el repositorio está dentro de la carpeta nueva que creó el clon, así que primero entra en ella con `cd`. Solo si el proyecto es nuevo de verdad deberías ejecutar `git init`, y nunca en tu carpeta personal: eso convertiría todo tu directorio personal en un único repositorio gigante.",
    "rescue.not-a-git-repository.terms":
        "carpeta equivocada, directorio incorrecto, no es un repositorio, fatal not a git repository, cd, git init, clonar, clone, repositorio no encontrado, no encuentra el repo",
    "rescue.not-a-git-repository.default.1":
        "Entra en la carpeta que contiene tu proyecto. Después de `git clone`, es la carpeta que acaba de crear el clon.",
    "rescue.not-a-git-repository.default.2":
        "Ahora funciona. Si sigue fallando, `ls -a` debería mostrar una carpeta `.git` aquí.",

    "rescue.author-identity-unknown.phrase": "me sale «Please tell me who you are» al hacer commit",
    "rescue.author-identity-unknown.summary":
        "Cada commit registra un autor, y Git todavía no conoce el tuyo. Dos líneas de configuración lo arreglan para siempre.",
    "rescue.author-identity-unknown.why":
        "Git escribe un nombre y un correo en cada commit, y se niega a adivinarlos. Si los configuras con `--global`, se guardan una sola vez para todos los repositorios de esta máquina. Quita `--global` para usar otra identidad solo en un repositorio, por ejemplo un correo del trabajo en un proyecto del trabajo. Usa el correo que conoce tu plataforma de Git, para que tus commits queden vinculados a tu cuenta.",
    "rescue.author-identity-unknown.terms":
        "nombre, correo, email, identidad, user.name, user.email, configurar git, primer commit, quién eres, autor desconocido",
    "rescue.author-identity-unknown.default.1": "Tu nombre, tal como debe aparecer en cada commit.",
    "rescue.author-identity-unknown.default.2":
        "Usa el correo de tu cuenta de GitHub o GitLab, para que tus commits aparezcan como tuyos.",
    "rescue.author-identity-unknown.default.3": "Vuelve a ejecutar el commit que falló. Ahora sí funciona.",

    "rescue.stuck-in-editor.phrase": "no puedo salir de Vim después de git commit",
    "rescue.stuck-in-editor.summary":
        "`git commit` sin `-m` abre un editor, a menudo Vim. Aquí ves cómo guardar el commit o cancelarlo, y cómo no volver a caer ahí nunca más.",
    "rescue.stuck-in-editor.why":
        'Sin mensaje, Git abre tu editor predeterminado para que escribas uno, y en muchos sistemas ese editor es Vim. Vim arranca en un modo en el que escribir no inserta texto, por eso parece bloqueado. La próxima vez, pasa el mensaje directamente con `git commit -m "message"`, o cambia una sola vez a un editor más sencillo: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "Solo `:cq` cancela con seguridad. `:q!` cancela un git commit normal porque el mensaje sigue vacío, pero con amend, merge, revert o rebase Git ya ha rellenado un mensaje, así que con `:q!` Git sigue adelante con ese mensaje. Después de un merge, `:cq` solo detiene el commit: luego `git merge --abort` deshace el merge. Después de un revert, `git reset --merge` hace lo mismo.",
    "rescue.stuck-in-editor.terms":
        "salir de vim, cerrar vim, atrapado en vim, no puedo salir del editor, no puedo escribir, guardar mensaje de commit, esc, wq, pantalla rara al hacer commit",
    "rescue.stuck-in-editor.save.label": "Guardar el commit",
    "rescue.stuck-in-editor.save.1": "Te saca del modo en el que estés. Pulsar Esc dos veces no hace daño.",
    "rescue.stuck-in-editor.save.2":
        "Modo de inserción. Escribe tu mensaje de commit en la primera línea, la vacía, encima de las líneas que empiezan con `#`.",
    "rescue.stuck-in-editor.save.3": "De vuelta al modo normal.",
    "rescue.stuck-in-editor.save.4": "Escribir y salir. Git guarda el commit con tu mensaje.",
    "rescue.stuck-in-editor.cancel.label": "Cancelar el commit",
    "rescue.stuck-in-editor.cancel.1": "Primero, de vuelta al modo normal.",
    "rescue.stuck-in-editor.cancel.2":
        "Sale con un error, así que Git cancela el commit. Tus cambios preparados siguen preparados.",

    // ── Commits ────────────────────────────────────────────────────────────
    "rescue.committed-to-wrong-branch.phrase": "hice commit en la rama equivocada",
    "rescue.committed-to-wrong-branch.summary":
        "Tu commit acabó en main en lugar de en tu rama de funcionalidad. Muévelo sin perder nada.",
    "rescue.committed-to-wrong-branch.why":
        "Una rama es solo un nombre que apunta a un commit. El commit en sí está bien, simplemente lleva el nombre equivocado. Así que le pones el nombre correcto, ya sea una rama nueva o una copia en una rama existente, y luego mueves main un commit hacia atrás. Por el camino no se borra nada.",
    "rescue.committed-to-wrong-branch.warning":
        "Solo para commits que todavía no has subido. Si main en el remoto ya tiene el commit, mejor revierte el commit en main y aplícalo en tu rama con cherry-pick.",
    "rescue.committed-to-wrong-branch.terms":
        "rama equivocada, rama incorrecta, me equivoqué de rama, commit en main, commit en master, mover commit, mover commit a otra rama, commitee en main, wrong branch",
    "rescue.committed-to-wrong-branch.new-branch.label": "Moverlo a una rama nueva",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "Crea la rama justo donde estás y cambia a ella. Tu commit ya está en ella, y los cambios sin confirmar vienen contigo.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "Mueve main un commit hacia atrás sin tocar tus archivos. ¿Tres commits equivocados? Usa `HEAD~3`.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "Moverlo a una rama existente",
    "rescue.committed-to-wrong-branch.existing-branch.1": "Cambia a la rama a la que pertenece el commit.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "Copia el commit más reciente de main a esta rama. Si hay un conflicto: arregla el archivo, añádelo con `git add` y luego ejecuta `git cherry-pick --continue`. Git se niega mientras haya algo en el staging: ejecuta antes `git stash` y, al final de todo, `git stash pop`.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "De vuelta a main.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "Mueve main un commit hacia atrás. A diferencia de `--hard`, `--keep` se detiene en lugar de sobrescribir los cambios sin confirmar.",

    "rescue.typo-in-commit-message.phrase": "tengo una errata en el mensaje de mi último commit",
    "rescue.typo-in-commit-message.summary":
        "Corrige el mensaje de tu último commit con un solo comando y aprende cuándo es seguro subir el cambio.",
    "rescue.typo-in-commit-message.why":
        "Los commits no se pueden editar, así que `--amend` crea un commit nuevo con los mismos cambios y tu nuevo mensaje, y lo pone donde estaba el antiguo. Por eso cambia el hash. Si nadie tiene todavía el commit antiguo, nadie lo nota. Si ya lo subiste, el remoto sigue teniendo el antiguo: por eso necesitas un push forzado, y por eso solo deberías hacerlo en una rama en la que no trabaje nadie más.",
    "rescue.typo-in-commit-message.terms":
        "mensaje de commit, errata, error de tipeo, typo, cambiar mensaje, editar mensaje, corregir mensaje, reword, amend, me equivoqué en el mensaje",
    "rescue.typo-in-commit-message.local.1":
        "Sustituye el último commit por una copia con el mensaje nuevo. Todo lo que tengas preparado también entra, así que revisa `git status` antes.",
    "rescue.typo-in-commit-message.pushed.1": "La misma solución que antes de subirlo: una copia corregida del commit.",
    "rescue.typo-in-commit-message.pushed.2":
        "Sobrescribe la rama remota, pero se niega si un compañero subió algo que tú no has visto. Solo en tu propia rama: en una rama compartida, deja la errata como está.",

    "rescue.forgot-file-in-commit.phrase": "olvidé añadir un archivo a mi último commit",
    "rescue.forgot-file-in-commit.summary":
        "Añade el archivo que falta al commit que acabas de hacer, o haz un segundo commit si ya lo subiste.",
    "rescue.forgot-file-in-commit.why":
        "`--amend` sustituye tu último commit por uno nuevo que contiene todo lo que está preparado ahora, y `--no-edit` conserva el mensaje. Como el commit se sustituye, haz esto solo antes de subirlo. En cuanto otros puedan tenerlo, un pequeño commit adicional es la solución honesta y segura.",
    "rescue.forgot-file-in-commit.terms":
        "archivo olvidado, falta un archivo, me faltó un archivo, añadir al último commit, agregar archivo al commit, commit incompleto, amend, no-edit",
    "rescue.forgot-file-in-commit.local.1": "Prepara el archivo que olvidaste.",
    "rescue.forgot-file-in-commit.local.2":
        "Lo incorpora al último commit y conserva el mensaje. Todo lo demás que esté preparado también entra.",
    "rescue.forgot-file-in-commit.pushed.1": "Prepara el archivo que olvidaste.",
    "rescue.forgot-file-in-commit.pushed.2": "Un pequeño commit adicional. No se reescribe nada.",
    "rescue.forgot-file-in-commit.pushed.3": "Un push normal, seguro en cualquier rama.",

    "rescue.squash-commits.phrase": "hice demasiados commits pequeños y quiero unirlos en uno",
    "rescue.squash-commits.summary":
        "Convierte «wip», «fix typo» y «wip 2» en un solo commit limpio antes de que alguien revise tu rama.",
    "rescue.squash-commits.why":
        'El rebase interactivo vuelve a aplicar tus últimos commits uno a uno y te deja decidir qué pasa con cada uno. `squash` funde un commit con el de la línea de arriba, por eso la primera línea tiene que quedarse en `pick`. También hay un atajo sin editor: `git reset --soft HEAD~3` seguido de `git commit -m "Add login form"` convierte los tres últimos commits en uno.',
    "rescue.squash-commits.warning":
        "Esto reescribe los commits. Si ya los subiste, vuelve a subirlos con `git push --force-with-lease`, y solo en tu propia rama.",
    "rescue.squash-commits.terms":
        "squash, juntar commits, unir commits, combinar commits, aplastar commits, limpiar historial, rebase interactivo, fixup, demasiados commits",
    "rescue.squash-commits.default.1":
        "Abre tus tres últimos commits en el editor, el más antiguo arriba. Usa otro número para más o menos commits.",
    "rescue.squash-commits.default.2":
        "Deja la primera línea como `pick`. En todas las demás, cambia `pick` por `squash` (o solo `s`). Guarda y cierra.",
    "rescue.squash-commits.default.3":
        "Git abre el editor otra vez con todos los mensajes. Escribe un buen mensaje, guarda y cierra. Listo.",

    "rescue.committed-a-secret.phrase": "hice commit de una contraseña o una clave de API",
    "rescue.committed-a-secret.summary":
        "Primero revoca el secreto, luego sácalo de tu historial. Lo que eso requiere depende de si ya lo subiste.",
    "rescue.committed-a-secret.why":
        "Borrar el archivo en un commit nuevo no basta: todos los commits anteriores lo siguen conteniendo. Por eso la solución reescribe o bien el último commit (antes de subirlo) o bien todos los commits (después de subirlo). Pero reescribir el historial no puede retirar lo que ya fue público: clones, forks y bots que escanean los commits nuevos en busca de claves pueden tenerlo ya. Revocar la clave es la solución de verdad; la limpieza del historial solo evita que se siga propagando.",
    "rescue.committed-a-secret.warning":
        "Primero revoca la clave o cambia la contraseña. Una vez subida, considérala pública, incluso después de limpiar el historial.",
    "rescue.committed-a-secret.terms":
        "contraseña, clave api, api key, token, secreto, credenciales, archivo .env, se filtró, filtrar, borrar del historial, subí una contraseña",
    "rescue.committed-a-secret.local.1":
        "Revoca o renueva el secreto de todos modos si existe la mínima posibilidad de que haya salido de tu máquina.",
    "rescue.committed-a-secret.local.2": "Saca el archivo de Git, pero lo deja en tu disco.",
    "rescue.committed-a-secret.local.3":
        "Añade el archivo a `.gitignore` en una línea propia, para que Git lo ignore a partir de ahora.",
    "rescue.committed-a-secret.local.4": "Prepara la nueva regla de `.gitignore`.",
    "rescue.committed-a-secret.local.5":
        "Reescribe el último commit sin el archivo. Esto solo basta si el archivo entró con ese commit: `git log --oneline -- .env` debería mostrar exactamente un commit, el mismo que muestra `git log --oneline -1`.",
    "rescue.committed-a-secret.pushed.1":
        "Revoca la clave y crea una nueva, ahora mismo. Hay bots que escanean los repositorios públicos en busca de claves en cuestión de minutos.",
    "rescue.committed-a-secret.pushed.2":
        "filter-repo solo funciona en un clon nuevo, así que haz uno. Tu carpeta actual queda intacta como copia de seguridad.",
    "rescue.committed-a-secret.pushed.3": "A partir de aquí, trabaja en el clon nuevo.",
    "rescue.committed-a-secret.pushed.4":
        "Elimina el archivo de todos los commits. `git filter-repo` es una herramienta aparte (`pip install git-filter-repo`). Elimina el remoto `origin` a propósito.",
    "rescue.committed-a-secret.pushed.5": "Vuelve a conectar el remoto.",
    "rescue.committed-a-secret.pushed.6":
        "Sobrescribe todas las ramas del remoto con el historial limpio. En las ramas protegidas, un administrador tiene que permitirlo.",
    "rescue.committed-a-secret.pushed.7": "Lo mismo con las etiquetas.",
    "rescue.committed-a-secret.pushed.8":
        "Todo el equipo tiene que volver a clonar, o un clon antiguo traerá el archivo de vuelta. Copia tu `.env` al clon nuevo y añádelo a `.gitignore`.",

    "rescue.committed-ignored-file.phrase": "hice commit de un archivo que debería haberse ignorado",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, archivos de compilación o logs acabaron en Git. Deja de rastrearlos sin borrarlos de tu disco.",
    "rescue.committed-ignored-file.why":
        "`.gitignore` solo impide que Git empiece a rastrear archivos nuevos. Un archivo que Git ya rastrea sigue rastreado, haya regla para ignorarlo o no. `git rm --cached` lo quita de Git pero no de tu disco, y la regla de `.gitignore` lo mantiene fuera a partir de entonces. Los commits anteriores lo siguen conteniendo, lo cual no importa con archivos de compilación. Con secretos sí importa: consulta la guía sobre contraseñas en commits.",
    "rescue.committed-ignored-file.terms":
        "node_modules, carpeta build, dist, gitignore no funciona, gitignore no ignora, dejar de rastrear, untrack, archivos grandes, quitar del repo sin borrar",
    "rescue.committed-ignored-file.default.1": "Añade la carpeta a `.gitignore` en una línea propia.",
    "rescue.committed-ignored-file.default.2": "Deja de rastrearla. Los archivos se quedan en tu disco.",
    "rescue.committed-ignored-file.default.3":
        "Prepara la nueva regla de `.gitignore`, o no formará parte de la solución.",
    "rescue.committed-ignored-file.default.4":
        "Haz commit de la eliminación. Ojo: cuando tus compañeros hagan pull de esto, Git también borrará la carpeta en sus máquinas, así que tendrán que ejecutar `npm install` otra vez.",

    // ── Undo and recover ───────────────────────────────────────────────────
    "rescue.undo-last-commit.phrase": "quiero deshacer mi último commit pero conservar los cambios",
    "rescue.undo-last-commit.summary":
        "Retira el último commit y conserva todos sus cambios, listos para retocarlos y volver a hacer commit.",
    "rescue.undo-last-commit.why":
        "`reset --soft` solo mueve la rama un commit hacia atrás. Tus archivos y el área de preparación quedan exactamente como estaban, así que los cambios de ese commit simplemente vuelven a estar preparados. Una vez subido un commit, mover la rama hacia atrás les quitaría el suelo bajo los pies a todos los que ya lo tienen. En su lugar, `revert` añade un commit nuevo que lo deshace, y `cherry-pick --no-commit` trae los cambios de vuelta a tu directorio de trabajo para que sigas con ellos.",
    "rescue.undo-last-commit.terms":
        "deshacer commit, deshacer último commit, quitar commit, retirar commit, uncommit, descommitear, conservar cambios, mantener cambios, reset soft",
    "rescue.undo-last-commit.local.1":
        "El commit desaparece de la rama y todos sus cambios vuelven a estar preparados. Edita y haz commit cuando quieras.",
    "rescue.undo-last-commit.pushed.1":
        "Añade un commit que deshace el último, sin reescribir nada de lo que tu equipo ya tiene.",
    "rescue.undo-last-commit.pushed.2": "Sube la reversión.",
    "rescue.undo-last-commit.pushed.3":
        "Usa el hash del commit que revertiste: sus cambios vuelven como trabajo preparado, para que puedas seguir.",

    "rescue.throw-away-last-commit.phrase": "quiero descartar mi último commit por completo",
    "rescue.throw-away-last-commit.summary":
        "Borra el último commit y sus cambios, o deshazlo con un commit nuevo si ya lo subiste.",
    "rescue.throw-away-last-commit.why":
        "`reset --hard` mueve la rama hacia atrás y restablece todos los archivos rastreados para que coincidan. El commit no se destruye de inmediato: `git reflog` todavía puede encontrarlo durante un tiempo, por si cambias de opinión. Las ediciones sin confirmar en archivos rastreados son otra historia: esas se pierden para siempre. Los archivos sin rastrear no se tocan. Después de un push, `revert` es el camino seguro: el commit se queda en el historial y un commit nuevo lo anula.",
    "rescue.throw-away-last-commit.terms":
        "borrar commit, eliminar commit, descartar commit, tirar commit, quitar commit, drop commit, reset hard, deshacer commit y cambios",
    "rescue.throw-away-last-commit.local.1":
        "Borra el último commit y restablece todos los archivos rastreados. El commit sigue localizable en `git reflog` durante un tiempo; los cambios sin confirmar, no.",
    "rescue.throw-away-last-commit.pushed.1": "Añade un commit que deshace el último. El historial queda intacto.",
    "rescue.throw-away-last-commit.pushed.2": "Sube la reversión.",

    "rescue.undo-pushed-commit.phrase": "subí un commit que lo rompió todo",
    "rescue.undo-pushed-commit.summary":
        "Deshaz un commit ya subido de forma segura con `git revert`, sin reescribir el historial que tu equipo ya descargó.",
    "rescue.undo-pushed-commit.why":
        "`revert` no borra nada. Crea un commit nuevo que hace exactamente lo contrario del malo, así que todos pueden simplemente hacer pull. Por eso es la forma correcta de deshacer cualquier cosa que ya esté compartida. Puedes revertir cualquier commit, no solo el último. Y si más adelante vuelves a necesitar el cambio, revierte la reversión.",
    "rescue.undo-pushed-commit.terms":
        "rompí producción, se rompió todo, rollback, deshacer push, revertir commit, revert, mal deploy, despliegue roto, volver atrás",
    "rescue.undo-pushed-commit.default.1": "Busca el commit que rompió las cosas y copia su hash.",
    "rescue.undo-pushed-commit.default.2":
        "Crea un commit nuevo que deshace exactamente ese. Si hay un conflicto: arregla el archivo, añádelo con `git add` y luego ejecuta `git revert --continue`. Para un commit de fusión, añade `-m 1`.",
    "rescue.undo-pushed-commit.default.3": "Publica la corrección. Un push normal, sin forzar nada.",

    "rescue.lost-commits-after-reset.phrase": "perdí commits después de git reset --hard",
    "rescue.lost-commits-after-reset.summary":
        "No han desaparecido. El reflog recuerda cada lugar por el que ha pasado HEAD, así que puedes volver ahí directamente.",
    "rescue.lost-commits-after-reset.why":
        "Un commit solo se borra de verdad cuando ya nada apunta a él y Git hace limpieza, lo que tarda semanas. Hasta entonces, el reflog, el diario en el que Git anota por dónde ha pasado HEAD, lo sigue listando. Busca el momento anterior al reset y vuelve a poner tu rama ahí. Justo después del reset equivocado, `git reset --hard ORIG_HEAD` también te lleva ahí. Los cambios sin confirmar que `reset --hard` descartó nunca llegaron a un commit, así que el reflog no puede recuperarlos.",
    "rescue.lost-commits-after-reset.terms":
        "commits perdidos, recuperar commits, deshacer reset, desaparecieron mis commits, se borraron los commits, reset hard por error, reflog, ORIG_HEAD",
    "rescue.lost-commits-after-reset.default.1":
        "Lista cada lugar por el que ha pasado HEAD, del más reciente al más antiguo. Busca la línea justo debajo de «reset: moving to HEAD~2» y copia su hash.",
    "rescue.lost-commits-after-reset.default.2":
        "Vuelve a poner tu rama ahí. Si no has hecho nada desde el reset, puedes usar `HEAD@{1}` en lugar del hash.",

    "rescue.deleted-a-branch.phrase": "borré una rama que todavía necesitaba",
    "rescue.deleted-a-branch.summary":
        "Borrar una rama solo borra el nombre. Vuelve a ponerlo en su último commit y todo estará ahí otra vez.",
    "rescue.deleted-a-branch.why":
        "Una rama no es más que un nombre para un commit. `git branch -D` quita el nombre, pero los commits se quedan en el repositorio durante semanas. Git incluso mostró el hash del último commit al borrar la rama. Si ya se perdió de vista en la terminal, el reflog lo tiene. Y si la rama se había subido antes, `git switch feature/login` simplemente la vuelve a crear desde el remoto.",
    "rescue.deleted-a-branch.terms":
        "rama borrada, rama eliminada, borré una rama, recuperar rama, restaurar rama, deshacer borrado, branch -D, not fully merged",
    "rescue.deleted-a-branch.default.1":
        "Solo hace falta si el hash ya se perdió de vista. El último commit de la rama está en la línea justo debajo de «checkout: moving from feature/login to …», no en esa misma línea.",
    "rescue.deleted-a-branch.default.2":
        "Vuelve a crear la rama en ese commit, con el hash que mostró Git al borrar la rama.",

    "rescue.discard-local-changes.phrase": "quiero descartar mis cambios en un archivo",
    "rescue.discard-local-changes.summary":
        "Devuelve un archivo (o todos) al estado de tu último commit y empieza de cero.",
    "rescue.discard-local-changes.why":
        "`git restore` vuelve a copiar el archivo desde el área de preparación, que coincide con tu último commit salvo que hayas preparado algo. ¿Ya preparaste el cambio? `git restore --staged --worktree index.html` vuelve del todo al último commit. `git restore .` hace esto con todos los archivos rastreados. Nada de esto toca los archivos nuevos sin rastrear: `git clean -nd` los lista y `git clean -fd` los borra.",
    "rescue.discard-local-changes.terms":
        "descartar cambios, deshacer cambios, borrar cambios, tirar cambios, revertir archivo, restaurar archivo, empezar de cero, restore, checkout de un archivo",
    "rescue.discard-local-changes.default.1":
        "Descarta tus ediciones no preparadas de este archivo. No hay forma de deshacer ediciones que nunca entraron en un commit.",

    "rescue.staged-wrong-file.phrase": "añadí un archivo al área de preparación sin querer",
    "rescue.staged-wrong-file.summary": "Saca un archivo del próximo commit sin tocar su contenido.",
    "rescue.staged-wrong-file.why":
        "Preparar un archivo solo lo pone en la lista del próximo commit. `restore --staged` lo vuelve a quitar de esa lista y deja tus ediciones en paz. En un repositorio recién creado sin ningún commit, usa `git rm --cached secrets.txt` en su lugar, porque todavía no hay un último commit desde el que restaurar.",
    "rescue.staged-wrong-file.terms":
        "unstage, quitar del stage, sacar del área de preparación, deshacer git add, git add por error, staging, index, despreparar",
    "rescue.staged-wrong-file.default.1":
        "Saca el archivo del área de preparación. Tus cambios en él se quedan exactamente como están.",

    "rescue.deleted-a-file.phrase": "borré un archivo sin querer",
    "rescue.deleted-a-file.summary":
        "Recupera un archivo borrado desde Git, tanto si lo borraste hace un minuto como en un commit de la semana pasada.",
    "rescue.deleted-a-file.why":
        "Siempre que un archivo haya estado en un commit alguna vez, Git conserva todas sus versiones confirmadas. Si el borrado todavía no está confirmado, restáuralo desde tu último commit. Si lo está, busca el commit que lo borró y toma la versión justo anterior: `~1` significa un commit antes. Un archivo que nunca estuvo en un commit nunca estuvo en Git, así que Git no puede recuperarlo.",
    "rescue.deleted-a-file.terms":
        "archivo borrado, archivo eliminado, recuperar archivo, restaurar archivo, eliminé un archivo, borré por error, rm sin querer, deshacer rm",
    "rescue.deleted-a-file.uncommitted.label": "Borrado sin confirmar",
    "rescue.deleted-a-file.uncommitted.1":
        "Recupera el archivo desde tu último commit, tanto si lo borraste con `rm` como con `git rm`.",
    "rescue.deleted-a-file.committed.label": "Borrado ya confirmado",
    "rescue.deleted-a-file.committed.1":
        "La línea más reciente es el commit que borró el archivo. Mantén el `--`: el archivo ya no existe, así que Git necesita saber que es una ruta.",
    "rescue.deleted-a-file.committed.2": "Restaura el archivo tal como estaba un commit antes del borrado.",
    "rescue.deleted-a-file.committed.3": "Vuelve a prepararlo.",
    "rescue.deleted-a-file.committed.4": "Y haz commit para devolverlo al historial.",

    "rescue.merged-wrong-branch.phrase": "hice merge de la rama equivocada",
    "rescue.merged-wrong-branch.summary": "Deshaz un merge que no querías hacer, antes o después de subirlo.",
    "rescue.merged-wrong-branch.why":
        "Antes de un merge, Git guarda dónde estaba tu rama como `ORIG_HEAD`, así que hacer reset a ese punto deshace el merge de una vez. Hazlo enseguida: el siguiente reset, rebase o pull sobrescribe `ORIG_HEAD`. Si ya lo subiste, revierte el commit de fusión en su lugar. Eso sí: después Git considera la rama como ya fusionada, así que si más adelante quieres incorporarla de verdad, primero revierte la reversión.",
    "rescue.merged-wrong-branch.terms":
        "deshacer merge, deshacer fusión, merge equivocado, merge por error, fusión incorrecta, revertir merge, commit de merge, mergeé la rama equivocada",
    "rescue.merged-wrong-branch.local.1":
        "Devuelve tu rama a donde estaba antes del merge. También descarta los cambios sin confirmar en archivos rastreados.",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` es el commit de fusión. `-m 1` indica qué lado conservar: la rama en la que hiciste el merge.",
    "rescue.merged-wrong-branch.pushed.2": "Sube la reversión.",

    // ── Conflicts ──────────────────────────────────────────────────────────
    "rescue.merge-conflict.phrase": "tengo un conflicto de merge",
    "rescue.merge-conflict.summary":
        "Las dos ramas cambiaron las mismas líneas y Git quiere que decidas tú. Resuélvelo en cuatro pasos o da marcha atrás.",
    "rescue.merge-conflict.why":
        "Git fusiona por sí solo todo lo que puede. Solo donde los dos lados cambiaron las mismas líneas se detiene y escribe ambas versiones en el archivo, entre `<<<<<<<`, `=======` y `>>>>>>>`. Tú eliges qué se queda, `git add` le dice a Git que el archivo está resuelto, y el commit completa el merge. Mientras tanto no se pierde nada, y `git merge --abort` te devuelve al principio en cualquier momento.",
    "rescue.merge-conflict.terms":
        "conflicto, marcadores de conflicto, resolver conflicto, conflicto al fusionar, falló el merge, merge fallido, abortar merge, cancelar merge, both modified",
    "rescue.merge-conflict.resolve.label": "Resolverlo",
    "rescue.merge-conflict.resolve.1": "Lista los archivos con conflictos bajo «both modified».",
    "rescue.merge-conflict.resolve.2":
        "Abre cada uno de esos archivos. Entre `<<<<<<<` y `>>>>>>>` ves las dos versiones: conserva lo que debe quedarse y borra las tres líneas de marcadores.",
    "rescue.merge-conflict.resolve.3": "Marca el archivo como resuelto. Repite con cada archivo en conflicto.",
    "rescue.merge-conflict.resolve.4": "Completa el merge con el mensaje que Git ya preparó, sin abrir ningún editor.",
    "rescue.merge-conflict.abort.label": "Sácame de aquí",
    "rescue.merge-conflict.abort.1":
        "Cancela el merge y deja todo como estaba. Tus demás cambios sin confirmar se conservan.",

    "rescue.rebase-conflict.phrase": "tengo un rebase atascado por conflictos",
    "rescue.rebase-conflict.summary":
        "Un rebase se detuvo a medias por un conflicto. Termínalo o vuelve a como estaba todo.",
    "rescue.rebase-conflict.why":
        "Un rebase vuelve a aplicar tus commits uno a uno encima de otra rama, y se detiene en cada uno que tenga conflictos. Por eso puede que tengas que resolver, hacer add y continuar más de una vez. Cuidado: durante un rebase los lados están invertidos respecto a un merge. `HEAD` es la rama sobre la que haces el rebase, y tu propio cambio es el otro lado. `git rebase --abort` está siempre disponible hasta que se aplica el último commit.",
    "rescue.rebase-conflict.terms":
        "rebase atascado, conflicto en rebase, continuar rebase, abortar rebase, cancelar rebase, salir del rebase, could not apply, rebase interactivo con conflictos",
    "rescue.rebase-conflict.resolve.label": "Resolverlo",
    "rescue.rebase-conflict.resolve.1":
        "Arregla los archivos en conflicto. Cuidado: en un rebase, el lado `HEAD` es la rama sobre la que haces el rebase, y tu commit es el otro.",
    "rescue.rebase-conflict.resolve.2": "Marca el archivo como resuelto.",
    "rescue.rebase-conflict.resolve.3":
        "Sigue con los commits restantes. Si se abre el editor para el mensaje, guarda y cierra. Repite con cada commit que tenga conflictos.",
    "rescue.rebase-conflict.abort.label": "Sácame de aquí",
    "rescue.rebase-conflict.abort.1": "Tu rama vuelve exactamente a donde estaba antes del rebase.",

    "rescue.local-changes-would-be-overwritten.phrase": "no puedo cambiar de rama por mis cambios locales",
    "rescue.local-changes-would-be-overwritten.summary":
        "Git no cambia de rama si con ello perderías trabajo sin confirmar. Apártalo, cambia de rama y recupéralo más tarde.",
    "rescue.local-changes-would-be-overwritten.why":
        "Cambiar de rama reescribe tus archivos, y Git se niega a hacerlo cuando destruiría ediciones que no existen en ningún otro sitio. `git stash` guarda esas ediciones aparte y deja limpio el directorio de trabajo. Un `git stash` a secas solo se lleva los archivos rastreados: si Git se queja de archivos sin rastrear, usa `git stash -u`. Al hacer pop en otra rama puede haber conflictos; en ese caso Git conserva el stash, así que no se pierde nada.",
    "rescue.local-changes-would-be-overwritten.terms":
        "would be overwritten, se sobrescribirían, no puedo cambiar de rama, cambios sin confirmar, guardar cambios temporalmente, aparcar cambios, stash, error al hacer checkout, switch falla",
    "rescue.local-changes-would-be-overwritten.default.1":
        "Guarda aparte tus cambios sin confirmar. El directorio de trabajo ya está limpio.",
    "rescue.local-changes-would-be-overwritten.default.2": "Ahora el cambio de rama funciona.",
    "rescue.local-changes-would-be-overwritten.default.3": "Más tarde, de vuelta en tu propia rama…",
    "rescue.local-changes-would-be-overwritten.default.4": "…recupera los cambios que guardaste aparte.",

    // ── Branches and HEAD ──────────────────────────────────────────────────
    "rescue.detached-head.phrase": "estoy en estado «detached HEAD»",
    "rescue.detached-head.summary":
        "HEAD apunta a un commit en lugar de a una rama. Guarda lo que hiciste en una rama nueva, o simplemente vuelve.",
    "rescue.detached-head.why":
        "Normalmente HEAD apunta a una rama, y cada commit nuevo hace avanzar esa rama. Después de hacer checkout de un commit directamente, HEAD apunta al propio commit: no estás en ninguna rama. Puedes mirar e incluso hacer commits, pero nada retiene esos commits cuando te vas. Crear una rama les da un nombre que sí los retiene.",
    "rescue.detached-head.terms":
        "detached head, head desacoplado, head separado, no estoy en ninguna rama, sin rama, checkout de un commit, HEAD detached at, head suelto",
    "rescue.detached-head.keep.label": "Conservar lo que hice",
    "rescue.detached-head.keep.1":
        "Crea una rama justo donde estás. Todo lo que confirmaste con HEAD desacoplado ya está a salvo en ella.",
    "rescue.detached-head.leave.label": "Volver sin más",
    "rescue.detached-head.leave.1":
        "De vuelta en main. Git te avisa de los commits que dejas atrás y muestra su hash, así que todavía podrías salvarlos con `git branch <name> <hash>`.",

    "rescue.branch-behind-main.phrase": "necesito lo último de main en mi rama de funcionalidad",
    "rescue.branch-behind-main.summary":
        "main avanzó mientras trabajabas. Trae sus commits nuevos a tu rama con un rebase o un merge.",
    "rescue.branch-behind-main.why":
        "Con cualquiera de las dos formas, tu rama acaba conteniendo todo lo de main. Un rebase vuelve a aplicar tus commits encima del main más reciente, lo que da un historial lineal pero crea commits nuevos, así que una rama que ya subiste necesita un push forzado. Un merge añade un commit de fusión y no reescribe nada, lo que lo convierte en la opción segura cuando otros trabajan en la misma rama.",
    "rescue.branch-behind-main.terms":
        "actualizar rama, sincronizar con main, rama desactualizada, por detrás de main, traer cambios de main, rebase sobre main, merge de main en mi rama, behind main, out of date",
    "rescue.branch-behind-main.rebase.label": "Rebase",
    "rescue.branch-behind-main.rebase.1": "Asegúrate de estar en tu rama de funcionalidad.",
    "rescue.branch-behind-main.rebase.2": "Descarga los commits más recientes del remoto sin cambiar tus archivos.",
    "rescue.branch-behind-main.rebase.3":
        "Vuelve a aplicar tus commits encima del main más reciente. ¿Conflictos? Consulta la guía sobre conflictos en un rebase.",
    "rescue.branch-behind-main.rebase.4":
        "Solo si ya habías subido la rama. Aquí ignora la sugerencia de Git de hacer pull: volvería a mezclar las copias antiguas. `--force-if-includes` se detiene igualmente si alguien de tu equipo ha subido algo a la rama mientras tanto.",
    "rescue.branch-behind-main.merge.label": "Merge",
    "rescue.branch-behind-main.merge.1": "Asegúrate de estar en tu rama de funcionalidad.",
    "rescue.branch-behind-main.merge.2": "Descarga los commits más recientes del remoto sin cambiar tus archivos.",
    "rescue.branch-behind-main.merge.3":
        "Fusiona los commits nuevos de main en tu rama con un solo commit de fusión. Seguro en ramas compartidas.",

    "rescue.wrong-branch-name.phrase": "le puse un nombre equivocado a mi rama",
    "rescue.wrong-branch-name.summary": "Renombra una rama en local, y también en el remoto si ya la subiste.",
    "rescue.wrong-branch-name.why":
        "Renombrar solo cambia el nombre: los commits y el historial siguen igual. En el remoto no se puede renombrar, así que subes el nombre nuevo y borras el antiguo. El `-u` importa: después de renombrarla, la rama sigue vinculada al nombre antiguo del remoto, y un `git push` a secas se negaría hasta que la apuntes al nuevo.",
    "rescue.wrong-branch-name.terms":
        "renombrar rama, cambiar nombre de rama, nombre de rama mal escrito, error en el nombre de la rama, typo en la rama, branch -m, mover rama",
    "rescue.wrong-branch-name.local.1":
        "Renombra la rama en la que estás. Para otra rama: `git branch -m old-name new-name`.",
    "rescue.wrong-branch-name.pushed.1": "Primero renómbrala en local.",
    "rescue.wrong-branch-name.pushed.2":
        "Sube el nombre nuevo y lo convierte en el upstream, para que un `git push` a secas vuelva a funcionar.",
    "rescue.wrong-branch-name.pushed.3":
        "Borra el nombre antiguo en el remoto. En GitHub esto cierra los pull requests abiertos desde esa rama, así que, si tienes un PR abierto, mejor renombra la rama desde GitHub.",

    "rescue.tagged-wrong-commit.phrase": "etiqueté el commit equivocado",
    "rescue.tagged-wrong-commit.summary": "Mueve una etiqueta al commit correcto, en local y en el remoto.",
    "rescue.tagged-wrong-commit.why":
        'Las etiquetas están pensadas para quedarse quietas, así que Git no mueve ninguna sin avisar. La borras y la vuelves a crear. ¿La etiqueta antigua era anotada, con un mensaje? Vuelve a crearla con `git tag -a v1.0 a1b2c3d -m "Release 1.0"`. Los compañeros que ya descargaron la etiqueta antigua la conservan hasta que ejecuten `git fetch --tags --force`.',
    "rescue.tagged-wrong-commit.terms":
        "mover etiqueta, mover tag, etiqueta equivocada, tag equivocado, retag, tag de release, borrar tag, la etiqueta ya existe, tag already exists",
    "rescue.tagged-wrong-commit.local.1": "Borra la etiqueta. Git muestra a qué commit apuntaba.",
    "rescue.tagged-wrong-commit.local.2": "Vuelve a crear la etiqueta, en el commit correcto.",
    "rescue.tagged-wrong-commit.pushed.1": "Borra la etiqueta en local.",
    "rescue.tagged-wrong-commit.pushed.2": "Vuelve a crearla en el commit correcto.",
    "rescue.tagged-wrong-commit.pushed.3": "Borra la etiqueta antigua en el remoto.",
    "rescue.tagged-wrong-commit.pushed.4": "Sube la etiqueta corregida.",

    // ── Push and pull ──────────────────────────────────────────────────────
    "rescue.push-rejected.phrase": "me rechazaron el push",
    "rescue.push-rejected.summary":
        "Alguien subió antes que tú. Pon tus commits encima de los suyos y vuelve a subir, sin forzar.",
    "rescue.push-rejected.why":
        "Git solo acepta un push que parta de lo que el remoto ya tiene. A tu rama le faltan los commits nuevos de un compañero, así que tu push los borraría, y Git dice que no. `pull --rebase` descarga sus commits y vuelve a aplicar los tuyos encima, y después tu push es un simple paso adelante. ¿Tienes cambios sin confirmar? Añade `--autostash`.",
    "rescue.push-rejected.warning":
        "¿El mensaje dice non-fast-forward justo después de hacer amend o rebase de commits que ya habías subido? Entonces hacer pull desharía tu reescritura. En su lugar, usa `git push --force-with-lease` en tu propia rama.",
    "rescue.push-rejected.terms":
        "push rechazado, no puedo hacer push, no me deja subir, error al subir, failed to push, rejected, el remoto tiene cambios, por detrás del remoto, fetch first",
    "rescue.push-rejected.default.1":
        "Descarga los commits de tus compañeros y pone los tuyos encima. ¿Conflictos? Resuélvelos como en un rebase.",
    "rescue.push-rejected.default.2": "Ahora sí funciona.",

    "rescue.no-upstream-branch.phrase": "no puedo hacer push: «has no upstream branch»",
    "rescue.no-upstream-branch.summary":
        "Tu rama nueva todavía no existe en el remoto. Un push con -u la crea y vincula las dos.",
    "rescue.no-upstream-branch.why":
        "Una rama local nueva no tiene pareja en el remoto, así que un `git push` a secas no sabe adónde ir. `-u` (abreviatura de `--set-upstream`) sube la rama y recuerda el vínculo, y a partir de ahí push y pull funcionan sin argumentos. Desde Git 2.37 puedes hacer que esto sea automático: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms":
        "sin upstream, no upstream, configurar upstream, set upstream, primer push, subir rama nueva, rama de seguimiento, tracking, push -u",
    "rescue.no-upstream-branch.default.1":
        "Sube la rama y convierte `origin/feature/login` en su upstream. A partir de ahora, `git push` y `git pull` a secas simplemente funcionan.",

    "rescue.pull-divergent-branches.phrase": "no puedo hacer pull: «You have divergent branches»",
    "rescue.pull-divergent-branches.summary":
        "Hay commits nuevos tanto en tu rama como en el remoto, y Git quiere saber cómo combinarlos. Elige una vez y el mensaje desaparece.",
    "rescue.pull-divergent-branches.why":
        "Cuando los dos lados han avanzado, un pull puede fusionarlos o volver a aplicar tus commits encima. Las versiones recientes de Git ya no eligen por su cuenta sin avisar, sino que te preguntan. Hacer rebase mantiene el historial en línea recta; hacer merge conserva cada commit exactamente como era. Las dos opciones están bien: lo importante es elegir conscientemente.",
    "rescue.pull-divergent-branches.terms":
        "ramas divergentes, divergent branches, reconcile, cómo reconciliar, pull rebase, pull merge, fast-forward only, ff-only, no puedo hacer pull",
    "rescue.pull-divergent-branches.default.1":
        "Vuelve a aplicar tus commits locales encima de los remotos: historial lineal, sin commit de fusión.",
    "rescue.pull-divergent-branches.default.2":
        "Opcional: conviértelo en la opción predeterminada y no vuelvas a ver el mensaje. ¿Prefieres merges? Usa `false` en lugar de `true`.",

    "rescue.unrelated-histories.phrase": "me sale «refusing to merge unrelated histories»",
    "rescue.unrelated-histories.summary":
        "Tu repositorio local y el remoto empezaron por separado, normalmente con un README creado en GitHub. Únelos una vez.",
    "rescue.unrelated-histories.why":
        "Los dos historiales no comparten ningún commit, así que Git se niega por defecto a fusionarlos, para protegerte de combinar por error dos proyectos sin relación. Cuando de verdad son el mismo proyecto, la opción permite el merge una vez. Si los dos lados tienen un archivo con el mismo nombre, como README.md, resuelve ese conflicto como cualquier otro.",
    "rescue.unrelated-histories.terms":
        "historiales no relacionados, unrelated histories, allow-unrelated-histories, repositorio nuevo, primer push, readme, repo creado en github, no me deja hacer merge",
    "rescue.unrelated-histories.default.1":
        "Fusiona el historial remoto, a menudo solo un README, con el tuyo. `--no-rebase` hace que sea un merge, sin importar cómo esté configurado pull.",
    "rescue.unrelated-histories.default.2": "Sube el historial combinado y vincula main con origin/main.",

    // ── Detective work ─────────────────────────────────────────────────────
    "rescue.find-breaking-commit.phrase": "no sé qué commit rompió la app",
    "rescue.find-breaking-commit.summary":
        "Deja que Git encuentre el commit culpable con una búsqueda binaria: unas pocas pruebas, incluso entre cientos de commits.",
    "rescue.find-breaking-commit.why":
        "bisect parte por la mitad el rango sospechoso con cada respuesta. Entre un commit bueno y uno malo separados por 100 commits, pruebas unas siete veces. Funciona con cualquier prueba que puedas hacer: abrir la app, ejecutar un script. `git bisect run npm test` incluso hace las pruebas por ti.",
    "rescue.find-breaking-commit.terms":
        "qué commit rompió, cuándo se rompió, dejó de funcionar, regresión, encontrar bug, buscar error, búsqueda binaria, bisect, primer commit malo",
    "rescue.find-breaking-commit.default.1": "Empieza la búsqueda.",
    "rescue.find-breaking-commit.default.2": "El commit actual está roto.",
    "rescue.find-breaking-commit.default.3":
        "Este todavía funcionaba. Git hace checkout de un commit a mitad de camino entre ambos.",
    "rescue.find-breaking-commit.default.4":
        "Prueba la app y responde `git bisect good` o `git bisect bad`. Repite hasta que Git te diga cuál es el primer commit malo.",
    "rescue.find-breaking-commit.default.5": "Termina la búsqueda y te devuelve a donde empezaste.",

    "rescue.who-changed-this-line.phrase": "necesito saber quién cambió esta línea y por qué",
    "rescue.who-changed-this-line.summary":
        "Encuentra el commit detrás de cualquier línea de código, con su autor, su fecha y el motivo por el que se escribió.",
    "rescue.who-changed-this-line.why":
        "blame marca cada línea con el commit que la tocó por última vez. El mensaje y el diff de ese commit suelen explicar el porqué. Para seguir una línea a través de todos sus cambios, no solo el último, usa `git log -L 10,20:index.html`. Y `-w` hace que blame se salte los commits que solo cambiaron espacios en blanco.",
    "rescue.who-changed-this-line.terms":
        "blame, git blame, quién escribió esto, quién cambió esto, autor de la línea, historial de una línea, culpable, annotate",
    "rescue.who-changed-this-line.default.1": "Muestra commit, autor y fecha de las líneas 10 a 20.",
    "rescue.who-changed-this-line.default.2":
        "Muestra el mensaje y el diff completo de ese commit. Quita el `^` inicial del hash si blame mostró uno.",
};

export default rescue;
