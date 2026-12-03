/**
 * What dragging on the commit graph, or tapping a commit, a branch or HEAD, can do (gestures.ts).
 *
 * Every action runs a real command, which the menu prints under the label, so a label says what
 * the player wants ("Merge feature into main") and the hint says what happens to the repository.
 * `{placeholders}` are display-ready: branch names, `C4` commit labels, short hashes. A `.hint…`
 * variant is the hint for a special case of the same command: `Lost` when commits become
 * unreachable, `FastForward` / `UpToDate` when a merge or rebase has little or nothing to do.
 */
const graphActions = {
    // Moving HEAD
    "graph.action.switch.label": "Cámbiate a {branch}",
    "graph.action.switch.hint": "HEAD pasa a {branch}, así que tu próximo commit irá ahí.",
    "graph.action.switch.hintLost":
        "HEAD pasa a {branch}. Los commits a los que solo llega el HEAD desacoplado se quedan atrás.",
    "graph.action.switch.hintMerge": "Primer paso de una fusión: una vez en {branch}, fusiona {source} en ella.",
    "graph.action.checkout.label": "Cámbiate a {branch}",
    "graph.action.checkout.hint": "HEAD pasa a {branch}, así que tu próximo commit irá ahí.",
    "graph.action.checkout.hintLost":
        "HEAD pasa a {branch}. Los commits a los que solo llega el HEAD desacoplado se quedan atrás.",
    "graph.action.checkout.hintMerge": "Primer paso de una fusión: una vez en {branch}, fusiona {source} en ella.",
    "graph.action.detach.label": "Desacopla HEAD en {commit}",
    "graph.action.detach.hint":
        "HEAD apunta directamente a {commit}: los commits nuevos ahí no pertenecen a ninguna rama.",
    "graph.action.detach.hintLost":
        "HEAD salta a {commit}. Los commits a los que solo llega el HEAD desacoplado se quedan atrás.",
    "graph.action.checkout-detach.label": "Desacopla HEAD en {commit}",
    "graph.action.checkout-detach.hint":
        "HEAD apunta directamente a {commit}: los commits nuevos ahí no pertenecen a ninguna rama.",
    "graph.action.checkout-detach.hintLost":
        "HEAD salta a {commit}. Los commits a los que solo llega el HEAD desacoplado se quedan atrás.",

    // New branches
    "graph.action.switch-create.label": "Crea una rama y cámbiate a ella",
    "graph.action.switch-create.hint": "Crea una rama nueva en {commit} y mueve HEAD a ella.",
    "graph.action.checkout-create.label": "Crea una rama y cámbiate a ella",
    "graph.action.checkout-create.hint": "Crea una rama nueva en {commit} y mueve HEAD a ella.",
    "graph.action.branch-create.label": "Crea una rama aquí",
    "graph.action.branch-create.hint": "Pone una rama nueva en {commit}. HEAD se queda donde está.",

    // Bringing work together
    "graph.action.merge.label": "Fusiona {source} en {current}",
    "graph.action.merge.hint": "Crea en {current} un commit de fusión con dos padres.",
    "graph.action.merge.hintFastForward":
        "{current} no tiene nada nuevo propio, así que simplemente avanza hasta {source}.",
    "graph.action.merge.hintUpToDate": "{current} ya contiene {source}: Git responderá “Already up to date”.",
    "graph.action.merge-ff.label": "Haz fast-forward de {branch} hasta aquí",
    "graph.action.merge-ff.hint": "{branch} y tus archivos avanzan hasta {commit}. No hace falta un commit de fusión.",
    "graph.action.rebase.label": "Haz rebase de {current} sobre {target}",
    "graph.action.rebase.hint": "Reaplica sobre {target}, como copias nuevas, los commits que solo tiene {current}.",
    "graph.action.rebase.hintFastForward":
        "{current} no tiene nada que le falte a {target}, así que simplemente se mueve a {target}.",
    "graph.action.rebase.hintUpToDate": "{current} ya está encima de {target}: no hay nada que reaplicar.",
    "graph.action.rebase-onto.label": "Haz rebase de {branch} sobre {target}",
    "graph.action.rebase-onto.hint": "Cambia a {branch} y luego reaplica sus propios commits sobre {target}.",
    "graph.action.rebase-onto.hintFastForward":
        "Cambia a {branch}, que no tiene nada que le falte a {target}, y la mueve a {target}.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} ya está encima de {target}: Git solo cambia a ella.",
    "graph.action.rebase-onto.hintLost":
        "Cambia a {branch} y le hace rebase sobre {target}. Los commits a los que solo llega el HEAD desacoplado se quedan atrás.",
    "graph.action.cherry-pick.label": "Haz cherry-pick de {commit} en {current}",
    "graph.action.cherry-pick.hint": "Copia los cambios de {commit} a un commit nuevo en {current}.",

    // Undoing
    "graph.action.revert.label": "Revierte {commit}",
    "graph.action.revert.hint":
        "Añade en {current} un commit nuevo que deshace {commit}. El historial se queda como está.",
    "graph.action.reset-soft.label": "Haz reset soft de {branch} aquí",
    "graph.action.reset-soft.hint": "{branch} se mueve a {commit}. Tus cambios siguen preparados.",
    "graph.action.reset.label": "Haz reset de {branch} aquí",
    "graph.action.reset.hint": "{branch} se mueve a {commit}. Tus cambios se quedan en tus archivos, sin preparar.",
    "graph.action.reset-hard.label": "Haz reset hard de {branch} aquí",
    "graph.action.reset-hard.hint": "{branch} y tus archivos saltan a {commit}. Los cambios sin confirmar se pierden.",
    "graph.action.rebase-interactive.label": "Reescribe el historial tras {commit}",
    "graph.action.rebase-interactive.hint":
        "Abre la lista de tareas de los commits posteriores a {commit}: reordénalos, combínalos, cambia sus mensajes o descártalos.",

    // Branch labels
    "graph.action.branch-force.label": "Mueve {branch} aquí",
    "graph.action.branch-force.hint": "Hace que {branch} apunte a {commit} sin cambiarte a ella.",
    "graph.action.branch-force.hintLost":
        "Hace que {branch} apunte a {commit}. Los commits a los que solo llegaba {branch} pasan a ser inalcanzables.",
    "graph.action.branch-delete.label": "Elimina {branch}",
    "graph.action.branch-delete.hint": "Solo desaparece el nombre: {current} ya contiene todos sus commits.",
    "graph.action.branch-force-delete.label": "Elimina {branch} a la fuerza",
    "graph.action.branch-force-delete.hint":
        "Git no la considera fusionada, pero otras referencias aún llegan a todos sus commits.",
    "graph.action.branch-force-delete.hintLost": "Los commits a los que solo llega {branch} pasan a ser inalcanzables.",
    "graph.action.branch-rename.label": "Renombra {branch}",
    "graph.action.branch-rename.hint": "Le da a {branch} un nombre nuevo. Sus commits siguen exactamente iguales.",

    // Naming and reading
    "graph.action.tag.label": "Etiqueta {commit}",
    "graph.action.tag.hint": "Fija en {commit} un nombre que nunca se mueve.",
    "graph.action.show.label": "Mira {commit}",
    "graph.action.show.hint": "Muestra su mensaje y sus cambios. No cambia nada en el repositorio.",
    "graph.action.branch-delete.hintUpstream":
        "Solo desaparece el nombre: su upstream {upstream} ya contiene todos sus commits.",
};

export default graphActions;
