const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Roto en producción",
    "sim.revertPushed.teaser":
        "El checkout está roto en producción y no puedo salir de la llamada del incidente. ¿Te encargas desde mi laptop? 🔥",

    "sim.revertPushed.intro1":
        "¿Tienes un minuto? El checkout está roto en producción desde el deploy de ayer: el total del carrito solo muestra el precio del último artículo 🔥",
    "sim.revertPushed.intro2":
        "Estoy en la llamada del incidente, así que usa mi laptop. Sospecho que es algo en `src/cart.js`, pero no he tenido tiempo de mirarlo.",
    "sim.revertPushed.intro3":
        "`main` ya está subido y todos hicieron pull, así que nada de reescribir el historial y nada de force push. Cada push a main se despliega: encuentra el commit que lo rompió y saca el fix, sin llevarte nada más por delante.",

    "sim.revertPushed.q.pushed": "¿Alguien hizo pull desde ayer?",
    "sim.revertPushed.a.pushed":
        "Todos. Salió con el deploy de ayer, y todo el equipo hizo pull de main desde entonces. Así que lo que hagamos va encima: no se reescribe el historial de nadie.",
    "sim.revertPushed.q.coupons": "¿Hay algo que no se pueda romper?",
    "sim.revertPushed.a.coupons":
        "Los códigos de cupón de Tim. Están en producción desde esta mañana, y marketing ya mandó la newsletter con `WELCOME10`. Si dejan de funcionar, ese es el próximo incidente.",
    "sim.revertPushed.q.rollback": "¿No podemos simplemente hacer rollback del deploy?",
    "sim.revertPushed.a.rollback":
        "Nuestro deploy es simplemente lo que haya en `main`, no hay botón de rollback. Volver a lo de ayer también sacaría de producción todo lo de esta mañana. Arregla main, y producción lo sigue un minuto después.",

    "sim.revertPushed.hint1":
        "El total solo cuenta el último artículo, y empezó con el deploy de ayer. ¿Cuál de los commits de ayer cambió `src/cart.js`, y cómo? Busquemos ese único commit y deshagamos solo ese.",
    "sim.revertPushed.hint2":
        "`git log -p -- src/cart.js` o `git blame src/cart.js` te muestran quién cambió qué línea. Y para deshacer un commit que ya está subido existe `git revert`: crea un commit nuevo que hace exactamente lo contrario, y todo lo que vino después se queda.",
    "sim.revertPushed.hint3":
        "`git revert` con el id de «Simplify cart total» deshace exactamente mi única línea, así que las líneas de cupones de Tim se quedan. Después un `git push` normal: solo pone un commit nuevo encima, así que pasa sin force y despliega el fix.",
    "sim.revertPushed.hint4":
        "El camino completo: `git log -p -- src/cart.js` (encontrarlo), `git revert <id>` (un commit nuevo, exactamente lo contrario del mío), `git push` (se despliega). Si ya hay un intento anterior en GitHub, deshazlo también con `git revert`. Si mi `main` retrocedió, primero `git reset --hard origin/main`. Al final mi `main` tiene que quedar exactamente igual que el de GitHub.",

    "sim.revertPushed.goal.history": "El historial que todos ya bajaron sigue igual: el fix va encima",
    "sim.revertPushed.goal.fixed":
        "En GitHub, el carrito vuelve a sumar todos los artículos, y los cupones de Tim siguen funcionando",
    "sim.revertPushed.goal.synced": "Mi `main` aquí también tiene el fix y coincide con GitHub, sin nada de sobra",
    "sim.revertPushed.bonus": "Un revert limpio: exactamente un commit nuevo que deshace el mío, nada más",

    "sim.revertPushed.r.couponsLive":
        "Eh, ¿alguien tocó los cupones? `WELCOME10` dejó de funcionar en prod hace un minuto 😳",
    "sim.revertPushed.r.mainLostCommits":
        "Mmm, a mi `main` ahora le faltan commits que están en GitHub desde ayer. Para quitarlos de ahí arriba necesitarías un force push, y eso no va a pasar.",
    "sim.revertPushed.r.couponsGone":
        "El total vuelve a cuadrar, sí. ¡Pero ahora los cupones de Tim desaparecieron! Eso es el archivo entero de ayer, no solo mi línea.",
    "sim.revertPushed.r.culprit": "Ahí está: `total =` en vez de `total +=`. Y el autor es… yo. Genial 🤦",
    "sim.revertPushed.r.forced":
        "Pasó, pero por favor nada de `--force` en main, ni siquiera cuando de casualidad no se pierde nada. Un commit nuevo encima sube con un `git push` normal.",
    "sim.revertPushed.r.bisectRun":
        "En esta laptop no hay script de tests para `bisect run`. Márcalos a mano, `good` o `bad`: con mirar `src/cart.js` ya lo sabes.",
    "sim.revertPushed.r.editor": "En esta laptop solo hay `nano`, perdón. `nano src/cart.js` si quieres cambiar algo.",
    "sim.revertPushed.r.look": "Bien, primero mirar. Llevo una hora mirando dashboards, no Git.",

    "sim.revertPushed.f.historyRewritten.line1":
        "Alto. El `main` de GitHub ya no tiene el historial que todos bajaron 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "Y encima ya se desplegó. Ahora ninguna laptop del equipo coincide con GitHub, y mi teléfono ya está vibrando.",
    "sim.revertPushed.f.historyRewritten.explanation":
        "`main` era compartido: estaba desplegado, todo el equipo había hecho pull, y Tim, Malik y Aylin ya habían trabajado encima. Reescribirlo en GitHub (un reset o rebase más un force push) cambia el historial que todos tienen por otro distinto. Los commits descartados desaparecen de producción al instante, y el próximo pull de cada uno choca con un historial que ya no existe: commits duplicados, conflictos, o alguien que vuelve a subir la versión vieja con force push. Un error ya subido se deshace con un commit nuevo encima: `git revert`.",
    "sim.revertPushed.f.historyRewritten.rescue":
        "Vuelve a poner exactamente lo que había, rápido: la punta anterior está en tu reflog (`git reflog`, justo antes del reset). `git push --force-with-lease origin <old-id>:main` la restaura. Avisa enseguida en el canal del equipo, para que nadie haga pull ni push de la versión reescrita mientras tanto. Después hazlo bien: aplica `git revert` al commit roto y haz un push normal.",

    "sim.revertPushed.outro1":
        "El deploy pasó, y el carrito vuelve a sumar todos los artículos ✅ Los cupones de Tim también siguen funcionando.",
    "sim.revertPushed.outro2":
        "Esto va al doc del incidente: causa «Simplify cart total» (mío 🙈), arreglado con un commit nuevo encima, nada reescrito. ¡Gracias!",

    "sim.revertPushed.debrief.summary":
        "El commit «Simplify cart total» de Jonas convirtió `total = total + …` en `total = …`, así que el bucle se quedaba solo con el precio del último artículo. Ya estaba desplegado y todos habían hecho pull, y esta mañana los códigos de cupón de Tim llegaron al mismo archivo, unas líneas más abajo. `git revert` creó un único commit nuevo que deshace exactamente esa línea: los cupones se quedaron, y el historial de nadie cambió.",
    "sim.revertPushed.debrief.note.id": "el id de «Simplify cart total» en el log",
    "sim.revertPushed.debrief.tip":
        "Lo que ya está subido es compartido: deshazlo con un commit nuevo (`git revert`), nunca reescribiendo el historial. Y revierte el commit, no el archivo: una copia vieja de un archivo descarta todo lo que cambió en él desde entonces.",
};

export default revertPushed;
