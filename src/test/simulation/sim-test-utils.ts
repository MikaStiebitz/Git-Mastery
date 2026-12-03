import { ProgressManager } from "~/models/ProgressManager";
import { SimulationSession } from "~/simulation/session";
import { translations } from "~/translations";
import { SIM_STRINGS } from "~/simulation/strings";
import type { ChatLine, Scenario, SimEvent } from "~/simulation/types";

/** A fresh sitting at the colleague's desk, with the intro already said. */
export function sit(scenario: Scenario): SimulationSession {
    const session = new SimulationSession(scenario, new ProgressManager());
    session.start();
    return session;
}

/** Run several commands; returns every event they caused, in order. */
export function play(session: SimulationSession, ...commands: string[]): SimEvent[] {
    return commands.flatMap(command => session.run(command).events);
}

/** The translation keys of every chat line in a list of events. */
export function said(events: SimEvent[]): string[] {
    return events.flatMap(event => (event.type === "chat" ? [event.line.key] : []));
}

/** Write a file in the colleague's working tree, the way saving in the editor does, and judge it. */
export function save(session: SimulationSession, path: string, content: string): SimEvent[] {
    session.fileSystem.writeFile(path.startsWith("/") ? path : `/${path}`, content);
    return session.afterFileSave();
}

/** Every translation key a case can show, with the placeholders its line fills in. */
export function keysOf(scenario: Scenario): { key: string; vars: string[] }[] {
    const line = (l: ChatLine) => ({ key: l.key, vars: Object.keys(l.vars ?? {}) });
    const plain = (key: string) => ({ key, vars: [] });
    const people = [scenario.colleague, ...Object.values(scenario.teammates ?? {})];
    return [
        plain(scenario.titleKey),
        plain(scenario.teaserKey),
        ...people.map(person => plain(person.roleKey)),
        ...scenario.intro.map(line),
        ...scenario.questions.flatMap(q => [plain(q.askKey), ...q.answer.map(line)]),
        ...scenario.hints.map(h => plain(h.key)),
        ...scenario.goals.map(g => plain(g.labelKey)),
        plain(scenario.bonus.labelKey),
        ...scenario.reactions.flatMap(r => r.lines.map(line)),
        ...(scenario.interrupts ?? []).flatMap(i => i.lines.map(line)),
        ...scenario.failures.flatMap(f => [...f.lines.map(line), plain(f.explanationKey), plain(f.rescueKey)]),
        ...scenario.outro.map(line),
        plain(scenario.debrief.summaryKey),
        plain(scenario.debrief.tipKey),
        ...scenario.debrief.solution.flatMap(step => (typeof step === "string" ? [] : [plain(step.noteKey)])),
    ];
}

/**
 * What a case is missing in one language: keys without text, and `{placeholders}` no line fills in.
 * Empty means every line the case can show reads properly in that language.
 */
export function missingStrings(scenario: Scenario, lang: keyof typeof translations): string[] {
    // A case's lines come from its own dictionary; role titles and the like from the global one.
    const dictionary = { ...(translations[lang] as Record<string, string>), ...SIM_STRINGS[lang] };
    const problems: string[] = [];
    for (const { key, vars } of keysOf(scenario)) {
        const text = dictionary[key];
        if (!text?.trim()) {
            problems.push(`missing: ${key}`);
            continue;
        }
        for (const match of text.matchAll(/\{(\w+)\}/g)) {
            if (!vars.includes(match[1]!)) problems.push(`${key}: {${match[1]}} is never filled`);
        }
    }
    return problems;
}
