/**
 * Classroom mode: the hub, joining a class, the student's class page, roles and errors.
 * Teacher-only screens live in `classroomTeacher.ts` (keys `classroom.teacher.*`).
 */
const classroom = {
    // Roles, chosen at registration
    "classroom.role.label": "What brings you here?",
    "classroom.role.student": "I'm learning",
    "classroom.role.studentHint": "Play levels and join your teacher's class with a code.",
    "classroom.role.teacher": "I'm teaching",
    "classroom.role.teacherHint": "Build a class from any levels and follow every student's progress.",
    "classroom.role.required": "Choose whether you are learning or teaching.",
    "classroom.role.nameStudent": "Learner",
    "classroom.role.nameTeacher": "Teacher",

    // Errors from the classroom API
    "classroom.error.not_teacher": "Only teacher accounts can create and manage classes.",
    "classroom.error.not_student": "Teacher accounts can't join classes. Switch your role to learner in your account settings first.",
    "classroom.error.invalid_name": "Give the class a name of up to 60 characters.",
    "classroom.error.invalid_note": "The note for students can be at most 500 characters long.",
    "classroom.error.invalid_due": "That deadline isn't a valid date.",
    "classroom.error.unknown_level": "One of the levels doesn't exist anymore. Reload the page and try again.",
    "classroom.error.too_many_levels": "A class can hold at most 120 levels.",
    "classroom.error.too_many_classes": "You've reached the limit of classes for one account.",
    "classroom.error.class_not_found": "We couldn't find a class with this code. Check it for typos.",
    "classroom.error.class_closed": "This class isn't accepting new students right now. Ask your teacher to open it.",
    "classroom.error.class_full": "This class is full.",
    "classroom.error.invalid_code": "A class code has 8 letters and digits, like ABCD-EF23.",
    "classroom.error.member_not_found": "This student is no longer in the class.",
    "classroom.error.owns_classes": "Delete your classes before switching to a learner account.",
    "classroom.error.rate_limited": "Too many attempts. Wait a minute and try again.",
    "classroom.error.network_error": "Can't reach the server. Check your connection and try again.",
    "classroom.error.storage_quota_exhausted": "Saving is paused for today. Try again later.",
    "classroom.error.unauthorized": "You're signed out. Sign in again to continue.",
    "classroom.error.accounts_disabled": "Classrooms aren't available in this version of the site.",
    "classroom.error.unknown": "Something went wrong. Try again.",
};

export default classroom;
