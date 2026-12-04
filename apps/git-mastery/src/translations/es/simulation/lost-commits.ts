const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "Deshice un commit, perdí tres",
    "sim.lostCommits.teaser": "Solo quería deshacer mi último commit. Ahora desaparecieron los tres 😱",

    "sim.lostCommits.intro1": "¡Hola! ¿Tienes un minuto? Creo que acabo de borrar toda mi mañana 😬",
    "sim.lostCommits.intro2":
        "Tenía tres commits en `feature/dark-mode`. El último, el color de acento neón, quedaba horrible, así que ejecuté `git reset --hard HEAD~1`. En mi editor no cambió nada, así que lo ejecuté otra vez. Y una vez más, por si acaso.",
    "sim.lostCommits.intro3":
        "Ahora el log parece como si nunca hubiera empezado. En Stack Overflow dicen que `{command}` deshace un reset, pero hoy no escribo nada que no entienda. ¿Puedes recuperar mi toggle y los colores oscuros? Lo único que no quiero de vuelta es el neón.",

    "sim.lostCommits.q.pushed": "¿Hiciste push de la rama?",
    "sim.lostCommits.a.pushed":
        "No, solo existe en esta laptop. Nadie más la tiene, quería abrir el pull request después de la revisión de diseño.",
    "sim.lostCommits.q.intent": "¿Qué querías hacer en un principio?",
    "sim.lostCommits.a.intent":
        "Solo tirar el commit del neón y quedarme con los dos anteriores. El toggle y las superficies oscuras están bien, lo único que tiene que irse es el verde neón.",
    "sim.lostCommits.q.urgent": "¿Es urgente?",
    "sim.lostCommits.a.urgent":
        "Un poco: la revisión de diseño es esta tarde y ahí quería mostrar el modo oscuro. Sin el neón, por favor 🙈",

    "sim.lostCommits.hint1":
        "Una vez leí que Git no borra los commits enseguida, solo deja de mostrarlos. Y que lleva una especie de diario de todo lo que hizo HEAD. ¿Podrían seguir ahí mis tres?",
    "sim.lostCommits.hint2":
        "`git reflog` es ese diario: cada movimiento de HEAD, el más reciente arriba. Debajo de mis tres resets y del neón está `commit: Add dark surface colors`, mi rama justo antes del neón. `git reset --hard <id>`, con el id del principio de esa línea, devuelve la rama ahí, y el toggle viene con ella porque está debajo.",
    "sim.lostCommits.hint3":
        "¡Volvieron los dos commits buenos! Ahora la rama tiene que terminar en `Add dark surface colors`, sin nada modificado. ¿El neón sigue encima? `git reset --hard HEAD~1`, pero ahora una sola vez: nadie más tiene la rama, así que el neón puede simplemente desaparecer. ¿Archivos marcados como modificados? `git reset --hard` sin nada detrás los deja otra vez igual que el commit.",
    "sim.lostCommits.hint4":
        "El camino completo: `git reflog`, busca la línea `commit: Add dark surface colors` y luego `git reset --hard <id>` con el id del principio de esa línea. Si Git dice «detached HEAD», primero `git switch feature/dark-mode` y después el reset. Al final, `git status` dice que está todo limpio y `git log` termina con mis dos commits buenos.",

    "sim.lostCommits.goal.back": "Mis dos commits buenos están de vuelta en `feature/dark-mode`",
    "sim.lostCommits.goal.neonGone":
        "Solo desapareció el neón: estoy en mi rama, exactamente como estaba justo antes de ese commit",
    "sim.lostCommits.bonus":
        "Sin commit extra para deshacer: la rama nunca se subió, así que el neón puede simplemente desaparecer",

    "sim.lostCommits.r.revert":
        "¡Eso también funciona! Pero la rama nunca se subió. ¿De verdad necesitamos un commit extra que deshaga el neón?",
    "sim.lostCommits.r.detached": "Espera, dice «detached HEAD». ¿Ahora estoy desconectada? ¿Eso es malo? 😅",
    "sim.lostCommits.r.filesChanged": "Mmm, ¿por qué dice que mis archivos están modificados? No toqué nada.",
    "sim.lostCommits.r.oneBack": "¡Volvió uno! 🎉 Pero todavía falta `Add dark surface colors`…",
    "sim.lostCommits.r.goneAgain":
        "Espera, ahora desapareció todo otra vez 😵 Cada paso termina en otro lugar. ¿Podemos mirar primero antes del siguiente?",
    "sim.lostCommits.r.allBack": "¡¡Volvieron los tres!! Ahora solo falta el neón, esta vez con cuidado.",
    "sim.lostCommits.r.reflog": "Espera, ¡¿Git anotó todo lo que hice?! ¿Eso existe? 😮",
    "sim.lostCommits.r.look": "¿Ves? Ni rastro de mis tres commits. ¿Adónde va un commit cuando «desaparece»?",
    "sim.lostCommits.r.noSuchTool": "Creo que eso no está en mi laptop. Aquí solo tengo Git, y nano para editar.",

    "sim.lostCommits.outro1":
        "Toggle de vuelta, superficies oscuras de vuelta, neón fuera. Justo a tiempo para la revisión de diseño 🌙",
    "sim.lostCommits.outro2":
        "Y `git reflog` va directo a un post-it. La próxima vez miro antes de escribir lo mismo tres veces.",

    "sim.lostCommits.debrief.summary":
        "Cada `git reset --hard HEAD~1` funcionó: cada uno movió `feature/dark-mode` un commit hacia atrás (el editor simplemente no se había recargado), hasta que la rama volvió a quedar en `main`. Los commits nunca se borraron. `git reflog` muestra cada lugar donde estuvo HEAD, así que la rama tal como estaba justo antes del neón estaba a un `git reset --hard` de distancia. El comando de Stack Overflow solo habría deshecho el último de los tres resets.",
    "sim.lostCommits.debrief.tip":
        "Cuando parezca que unos commits desaparecieron, lee `git reflog` antes de escribir cualquier otra cosa: muestra cada lugar donde estuvo HEAD, y `git reset --hard` con un id de ahí te lleva de vuelta. No copies comandos del reflog a ciegas: los números cambian con cada paso, el id al principio de la línea no. Y reset es solo para historial que únicamente tienes tú; una vez que una rama está subida, usa revert.",
};

export default lostCommits;
