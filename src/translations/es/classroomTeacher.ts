/** Modo aula, pantallas de docente: la lista de clases, el selector de niveles, el progreso y los ajustes. */
const classroomTeacher = {
    // Común
    "classroom.teacher.cancel": "Cancelar",
    "classroom.teacher.close": "Cerrar",
    "classroom.teacher.students.one": "{count} estudiante",
    "classroom.teacher.students.other": "{count} estudiantes",
    "classroom.teacher.levels.one": "{count} nivel",
    "classroom.teacher.levels.other": "{count} niveles",
    "classroom.teacher.joinOpen": "Inscripción abierta",
    "classroom.teacher.joinClosed": "Inscripción cerrada",
    "classroom.teacher.due": "Entrega: {date}",
    "classroom.teacher.duePast": "Venció el {date}",

    // La lista de clases
    "classroom.teacher.hub.title": "Tus clases",
    "classroom.teacher.hub.new": "Nueva clase",
    "classroom.teacher.hub.refresh": "Actualizar la lista",
    "classroom.teacher.hub.limit": "{count} de {max} clases usadas. Una cuenta puede tener hasta {max}.",
    "classroom.teacher.hub.limitReached":
        "Tienes {count} de {max} clases, el máximo por cuenta. Elimina una clase para poder crear otra.",

    // Antes de la primera clase
    "classroom.teacher.first.title": "Prepara tu primera clase",
    "classroom.teacher.first.lead":
        "En tres pasos, tus estudiantes estarán practicando Git de verdad en el navegador y tú verás aquí su progreso.",
    "classroom.teacher.first.step.create": "Crea una clase",
    "classroom.teacher.first.step.createHint":
        "Ponle un nombre que tus estudiantes reconozcan, como «4.º B Informática». Puedes partir de un curso completo.",
    "classroom.teacher.first.step.levels": "Elige los niveles",
    "classroom.teacher.first.step.levelsHint":
        "Arrastra niveles de cualquier etapa a tu plan, en el orden en que quieras que se jueguen.",
    "classroom.teacher.first.step.share": "Comparte el código",
    "classroom.teacher.first.step.shareHint":
        "Tus estudiantes se unen con el código de clase o el enlace de invitación y su propia cuenta. Aquí ves su progreso.",
    "classroom.teacher.first.cta": "Crear tu primera clase",

    // Diálogo de nueva clase
    "classroom.teacher.create.title": "Nueva clase",
    "classroom.teacher.create.description":
        "Ponle nombre y elige desde dónde empieza el plan. Los niveles concretos los eliges después.",
    "classroom.teacher.create.startFrom": "Empezar con",
    "classroom.teacher.create.empty": "Un plan vacío",
    "classroom.teacher.create.emptyHint": "Eliges tú cada nivel.",
    "classroom.teacher.create.courseLevels.one": "El curso completo: {count} nivel",
    "classroom.teacher.create.courseLevels.other": "El curso completo: {count} niveles",
    "classroom.teacher.create.submit": "Crear clase",

    // Campos del formulario
    "classroom.teacher.field.name": "Nombre de la clase",
    "classroom.teacher.field.namePlaceholder": "p. ej., 4.º B Informática",
    "classroom.teacher.field.note": "Nota para la clase",
    "classroom.teacher.field.notePlaceholder":
        "p. ej., hay que terminar la primera etapa antes de la clase del viernes.",
    "classroom.teacher.field.noteHint": "Aparece arriba en la página de la clase. Opcional.",
    "classroom.teacher.field.due": "Fecha límite",
    "classroom.teacher.field.dueClear": "Quitar fecha límite",
    "classroom.teacher.field.dueHint":
        "Opcional. Tus estudiantes la ven en la página de la clase; no se bloquea nada cuando pasa.",
    "classroom.teacher.field.dueHintSet": "Vence al final de ese día: {date}.",
    "classroom.teacher.field.sequential": "Desbloquear niveles en orden",
    "classroom.teacher.field.sequentialHint":
        "Cada nivel se abre cuando se supera el anterior. Desactivado: tus estudiantes juegan los niveles en cualquier orden.",
    "classroom.teacher.field.joinOpen": "Admitir estudiantes nuevos",
    "classroom.teacher.field.joinOpenHint":
        "Desactivado: el código deja de funcionar para quien aún no está en la clase. Quienes ya están dentro se quedan.",

    // La página de la clase
    "classroom.teacher.back": "Todas las clases",
    "classroom.teacher.preview": "Vista de estudiante",
    "classroom.teacher.sequentialChip": "En orden",
    "classroom.teacher.tabsLabel": "Secciones de la clase",
    "classroom.teacher.tab.progress": "Progreso",
    "classroom.teacher.tab.levels": "Niveles",
    "classroom.teacher.tab.settings": "Ajustes",
    "classroom.teacher.tab.unsaved": "(cambios sin guardar)",
    "classroom.teacher.leave.title": "¿Salir sin guardar?",
    "classroom.teacher.leave.body":
        "Hay cambios en esta página que aún no se han guardado. Si sales ahora, se perderán.",
    "classroom.teacher.leave.confirm": "Salir sin guardar",

    // Invitar
    "classroom.teacher.invite.label": "Invitar a estudiantes",
    "classroom.teacher.invite.codeLabel": "Código de clase",
    "classroom.teacher.invite.copyCode": "Copiar código",
    "classroom.teacher.invite.copyLink": "Copiar enlace de invitación",
    "classroom.teacher.invite.codeCopied": "Código copiado.",
    "classroom.teacher.invite.linkCopied": "Enlace de invitación copiado.",
    "classroom.teacher.invite.copyFailed": "No se ha podido copiar. Selecciona el código y cópialo a mano.",

    // Progreso
    "classroom.teacher.progress.emptyTitle": "Aún no hay nadie",
    "classroom.teacher.progress.emptyLead":
        "Escribe el código en la pizarra o comparte el enlace. Tus estudiantes se unen con su propia cuenta y van apareciendo aquí.",
    "classroom.teacher.progress.closedHint": "La inscripción está cerrada, así que el código aún no funciona.",
    "classroom.teacher.progress.openSettings": "Ábrela en Ajustes",
    "classroom.teacher.progress.noLevelsHint": "La clase aún no tiene niveles.",
    "classroom.teacher.progress.pickLevels": "Elegir niveles",
    "classroom.teacher.progress.noLevelsTitle": "Todavía no hay niveles",
    "classroom.teacher.progress.noLevelsLead":
        "Primero elige los niveles de esta clase. Después, esta página muestra quién ha superado cada uno.",
    "classroom.teacher.progress.sortLabel": "Ordenar estudiantes",
    "classroom.teacher.progress.sort.name": "Por nombre",
    "classroom.teacher.progress.sort.progress": "Por progreso",
    "classroom.teacher.progress.refresh": "Actualizar",
    "classroom.teacher.progress.refreshed": "Progreso actualizado.",
    "classroom.teacher.progress.updated": "Actualizado {time}",
    "classroom.teacher.legend.done": "Superado",
    "classroom.teacher.legend.open": "Aún no",
    "classroom.teacher.legend.head": "Jugándolo ahora",
    "classroom.teacher.legend.stars": "Estrellas conseguidas",
    "classroom.teacher.matrix.student": "Estudiante",
    "classroom.teacher.matrix.column": "{level} ({ref}): {done} de {total} estudiantes lo han superado",
    "classroom.teacher.matrix.studentLabel": "{name}: {done} de {total} niveles superados · {active}. Ver detalles",
    "classroom.teacher.matrix.active": "Última actividad: {time}",
    "classroom.teacher.matrix.neverActive": "Aún sin actividad en la clase",
    "classroom.teacher.matrix.cellDone": "superado el {date}, {stars}",
    "classroom.teacher.matrix.cellOpen": "aún sin superar",
    "classroom.teacher.matrix.cellHead": "jugándolo ahora (HEAD)",

    // Un estudiante
    "classroom.teacher.student.joined": "Se unió el {date}",
    "classroom.teacher.student.done": "{done} de {total} niveles superados",
    "classroom.teacher.student.stars": "{stars} de {max} estrellas",
    "classroom.teacher.student.progressLabel": "Niveles superados",
    "classroom.teacher.student.current": "Jugando ahora: {level}",
    "classroom.teacher.student.listLabel": "Niveles de la clase",
    "classroom.teacher.student.remove": "Quitar de la clase",
    "classroom.teacher.student.removeQuestion": "¿Quitar a {name} de «{class}»?",
    "classroom.teacher.student.removeHint":
        "Pierde el acceso a esta clase al instante. Su cuenta y su progreso en el juego se mantienen, y mientras la inscripción esté abierta puede volver con el código.",
    "classroom.teacher.student.removeConfirm": "Quitar",
    "classroom.teacher.student.removed": "{name} ya no está en la clase.",

    // La biblioteca de niveles
    "classroom.teacher.library.title": "Biblioteca de niveles",
    "classroom.teacher.library.hintWide": "Arrastra un nivel al plan o pulsa + para añadirlo al final.",
    "classroom.teacher.library.hintNarrow": "Pulsa + para añadir un nivel al final del plan.",
    "classroom.teacher.library.search": "Buscar niveles",
    "classroom.teacher.library.searchPlaceholder": "Busca, p. ej., merge o intro/3",
    "classroom.teacher.library.clearSearch": "Borrar búsqueda",
    "classroom.teacher.library.results.one": "{count} nivel encontrado",
    "classroom.teacher.library.results.other": "{count} niveles encontrados",
    "classroom.teacher.library.noMatch": "Ningún nivel coincide con «{query}».",
    "classroom.teacher.library.coverage": "{done} de {total} niveles en el plan",
    "classroom.teacher.library.addStage": "Añadir todos",
    "classroom.teacher.library.addStageLabel": "Añadir todos los niveles de {stage} al plan",
    "classroom.teacher.library.stageAllIn": "Todos los niveles de {stage} están en el plan",
    "classroom.teacher.library.toggle": "Incluir «{level}» en el plan",
    "classroom.teacher.library.add": "Añadir al plan",
    "classroom.teacher.library.inPlan": "En el plan. Pulsa para quitarlo.",
    "classroom.teacher.library.done": "Listo",

    // El plan de la clase
    "classroom.teacher.plan.title": "Plan de la clase",
    "classroom.teacher.plan.countLabel": "{count} de un máximo de {max} niveles",
    "classroom.teacher.plan.hintSequential":
        "Tus estudiantes juegan los niveles en este orden, y cada uno desbloquea el siguiente.",
    "classroom.teacher.plan.hintFree":
        "Tus estudiantes ven los niveles en este orden y pueden jugarlos en el orden que quieran.",
    "classroom.teacher.plan.addLevels": "Añadir niveles",
    "classroom.teacher.plan.clear": "Vaciar",
    "classroom.teacher.plan.clearTitle": "¿Vaciar el plan?",
    "classroom.teacher.plan.clearBody.one":
        "Esto quita el único nivel del plan. No se guarda nada hasta que pulses Guardar, así que aún puedes descartar el cambio.",
    "classroom.teacher.plan.clearBody.other":
        "Esto quita los {count} niveles del plan. No se guarda nada hasta que pulses Guardar, así que aún puedes descartar el cambio.",
    "classroom.teacher.plan.clearConfirm": "Vaciar plan",
    "classroom.teacher.plan.cleared": "Plan vaciado.",
    "classroom.teacher.plan.emptyTitle": "El plan está vacío",
    "classroom.teacher.plan.emptyWide":
        "Arrastra niveles aquí desde la biblioteca o pulsa el + que hay junto a cada uno.",
    "classroom.teacher.plan.emptyNarrow": "Pulsa «Añadir niveles» para elegir entre todas las etapas.",
    "classroom.teacher.plan.full": "El plan está lleno: una clase puede tener como máximo 120 niveles.",
    "classroom.teacher.plan.inPlan.one": "{count} nivel en el plan",
    "classroom.teacher.plan.inPlan.other": "{count} niveles en el plan",
    "classroom.teacher.plan.handle": "Reordenar {level}, posición {position} de {total}",
    "classroom.teacher.plan.handleRole": "asa para arrastrar",
    "classroom.teacher.plan.moveUp": "Subir {level}",
    "classroom.teacher.plan.moveDown": "Bajar {level}",
    "classroom.teacher.plan.remove": "Quitar {level} del plan",
    "classroom.teacher.plan.added": "Se ha añadido {level} en la posición {position}.",
    "classroom.teacher.plan.removed": "Se ha quitado {level} del plan.",
    "classroom.teacher.plan.moved": "Se ha movido {level} a la posición {position} de {total}.",
    "classroom.teacher.plan.stageAdded.one": "Se ha añadido {count} nivel de {stage}.",
    "classroom.teacher.plan.stageAdded.other": "Se han añadido {count} niveles de {stage}.",
    "classroom.teacher.plan.saved": "Plan guardado. Tus estudiantes lo verán la próxima vez que abran la clase.",
    "classroom.teacher.plan.discarded": "Cambios descartados.",

    // La barra de guardado
    "classroom.teacher.savebar.label": "Cambios sin guardar",
    "classroom.teacher.savebar.unsaved": "Cambios sin guardar",
    "classroom.teacher.savebar.added": "añadidos: {count}",
    "classroom.teacher.savebar.removed": "quitados: {count}",
    "classroom.teacher.savebar.reordered": "orden cambiado",
    "classroom.teacher.savebar.save": "Guardar",
    "classroom.teacher.savebar.discard": "Descartar",

    // Arrastrar y soltar, leído por lectores de pantalla
    "classroom.teacher.dnd.instructions":
        "Para reordenar un nivel, pulsa Espacio o Intro para agarrarlo. Usa las flechas arriba y abajo para moverlo, Espacio o Intro para soltarlo y Escape para cancelar.",
    "classroom.teacher.dnd.pickedUp": "Has agarrado {level}. Está en la posición {position} de {total}.",
    "classroom.teacher.dnd.pickedUpLibrary": "Has agarrado {level} de la biblioteca.",
    "classroom.teacher.dnd.over": "{level} está ahora en la posición {position} de {total}.",
    "classroom.teacher.dnd.overLibrary": "{level} se añadirá cerca de la posición {position}.",
    "classroom.teacher.dnd.outside": "{level} ya no está sobre el plan.",
    "classroom.teacher.dnd.dropped": "Has soltado {level} en la posición {position} de {total}.",
    "classroom.teacher.dnd.added": "Se ha añadido {level} al plan.",
    "classroom.teacher.dnd.notAdded": "{level} no se ha añadido.",
    "classroom.teacher.dnd.cancelled": "Movimiento cancelado. {level} vuelve a estar en la posición {position}.",

    // Ajustes
    "classroom.teacher.settings.title": "Ajustes de la clase",
    "classroom.teacher.settings.save": "Guardar cambios",
    "classroom.teacher.settings.saved": "Ajustes guardados.",
    "classroom.teacher.settings.discarded": "Cambios descartados.",
    "classroom.teacher.settings.graphTitle": "Grafo de commits",
    "classroom.teacher.settings.graphLead":
        "Junto al terminal, el juego dibuja el repositorio como un grafo de commits y ramas. Es la ayuda visual: tus estudiantes ven lo que hace cada comando.",
    "classroom.teacher.settings.graphVisible": "Mostrar el grafo de commits",
    "classroom.teacher.settings.graphVisibleHint":
        "Desactivado: tus estudiantes juegan los niveles de esta clase solo con el terminal.",
    "classroom.teacher.settings.graphInteractive": "Permitir hacer clic y arrastrar en el grafo",
    "classroom.teacher.settings.graphInteractiveHint":
        "Desactivado: el grafo es solo una imagen que sigue cada comando, y no se puede ejecutar nada desde él.",
    "classroom.teacher.settings.graphInteractiveNeedsGraph":
        "Solo se aplica mientras el grafo esté visible. Activa primero «Mostrar el grafo de commits».",
    "classroom.teacher.settings.visualTitle": "Modo visual",
    "classroom.teacher.settings.visualLead":
        "Además de escribir, quien juega puede elegir «Visual»: juega los comandos como cartas y ve cómo reacciona el grafo. Ayuda a aprender, pero también permite avanzar un nivel a base de clics sin pensar.",
    "classroom.teacher.settings.visualMode": "Permitir jugar con cartas (Visual)",
    "classroom.teacher.settings.visualModeHint":
        "Desactivado: los niveles de esta clase se juegan en el terminal y no se ofrece la opción «Visual».",
    "classroom.teacher.settings.visualModeNeedsGraph":
        "El modo visual se apoya en el grafo, así que está desactivado mientras el grafo esté oculto. Activa primero «Mostrar el grafo de commits».",
    "classroom.teacher.danger.title": "No se puede deshacer",
    "classroom.teacher.danger.codeTitle": "Nuevo código de clase",
    "classroom.teacher.danger.codeHint":
        "Genera un código y un enlace de invitación nuevos. Los anteriores dejan de funcionar al instante; quienes ya están en la clase se quedan.",
    "classroom.teacher.danger.codeAction": "Nuevo código",
    "classroom.teacher.danger.codeConfirmTitle": "¿Generar un nuevo código de clase?",
    "classroom.teacher.danger.codeConfirmBody":
        "El código {code} y su enlace de invitación dejarán de funcionar de inmediato. Quienes ya están en la clase siguen en ella.",
    "classroom.teacher.danger.codeConfirm": "Generar código nuevo",
    "classroom.teacher.danger.codeDone": "Nuevo código de clase: {code}. El anterior ya no funciona.",
    "classroom.teacher.danger.deleteTitle": "Eliminar clase",
    "classroom.teacher.danger.deleteHint":
        "Elimina la clase, su plan y la lista de miembros. Tus estudiantes conservan sus cuentas y su propio progreso.",
    "classroom.teacher.danger.deleteAction": "Eliminar clase",
    "classroom.teacher.danger.deleteConfirmTitle": "¿Eliminar «{name}»?",
    "classroom.teacher.danger.deleteConfirmBody":
        "La clase y su plan desaparecen para siempre, y todos sus estudiantes pierden el acceso. Su propio progreso en el juego lo conservan.",
    "classroom.teacher.danger.deleteType": "Para confirmar, escribe el nombre de la clase: «{name}»",
    "classroom.teacher.danger.deleteConfirm": "Eliminar para siempre",
};

export default classroomTeacher;
