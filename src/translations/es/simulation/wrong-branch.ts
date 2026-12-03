const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "Commit directo en main",
    "sim.wrongBranch.teaser": "Sin querer hice commit directo en main, y ahora GitHub rechaza mi push 😅",

    "sim.wrongBranch.intro1": "Oye, ¿tienes un minuto? Creo que rompí algo 😅",
    "sim.wrongBranch.intro2":
        "Mi fix para el formulario de newsletter ya está listo, dos commits. Pero cuando hago push, GitHub dice que no. Échale un ojo a la terminal.",
    "sim.wrongBranch.intro3":
        "Jonas dijo esta mañana que aquí nada va directo a main, todo pasa por una rama y un pull request. ¿Puedes mover mis dos commits a `fix/newsletter-form` y subir esa rama?",

    "sim.wrongBranch.q.pushed": "¿Llegó algo a GitHub?",
    "sim.wrongBranch.a.pushed": "No, el push fue rechazado. Así que los dos commits solo existen aquí en mi laptop.",
    "sim.wrongBranch.q.why": "¿Por qué lo rechaza GitHub?",
    "sim.wrongBranch.a.why":
        "Nuestro main está protegido: todo tiene que entrar por pull request, para que alguien lo revise antes. Ni siquiera Jonas puede hacer push directo a main.",
    "sim.wrongBranch.q.keep": "¿Quieres conservar los commits?",
    "sim.wrongBranch.a.keep": "¡Sí, claro! La validación funciona. Solo que no va en main.",

    "sim.wrongBranch.hint1":
        "Alguien me dijo que una rama es solo una etiqueta pegada a un commit. ¿Podemos pegarle una etiqueta nueva a mi último commit? Algo como `git branch fix/newsletter-form`.",
    "sim.wrongBranch.hint2":
        "Mis commits ya están a salvo en la rama. Mi main tiene que quedar otra vez exactamente igual que el de GitHub, y `origin/main` es lo que tiene GitHub: `git reset --hard origin/main` mientras estás en main.",
    "sim.wrongBranch.hint3":
        "Ahora solo falta subir la rama. La primera vez, Git necesita saber adónde va: `git push -u origin fix/newsletter-form`. El `-u` lo recuerda para la próxima.",
    "sim.wrongBranch.hint4":
        "Todo en orden: `git branch fix/newsletter-form` (guardar), `git reset --hard origin/main` (limpiar main), `git push -u origin fix/newsletter-form` (subir).",

    "sim.wrongBranch.goal.branch": "Mis dos commits están en una rama llamada `fix/newsletter-form`",
    "sim.wrongBranch.goal.main": "Mi main vuelve a coincidir con GitHub, sin nada mío encima",
    "sim.wrongBranch.goal.pushed": "La rama está en GitHub, así puedo abrir el pull request",
    "sim.wrongBranch.bonus": "Mis commits nunca desaparecen, ni por un momento",

    "sim.wrongBranch.r.lost1": "Espera… ¡¿dónde están mis dos commits?! 😰",
    "sim.wrongBranch.r.lost2": "Por favor dime que no se perdieron.",
    "sim.wrongBranch.r.recovered": "¡Uf, volvieron! ¿Cómo los encontraste?",
    "sim.wrongBranch.r.pushMainAgain": "¿Ves? Eso mismo me salió a mí. main no acepta nada directo.",
    "sim.wrongBranch.r.upstreamMismatch":
        "Ah, como antes la rama era main, sigue enganchada a `origin/main`. Git quiere saber adónde tiene que ir ahora.",
    "sim.wrongBranch.r.status": "«Your branch is ahead of 'origin/main' by 2 commits»: esos son los míos, ¿no?",
    "sim.wrongBranch.r.log": "Sí, los dos de arriba son míos. El resto es del equipo.",
    "sim.wrongBranch.r.wrongName":
        "¡Ah, la rama ya está! Solo que Jonas dijo que las ramas de fix siempre se llaman `fix/…`. ¿Puedes renombrarla a `fix/newsletter-form`?",
    "sim.wrongBranch.r.branchCreated": "¡Genial, la rama ya está! Pero main todavía tiene mis commits, ¿no?",
    "sim.wrongBranch.r.mainClean": "Y main está limpio otra vez. ¿Ahora solo falta subirla?",

    "sim.wrongBranch.outro1": "¡Ahí está! Abro el pull request ya mismo.",
    "sim.wrongBranch.outro2": "Gracias, de verdad me salvaste el día 🙌",

    "sim.wrongBranch.debrief.summary":
        "Los dos commits de Lena estaban bien, solo que estaban en su main local, y GitHub solo acepta cambios en main a través de pull requests. Una rama es solo un puntero a un commit, así que no hubo que copiar nada: una rama nueva apuntó a su trabajo, main volvió a `origin/main` y la rama se subió a GitHub.",
    "sim.wrongBranch.debrief.tip":
        "Primero guarda, después haz el reset. Mientras una rama apunte a tu trabajo, `git reset --hard` no puede perderlo. Y si alguna vez pasa, `git reflog` recuerda cada commit en el que estuvo HEAD.",
};

export default wrongBranch;
