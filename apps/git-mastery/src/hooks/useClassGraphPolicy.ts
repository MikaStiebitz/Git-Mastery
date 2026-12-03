"use client";

import { useCallback, useSyncExternalStore } from "react";

import { useGameContext } from "~/contexts/GameContext";
import { classGraphPolicy, DEFAULT_GRAPH_POLICY, subscribeActiveClass, type ClassGraphPolicy } from "~/lib/classroom";

/**
 * The static HTML cannot know which class this tab is playing, so the server render (and the
 * hydration that has to match it) uses the game's own behaviour: graph shown, graph clickable.
 */
const readOnServer = () => DEFAULT_GRAPH_POLICY;

/**
 * How the commit graph should behave on the level being played right now: `{ visible, interactive }`
 * as the active class sets it when the level belongs to that class, and both true otherwise.
 *
 * Follows the level (it is read again whenever the game moves to another stage or level) and the
 * active class (starting a class level, or dismissing the class strip, takes effect at once).
 *
 * On a page that hydrates, the first render is the server's answer and the class's settings
 * arrive right after, so the markup always matches. Mounted on the client after that (moving from
 * one level to the next), it starts with the real answer and nothing flashes.
 */
export function useClassGraphPolicy(): ClassGraphPolicy {
    const { currentStage, currentLevel } = useGameContext();
    // `classGraphPolicy` returns shared objects, so an unchanged policy is the identical snapshot.
    const read = useCallback(() => classGraphPolicy(currentStage, currentLevel), [currentStage, currentLevel]);
    return useSyncExternalStore(subscribeActiveClass, read, readOnServer);
}
