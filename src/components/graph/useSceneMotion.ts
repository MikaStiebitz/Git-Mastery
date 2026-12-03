"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { NODE_R, edgePath, type Scene } from "./scene";

/**
 * The motion engine of the living graph.
 *
 * React renders every node, pill and row text at its final position, so a paused tab, a reduced-
 * motion setting or a screenshot always shows the true state. When the scene changes, this hook
 * runs a single timeline from where everything was on screen to where it now belongs, writing
 * transforms straight to the elements: commits grow out of their parents, labels travel to their
 * new commit, edges are recomputed from the moving nodes every frame so they never come apart.
 * Elements that leave the scene stay mounted until they have shrunk into their parent or faded.
 */

interface Placement {
    x: number;
    y: number;
    opacity: number;
    scale: number;
}

type Kind = "node" | "pill" | "text";

export interface RenderedScene extends Scene {
    /** Keys of elements that are only rendered to animate out. */
    exiting: ReadonlySet<string>;
}

export interface MotionRegistry {
    /** Ref callback for a positioned element (node wrapper, pill, row text). */
    element: (key: string) => (el: HTMLElement | null) => void;
    /** Ref callback for an edge path. */
    edge: (key: string) => (el: SVGPathElement | null) => void;
}

const DURATION = 0.85;
const INTRO_DURATION = 0.45;
const GHOST_NODE_OPACITY = 0.5;
const GHOST_PILL_OPACITY = 0.6;

