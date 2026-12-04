/**
 * Modo aula: la portada, unirse a una clase, la página de clase del estudiante, roles y errores.
 * Las pantallas solo para docentes están en `classroomTeacher.ts` (claves `classroom.teacher.*`).
 */
const classroom = {
    // Roles, elegidos al registrarse
    "classroom.role.label": "¿Qué te trae por aquí?",
    "classroom.account.teacherTitle": "Tu cuenta de docente",
    "classroom.account.teacherDescription":
        "Gratis y sin correo electrónico. Con ella preparas clases y ves cuánto ha avanzado cada estudiante.",
    "classroom.account.studentTitle": "Tu cuenta para la clase",
    "classroom.account.studentDescription":
        "Gratis y sin correo electrónico. Todo lo que ya has jugado en este dispositivo se viene contigo.",
    "classroom.role.student": "Estoy aprendiendo",
    "classroom.role.studentHint": "Juega niveles y únete a la clase de tu docente con un código.",
    "classroom.role.teacher": "Doy clase",
    "classroom.role.teacherHint": "Crea una clase con los niveles que quieras y sigue el progreso de cada estudiante.",
    "classroom.role.required": "Elige si estás aprendiendo o das clase.",
    "classroom.role.nameStudent": "Estudiante",
    "classroom.role.nameTeacher": "Docente",

    // Errores de la API del aula
    "classroom.error.not_teacher": "Solo las cuentas de docente pueden crear y gestionar clases.",
    "classroom.error.not_student":
        "Las cuentas de docente no pueden unirse a clases. Primero cambia tu rol a estudiante en los ajustes de la cuenta.",
    "classroom.error.invalid_name": "Ponle a la clase un nombre de 60 caracteres como máximo.",
    "classroom.error.invalid_note": "La nota para la clase puede tener como máximo 500 caracteres.",
    "classroom.error.invalid_due": "Esa fecha límite no es válida.",
    "classroom.error.unknown_level": "Uno de los niveles ya no existe. Recarga la página y vuelve a intentarlo.",
    "classroom.error.too_many_levels": "Una clase puede tener como máximo 120 niveles.",
    "classroom.error.too_many_classes": "Has llegado al límite de clases por cuenta.",
    "classroom.error.class_not_found": "No hay ninguna clase con este código. Revisa que no tenga erratas.",
    "classroom.error.class_closed":
        "Esta clase no admite estudiantes nuevos ahora mismo. Pide a tu docente que abra la inscripción.",
    "classroom.error.class_full": "Esta clase está llena.",
    "classroom.error.invalid_code": "Un código de clase tiene 8 letras y números, como ABCD-EF23.",
    "classroom.error.member_not_found": "Esta persona ya no forma parte de la clase.",
    "classroom.error.owns_classes": "Elimina tus clases antes de cambiar a una cuenta de estudiante.",
    "classroom.error.member_of_classes": "Sal de tus clases antes de cambiar a una cuenta de docente.",
    "classroom.error.rate_limited": "Demasiados intentos. Espera un minuto y vuelve a intentarlo.",
    "classroom.error.network_error":
        "No se puede contactar con el servidor. Comprueba tu conexión y vuelve a intentarlo.",
    "classroom.error.storage_quota_exhausted": "El guardado está en pausa por hoy. Vuelve a intentarlo más tarde.",
    "classroom.error.unauthorized": "Tu sesión se ha cerrado. Vuelve a iniciar sesión para continuar.",
    "classroom.error.accounts_disabled": "El modo aula no está disponible en esta versión del sitio.",
    "classroom.error.unknown": "Algo ha salido mal. Vuelve a intentarlo.",

    // Navegación
    "classroom.nav": "Aula",

    // Común
    "classroom.hub.title": "Aula",
    "classroom.disabled": "El modo aula necesita cuentas, que esta versión del sitio no tiene.",
    "classroom.loading": "Cargando…",
    "classroom.retry": "Reintentar",
    "classroom.signIn": "Iniciar sesión",
    "classroom.levelCount.one": "{count} nivel",
    "classroom.levelCount.other": "{count} niveles",

    // Portada
    "classroom.hub.leadSignedOut":
        "Enseña Git con el juego de verdad: elige los niveles, comparte un código y mira hasta dónde llega cada estudiante.",
    "classroom.hub.leadTeacher": "Tus clases y cuánto han avanzado tus estudiantes en ellas.",
    "classroom.hub.leadStudent": "Las clases en las que estás. Con un código nuevo puedes unirte a otra.",

    // Explicación para quien no ha iniciado sesión
    "classroom.intro.title": "Cómo funciona una clase",
    "classroom.intro.build": "Quien enseña prepara la clase",
    "classroom.intro.buildHint":
        "Niveles de cualquier etapa, en el orden en que se van a trabajar. La clase recibe su propio código para unirse.",
    "classroom.intro.join": "Cada estudiante se une con el código",
    "classroom.intro.joinHint":
        "Basta con crear una cuenta gratuita de estudiante y escribir el código, o abrir el enlace de invitación, que lleva directamente a la clase.",
    "classroom.intro.play": "Toda la clase juega y quien enseña sigue el progreso",
    "classroom.intro.playHint":
        "Los niveles de la clase son los del juego de verdad. Quien enseña ve quién ha superado qué, estrellas incluidas, a medida que se sincroniza el progreso.",
    "classroom.intro.teacherCta": "Crear cuenta de docente",
    "classroom.intro.studentCta": "Tengo un código de clase",
    "classroom.intro.free": "Las cuentas son gratis y no piden correo. ¿Ya tienes una?",
    "classroom.intro.signIn": "Iniciar sesión",

    // Portada del estudiante
    "classroom.student.firstTitle": "Únete a tu clase",
    "classroom.student.firstLead":
        "Tu docente tiene un código de clase como ABCD-EF23, o un enlace que te lleva directamente a ella. Escribe el código aquí.",
    "classroom.student.noClassYet": "¿No estás en ninguna clase? Puedes jugar todos los niveles igualmente.",
    "classroom.student.playAnyway": "Ir a los niveles",
    "classroom.student.classesTitle": "Tus clases",
    "classroom.student.refresh": "Actualizar tus clases",
    "classroom.student.joinAnother": "Únete a otra clase",
    "classroom.student.joinAnotherHint": "¿Te han dado un código nuevo? Escríbelo aquí.",
    "classroom.student.limit": "Una cuenta puede estar en {max} clases como máximo. Sal de una para unirte a otra.",
    "classroom.student.done": "Completada",
    "classroom.student.next": "Siguiente:",
    "classroom.student.continue": "Continuar",
    "classroom.student.continueIn": "Continuar en {class}",
    "classroom.student.progressLabel": "Progreso en {class}",

    // El campo del código de clase
    "classroom.join.codeLabel": "Código de clase",
    "classroom.join.codeHint": "8 letras y números. Las mayúsculas y el guion se ponen solos.",
    "classroom.join.lookalike":
        "Los códigos de clase nunca usan I, L, O, 0 ni 1. Revisa si se ha colado un carácter parecido.",
    "classroom.join.action": "Unirme",
    "classroom.join.joining": "Uniéndote…",
    "classroom.join.joined": "Te has unido",
    "classroom.join.findClass": "Buscar clase",

    // La página de invitación
    "classroom.join.title": "Únete a una clase",
    "classroom.join.manualLead": "Escribe el código de clase que te ha dado tu docente.",
    "classroom.join.badLink": "El código de este enlace está incompleto. Compáralo con el que te ha dado tu docente.",
    "classroom.join.lead": "Te han invitado a esta clase. Únete para jugar los niveles que ha elegido tu docente.",
    "classroom.join.privacy":
        "Tu docente verá tu nombre de usuario y tu progreso en los niveles de la clase. Nada más, y el resto de la clase no verá nada de ti.",
    "classroom.join.register": "Crear cuenta y unirme",
    "classroom.join.signIn": "Iniciar sesión y unirme",
    "classroom.join.accountNote":
        "Las cuentas son gratis y no piden correo. Te unirás a la clase en cuanto inicies sesión.",
    "classroom.join.joinClass": "Unirme a la clase",
    "classroom.join.asUser": "Te unirás como {name}.",
    "classroom.join.notYou": "¿No eres tú?",
    "classroom.join.closedNotice":
        "Esta clase no admite estudiantes nuevos ahora mismo. ¿Ya estás en ella? Puedes abrirla desde aquí.",
    "classroom.join.openClass": "Abrir la clase",
    "classroom.join.signInOpen": "Iniciar sesión y abrir",
    "classroom.join.signedInAs": "Has iniciado sesión como {name}.",
    "classroom.join.notMember":
        "Esta cuenta no está en la clase, y la clase no admite estudiantes nuevos. Pide a tu docente que abra la inscripción.",
    "classroom.join.teacherTitle": "Las cuentas de docente no pueden unirse a clases",
    "classroom.join.teacherBody":
        "Has iniciado sesión con una cuenta de docente. Para unirte como estudiante, inicia sesión con una cuenta de estudiante o cambia el rol de esta cuenta en sus ajustes.",
    "classroom.join.accountSettings": "Ajustes de la cuenta",
    "classroom.join.toClasses": "Tus clases",
    "classroom.join.unknownTitle": "No hay ninguna clase con este código",

    // La página de la clase
    "classroom.class.back": "Todas las clases",
    "classroom.class.teacher": "Docente: {name}",
    "classroom.class.noteFrom": "Nota de {name}",
    "classroom.class.progress.one": "{done} de {count} nivel completado",
    "classroom.class.progress.other": "{done} de {count} niveles completados",
    "classroom.class.continue": "Continuar: {level}",
    "classroom.class.pending": "Tu docente verá el progreso nuevo en cuanto se sincronice.",
    "classroom.class.emptyTitle": "Todavía no hay niveles",
    "classroom.class.emptyBody": "Tu docente aún no ha añadido niveles a esta clase. Aparecerán aquí.",
    "classroom.class.levelsTitle": "Niveles",
    "classroom.class.sequentialHint": "En orden: cada nivel se abre cuando completas el anterior.",
    "classroom.class.graphHidden":
        "Tu docente ha desactivado el grafo de commits en esta clase, así que trabajarás solo en el terminal.",
    "classroom.class.graphViewOnly":
        "Tu docente ha puesto el grafo en solo lectura para esta clase: muestra lo que pasa, pero no puedes ejecutar comandos desde él.",
    "classroom.class.visualOff":
        "Tu docente ha desactivado el modo visual en esta clase, así que jugarás sus niveles en el terminal.",

    // Estado de cada nivel en la página de la clase, leído después del nombre del nivel
    "classroom.rail.done": "completado, {stars} de 3 estrellas",
    "classroom.rail.next": "el siguiente",
    "classroom.rail.open": "disponible",
    "classroom.rail.locked": "bloqueado hasta completar el anterior",

    // Todos los niveles de la clase superados
    "classroom.complete.title": "Clase completada",
    "classroom.complete.body.one": "Has superado el único nivel de {class}. ¡Buen trabajo!",
    "classroom.complete.body.other": "Has superado los {count} niveles de {class}. ¡Buen trabajo!",
    "classroom.complete.stars": "{stars} de {max} estrellas",

    // Salir de una clase
    "classroom.leave.label": "Salir de esta clase",
    "classroom.leave.action": "Salir de la clase",
    "classroom.leave.title": "¿Salir de «{class}»?",
    "classroom.leave.body":
        "Tu docente dejará de ver tu progreso. El progreso sigue siendo tuyo, y con el código de clase puedes volver cuando quieras.",
    "classroom.leave.confirm": "Salir",
    "classroom.leave.stay": "Quedarme",

    // Docente viendo su propia clase como estudiante
    "classroom.preview.banner":
        "Vista de estudiante: tu clase tal como la ven tus estudiantes, con tu propio progreso.",
    "classroom.preview.back": "Volver a la vista docente",
    "classroom.preview.chip": "Vista previa",

    // Clase no encontrada, sin sesión
    "classroom.missing.title": "Clase no encontrada",
    "classroom.missing.body":
        "Esta clase ya no existe o tu cuenta no forma parte de ella. Si tienes un código, puedes unirte desde el aula.",
    "classroom.missing.back": "Ir al aula",
    "classroom.signedOut.title": "Inicia sesión para ver esta clase",
    "classroom.signedOut.body":
        "Las clases van ligadas a una cuenta. Inicia sesión con la cuenta con la que te uniste o con la que das clase.",

    // La franja de la clase encima de un nivel
    "classroom.banner.label": "Clase",
    "classroom.banner.position": "Nivel {index} de {total}",
    "classroom.banner.back": "Volver a la clase",
    "classroom.banner.dismiss": "Seguir sin la clase",

    // Fechas límite
    "classroom.due.upcoming": "Entrega: {date}",
    "classroom.due.soon": "Entrega {when}",
    "classroom.due.overdue": "Venció el {date}",

    // Rol en los ajustes de la cuenta
    "classroom.role.title": "Rol",
    "classroom.role.switchToTeacher": "Cambiar a docente",
    "classroom.role.switchToStudent": "Cambiar a estudiante",
    "classroom.role.confirmTeacher":
        "Como docente puedes crear clases y seguir el progreso de tus estudiantes, pero no podrás unirte a clases. Puedes volver a cambiar cuando quieras.",
    "classroom.role.confirmStudent":
        "Como estudiante puedes unirte a clases con un código. Puedes volver a cambiar cuando quieras.",
    "classroom.role.confirmAction": "Sí, cambiar",
    "classroom.role.switched": "Rol cambiado: {role}.",
    "classroom.role.openClasses": "Ir a tus clases",
};

export default classroom;
