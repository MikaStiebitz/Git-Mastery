/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain = {
    "graph.explain.failed": "{command} no se completó, así que no cambió nada. La terminal te dice por qué.",
    "graph.explain.init": "Creaste un repositorio vacío: HEAD ya apunta a {branch}, que nace con tu primer commit.",
    "graph.explain.clone.one":
        "Clonaste el repositorio con {count} commit: trabajas en {branch}, y {remote} recuerda en qué punto está el remoto.",
    "graph.explain.clone.other":
        "Clonaste el repositorio con todos sus {count} commits: trabajas en {branch}, y {remote} recuerda en qué punto está el remoto.",

    // Conflicts: Git stopped and waits for you.
    "graph.explain.conflict.merge.one":
        "Conflicto de fusión en {file}: Git pausó la fusión. Corrige el archivo, prepáralo y termina con {command}.",
    "graph.explain.conflict.merge.other":
        "Conflictos de fusión en {count} archivos: Git pausó la fusión. Corrígelos, prepáralos y termina con {command}.",
    "graph.explain.conflict.rebase.one":
        "El rebase se detuvo por un conflicto en {file}: corrige el archivo, prepáralo y continúa con {command}.",
    "graph.explain.conflict.rebase.other":
        "El rebase se detuvo por conflictos en {count} archivos: corrígelos, prepáralos y continúa con {command}.",
    "graph.explain.conflict.cherryPick.one":
        "El cherry-pick se detuvo por un conflicto en {file}: corrige el archivo, prepáralo y continúa con {command}.",
    "graph.explain.conflict.cherryPick.other":
        "El cherry-pick se detuvo por conflictos en {count} archivos: corrígelos, prepáralos y continúa con {command}.",
    "graph.explain.conflict.revert.one":
        "El revert se detuvo por un conflicto en {file}: corrige el archivo, prepáralo y continúa con {command}.",
    "graph.explain.conflict.revert.other":
        "El revert se detuvo por conflictos en {count} archivos: corrígelos, prepáralos y continúa con {command}.",
    "graph.explain.conflict.stash.one":
        "Conflicto en {file} al aplicar el stash: corrige el archivo y prepáralo. La entrada del stash se conservó, así que no se pierde nada.",
    "graph.explain.conflict.stash.other":
        "Conflictos en {count} archivos al aplicar el stash: corrígelos y prepáralos. La entrada del stash se conservó, así que no se pierde nada.",
    "graph.explain.conflict.one":
        "Conflicto en {file}: corrige el archivo y luego prepáralo para marcar el conflicto como resuelto.",
    "graph.explain.conflict.other":
        "Conflictos en {count} archivos: corrígelos y luego prepáralos para marcar los conflictos como resueltos.",

    // Operations that started or ended.
    "graph.explain.rebaseTodo":
        "Rebase interactivo iniciado: en la lista de tareas, elige pick, reword, edit, squash, fixup o drop para cada commit y luego guarda.",
    "graph.explain.abort.merge": "Fusión abortada: {branch} y tus archivos vuelven a estar como antes de la fusión.",
    "graph.explain.abort.rebase":
        "Rebase abortado: {branch} vuelve a estar en {commit}, como si el rebase nunca hubiera ocurrido.",
    "graph.explain.abort.cherryPick":
        "Cherry-pick abortado: {branch} vuelve a estar en {commit}, como si nunca lo hubieras empezado.",
    "graph.explain.abort.revert":
        "Revert abortado: {branch} vuelve a estar en {commit}, como si nunca lo hubieras empezado.",
    "graph.explain.abort.bisect": "Bisect terminado: HEAD vuelve a estar en {commit}, justo donde empezaste.",
    "graph.explain.abort.quit":
        "Git olvidó la operación sin terminar, pero dejó HEAD, tus ramas y tus archivos exactamente donde están.",
    "graph.explain.abort.skip":
        "Se omitió ese commit: Git dejó fuera sus cambios y terminó, y todo lo demás sigue igual.",
    "graph.explain.other.bisectStart":
        "Bisect iniciado: marca un commit bueno y uno malo, y Git hará checkout de los commits intermedios para que los pruebes.",

    // New commits.
    "graph.explain.initialCommit":
        "Tu primer commit {commit}: la rama {branch} ya existe y apunta a él, y HEAD está en {branch}.",
    "graph.explain.commit.one":
        "Nuevo commit {commit} en {branch}: la rama se movió de {from} a {to} y HEAD la siguió.",
    "graph.explain.commit.other":
        "{count} commits nuevos en {branch}: la rama se movió de {from} a {to} y HEAD la siguió.",
    "graph.explain.commit.rewritten":
        "El nuevo commit {commit} reemplaza la punta de {branch}: la rama ahora apunta a él en lugar de a {from}.",
    "graph.explain.detachedCommit.one":
        "Nuevo commit {commit} en un HEAD desacoplado: ninguna rama apunta a él, así que crea una con {command} antes de irte de ahí.",
    "graph.explain.detachedCommit.other":
        "{count} commits nuevos en un HEAD desacoplado: ninguna rama apunta a ellos, así que crea una con {command} antes de irte de ahí.",
    "graph.explain.detachedCommit.rebase":
        "Nuevo commit {commit} mientras el rebase está en pausa: {command} lo lleva a la rama rebasada.",
    "graph.explain.amend":
        "Commit modificado: {new} reemplaza a {old} en {branch}. Un commit nunca puede cambiar, así que Git creó uno nuevo con un ID nuevo.",
    "graph.explain.merge":
        "El commit de fusión {commit} trae {source} a {branch}: tiene dos padres, {first} y {second}.",
    "graph.explain.merge.octopus":
        "Fusión octopus {commit}: {count} líneas de historial se unieron en {branch} en un solo commit.",
    "graph.explain.merge.pending":
        "La fusión está lista, pero sin commit: los cambios fusionados están preparados y {command} termina la fusión.",
    "graph.explain.cherryPick.one":
        "Cherry-pick de {source}: {commit} en {branch} es una copia con los mismos cambios, pero con un ID nuevo.",
    "graph.explain.cherryPick.other":
        "Cherry-pick de {count} commits a {branch}: cada uno es una copia con los mismos cambios, pero con un ID nuevo.",
    "graph.explain.cherryPick.unknown":
        "Cherry-pick hecho: {commit} en {branch} trae los cambios elegidos como un commit nuevo con un ID nuevo.",
    "graph.explain.cherryPick.empty":
        "El cherry-pick se detuvo: {branch} ya tiene estos cambios, así que la copia estaría vacía. Omítela con {first} o consérvala de todos modos con {second}.",
    "graph.explain.revert.one":
        "Revert de {source}: el nuevo commit {commit} deshace sus cambios. El historial sigue intacto, no se borró nada.",
    "graph.explain.revert.other":
        "{count} commits nuevos en {branch} deshacen cambios anteriores. El historial sigue intacto, no se borró nada.",
    "graph.explain.revert.unknown":
        "El nuevo commit {commit} en {branch} deshace un commit anterior. El historial sigue intacto, no se borró nada.",
    "graph.explain.revert.empty":
        "El revert se detuvo: esos cambios ya están deshechos en {branch}, así que el commit nuevo estaría vacío. Omítelo con {first} o consérvalo de todos modos con {second}.",
    "graph.explain.revert.pending":
        "El revert está listo, pero sin commit: los cambios que deshacen el commit están preparados y {command} los guarda.",

    // Moving the branch you are on.
    "graph.explain.fastForward":
        "Fast-forward: {branch} simplemente avanzó de {from} a {to}. No hizo falta ningún commit nuevo.",
    "graph.explain.rebase.one":
        "Rebase de {branch} sobre {onto}: su commit se reaplicó como una copia con un ID nuevo, y el original se queda atrás.",
    "graph.explain.rebase.other":
        "Rebase de {branch} sobre {onto}: sus {count} commits se reaplicaron como copias con IDs nuevos, y los originales se quedan atrás.",
    "graph.explain.rebase.root.one":
        "Rebase de {branch} desde su raíz: su commit se reaplicó como una copia con un ID nuevo, y el original se queda atrás.",
    "graph.explain.rebase.root.other":
        "Rebase de {branch} desde su raíz: todos sus {count} commits se reaplicaron como copias con IDs nuevos, y los originales se quedan atrás.",
    "graph.explain.rebase.none":
        "Rebase hecho: no quedaban commits por reaplicar, así que {branch} ahora apunta directamente a {to}.",
    "graph.explain.rebase.paused":
        "El rebase se pausó en {commit} en un HEAD desacoplado: cambia lo que necesites y luego continúa con {command}.",
    "graph.explain.rebase.unchanged":
        "Rebase hecho: todos los commits quedaron exactamente como estaban, así que {branch} sigue apuntando a {commit} y el historial no cambió.",
    "graph.explain.reset.soft.none":
        "Reset soft: {branch} se movió de {from} a {to}. Los cambios intermedios están preparados, no se perdió ningún commit.",
    "graph.explain.reset.soft.one":
        "Reset soft: {branch} se movió de {from} a {to} y los cambios intermedios están preparados. {count} commit ya es inalcanzable, pero el reflog aún lo tiene.",
    "graph.explain.reset.soft.other":
        "Reset soft: {branch} se movió de {from} a {to} y los cambios intermedios están preparados. {count} commits ya son inalcanzables, pero el reflog aún los tiene.",
    "graph.explain.reset.mixed.none":
        "Reset: {branch} se movió de {from} a {to}. Los cambios intermedios siguen en tus archivos, solo que sin preparar. No se perdió ningún commit.",
    "graph.explain.reset.mixed.one":
        "Reset: {branch} se movió de {from} a {to} y los cambios intermedios quedan sin preparar en tus archivos. {count} commit ya es inalcanzable, pero el reflog aún lo tiene.",
    "graph.explain.reset.mixed.other":
        "Reset: {branch} se movió de {from} a {to} y los cambios intermedios quedan sin preparar en tus archivos. {count} commits ya son inalcanzables, pero el reflog aún los tiene.",
    "graph.explain.reset.hard.none":
        "Reset hard: {branch} se movió de {from} a {to} y tus archivos ahora coinciden exactamente con él. No se perdió ningún commit.",
    "graph.explain.reset.hard.one":
        "Reset hard: {branch} se movió de {from} a {to} y tus archivos coinciden exactamente con él. {count} commit ya es inalcanzable, solo el reflog lo tiene todavía.",
    "graph.explain.reset.hard.other":
        "Reset hard: {branch} se movió de {from} a {to} y tus archivos coinciden exactamente con él. {count} commits ya son inalcanzables, solo el reflog los tiene todavía.",
    "graph.explain.reset.none": "{branch} se movió de {from} a {to} sin un commit nuevo. No se perdió ningún commit.",
    "graph.explain.reset.one":
        "{branch} se movió de {from} a {to} sin un commit nuevo. {count} commit ya es inalcanzable, pero el reflog aún lo tiene.",
    "graph.explain.reset.other":
        "{branch} se movió de {from} a {to} sin un commit nuevo. {count} commits ya son inalcanzables, pero el reflog aún los tiene.",

    // Remotes.
    "graph.explain.pull.unborn.one":
        "Pull de {count} commit: {branch} aún no existía, así que Git la creó en {to}, en el mismo punto que {remote}.",
    "graph.explain.pull.unborn.other":
        "Pull de {count} commits: {branch} aún no existía, así que Git la creó en {to}, en el mismo punto que {remote}.",
    "graph.explain.pull.merge":
        "Pull hecho: Git hizo fetch de {remote} y fusionó sus cambios en {branch} con el nuevo commit de fusión {commit}.",
    "graph.explain.pull.ff.one":
        "Pull de {count} commit: Git hizo fetch de {remote} y avanzó {branch} con fast-forward de {from} a {to}.",
    "graph.explain.pull.ff.other":
        "Pull de {count} commits: Git hizo fetch de {remote} y avanzó {branch} con fast-forward de {from} a {to}.",
    "graph.explain.pull.rebase.one":
        "Pull con rebase: Git hizo fetch de {remote} y reaplicó tu commit encima como una copia con un ID nuevo.",
    "graph.explain.pull.rebase.other":
        "Pull con rebase: Git hizo fetch de {remote} y reaplicó tus {count} commits encima como copias con IDs nuevos.",
    "graph.explain.pull.rebase.none":
        "Pull con rebase: {remote} ya tenía tus cambios, así que {branch} ahora simplemente apunta a {to}.",
    "graph.explain.fetch.one":
        "Fetch de {count} commit nuevo: {remote} ahora apunta a {to}. Tus propias ramas no se movieron.",
    "graph.explain.fetch.other":
        "Fetch de {count} commits nuevos: {remote} ahora apunta a {to}. Tus propias ramas no se movieron.",
    "graph.explain.fetch.none":
        "Fetch hecho: {remote} ahora apunta a {to}, sin necesidad de commits nuevos. Tus propias ramas no se movieron.",
    "graph.explain.fetch.pruned":
        "{remote} ya no está: esa rama ya no existe en el remoto, así que Git también eliminó su rama de seguimiento remoto.",
    "graph.explain.push": "Push de {branch}: el remoto ya tiene tus commits y {remote} se movió de {from} a {to}.",
    "graph.explain.push.new": "Primer push de {branch}: el remoto ya la tiene y {remote} apunta a {to}.",
    "graph.explain.push.force":
        "Push forzado de {branch}: {remote} saltó de {from} a {to} y se sobrescribió el estado anterior de la rama en el remoto.",
    "graph.explain.push.delete": "Rama eliminada en el remoto: {remote} ya no está, tus ramas locales siguen intactas.",
    "graph.explain.push.many":
        "Push de {count} ramas: sus ramas de seguimiento remoto ahora coinciden con las locales.",
    "graph.explain.other.remoteConfig":
        "Cambiaste la configuración de un remoto, así que Git también actualizó sus ramas de seguimiento remoto. En el remoto en sí no cambió nada.",

    // Branches, HEAD and tags.
    "graph.explain.createSwitch":
        "Nueva rama {branch} en {commit}, y ya estás en ella: solo es un nombre nuevo, no se copió ningún commit.",
    "graph.explain.branchCreate":
        "Nueva rama {branch} en {commit}: solo es un nombre nuevo, no se copió ningún commit. HEAD se queda donde estaba.",
    "graph.explain.switch":
        "Cambiaste a {branch}: HEAD ahora apunta a ella y tus archivos muestran el estado de {commit}.",
    "graph.explain.switch.same":
        "Cambiaste a {branch}: está en el mismo commit {commit}, así que solo cambió HEAD y tus archivos siguen igual.",
    "graph.explain.switch.unborn": "HEAD ahora apunta a {branch}, que aún no tiene commits: tu próximo commit la crea.",
    "graph.explain.switch.forced":
        "Cambiaste a {branch} y la moviste de {from} a {to}: HEAD y tus archivos la siguieron.",
    "graph.explain.switch.lost.one":
        "Cambiaste a {branch} y dejaste atrás {commit}: ninguna rama lleva a él, así que ya es inalcanzable. El reflog aún lo tiene.",
    "graph.explain.switch.lost.other":
        "Cambiaste a {branch} y dejaste atrás {count} commits: ninguna rama lleva a ellos, así que ya son inalcanzables. El reflog aún los tiene.",
    "graph.explain.detach":
        "HEAD ahora está desacoplado en {commit}: estás en un commit, no en una rama, así que los commits nuevos no pertenecerían a ninguna rama.",
    "graph.explain.detach.move": "HEAD se movió de {from} a {to} y sigue desacoplado: ninguna rama se mueve con él.",
    "graph.explain.detach.move.lost.one":
        "HEAD se movió de {from} a {to} y dejó atrás {commit}: ninguna rama lleva a él, así que ya es inalcanzable. El reflog aún lo tiene.",
    "graph.explain.detach.move.lost.other":
        "HEAD se movió de {from} a {to} y dejó atrás {count} commits: ninguna rama lleva a ellos, así que ya son inalcanzables. El reflog aún los tiene.",
    "graph.explain.detach.bisect":
        "Bisect hizo checkout de {commit} por ti: pruébalo y luego márcalo con {first} o {second}.",
    "graph.explain.branchForce":
        "{branch} se movió de {from} a {to} sin que hicieras checkout: una rama es solo un nombre que puedes mover a donde quieras.",
    "graph.explain.branchForce.lost.one":
        "{branch} se movió de {from} a {to} sin que hicieras checkout. {count} commit ya es inalcanzable, pero el reflog aún lo tiene.",
    "graph.explain.branchForce.lost.other":
        "{branch} se movió de {from} a {to} sin que hicieras checkout. {count} commits ya son inalcanzables, pero el reflog aún los tiene.",
    "graph.explain.branchDelete":
        "Rama {branch} eliminada: solo desapareció el nombre, sus commits siguen siendo alcanzables.",
    "graph.explain.branchDelete.lost.one":
        "Rama {branch} eliminada, y con ella el único camino a {commit}: ese commit ya es inalcanzable.",
    "graph.explain.branchDelete.lost.other":
        "Rama {branch} eliminada: {count} commits ya son inalcanzables, ninguna rama ni etiqueta lleva a ellos.",
    "graph.explain.branchDelete.remote":
        "Rama de seguimiento remoto {remote} eliminada: solo desapareció tu copia local de ese nombre, la rama en el remoto sigue intacta.",
    "graph.explain.branchRename":
        "{old} ahora se llama {new}: sigue siendo el mismo commit {commit}, solo cambió el nombre.",
    "graph.explain.tagCreate":
        "La etiqueta {tag} ahora marca {commit}: a diferencia de una rama, no se mueve cuando haces commit.",
    "graph.explain.tagCreate.moved":
        "La etiqueta {tag} ahora marca {to} en lugar de {from}: las etiquetas normalmente nunca se mueven, así que hubo que forzarlo.",
    "graph.explain.tagDelete": "Etiqueta {tag} eliminada: el commit {commit} en sí sigue intacto.",
    "graph.explain.tagDelete.lost.one":
        "Etiqueta {tag} eliminada: era el único camino a {commit}, así que ese commit ya es inalcanzable.",
    "graph.explain.tagDelete.lost.other":
        "Etiqueta {tag} eliminada: nada más lleva a sus {count} commits, así que ahora son inalcanzables.",

    // The stash.
    "graph.explain.stashPush":
        "Guardado en el stash: tus cambios sin confirmar quedan apartados y tus archivos vuelven a estar limpios. {command} los recupera.",
    "graph.explain.stashPop":
        "Tus cambios del stash vuelven a estar en tus archivos y su entrada del stash ya no está.",
    "graph.explain.stashPop.apply":
        "Tus cambios del stash vuelven a estar en tus archivos, y la entrada también se queda en el stash.",
    "graph.explain.stashDrop.one": "Se eliminó una entrada del stash: los cambios que contenía se perdieron.",
    "graph.explain.stashDrop.other":
        "Se eliminaron {count} entradas del stash: los cambios que contenían se perdieron.",

    // The staging area and the working tree.
    "graph.explain.stage.one":
        "{file} ya está preparado: entrará en tu próximo commit. El historial aún no ha cambiado.",
    "graph.explain.stage.other":
        "{count} archivos ya están preparados: entrarán en tu próximo commit. El historial aún no ha cambiado.",
    "graph.explain.stage.removed.one":
        "La eliminación de {file} está preparada: tu próximo commit ya no contendrá el archivo, pero los commits anteriores sí.",
    "graph.explain.stage.removed.other":
        "La eliminación de {count} archivos está preparada: tu próximo commit ya no los contendrá, pero los commits anteriores sí.",
    "graph.explain.unstage.one":
        "{file} ya no está preparado: tus cambios siguen en el archivo, solo que no entrarán en el próximo commit.",
    "graph.explain.unstage.other":
        "{count} archivos ya no están preparados: tus cambios siguen en los archivos, solo que no entrarán en el próximo commit.",
    "graph.explain.discard.one":
        "Se descartaron tus cambios en {file}: vuelve a su última versión preparada o confirmada. No se puede deshacer.",
    "graph.explain.discard.other":
        "Se descartaron tus cambios en {count} archivos: vuelven a su última versión preparada o confirmada. No se puede deshacer.",
    "graph.explain.worktree.one":
        "{file} cambió en tu directorio de trabajo: Git lo ve, pero todavía no hay nada preparado ni confirmado.",
    "graph.explain.worktree.other":
        "{count} archivos cambiaron en tu directorio de trabajo: Git los ve, pero todavía no hay nada preparado ni confirmado.",
    "graph.explain.worktree.new.one":
        "{file} es un archivo nuevo en tu directorio de trabajo: Git lo ve, pero no le hace seguimiento hasta que lo prepares.",
    "graph.explain.worktree.new.other":
        "Hay {count} archivos nuevos en tu directorio de trabajo: Git los ve, pero no les hace seguimiento hasta que los prepares.",
    "graph.explain.worktree.unchanged":
        "{command} no cambió lo que Git ve: los mismos archivos que antes cuentan como modificados, y el historial sigue intacto.",

    // Nothing to see, or nothing we have a sentence for.
    "graph.explain.readOnly": "{command} solo mira: te mostró algo y no cambió nada en el repositorio.",
    "graph.explain.readOnly.noop":
        "No cambió nada: {command} dejó los commits, las ramas y los archivos exactamente como estaban.",
    "graph.explain.readOnly.nothing":
        "No cambió nada: los commits, las ramas y los archivos están exactamente como estaban.",
    "graph.explain.other": "Tu comando cambió el repositorio: la lista de abajo muestra exactamente qué se movió.",
    "graph.explain.unstage.removed.one":
        "{file} ya no se elimina en tu próximo commit. El archivo sigue sin estar en el disco, así que ahora cuenta como un cambio sin preparar.",
    "graph.explain.unstage.removed.other":
        "{count} archivos ya no se eliminan en tu próximo commit. Siguen sin estar en el disco, así que ahora cuentan como cambios sin preparar.",
    "graph.explain.unstage.tracked.one":
        "{file} vuelve a estar bajo seguimiento: tu próximo commit lo conserva en lugar de eliminarlo, y el archivo en el disco no cambió.",
    "graph.explain.unstage.tracked.other":
        "{count} archivos vuelven a estar bajo seguimiento: tu próximo commit los conserva en lugar de eliminarlos, y los archivos en el disco no cambiaron.",
    "graph.explain.deleted.one":
        "{file} se eliminó: Git nunca lo siguió, así que ningún commit tiene una copia. No hay forma de deshacerlo.",
    "graph.explain.deleted.other":
        "Se eliminaron {count} archivos sin seguimiento: Git nunca los siguió, así que ningún commit tiene una copia. No hay forma de deshacerlo.",
    "graph.explain.patch.stage":
        "{command} preparó los cambios que elegiste: entrarán en tu próximo commit. Lo que omitiste se queda en tus archivos, sin preparar.",
    "graph.explain.patch.unstage":
        "{command} sacó del área de preparación los cambios que elegiste: se quedan en tus archivos, solo que fuera de tu próximo commit.",
    "graph.explain.patch.discard":
        "{command} descartó los cambios que elegiste: han desaparecido de tus archivos para siempre. Lo que omitiste sigue ahí.",
    "graph.explain.cd":
        "Ahora estás en {folder}: desde aquí los comandos de Git actúan sobre este repositorio. Los commits, las ramas y los archivos no cambiaron.",
    "graph.explain.cd.moved":
        "El terminal se movió a {folder}. Los comandos de Git solo funcionan dentro de un repositorio, y nada en el repositorio cambió.",
    "graph.explain.cd.noRepo":
        "Ahora estás en {folder}. Todavía no hay ningún repositorio: {command} crea uno justo aquí.",
};

export default graphExplain;
