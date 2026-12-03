const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Clave de producción en un commit",
    "sim.leakedSecret.teaser": "Casi subo a GitHub nuestra clave de pagos de producción. Está en uno de mis commits 🙈",

    "sim.leakedSecret.intro1": "Oye, ¿puedes venir un segundo? Necesito otro par de ojos antes de hacer push 😬",
    "sim.leakedSecret.intro2":
        "Mi webhook de pagos está listo, dos commits. Los revisé una última vez, y ahí está: mi `.env` está en el commit de config. Con nuestra clave de producción del proveedor de pagos.",
    "sim.leakedSecret.intro3":
        "Todavía no hay nada subido. ¿Puedes sacar la clave de mis commits para que pueda subir la rama y abrir el PR? Si la clave llega a GitHub, tengo que revocarla en el proveedor de pagos de inmediato.",

    "sim.leakedSecret.q.pushed": "¿Algo de esto ya está en GitHub?",
    "sim.leakedSecret.a.pushed":
        "No, me detuve justo antes de `git push`. Y así tiene que seguir: en cuanto la clave está en GitHub, aunque sea un minuto, cuenta como pública. Entonces tengo que revocarla y cambiarla en todas partes, y prefiero no tener que explicárselo a Jonas.",
    "sim.leakedSecret.q.env": "¿No podemos simplemente borrar el `.env`?",
    "sim.leakedSecret.a.env":
        "¡No, por favor! Sin `.env` la app no arranca en mi laptop, ahí están mi base de datos y la clave para pruebas. Lo único es que nunca puede terminar en Git.",
    "sim.leakedSecret.q.commits": "¿Importa si tus dos commits se vuelven uno?",
    "sim.leakedSecret.a.commits":
        "La clave importa más. Pero si se puede, déjalos en dos: Jonas revisa commit por commit, y la config y el webhook son dos cosas distintas.",

    "sim.leakedSecret.hint1":
        "La clave está en el más antiguo de mis dos commits. Un commit nuevo que borre `.env` no sirve, el antiguo sube igual con el push. Tenemos que cambiar ese commit en sí. No hay nada subido, así que podemos hacerlo.",
    "sim.leakedSecret.hint2":
        "Conozco dos caminos: `git rebase -i HEAD~2` se detiene en un commit anterior si lo marcas con `edit`, y ahí puedes cambiarlo. O `git reset --soft HEAD~2` desarma los dos commits y vuelves a hacer commit. En cualquier caso, `git rm --cached .env` saca el archivo de Git pero lo deja en mi disco.",
    "sim.leakedSecret.hint3":
        "La clave ya no está en mis commits. Ahora `.env` tiene que ir en el `.gitignore` para que no se vuelva a colar: `nano .gitignore`, añade una línea `.env`, después `git add .gitignore` y haz commit. Luego `git push -u origin feature/payment-webhook`. Solo el push le muestra algo a GitHub, así que va al final.",
    "sim.leakedSecret.hint4":
        "Todo junto: `git rebase -i HEAD~2` y cambia `pick` por `edit` delante de «Add payment provider config». Cuando Git se detenga ahí: `git rm --cached .env`, `nano .gitignore` (añade `.env`), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`. Después `git push -u origin feature/payment-webhook`. El rebase reescribe el commit antiguo como si `.env` nunca hubiera estado ahí, y vuelve a aplicar el commit del webhook encima.",

    "sim.leakedSecret.goal.key": "La clave ya no está en ningún commit de mi laptop, ni siquiera en uno anterior",
    "sim.leakedSecret.goal.work": "Mi rama sigue teniendo mi config y mi webhook, solo que sin `.env`",
    "sim.leakedSecret.goal.ignore": "`.env` está en el `.gitignore` commiteado, para que esto no vuelva a pasar",
    "sim.leakedSecret.goal.env": "Mi `.env` local se queda en mi laptop, sin cambios, y Git lo ignora",
    "sim.leakedSecret.goal.pushed": "La rama está en GitHub con todo, así puedo abrir el PR",
    "sim.leakedSecret.bonus": "Mis dos commits siguen siendo dos commits con sus mensajes, solo que sin `.env`",

    "sim.leakedSecret.r.workGone":
        "Espera, ¿dónde están mi config y mi webhook? Ya no están ni en la rama ni en mis archivos 😰",
    "sim.leakedSecret.r.envGone":
        "Un momento, ¿qué pasó con mi `.env` local? Sin él la app no arranca 😟 Lo necesito exactamente como estaba, solo que no en Git.",
    "sim.leakedSecret.r.removedOnTop":
        "Mmm, pero la clave sigue en el commit anterior. Si hago push ahora, igual queda en GitHub, solo que un commit más abajo.",
    "sim.leakedSecret.r.keyElsewhere":
        "Mi rama ya está limpia. Pero otra rama o tag de aquí todavía tiene los commits viejos con la clave. Un `git push --all` y se filtra igual. ¿Podemos deshacernos de eso?",
    "sim.leakedSecret.r.ignoredButTracked":
        "Espera, ¡¿`.env` ya está en el `.gitignore`, pero sigue en el commit?! Pensé que el `.gitignore` era justo para eso. ¿O solo vale para archivos que Git todavía no conoce?",
    "sim.leakedSecret.r.nano": "Eso no existe en esta terminal. De todos modos, yo siempre edito archivos con `nano`.",
    "sim.leakedSecret.r.filterRepo":
        "Esa es la artillería pesada para historial que ya está en GitHub. No la necesitamos: todavía no hay nada subido, son solo mis dos commits locales.",
    "sim.leakedSecret.r.look":
        "Buena idea mirar primero. El `.env` está en «Add payment provider config», el más antiguo. El commit del webhook que viene después está bien.",

    "sim.leakedSecret.f.keyOnGitHub.line1": "No… la clave ya está en GitHub. 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "Limpiar ya no sirve de nada. Tengo que llamar al proveedor de pagos y revocarla ahora mismo.",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "Un push envía todos los commits de la rama, no solo el último. Mientras un commit anterior tenga la clave, un commit que borre el archivo no cambia nada de eso. En cuanto un secreto está en GitHub, se considera filtrado: hay bots que escanean los pushes nuevos en busca de claves en cuestión de minutos, y los clones, forks y cachés guardan copias que ninguna reescritura del historial puede alcanzar. Así que sácalo de los commits antes del push, y si ya es tarde, revócalo.",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "Primero revoca la clave en el proveedor y genera una nueva, que solo va en el `.env` local o en el gestor de secretos del equipo. Después limpia: reescribe la rama sin `.env` (o usa `git filter-repo` si está muy atrás en el historial), haz force push y pide al soporte de GitHub que borre las vistas en caché. Revisa los logs del proveedor para ver para qué se usó la clave vieja, y cuéntale al equipo lo que pasó.",

    "sim.leakedSecret.outro1": "Subido, y ni rastro de la clave 🙌 Ahora mismo abro el PR.",
    "sim.leakedSecret.outro2":
        "Y con `.env` en el `.gitignore`, ya no le puede pasar a nadie más. ¡Muchísimas gracias!",

    "sim.leakedSecret.debrief.summary":
        "El `.env` de Aylin con la clave de pagos de producción se había colado en su commit de config, y su commit del webhook estaba encima. Un commit que borrara el archivo no habría servido: un push envía todo el historial, y el commit anterior igual habría llevado la clave a GitHub. Como todavía no había nada subido, se pudo reescribir ese mismo commit sin `.env`, y ahora el `.gitignore` lo deja fuera para siempre.",
    "sim.leakedSecret.debrief.note.edit": "pon `edit` delante de «Add payment provider config»",
    "sim.leakedSecret.debrief.note.ignore": "añade la línea `.env`",
    "sim.leakedSecret.debrief.tip":
        "Mira lo que estás a punto de subir (`git log -p` o `git show --stat`), y pon `.env` en el `.gitignore` antes del primer commit. El historial que todavía no subiste se puede reescribir. Si un secreto ya se subió, primero revócalo y después limpia. Y no cuentes con la push protection de GitHub: solo reconoce formatos de clave conocidos.",
};

export default leakedSecret;