/** When each kind of element moves, as a window of the whole timeline. */
const WINDOWS: Record<string, [number, number]> = {
    node: [0, 0.62],
    text: [0.04, 0.66],
    pill: [0.22, 1],
    ghostPill: [0.6, 1],
    exit: [0, 0.4],
};

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutQuint = (t: number): number => 1 - Math.pow(1 - t, 5);
/** A small overshoot for labels landing on their commit: they snap into place like a keycap. */
const easeOutBack = (t: number): number => {
    const c1 = 1.25;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

function kindOf(key: string): Kind {
    if (key.startsWith("n:")) return "node";
    if (key.startsWith("p:")) return "pill";
    return "text";
}

/** Where each element of a scene sits when nothing is moving. */
function restingPlacements(scene: Scene): Map<string, Placement> {
    const out = new Map<string, Placement>();
    for (const node of scene.nodes.values()) {
        out.set(node.key, { x: node.x, y: node.y, opacity: node.ghost ? GHOST_NODE_OPACITY : 1, scale: 1 });
    }
    for (const pill of scene.pills.values()) {
        out.set(pill.key, { x: pill.x, y: pill.y, opacity: pill.ghost ? GHOST_PILL_OPACITY : 1, scale: 1 });
    }
    for (const text of scene.texts.values()) {
        out.set(text.key, { x: text.x, y: text.y, opacity: text.ghost ? 0.7 : 1, scale: 1 });
    }
    return out;
}

function writePlacement(el: HTMLElement, kind: Kind, p: Placement): void {
    if (kind === "node") {
        el.style.transform = `translate(${p.x - NODE_R}px, ${p.y - NODE_R}px) scale(${p.scale})`;
    } else if (kind === "pill") {
        el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.scale})`;
    } else {
        el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
    el.style.opacity = String(p.opacity);
}

/** The inline style React renders for an element: its resting placement. */
export function restingStyle(key: string, scene: Scene): { transform: string; opacity: number } | undefined {
    const kind = kindOf(key);
    if (kind === "node") {
        const node = scene.nodes.get(key);
        if (!node) return undefined;
        return {
            transform: `translate(${node.x - NODE_R}px, ${node.y - NODE_R}px) scale(1)`,
            opacity: node.ghost ? GHOST_NODE_OPACITY : 1,
        };
    }
    if (kind === "pill") {
        const pill = scene.pills.get(key);
        if (!pill) return undefined;
        return {
            transform: `translate(${pill.x}px, ${pill.y}px) scale(1)`,
            opacity: pill.ghost ? GHOST_PILL_OPACITY : 1,
        };
    }
    const text = scene.texts.get(key);
    if (!text) return undefined;
    return { transform: `translate(${text.x}px, ${text.y}px)`, opacity: text.ghost ? 0.7 : 1 };
}

/** The scene plus whatever is still on screen from the previous one, marked as leaving. */
function withExiting(scene: Scene, previous: RenderedScene | null): RenderedScene {
    if (!previous) return { ...scene, exiting: new Set() };
    const nodes = new Map(scene.nodes);
    const pills = new Map(scene.pills);
    const texts = new Map(scene.texts);
    const edges = new Map(scene.edges);
    const exiting = new Set<string>();
    for (const [key, node] of previous.nodes) {
        if (nodes.has(key)) continue;
        nodes.set(key, node);
        exiting.add(key);
    }
    for (const [key, pill] of previous.pills) {
        if (pills.has(key)) continue;
        pills.set(key, pill);
        exiting.add(key);
    }
    for (const [key, text] of previous.texts) {
        if (texts.has(key)) continue;
        texts.set(key, text);
        exiting.add(key);
    }
    for (const [key, edge] of previous.edges) {
        if (edges.has(key)) continue;
        edges.set(key, edge);
        exiting.add(key);
    }
    return { ...scene, nodes, pills, texts, edges, exiting };
}

export interface SceneMotion {
    rendered: RenderedScene;
    registry: MotionRegistry;
    /** Jump to `from` and play the transition to the current scene again. */
    replay: (from: Scene) => void;
    /** A transition is running. */
    animating: boolean;
}

export function useSceneMotion(scene: Scene, reducedMotion: boolean): SceneMotion {
    const elements = useRef(new Map<string, HTMLElement>());
    const edgeEls = useRef(new Map<string, SVGPathElement>());
    const elementRefs = useRef(new Map<string, (el: HTMLElement | null) => void>());
    const edgeRefs = useRef(new Map<string, (el: SVGPathElement | null) => void>());
    const displayed = useRef(new Map<string, Placement>());
    const tween = useRef<gsap.core.Tween | null>(null);
    const lastRendered = useRef<RenderedScene | null>(null);
    const replayFrom = useRef<Scene | null>(null);
    const [replayToken, setReplayToken] = useState(0);
    const [settledScene, setSettledScene] = useState<Scene | null>(null);
    const [animating, setAnimating] = useState(false);
    const lastDraftParent = useRef<string | null>(null);

    const rendered = useMemo<RenderedScene>(
        () => (settledScene === scene ? { ...scene, exiting: new Set() } : withExiting(scene, lastRendered.current)),
        // lastRendered is read on purpose without being a dependency: it is the previous frame.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [scene, settledScene],
    );

    const registry = useMemo<MotionRegistry>(
        () => ({
            element: (key: string) => {
                let ref = elementRefs.current.get(key);
                if (!ref) {
                    ref = (el: HTMLElement | null) => {
                        if (el) elements.current.set(key, el);
                        else elements.current.delete(key);
                    };
                    elementRefs.current.set(key, ref);
                }
                return ref;
            },
            edge: (key: string) => {
                let ref = edgeRefs.current.get(key);
                if (!ref) {
                    ref = (el: SVGPathElement | null) => {
                        if (el) edgeEls.current.set(key, el);
                        else edgeEls.current.delete(key);
                    };
                    edgeRefs.current.set(key, ref);
                }
                return ref;
            },
        }),
        [],
    );

    const replay = useCallback((from: Scene) => {
        replayFrom.current = from;
        setReplayToken(token => token + 1);
    }, []);

    // The next scene's leaving elements are whatever is on screen now and not in it.
    useLayoutEffect(() => {
        lastRendered.current = rendered;
    }, [rendered]);

    useLayoutEffect(() => {
        const input = scene;
        const scene_ = rendered;
        tween.current?.kill();
        tween.current = null;

        const targets = restingPlacements(scene_);
        const fromScene = replayFrom.current;
        replayFrom.current = null;
        const source = fromScene ? restingPlacements(fromScene) : displayed.current;

        // Leaving elements shrink into their parent (a commit), or fade where they are.
        for (const key of scene_.exiting) {
            const current = displayed.current.get(key) ?? targets.get(key);
            if (!current) continue;
            if (key.startsWith("n:")) {
                const parent = scene_.nodes.get(key)?.parent;
                const parentTarget = parent ? targets.get(`n:${parent}`) : undefined;
                targets.set(
                    key,
                    parentTarget
                        ? { x: parentTarget.x, y: parentTarget.y, opacity: 0, scale: 0.3 }
                        : { ...current, opacity: 0, scale: 0.3 },
                );
            } else {
                targets.set(key, { ...current, opacity: 0, scale: current.scale });
            }
        }

        // Where everything starts: on screen now (or the replay's "before"), or, for newcomers,
        // where they come from. A commit grows out of its parent, or out of the draft it replaces.
        const draft = source.get("n:draft");
        const draftParent = fromScene ? fromScene.nodes.get("n:draft")?.parent : lastDraftParent.current;
        // A new commit on the draft's parent takes the draft's place. When changes are left over
        // (only some files were committed), a new draft slides up out of the way.
        let draftTaken = !draft;
        const starts = new Map<string, Placement>();
        const orderedKeys = [...targets.keys()].sort((a, b) => {
            const na = scene_.nodes.get(a)?.commit?.seq ?? 0;
            const nb = scene_.nodes.get(b)?.commit?.seq ?? 0;
            return na - nb;
        });
        // The first paint of a graph fades in where everything belongs; growing the whole history
        // out of its root every time the graph tab opens would be noise, not information.
        const intro = !fromScene && displayed.current.size === 0;
        for (const key of orderedKeys) {
            const target = targets.get(key)!;
            if (intro) {
                starts.set(key, { ...target, opacity: 0 });
                continue;
            }
            const known = source.get(key);
            if (known) {
                starts.set(key, known);
                continue;
            }
            if (key.startsWith("n:")) {
                const node = scene_.nodes.get(key);
                if (!draftTaken && draft && node?.kind === "commit" && node.parent === (draftParent ?? null)) {
                    starts.set(key, { ...draft });
                    draftTaken = true;
                    continue;
                }
                const parent = node?.parent
                    ? (source.get(`n:${node.parent}`) ?? starts.get(`n:${node.parent}`))
                    : undefined;
                starts.set(
                    key,
                    parent
                        ? { x: parent.x, y: parent.y, opacity: 0, scale: 0.3 }
                        : { ...target, opacity: 0, scale: 0.3 },
                );
            } else if (key.startsWith("p:")) {
                starts.set(key, { ...target, opacity: 0, scale: 0.6 });
            } else {
                starts.set(key, { ...target, opacity: 0 });
            }
        }
        lastDraftParent.current = input.nodes.get("n:draft")?.parent ?? null;
        // The commit that took the draft's place grows out of it, so the draft just fades where it is.
        if (draft && draftTaken && scene_.exiting.has("n:draft")) {
            const current = displayed.current.get("n:draft") ?? draft;
            targets.set("n:draft", { ...current, opacity: 0, scale: 1 });
        }

        const nodeOf = (id: string, frame: Map<string, Placement>) => frame.get(`n:${id}`);
        const frame = (t: number) => {
            const current = new Map<string, Placement>();
            for (const [key, target] of targets) {
                const start = starts.get(key) ?? target;
                const kind = kindOf(key);
                const pill = kind === "pill" ? scene_.pills.get(key) : undefined;
                const window = scene_.exiting.has(key)
                    ? WINDOWS.exit!
                    : pill?.ghost
                      ? WINDOWS.ghostPill!
                      : WINDOWS[kind]!;
                const local = clamp01((t - window[0]) / (window[1] - window[0]));
                const moving = start.x !== target.x || start.y !== target.y;
                const eased = kind === "pill" && moving && !pill?.ghost ? easeOutBack(local) : easeOutQuint(local);
                const fade = easeOutQuint(local);
                const placement = {
                    x: lerp(start.x, target.x, eased),
                    y: lerp(start.y, target.y, eased),
                    opacity: lerp(start.opacity, target.opacity, fade),
                    scale: lerp(start.scale, target.scale, eased),
                };
                current.set(key, placement);
                const el = elements.current.get(key);
                if (el) writePlacement(el, kind, placement);
            }
            for (const [key, edge] of scene_.edges) {
                const path = edgeEls.current.get(key);
                if (!path) continue;
                const child = nodeOf(edge.child, current);
                const parent = nodeOf(edge.parent, current);
                if (!child || !parent) {
                    path.style.opacity = "0";
                    continue;
                }
                path.setAttribute("d", edgePath(parent, child, edge.merge));
                const visible = Math.min(child.opacity, parent.opacity, 1);
                path.style.opacity = String(edge.ghost ? Math.min(visible, GHOST_NODE_OPACITY) : visible);
            }
            displayed.current = current;
        };

        const moves = [...targets].some(([key, target]) => {
            const start = starts.get(key);
            return (
                !start ||
                start.x !== target.x ||
                start.y !== target.y ||
                start.opacity !== target.opacity ||
                start.scale !== target.scale
            );
        });

        const finish = () => {
            frame(1);
            tween.current = null;
            setAnimating(false);
            if (scene_.exiting.size > 0) setSettledScene(input);
        };

        if (reducedMotion || !moves) {
            finish();
            return;
        }

        frame(0);
        setAnimating(true);
        const state = { t: 0 };
        tween.current = gsap.to(state, {
            t: 1,
            duration: intro ? INTRO_DURATION : DURATION,
            ease: "none",
            onUpdate: () => frame(state.t),
            onComplete: finish,
        });
        // The engine owns the transition for this scene; a new scene or a replay restarts it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scene, replayToken, reducedMotion]);

    // Stop the timeline when the graph unmounts.
    useLayoutEffect(
        () => () => {
            tween.current?.kill();
        },
        [],
    );

    return { rendered, registry, replay, animating };
}
