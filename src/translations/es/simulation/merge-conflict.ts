const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Conflicto en el pull request",
    "sim.mergeConflict.teaser":
        "Mi pull request tiene conflictos y la demo con el cliente es en un rato. ¿Me ayudas? 😬",

    "sim.mergeConflict.intro1":
        "Oye, ¿tienes un segundo? La demo con el cliente es pronto y mi PR del banner no se puede mergear 😬",
    "sim.mergeConflict.intro2":
        "GitHub dice «This branch has conflicts that must be resolved». Así que hice fetch y merge de `origin/main` en mi rama, y ahora Git dice CONFLICT. Échale un ojo a la terminal.",
    "sim.mergeConflict.intro3":
        "Tim puso un link de cupón en el banner en main mientras yo cambiaba el título. Necesito los dos. ¿Puedes terminar el merge y volver a subir mi rama `feature/new-banner` a GitHub?",

    "sim.mergeConflict.q.result": "¿Cómo tiene que quedar el banner al final?",
    "sim.mergeConflict.a.result":
        "Mi título nuevo arriba y justo debajo el link de cupón de Tim. El cliente quiere ver los dos en la demo. Solo el viejo «Welcome to Lumo» puede irse.",
    "sim.mergeConflict.q.branch": "¿Alguien más trabaja en tu rama?",
    "sim.mergeConflict.a.branch":
        "No, `feature/new-banner` es solo mía. Tim y Jonas solo revisan el pull request. Si necesitas reescribir algo ahí, adelante.",
    "sim.mergeConflict.q.main": "¿No podemos ponerlo directo en main?",
    "sim.mergeConflict.a.main":
        "No, main está protegido. Todo entra por pull request, incluso lo de Jonas. GitHub solo me deja hacer merge cuando mi rama tiene todo lo de main.",

    "sim.mergeConflict.hint1":
        "Los cambios de Tim se salieron otra vez de mi rama. Tienen que volver a entrar antes de que podamos resolver nada: `git merge origin/main` empieza el merge de nuevo, con conflicto incluido.",
    "sim.mergeConflict.hint2":
        "Git no pudo elegir entre dos líneas vecinas, así que escribió las dos versiones en `src/banner.js`, entre `<<<<<<<` y `>>>>>>>`. Ábrelo con `nano src/banner.js`, deja mi título y el link de cupón de Tim, y borra el título viejo y las tres líneas de marcadores.",
    "sim.mergeConflict.hint3":
        "El archivo ya está bien, pero Git todavía no lo sabe. `git add src/banner.js` marca el conflicto como resuelto, `git commit` (o `git merge --continue`) termina el merge y `git push` actualiza el pull request. Después de un rebase es `git rebase --continue` y luego `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "Todo en orden: `nano src/banner.js` (mi título y el link de Tim, sin marcadores), `git add src/banner.js`, `git merge --continue`, `git push`.",

    "sim.mergeConflict.goal.merged":
        "El merge está terminado: mi rama tiene el main más reciente, con el commit de Tim incluido, y todo mi trabajo",
    "sim.mergeConflict.goal.banner":
        "El banner tiene mi título nuevo y el link de cupón de Tim, sin marcadores de conflicto, y no se perdió nada más",
    "sim.mergeConflict.goal.pushed": "Mi rama está en GitHub, así el pull request se puede mergear",
    "sim.mergeConflict.bonus":
        "Ningún commit con `<<<<<<<` llega nunca a GitHub. La última vez terminaron en producción 🙈",

    "sim.mergeConflict.r.markersCommitted1": "Espera, ¡esas líneas `<<<<<<<` siguen en el commit! 😱",
    "sim.mergeConflict.r.markersCommitted2":
        "La última vez terminaron en producción. De verdad no pueden quedarse ahí.",
    "sim.mergeConflict.r.couponLost":
        "Mmm, ahora desapareció el link de cupón. ¡Necesito los dos, mi título y el link de Tim!",
    "sim.mergeConflict.r.headlineLost":
        "Espera, ahora desapareció mi título nuevo 😅 Necesito los dos, mi título y el link de Tim.",
    "sim.mergeConflict.r.twoHeadlines":
        "Los marcadores ya no están, genial. Pero ahora hay dos títulos: el viejo «Welcome to Lumo» tiene que irse.",
    "sim.mergeConflict.r.notMarked": "Pero el archivo ya está listo… ¿Hay que decírselo a Git de alguna forma?",
    "sim.mergeConflict.r.mergeUndone":
        "Bueno, todo volvió a como estaba antes del merge. Pero sin el merge no hay banner nuevo en la demo 😅",
    "sim.mergeConflict.r.status":
        "«both modified»: o sea que Tim y yo cambiamos `banner.js`. ¿Y el resto Git ya lo mergeó por su cuenta?",
    "sim.mergeConflict.r.pushMain":
        "main no acepta nada directo, está protegido. Mis cambios suben en `feature/new-banner` y el pull request hace el resto.",
    "sim.mergeConflict.r.editor":
        "Aquí no tenemos nada de eso configurado. Yo edito los archivos con `nano` o en la pestaña «Archivos».",

    "sim.mergeConflict.outro1": "GitHub dice «This branch has no conflicts with the base branch» ✅",
    "sim.mergeConflict.outro2": "Hago el merge ahora mismo. Título y cupón, los dos en la demo. ¡Mil gracias!",

    "sim.mergeConflict.debrief.summary":
        "Mientras Sofia cambiaba el título del banner en su rama, Tim puso un link de cupón en main, justo en la línea de abajo. Git combina solo los cambios que están en lugares distintos (la hoja de estilos y el fix de newsletter de Lena pasaron sin preguntar nada), pero los cambios en líneas vecinas necesitan a una persona. Los dos cambios se quedaron, `git add` marcó el conflicto como resuelto, un commit de merge lo terminó y el push puso el pull request al día con main.",
    "sim.mergeConflict.debrief.note.resolve":
        "conserva las dos cosas, el titular nuevo y el enlace del cupón, y borra los marcadores de conflicto",
    "sim.mergeConflict.debrief.tip":
        "Un conflicto no es un error, es Git haciéndote una pregunta: ¿qué líneas van en el resultado? Lee los dos lados, conserva lo que querían las dos personas y borra todas las líneas de marcadores. Antes de `git add`, revisa el archivo una vez más buscando `<<<<<<<`: Git no lo revisa por ti.",
};

export default mergeConflict;
