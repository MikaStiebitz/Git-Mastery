import { memberDoneCount } from "~/lib/classroom";
import type { LevelRef, MemberProgress } from "~/lib/classroomApi";

/** How the progress matrix orders its students. */
export type MemberSort = "name" | "progress";

/**
 * The students in the order the teacher asked for.
 *
 * - `name`: alphabetical in the reader's language, ignoring case and accents, like a class list.
 * - `progress`: most levels done first, then the most recently active (who is moving now), then
 *   by name so equal rows never swap places between two refreshes.
 */
export function sortMembers(
    members: readonly MemberProgress[],
    levels: readonly LevelRef[],
    sort: MemberSort,
    language: string,
): MemberProgress[] {
    const collator = new Intl.Collator(language, { sensitivity: "base", numeric: true });
    const byName = (a: MemberProgress, b: MemberProgress) =>
        collator.compare(a.username, b.username) || (a.username < b.username ? -1 : a.username > b.username ? 1 : 0);

    if (sort === "name") return [...members].sort(byName);

    const done = new Map(members.map(member => [member.username, memberDoneCount(member, levels)]));
    const active = (member: MemberProgress) => {
        const time = member.lastActiveAt ? Date.parse(member.lastActiveAt) : NaN;
        return Number.isNaN(time) ? -Infinity : time;
    };
    return [...members].sort(
        (a, b) =>
            done.get(b.username)! - done.get(a.username)! ||
            // Two -Infinity values subtract to NaN, which `||` treats like 0: on to the name.
            active(b) - active(a) ||
            byName(a, b),
    );
}
