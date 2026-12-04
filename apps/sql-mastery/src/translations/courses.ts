/**
 * UI strings for choosing between courses: the course switcher on the home page, course navigation
 * on a level page, and the playground's dataset picker. Spread into en.ts and de.ts.
 */
export const coursesEn = {
    "courses.nav": "Courses",
    "courses.switcher": "Courses",
    "courses.number": "Course {number}",
    "courses.levels": "{count} levels",
    "courses.progress": "{done} of {total} done",
    "courses.complete": "Course complete",
    "courses.locked": "Opens once the {course} course is done.",
    "courses.skip": "Skip ahead",
    "courses.skipHint":
        "Know the basics already? You can start this course right away. Your progress in {course} stays as it is.",
    "courses.skipConfirm": "Start {course} now",
    "courses.skipCancel": "Not yet",
    "courses.stageMap": "Stages of {course}",

    "level.course": "{course} course",
    "level.previous": "Previous level",
    "level.nextCourse": "Next course: {course}",
    "level.courseLocked": "This level belongs to the {course} course, which opens once {required} is done.",
    "level.courseLockedAction": "Go to the course",

    "playground.dataset": "Database",
} as const;

export type CoursesKey = keyof typeof coursesEn;

export const coursesDe: Record<CoursesKey, string> = {
    "courses.nav": "Kurse",
    "courses.switcher": "Kurse",
    "courses.number": "Kurs {number}",
    "courses.levels": "{count} Level",
    "courses.progress": "{done} von {total} geschafft",
    "courses.complete": "Kurs abgeschlossen",
    "courses.locked": "Öffnet sich, sobald der Kurs {course} geschafft ist.",
    "courses.skip": "Direkt einsteigen",
    "courses.skipHint":
        "Du kennst die Grundlagen schon? Dann kannst du diesen Kurs gleich starten. Dein Fortschritt in {course} bleibt erhalten.",
    "courses.skipConfirm": "{course} jetzt starten",
    "courses.skipCancel": "Noch nicht",
    "courses.stageMap": "Abschnitte von {course}",

    "level.course": "Kurs {course}",
    "level.previous": "Vorheriges Level",
    "level.nextCourse": "Nächster Kurs: {course}",
    "level.courseLocked": "Dieses Level gehört zum Kurs {course}. Er öffnet sich, sobald {required} geschafft ist.",
    "level.courseLockedAction": "Zum Kurs",

    "playground.dataset": "Datenbank",
};
