// El grafo de commits vivo: tarjeta de explicación, etiquetas del lienzo, menú de acciones y arrastrar y soltar.
// Las frases que explican un comando están en graphExplain.ts, las acciones en graphActions.ts.
const graph = {
    // Tarjeta de explicación
    "graph.panel.title": "¿Qué pasó?",
    "graph.panel.empty":
        "Ejecuta un comando o arrastra HEAD o el nombre de una rama sobre un commit. El grafo muestra qué cambió y por qué.",
    "graph.panel.beforeNote": "Así era tu repositorio antes de {command}.",
    "graph.panel.before": "Antes",
    "graph.panel.after": "Después",
    "graph.panel.viewLabel": "Mostrar el grafo antes o después del comando",
    "graph.panel.replay": "Reproducir el cambio otra vez",
    "graph.panel.changes": "Qué cambió",
    "graph.panel.moreChanges": "Mostrar todos los cambios",
    "graph.panel.toggle": "Modo explicación",

    // Chips de cambios
    "graph.chip.copyOf": "copia de",
    "graph.chip.unreachable": "inalcanzable",
    "graph.chip.staged": "preparado",
    "graph.chip.unstaged": "sin preparar",
    "graph.chip.worktree": "modificado",
    "graph.chip.created": "nuevo",
    "graph.chip.stash": "stash",
    "graph.chip.conflict": "conflicto",

    // Lienzo (nombres para lectores de pantalla)
    "graph.canvas.label": "Grafo de commits",
    "graph.canvas.commit": "Commit {label}, {sha}: {message}",
    "graph.canvas.ghostCommit": "Commit inalcanzable {label}, {sha}: {message}",
    "graph.canvas.headOn": "HEAD, en la rama {branch}",
    "graph.canvas.headAt": "HEAD, desacoplado en {commit}",
    "graph.canvas.branch": "Rama {name}, en {commit}",
    "graph.canvas.tag": "Etiqueta {name}, en {commit}",
    "graph.canvas.remote": "Rama remota {name}, en {commit}",
    "graph.canvas.wasHere": "{name} estaba aquí antes",
    "graph.canvas.copyOf": "copia de {label}",
    "graph.canvas.new": "nuevo",

    // El nodo del directorio de trabajo sobre HEAD: el próximo commit en cuanto haya algo preparado
    "graph.draft.title": "Próximo commit",
    "graph.draft.detail.one": "1 archivo preparado",
    "graph.draft.detail.other": "{count} archivos preparados",
    "graph.work.title": "Directorio de trabajo",
    "graph.work.detail.one": "1 archivo modificado, aún sin preparar",
    "graph.work.detail.other": "{count} archivos modificados, aún sin preparar",
    "graph.work.detailNew.one": "1 archivo nuevo, aún sin preparar",
    "graph.work.detailNew.other": "{count} archivos nuevos, aún sin preparar",
    "graph.work.alsoChanged.one": "+1 modificado más",
    "graph.work.alsoChanged.other": "+{count} modificados más",
    "graph.work.conflicted.one": "1 archivo con conflicto",
    "graph.work.conflicted.other": "{count} archivos con conflictos",
    "graph.work.state.staged": "preparado",
    "graph.work.state.changed": "modificado",
    "graph.work.state.new": "nuevo",
    "graph.work.state.conflict": "conflicto",

    // Lo que ofrecen el directorio de trabajo, HEAD y el grafo vacío (workActions.ts)
    "graph.work.init.label": "Crea un repositorio aquí",
    "graph.work.init.hint":
        "Convierte esta carpeta en un repositorio Git. Su historial empieza vacío, esperando el primer commit.",
    "graph.work.clone.label": "Clona el repositorio",
    "graph.work.clone.hint": "Copia todo el proyecto con su historial en una carpeta nueva, {name}.",
    "graph.work.cd.label": "Entra en {name}",
    "graph.work.cd.hint": "Los comandos de Git funcionan dentro de un repositorio: entra en la carpeta que clonaste.",
    "graph.work.status.label": "Comprueba el estado",
    "graph.work.status.hint":
        "Muestra tu rama y qué archivos están preparados, modificados o son nuevos. No cambia nada.",
    "graph.work.log.label": "Mira el historial",
    "graph.work.log.hint": "Lista los commits a los que llega HEAD, del más reciente al más antiguo, uno por línea.",
    "graph.work.touch.label": "Crea un archivo nuevo",
    "graph.work.touch.hint":
        "Aparece un archivo vacío en tu directorio de trabajo. Git lo considera sin seguimiento hasta que lo prepares.",
    "graph.work.add.label": "Prepara {file}",
    "graph.work.add.hint": "Pone {file}, tal como está ahora, en el área de preparación: entrará en el próximo commit.",
    "graph.work.addAll.label": "Prepara todos los cambios",
    "graph.work.addAll.hint": "Pone los {count} archivos modificados en el área de preparación de una vez.",
    "graph.work.commit.label": "Haz commit de los cambios preparados",
    "graph.work.commit.hint":
        "Abre el editor del mensaje y luego guarda un nuevo commit en {branch}. La rama avanza hasta él.",
    "graph.work.commit.hintFirst":
        "Abre el editor del mensaje y luego guarda tu primer commit. La rama {branch} empieza ahí.",
    "graph.work.commit.hintDetached":
        "Abre el editor del mensaje y luego guarda un nuevo commit después de HEAD. Ninguna rama avanza: HEAD está desacoplado.",
    "graph.work.diff.label": "Mira qué cambió",
    "graph.work.diff.hint": "Lista, línea por línea, los cambios que aún no están preparados.",
    "graph.work.diffStaged.label": "Mira qué está preparado",
    "graph.work.diffStaged.hint": "Muestra los cambios que contendrá el próximo commit.",
    "graph.work.unstage.label": "Quita {file} del área de preparación",
    "graph.work.unstage.hint": "Saca {file} del próximo commit. Tus cambios se quedan en el archivo.",
    "graph.work.discard.label": "Descarta los cambios en {file}",
    "graph.work.discard.hint":
        "Recupera la última versión guardada de {file}. Los cambios sin preparar se pierden para siempre.",
    "graph.start.title": "Prueba desde aquí",

    // Menú de acciones
    "graph.menu.close": "Cerrar",
    "graph.menu.empty": "Ahora mismo no hay nada que hacer aquí.",
    "graph.menu.confirm": "Presiona de nuevo para ejecutarlo",
    "graph.menu.danger": "Cambia el historial",
    "graph.menu.run": "Ejecutar",
    "graph.menu.branchName": "nombre de la rama",
    "graph.menu.tagName": "nombre de la etiqueta",
    "graph.menu.branchNamePlaceholder": "p. ej. feature-login",
    "graph.menu.tagNamePlaceholder": "p. ej. v1.0",
    "graph.menu.fileName": "nombre del archivo",
    "graph.menu.fileNamePlaceholder": "p. ej. notes.txt",
    "graph.menu.name.invalid": "Git no permite este nombre.",
    "graph.menu.name.taken": "Ese nombre ya existe.",
    "graph.menu.name.invalidFile": "Usa letras, números, puntos y guiones, y / para las carpetas.",
    "graph.menu.name.takenFile": "Ya existe un archivo con este nombre.",
    "graph.menu.locked":
        "Las acciones en el grafo están desactivadas en esta sesión. Escribe los comandos en la terminal.",
    "graph.menu.mergeCommit": "Fusión",
    "graph.menu.branchAt": "Apunta a {commit}.",
    "graph.menu.branchCurrent": "Apunta a {commit}. Estás en esta rama.",
    "graph.menu.headOn": "Estás en {branch}.",
    "graph.menu.headDetached": "Desacoplado en {commit}: ninguna rama se mueve al hacer commit.",
    "graph.menu.dropHint": "¿Qué debe pasar al soltarlo?",

    // Arrastrar y soltar
    "graph.drag.hint": "Suéltalo sobre un commit o una rama",
    "graph.drag.notHere": "Aquí no hay nada que hacer",
    "graph.drag.choices.one": "1 opción: suelta para elegir",
    "graph.drag.choices.other": "{count} opciones: suelta para elegir",

    // Alrededor del lienzo
    "graph.toolbar.commits.one": "1 commit",
    "graph.toolbar.commits.other": "{count} commits",
    "graph.hint":
        "Toca un commit, una etiqueta o tus cambios para ver opciones. Arrastra HEAD o una rama a un commit para moverlo allí.",
    "graph.hintLocked":
        "Toca un commit o una etiqueta para ver qué es. Las acciones en el grafo están desactivadas en esta sesión.",
    "graph.tabNews": "El grafo tiene un cambio nuevo que mostrar",
    "graph.emptyCommitHint": "Crea un archivo y prepáralo con git add: tu próximo commit aparecerá aquí.",
};

export default graph;
