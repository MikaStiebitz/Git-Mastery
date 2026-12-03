import { canvasToBlob, renderCertificate } from "~/lib/certificate";
import { SHARE_COLORS as C } from "~/lib/share/palette";
import {
    branchRole,
    routeMerges,
    trimCardGraph,
    type CardGraph,
    type CardGraphEdge,
    type LaneRole,
} from "~/lib/share/cardGraph";
import {
    SHARE_FORMAT_SIZE,
    fillTemplate,
    type ShareCard,
    type ShareFormat,
    type StageStation,
} from "~/lib/share/shareCard";
import { fitText, needsTallLines, truncateToWidth } from "~/lib/share/textLayout";

/**
 * Draws a share card onto a canvas. Browser only.
 *
 * The card is a small arcade poster in the app's own vocabulary: a drenched grape surface with
 * the stage map's dot texture, the marquee face for the headline, keycaps that carry the reward,
 * the landing page's lime ticker, and — on the right — a terminal panel with the player's real
 * repository, drawn in the Git legend (grape main, cyan feature, coral fix, lime HEAD). Every
 * shadow is a hard offset with zero blur, as everywhere else in the app.
 *
 * Text is never baked in English: callers pass the translate function, and Persian lays the
 * whole card out right to left.
 */

type Translate = (key: string) => string;

export interface RenderShareOptions {
    t: Translate;
    language: string;
}

interface Fonts {
    display: string;
    sans: string;
    mono: string;
}

const FALLBACK_SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Tahoma, Arial, sans-serif';
const FALLBACK_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/**
 * The app's own faces, resolved from the CSS variables next/font sets on <html>. next/font gives
 * each face a hashed family name, so asking for "Bungee" by name would silently get a fallback.
 */
function resolveFonts(): Fonts {
    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(name).trim();
    const bungee = read("--font-bungee");
    const geist = read("--font-geist-sans");
    const mono = read("--font-geist-mono");
    const sans = geist ? `${geist}, ${FALLBACK_SANS}` : FALLBACK_SANS;
    return {
        display: bungee ? `${bungee}, ${sans}` : `"Arial Black", ${sans}`,
        sans,
        mono: mono ? `${mono}, ${FALLBACK_MONO}` : FALLBACK_MONO,
    };
}

async function loadFonts(fonts: Fonts, sample: string): Promise<void> {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    const wanted = [
        `400 64px ${fonts.display}`,
        `600 32px ${fonts.sans}`,
        `700 32px ${fonts.sans}`,
        `400 32px ${fonts.mono}`,
        `600 32px ${fonts.mono}`,
    ];
    // A face that fails to load falls back to the next family in its stack; that is fine.
    await Promise.allSettled(wanted.map(font => document.fonts.load(font, sample)));
}

/* ─── Layout specs ─────────────────────────────────────────────────────────────────────────── */

interface Spec {
    width: number;
    height: number;
    pad: number;
    /** Header: keycap size and wordmark size. */
    mark: number;
    word: number;
    headerTop: number;
    kicker: number;
    title: { max: number; min: number; lines: number };
    sub: number;
    star: number;
    label: number;
    keycap: number;
    statValue: number;
    statLabel: number;
    gap: number;
    ticker: { center: number; height: number; angle: number; size: number };
    dot: { spacing: number; radius: number };
    term: { radius: number; bar: number; border: number; sticker: number; path: number; tilt: number };
    /** Where the hero text and the art go. Filled in per format. */
    layout: "side" | "split" | "stack";
}

const SPECS: Record<Exclude<ShareFormat, "certificate">, Spec> = {
    landscape: {
        ...SHARE_FORMAT_SIZE.landscape,
        pad: 60,
        mark: 52,
        word: 28,
        headerTop: 50,
        kicker: 22,
        title: { max: 62, min: 36, lines: 3 },
        sub: 26,
        star: 40,
        label: 22,
        keycap: 22,
        statValue: 40,
        statLabel: 18,
        gap: 22,
        ticker: { center: 590, height: 62, angle: -2, size: 24 },
        dot: { spacing: 28, radius: 2.2 },
        term: { radius: 26, bar: 46, border: 3, sticker: 14, path: 17, tilt: 1.6 },
        layout: "side",
    },
    square: {
        ...SHARE_FORMAT_SIZE.square,
        pad: 72,
        mark: 64,
        word: 34,
        headerTop: 68,
        kicker: 28,
        title: { max: 84, min: 46, lines: 3 },
        sub: 32,
        star: 54,
        label: 26,
        keycap: 26,
        statValue: 52,
        statLabel: 22,
        gap: 28,
        ticker: { center: 1010, height: 78, angle: -2.5, size: 30 },
        dot: { spacing: 32, radius: 2.6 },
        term: { radius: 30, bar: 54, border: 3, sticker: 16, path: 20, tilt: 1.5 },
        layout: "split",
    },
    story: {
        ...SHARE_FORMAT_SIZE.story,
        pad: 90,
        mark: 92,
        word: 50,
        headerTop: 130,
        kicker: 38,
        title: { max: 118, min: 60, lines: 4 },
        sub: 44,
        star: 78,
        label: 36,
        keycap: 36,
        statValue: 72,
        statLabel: 30,
        gap: 40,
        ticker: { center: 1706, height: 104, angle: -3, size: 42 },
        dot: { spacing: 40, radius: 3.2 },
        term: { radius: 36, bar: 66, border: 4, sticker: 20, path: 26, tilt: -1.5 },
        layout: "stack",
    },
};

/* ─── Card content ─────────────────────────────────────────────────────────────────────────── */

interface Stat {
    value: string;
    label: string;
    tone: string;
}

type Art =
    | { kind: "graph"; path: string; graph: CardGraph | null; commands: string[] }
    | { kind: "rail"; path: string; stations: StageStation[]; current: number }
    | { kind: "score"; path: string; scoreLabel: string; score: string; best: string | null };

interface Hero {
    kicker: string;
    title: string;
    subtitle?: string;
    stars?: { count: number; label: string };
    stats?: Stat[];
    keycap?: { text: string; face: string; edge: string };
    ticker: string;
    art: Art;
}

function buildHero(card: ShareCard, t: Translate, language: string): Hero {
    const number = (value: number) => value.toLocaleString(language);
    switch (card.kind) {
        case "level": {
            const starLabel = t(`share.card.stars${Math.max(1, Math.min(3, card.stars))}`);
            return {
                kicker: fillTemplate(t("share.card.levelKicker"), { level: card.levelId, stage: card.stageName }),
                title: card.levelName,
                stars: { count: card.stars, label: starLabel },
                keycap: {
                    text: t(card.stageCleared ? "share.card.stageCleared" : "share.card.levelCleared"),
                    face: C.lime,
                    edge: C.limeEdge,
                },
                ticker: t("share.card.challenge"),
                art: {
                    kind: "graph",
                    path: `~/${card.stageId.toLowerCase()}/level-${card.levelId}`,
                    graph: card.graph,
                    commands: card.commands,
                },
            };
        }
        case "progress":
            return {
                kicker: fillTemplate(t("share.card.progressKicker"), { difficulty: card.difficultyName }),
                title: card.rankName,
                stats: [
                    {
                        value: `${number(card.levelsDone)}/${number(card.levelsTotal)}`,
                        label: t("share.card.levels"),
                        tone: C.lime,
                    },
                    { value: number(card.stars), label: t("share.card.stars"), tone: C.gold },
                    { value: number(card.score), label: t("share.card.points"), tone: C.ink },
                ],
                ticker: t("share.card.tagline"),
                art: {
                    kind: "rail",
                    path: "~/journey",
                    stations: card.stages,
                    current: card.currentStage,
                },
            };
        case "certificate":
            return {
                kicker: t("share.card.courseComplete"),
                title: card.certificate.title,
                subtitle: card.holderName,
                stats: [
                    { value: number(card.certificate.levelsTotal), label: t("share.card.levels"), tone: C.lime },
                    { value: number(card.certificate.stagesTotal), label: t("share.card.stages"), tone: C.ink },
                ],
                keycap: { text: t("share.card.certified"), face: C.gold, edge: C.goldEdge },
                ticker: t("share.card.tagline"),
                art: {
                    kind: "rail",
                    path: `~/certificates/${card.certId}`,
                    stations: card.stages,
                    current: -1,
                },
            };
        case "minigame":
            return {
                kicker: t("share.card.arcade"),
                title: card.gameName,
                // The score is the art; the column only carries the reward, if there is one.
                keycap: card.newBest ? { text: t("share.card.newBest"), face: C.lime, edge: C.limeEdge } : undefined,
                ticker: t("share.card.beatMyScore"),
                art: {
                    kind: "score",
                    path: `~/arcade/${card.gameId}`,
                    scoreLabel: t("share.card.score"),
                    score: number(card.score),
                    // A new high score is its own best; the keycap already says so.
                    best: card.newBest ? null : fillTemplate(t("share.card.bestScore"), { score: number(card.best) }),
                },
            };
    }
}

/* ─── Drawing primitives ───────────────────────────────────────────────────────────────────── */

type Ctx = CanvasRenderingContext2D;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

/** A pressable keycap: a face sitting on a solid edge, exactly like `btn-arcade`. */
function keycap(
    ctx: Ctx,
    x: number,
    y: number,
    w: number,
    h: number,
    face: string,
    edge: string,
    lift: number,
    radius: number,
) {
    roundRect(ctx, x, y + lift, w, h, radius);
    ctx.fillStyle = edge;
    ctx.fill();
    roundRect(ctx, x, y, w, h, radius);
    ctx.fillStyle = face;
    ctx.fill();
    ctx.lineWidth = Math.max(2, h / 26);
    ctx.strokeStyle = edge;
    ctx.stroke();
}

/** The stage map's dot matrix. */
function dots(ctx: Ctx, w: number, h: number, spacing: number, radius: number, color: string) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.6;
    for (let y = spacing / 2; y < h + spacing; y += spacing) {
        for (let x = spacing / 2; x < w + spacing; x += spacing) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.restore();
}

/** The GitMastery branch mark from public/logo.svg, in a 24-unit box scaled to `size`. */
function mark(ctx: Ctx, x: number, y: number, size: number, color: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 24, size / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, 3);
    ctx.lineTo(6, 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, 6, 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 18, 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, 9, 9, 0, Math.PI / 2);
    ctx.stroke();
    ctx.restore();
}

function starPath(ctx: Ctx, cx: number, cy: number, outer: number) {
    const inner = outer * 0.48;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? outer : inner;
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = cx + radius * Math.cos(angle);
        const py = cy + radius * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
}

/** A star keycap: gold on its gold edge when earned, a hollow grape socket when not. */
function star(ctx: Ctx, cx: number, cy: number, size: number, earned: boolean) {
    const outer = size / 2;
    const lift = Math.max(3, size / 12);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(2, size / 18);
    if (earned) {
        starPath(ctx, cx, cy + lift, outer);
        ctx.fillStyle = C.goldEdge;
        ctx.fill();
        ctx.strokeStyle = C.goldEdge;
        ctx.stroke();
        starPath(ctx, cx, cy, outer);
        ctx.fillStyle = C.gold;
        ctx.fill();
        ctx.stroke();
    } else {
        starPath(ctx, cx, cy, outer);
        ctx.fillStyle = C.grapeEdge;
        ctx.fill();
        ctx.strokeStyle = C.grapeHi;
        ctx.stroke();
    }
    ctx.restore();
}

function check(ctx: Ctx, cx: number, cy: number, size: number, color: string) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.38, cy + size * 0.02);
    ctx.lineTo(cx - size * 0.1, cy + size * 0.3);
    ctx.lineTo(cx + size * 0.4, cy - size * 0.28);
    ctx.stroke();
    ctx.restore();
}

function padlock(ctx: Ctx, cx: number, cy: number, size: number, color: string) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.14;
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.08, size * 0.24, Math.PI, 0);
    ctx.stroke();
    roundRect(ctx, cx - size * 0.36, cy - size * 0.08, size * 0.72, size * 0.52, size * 0.1);
    ctx.fill();
    ctx.restore();
}

/** Measures a string in a font, keeping the context's own font untouched. */
function measurer(ctx: Ctx, font: string) {
    return (text: string) => {
        ctx.save();
        ctx.font = font;
        const width = ctx.measureText(text).width;
        ctx.restore();
        return width;
    };
}

/* ─── Card ─────────────────────────────────────────────────────────────────────────────────── */

interface Frame {
    ctx: Ctx;
    spec: Spec;
    fonts: Fonts;
    rtl: boolean;
}

/** Draws text from a column's start edge: left in LTR, right in RTL. */
function textAt(frame: Frame, text: string, start: number, baseline: number, font: string, color: string) {
    const { ctx, rtl } = frame;
    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = rtl ? "right" : "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, start, baseline);
    ctx.restore();
}

function drawBackground(frame: Frame) {
    const { ctx, spec } = frame;
    ctx.fillStyle = C.grape;
    ctx.fillRect(0, 0, spec.width, spec.height);
    dots(ctx, spec.width, spec.height, spec.dot.spacing, spec.dot.radius, C.grapeEdge);
}

function drawHeader(frame: Frame) {
    const { ctx, spec, fonts, rtl } = frame;
    const lift = Math.round(spec.mark / 11);
    const capX = rtl ? spec.width - spec.pad - spec.mark : spec.pad;
    keycap(ctx, capX, spec.headerTop, spec.mark, spec.mark, C.lime, C.limeEdge, lift, spec.mark * 0.26);
    mark(ctx, capX + spec.mark * 0.2, spec.headerTop + spec.mark * 0.2, spec.mark * 0.6, C.void);

    ctx.save();
    ctx.font = `400 ${spec.word}px ${fonts.display}`;
    ctx.fillStyle = C.ink;
    ctx.textBaseline = "middle";
    ctx.direction = "ltr";
    ctx.textAlign = rtl ? "right" : "left";
    const wordX = rtl ? capX - spec.mark * 0.34 : capX + spec.mark * 1.34;
    ctx.fillText("GitMastery", wordX, spec.headerTop + spec.mark / 2 + spec.word * 0.06);
    ctx.restore();
}

interface Column {
    /** Left edge of the column. */
    x: number;
    width: number;
    top: number;
}

/** Start edge of a column for the reading direction. */
const startOf = (frame: Frame, column: Column) => (frame.rtl ? column.x + column.width : column.x);

/** Kicker, headline and subtitle. Returns the y below them. */
function drawHead(frame: Frame, hero: Hero, column: Column, draw: boolean): number {
    const { ctx, spec, fonts } = frame;
    const start = startOf(frame, column);
    let y = column.top;

    const kickerFont = `600 ${spec.kicker}px ${fonts.mono}`;
    const kicker = truncateToWidth(hero.kicker, column.width, measurer(ctx, kickerFont));
    y += spec.kicker;
    if (draw) textAt(frame, kicker, start, y, kickerFont, C.inkSoft);
    y += spec.gap * 0.7;

    const titleFont = (size: number) => `400 ${size}px ${fonts.display}`;
    const fitted = fitText(hero.title, column.width, spec.title.lines, spec.title.max, spec.title.min, size =>
        measurer(ctx, titleFont(size)),
    );
    const lineHeight = fitted.size * (needsTallLines(hero.title) ? 1.3 : 1.04);
    for (const line of fitted.lines) {
        y += lineHeight;
        if (draw) textAt(frame, line, start, y - fitted.size * 0.16, titleFont(fitted.size), C.ink);
    }

    if (hero.subtitle) {
        const subFont = `600 ${spec.sub}px ${fonts.sans}`;
        const sub = truncateToWidth(hero.subtitle, column.width, measurer(ctx, subFont));
        y += spec.gap * 0.5 + spec.sub;
        if (draw) textAt(frame, sub, start, y, subFont, C.inkSoft);
    }
    return y;
}

/**
 * Stars, stats and the keycap. `direction` "row" lays them out side by side, "stack" one under
 * another (the narrow column of the square format). Returns the y below them.
 */
function drawBadges(frame: Frame, hero: Hero, column: Column, direction: "row" | "stack", draw: boolean): number {
    const { ctx, spec, fonts, rtl } = frame;
    const start = startOf(frame, column);
    const sign = rtl ? -1 : 1;
    let y = column.top;

    if (hero.stars) {
        const size = spec.star;
        const gap = size * 0.28;
        for (let i = 0; i < 3; i++) {
            const cx = start + sign * (size / 2 + i * (size + gap));
            if (draw) star(ctx, cx, y + size / 2, size, i < hero.stars.count);
        }
        const labelFont = `700 ${spec.label}px ${fonts.sans}`;
        const starsWidth = 3 * size + 2 * gap;
        if (direction === "row") {
            const available = column.width - starsWidth - size * 0.5;
            const label = truncateToWidth(hero.stars.label, available, measurer(ctx, labelFont));
            if (draw) textAt(frame, label, start + sign * (starsWidth + size * 0.5), y + size * 0.66, labelFont, C.ink);
            y += size + Math.max(3, size / 12);
        } else {
            y += size + Math.max(3, size / 12) + spec.gap * 0.5 + spec.label;
            const label = truncateToWidth(hero.stars.label, column.width, measurer(ctx, labelFont));
            if (draw) textAt(frame, label, start, y, labelFont, C.ink);
        }
        y += spec.gap;
    }

    if (hero.stats?.length) {
        const valueFont = `400 ${spec.statValue}px ${fonts.display}`;
        const labelFont = `600 ${spec.statLabel}px ${fonts.sans}`;
        const measureValue = measurer(ctx, valueFont);
        const measureLabel = measurer(ctx, labelFont);
        const block = spec.statValue + spec.statLabel * 1.5;

        if (direction === "row") {
            const slot = column.width / Math.max(3, hero.stats.length);
            hero.stats.forEach((stat, index) => {
                const x = start + sign * index * slot;
                const value = truncateToWidth(stat.value, slot - spec.gap, measureValue);
                const label = truncateToWidth(stat.label, slot - spec.gap, measureLabel);
                if (draw) {
                    textAt(frame, value, x, y + spec.statValue * 0.9, valueFont, stat.tone);
                    textAt(frame, label, x, y + block, labelFont, C.inkSoft);
                }
            });
            y += block + spec.gap;
        } else {
            for (const stat of hero.stats) {
                const value = truncateToWidth(stat.value, column.width, measureValue);
                const label = truncateToWidth(stat.label, column.width, measureLabel);
                if (draw) {
                    textAt(frame, value, start, y + spec.statValue * 0.9, valueFont, stat.tone);
                    textAt(frame, label, start, y + block, labelFont, C.inkSoft);
                }
                y += block + spec.gap * 0.6;
            }
            y += spec.gap * 0.4;
        }
    }

    if (hero.keycap) {
        const font = `400 ${spec.keycap}px ${fonts.display}`;
        const padX = spec.keycap * 0.9;
        const height = spec.keycap * 2.3;
        const lift = Math.round(height / 9);
        const measure = measurer(ctx, font);
        const text = truncateToWidth(hero.keycap.text, column.width - padX * 2, measure);
        const width = measure(text) + padX * 2;
        if (draw) {
            const x = rtl ? start - width : start;
            ctx.save();
            // A sticker slapped on at an angle, the way the reward moments in the app tilt.
            ctx.translate(x + width / 2, y + height / 2);
            ctx.rotate(((rtl ? 2.5 : -2.5) * Math.PI) / 180);
            keycap(
                ctx,
                -width / 2,
                -height / 2,
                width,
                height,
                hero.keycap.face,
                hero.keycap.edge,
                lift,
                height * 0.24,
            );
            ctx.font = font;
            ctx.fillStyle = C.void;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.direction = rtl ? "rtl" : "ltr";
            ctx.fillText(text, 0, spec.keycap * 0.06);
            ctx.restore();
        }
        y += height + lift;
    }
    return y;
}

/* ─── Terminal art ─────────────────────────────────────────────────────────────────────────── */

interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}

const LANE_COLOR: Record<LaneRole, string> = { main: C.grapeHi, feature: C.cyan, fix: C.coral };
const PILL_FACE: Record<LaneRole, string> = { main: C.grape, feature: C.cyan, fix: C.coral };
const PILL_INK: Record<LaneRole, string> = { main: C.ink, feature: C.void, fix: C.void };

/** The terminal frame: night body, deep title bar with a lime LED and the session path. */
function drawTerminal(frame: Frame, box: Box, path: string, draw: (body: Box) => void) {
    const { ctx, spec, fonts } = frame;
    const { radius, bar, border, sticker, tilt } = spec.term;
    ctx.save();
    ctx.translate(box.x + box.width / 2, box.y + box.height / 2);
    ctx.rotate((tilt * Math.PI) / 180);
    const x = -box.width / 2;
    const y = -box.height / 2;

    // Sticker: the hard lime offset behind the hero terminal on the landing page.
    roundRect(ctx, x + sticker, y + sticker, box.width, box.height, radius);
    ctx.fillStyle = C.lime;
    ctx.fill();

    roundRect(ctx, x, y, box.width, box.height, radius);
    ctx.fillStyle = C.night;
    ctx.fill();

    ctx.save();
    roundRect(ctx, x, y, box.width, box.height, radius);
    ctx.clip();
    ctx.fillStyle = C.deep;
    ctx.fillRect(x, y, box.width, bar);
    ctx.fillStyle = C.line;
    ctx.fillRect(x, y + bar - border, box.width, border);
    ctx.restore();

    roundRect(ctx, x, y, box.width, box.height, radius);
    ctx.lineWidth = border;
    ctx.strokeStyle = C.line;
    ctx.stroke();

    const led = bar * 0.16;
    ctx.beginPath();
    ctx.arc(x + bar * 0.62, y + bar / 2, led, 0, Math.PI * 2);
    ctx.fillStyle = C.lime;
    ctx.fill();

    ctx.font = `400 ${spec.term.path}px ${fonts.mono}`;
    ctx.fillStyle = C.inkDim;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.direction = "ltr";
    const pathX = x + bar * 0.62 + led + bar * 0.34;
    ctx.fillText(
        truncateToWidth(path, box.width - (pathX - x) - bar * 0.5, measurer(ctx, ctx.font)),
        pathX,
        y + bar / 2,
    );

    const inset = bar * 0.5;
    draw({
        x: x + inset,
        y: y + bar + inset * 0.8,
        width: box.width - inset * 2,
        height: box.height - bar - inset * 1.6,
    });
    ctx.restore();
}

function laneCurve(ctx: Ctx, x1: number, y1: number, x2: number, y2: number) {
    ctx.moveTo(x1, y1);
    const mid = (y1 + y2) / 2;
    ctx.bezierCurveTo(x1, mid, x2, mid, x2, y2);
}

/** A pill with mono text. Returns its width. */
function pill(ctx: Ctx, x: number, cy: number, text: string, font: string, face: string, ink: string, height: number) {
    ctx.save();
    ctx.font = font;
    const padX = height * 0.42;
    const width = ctx.measureText(text).width + padX * 2;
    roundRect(ctx, x, cy - height / 2, width, height, height / 2);
    ctx.fillStyle = face;
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.direction = "ltr";
    ctx.fillText(text, x + padX, cy + height * 0.04);
    ctx.restore();
    return width;
}

function drawGraphArt(frame: Frame, body: Box, art: Extract<Art, { kind: "graph" }>) {
    const { ctx, spec, fonts } = frame;
    const scale = spec.term.path / 17;
    const mono = (size: number, weight = 400) => `${weight} ${Math.round(size * scale)}px ${fonts.mono}`;
    const promptHeight = art.commands.length > 0 ? 34 * scale : 0;

    if (!art.graph || art.graph.nodes.length === 0) {
        // No commits yet: the commands are the record of the level. Bottom-anchored like the app's
        // terminal, ending on an empty prompt with the lime block caret.
        const lineHeight = 34 * scale;
        const fit = Math.max(1, Math.floor(body.height / lineHeight) - 1);
        const lines = art.commands.slice(-Math.min(fit, 8));
        const font = mono(18);
        const x = body.x + 24 * scale;
        let y = body.y + body.height - lineHeight * 0.3 - lines.length * lineHeight;
        ctx.textAlign = "left";
        ctx.direction = "ltr";
        ctx.textBaseline = "alphabetic";
        for (const command of [...lines, ""]) {
            ctx.font = mono(18, 600);
            ctx.fillStyle = C.lime;
            ctx.fillText("$", body.x, y);
            if (command) {
                ctx.font = font;
                ctx.fillStyle = C.ink;
                ctx.fillText(truncateToWidth(command, body.width - (x - body.x), measurer(ctx, font)), x, y);
            } else {
                ctx.fillStyle = C.lime;
                ctx.fillRect(x, y - 15 * scale, 10 * scale, 19 * scale);
            }
            y += lineHeight;
        }
        return;
    }

    const area: Box = { ...body, height: body.height - promptHeight };
    // A row has to hold a branch pill, or the HEAD ring next to the commit below it, with air in
    // between. A tall headline can leave the story card's graph short, so it shows fewer commits
    // rather than squeezing rows until the labels overlap.
    const pillHeight = 26 * scale;
    const minRow = 32 * scale;
    const graph = trimCardGraph(art.graph, Math.floor(area.height / minRow - 0.5));
    const { via, laneCount } = routeMerges(graph);
    const laneW = Math.min(40 * scale, (area.width * 0.36) / laneCount);
    const radius = Math.min(11 * scale, laneW * 0.32 + 4);
    const rowH = Math.min(64 * scale, area.height / Math.max(1, graph.rows + (graph.truncated ? 0.5 : 0)));
    const top = area.y + (graph.truncated ? rowH * 0.5 : 0) + rowH / 2;
    const left = area.x + radius + 2 * scale;
    const xOf = (lane: number) => left + lane * laneW;
    const yOf = (row: number) => top + row * rowH;
    const stroke = Math.max(3, 4.5 * scale);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = stroke;

    // A lane change on a first-parent edge is a branch leaving its parent; on any other edge it is
    // a branch arriving in a merge. Leaving is drawn in the new lane, arriving in the lane it came from.
    const isBranchOff = (edge: CardGraphEdge) => edge.parentIndex === 0 && edge.fromLane !== edge.toLane;
    const edgeColor = (edge: CardGraphEdge) =>
        LANE_COLOR[graph.lanes[isBranchOff(edge) ? edge.fromLane : edge.toLane] ?? "feature"];

    // Older history continues above the card: a fading stub in the lane it leaves through.
    graph.edges.forEach((edge, index) => {
        if (edge.toRow !== -1) return;
        const route = via.get(index);
        const parentX = xOf(edge.toLane);
        const childX = xOf(edge.fromLane);
        const y = yOf(edge.fromRow);
        const gradient = ctx.createLinearGradient(0, area.y, 0, y);
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(1, edgeColor(edge));
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        if (edge.toLane === edge.fromLane) {
            ctx.moveTo(parentX, area.y);
            ctx.lineTo(childX, y);
        } else if (isBranchOff(edge)) {
            // The branch left before the card begins: fork at the top edge, then run down its own lane.
            const bend = Math.min(area.y + rowH * 0.5, y);
            ctx.moveTo(parentX, area.y);
            laneCurve(ctx, parentX, area.y, childX, bend);
            ctx.lineTo(childX, y);
        } else {
            // Merged from older history. Its own lane is taken further down, so it comes in on a lane of its own.
            const laneX = route === undefined ? parentX : xOf(route);
            ctx.moveTo(laneX, area.y);
            ctx.lineTo(laneX, y - rowH * 0.6);
            laneCurve(ctx, laneX, y - rowH * 0.6, childX, y);
        }
        ctx.stroke();
    });

    graph.edges.forEach((edge, index) => {
        if (edge.toRow === -1) return;
        const route = via.get(index);
        const parentX = xOf(edge.toLane);
        const parentY = yOf(edge.toRow);
        const childX = xOf(edge.fromLane);
        const childY = yOf(edge.fromRow);
        const bend = Math.min(rowH, childY - parentY);
        ctx.strokeStyle = edgeColor(edge);
        ctx.beginPath();
        if (edge.fromLane === edge.toLane) {
            ctx.moveTo(parentX, parentY);
            ctx.lineTo(childX, childY);
        } else if (isBranchOff(edge)) {
            // Branching off: curve out right after the parent, then run straight in the new lane.
            laneCurve(ctx, parentX, parentY, childX, parentY + bend);
            ctx.lineTo(childX, childY);
        } else if (route !== undefined) {
            // Merging in, but the parent's lane has other commits before the merge: running down it
            // would pass through them. Leave the parent at once and come down a lane of its own.
            const routeX = xOf(route);
            laneCurve(ctx, parentX, parentY, routeX, parentY + bend);
            ctx.lineTo(routeX, childY - bend);
            laneCurve(ctx, routeX, childY - bend, childX, childY);
        } else {
            // Merging in, from either side: run in the parent's lane, curve in just before the merge.
            ctx.moveTo(parentX, parentY);
            ctx.lineTo(parentX, childY - bend);
            laneCurve(ctx, parentX, childY - bend, childX, childY);
        }
        ctx.stroke();
    });
    ctx.restore();

    const labelX = left + (laneCount - 1) * laneW + radius + 18 * scale;
    const pillFont = mono(14, 600);
    const hashFont = mono(15);
    const messageFont = mono(16);

    for (const node of graph.nodes) {
        const x = xOf(node.lane);
        const y = yOf(node.row);
        const color = LANE_COLOR[graph.lanes[node.lane] ?? "feature"];

        // Node: a night disc with an accent ring and a small accent dot — the app's graph vocabulary.
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = C.night;
        ctx.fill();
        ctx.lineWidth = Math.max(3, 4 * scale);
        ctx.strokeStyle = node.isHead ? C.lime : color;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.38, 0, Math.PI * 2);
        ctx.fillStyle = node.isHead ? C.lime : color;
        ctx.fill();
        if (node.isHead) {
            ctx.beginPath();
            ctx.arc(x, y, radius + 6 * scale, 0, Math.PI * 2);
            ctx.lineWidth = 2 * scale;
            ctx.strokeStyle = C.lime;
            ctx.stroke();
        }

        // Labels: HEAD, branch pills, short hash, subject — what `git log --oneline --graph` prints.
        // The subject is the point of a commit, so everything else gives way to it: a commit with
        // more names than fit shows the important ones and a "+N" for the rest, and the hash is
        // the first thing to go on a crowded row.
        const limit = area.x + area.width;
        const gap = 8 * scale;
        ctx.font = hashFont;
        const hashWidth = ctx.measureText(node.shortId).width;
        ctx.font = messageFont;
        const messageWant = node.message ? Math.min(ctx.measureText(node.message).width, 120 * scale) : 0;
        const pillRoom = limit - labelX - messageWant;
        const pillWidth = (text: string) => {
            ctx.font = pillFont;
            return ctx.measureText(text).width + pillHeight * 0.84 + gap;
        };

        // On the checked-out commit, the checked-out branch comes straight after HEAD, like `HEAD -> main`.
        const names =
            node.isHead && graph.headBranch && node.branches.includes(graph.headBranch)
                ? [graph.headBranch, ...node.branches.filter(name => name !== graph.headBranch)]
                : node.branches;
        let used = node.isHead ? pillWidth("HEAD") : 0;
        const shown: string[] = [];
        for (const name of names) {
            const hiddenAfter = names.length - shown.length - 1;
            const need = pillWidth(name) + (hiddenAfter > 0 ? pillWidth(`+${hiddenAfter}`) : 0);
            if (used + need > pillRoom && (shown.length > 0 || node.isHead)) break;
            shown.push(name);
            used += pillWidth(name);
        }
        const hidden = names.length - shown.length;

        let cursor = labelX;
        if (node.isHead) cursor += pill(ctx, cursor, y, "HEAD", pillFont, C.lime, C.void, pillHeight) + gap;
        // A name too long for the row is shortened, leaving room for the "+N" and the subject after it.
        const plusWidth = hidden > 0 ? pillWidth(`+${hidden}`) : 0;
        for (const branch of shown) {
            const role = branchRole(branch);
            const textRoom = limit - cursor - pillHeight * 0.84 - gap - plusWidth - messageWant;
            const name = truncateToWidth(branch, Math.max(24 * scale, textRoom), measurer(ctx, pillFont));
            cursor += pill(ctx, cursor, y, name, pillFont, PILL_FACE[role], PILL_INK[role], pillHeight) + gap;
        }
        if (hidden > 0 && cursor + plusWidth - gap <= limit) {
            cursor += pill(ctx, cursor, y, `+${hidden}`, pillFont, C.line, C.ink, pillHeight) + gap;
        }

        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        ctx.direction = "ltr";
        ctx.font = hashFont;
        if (cursor + hashWidth + 12 * scale + messageWant <= limit) {
            ctx.fillStyle = C.gold;
            ctx.fillText(node.shortId, cursor, y + 1);
            cursor += hashWidth + 12 * scale;
        }
        ctx.font = messageFont;
        const room = limit - cursor;
        // A short subject is drawn whole; a long one is worth drawing cut short only with some room.
        if (node.message && room >= Math.min(messageWant, 40 * scale)) {
            // A subject typed in Persian or Hebrew reads right to left inside its own run.
            ctx.direction = /[\u0590-\u08FF]/.test(node.message) ? "rtl" : "ltr";
            ctx.fillStyle = C.inkSoft;
            ctx.fillText(truncateToWidth(node.message, room, measurer(ctx, messageFont)), cursor, y + 1);
        }
    }

    if (art.commands.length > 0) {
        // The command that finished the level, typed at the prompt.
        const command = art.commands[art.commands.length - 1]!;
        const y = body.y + body.height - promptHeight * 0.25;
        ctx.font = mono(17, 600);
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";
        ctx.direction = "ltr";
        ctx.fillStyle = C.lime;
        ctx.fillText("$", body.x, y);
        ctx.fillStyle = C.ink;
        const x = body.x + 22 * scale;
        ctx.fillText(truncateToWidth(command, body.width - (x - body.x), measurer(ctx, ctx.font)), x, y);
    }
}

/** The stage map, small: a lane that fills with lime, one station per stage. */
function drawRailArt(frame: Frame, body: Box, art: Extract<Art, { kind: "rail" }>) {
    const { ctx, spec, fonts, rtl } = frame;
    const scale = spec.term.path / 17;
    const stations = art.stations;
    if (stations.length === 0) return;

    const step = Math.min(84 * scale, body.height / stations.length);
    const radius = Math.min(20 * scale, step * 0.3);
    const top = body.y + (body.height - step * (stations.length - 1)) / 2;
    const x = body.x + radius + 6 * scale;
    const laneWidth = Math.max(8, radius * 0.5);
    const lastDone = stations.reduce((last, s, i) => (s.total > 0 && s.done >= s.total ? i : last), -1);
    const fillTo = art.current >= 0 ? Math.max(lastDone, art.current) : lastDone;

    // Lane: grape-edge track, lime as far as the player has come.
    roundRect(ctx, x - laneWidth / 2, top, laneWidth, step * (stations.length - 1), laneWidth / 2);
    ctx.fillStyle = C.grapeEdge;
    ctx.fill();
    if (fillTo > 0) {
        roundRect(ctx, x - laneWidth / 2, top, laneWidth, step * fillTo, laneWidth / 2);
        ctx.fillStyle = C.lime;
        ctx.fill();
    }

    const nameFont = `600 ${Math.round(20 * scale)}px ${fonts.sans}`;
    const countFont = `400 ${Math.round(16 * scale)}px ${fonts.mono}`;
    const labelX = x + radius + 20 * scale;

    stations.forEach((station, index) => {
        const y = top + index * step;
        const complete = station.total > 0 && station.done >= station.total;
        const current = index === art.current && !complete;
        const started = station.done > 0;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = complete ? C.lime : current || started ? C.night : C.grape;
        ctx.fill();
        ctx.lineWidth = Math.max(3, 4 * scale);
        ctx.strokeStyle = complete ? C.limeEdge : current ? C.lime : started ? C.line : C.grapeEdge;
        ctx.stroke();
        if (complete) check(ctx, x, y, radius * 1.1, C.void);
        else if (!current && !started) padlock(ctx, x, y, radius * 0.95, C.inkSoft);
        else {
            ctx.beginPath();
            ctx.arc(x, y, radius * 0.36, 0, Math.PI * 2);
            ctx.fillStyle = current ? C.lime : C.inkDim;
            ctx.fill();
        }

        let cursor = labelX;
        const limit = body.x + body.width;
        if (current) {
            const width = pill(
                ctx,
                cursor,
                y,
                "HEAD",
                `600 ${Math.round(13 * scale)}px ${fonts.mono}`,
                C.lime,
                C.void,
                24 * scale,
            );
            cursor += width + 10 * scale;
        }
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        const count = `${station.done}/${station.total}`;
        ctx.font = countFont;
        const countWidth = ctx.measureText(count).width;
        ctx.font = nameFont;
        // The rail keeps the terminal's left-to-right layout, but a Persian stage name still has to
        // run right to left inside itself, or "مقدمه‌ای بر Git" comes out in the wrong word order.
        ctx.direction = rtl ? "rtl" : "ltr";
        const name = truncateToWidth(
            station.name,
            Math.max(20, limit - cursor - countWidth - 16 * scale),
            measurer(ctx, nameFont),
        );
        ctx.fillStyle = complete || current || started ? C.ink : C.inkSoft;
        ctx.fillText(name, cursor, y + 1);
        cursor += ctx.measureText(name).width + 12 * scale;
        ctx.font = countFont;
        ctx.direction = "ltr";
        ctx.fillStyle = complete ? C.lime : C.inkDim;
        ctx.fillText(count, cursor, y + 1);
    });
}

/** A high-score screen: the number in gold, the best below it. */
function drawScoreArt(frame: Frame, body: Box, art: Extract<Art, { kind: "score" }>) {
    const { ctx, spec, fonts, rtl } = frame;
    const scale = spec.term.path / 17;
    const cx = body.x + body.width / 2;

    ctx.textAlign = "center";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textBaseline = "alphabetic";

    const labelSize = Math.round(20 * scale);
    ctx.font = `600 ${labelSize}px ${fonts.mono}`;
    ctx.fillStyle = C.inkDim;
    const scoreFit = fitText(art.score, body.width * 0.9, 1, Math.round(120 * scale), Math.round(48 * scale), size =>
        measurer(ctx, `400 ${size}px ${fonts.display}`),
    );
    const block = labelSize * 1.8 + scoreFit.size + (art.best ? labelSize * 2.2 : 0);
    let y = body.y + (body.height - block) / 2 + labelSize;
    ctx.fillText(art.scoreLabel, cx, y);

    y += labelSize * 0.8 + scoreFit.size * 0.9;
    // Gold numerals on a gold-edge drop: the coin counter's own treatment, blown up.
    ctx.font = `400 ${scoreFit.size}px ${fonts.display}`;
    ctx.fillStyle = C.goldEdge;
    ctx.fillText(scoreFit.lines[0] ?? art.score, cx, y + Math.max(4, scoreFit.size / 16));
    ctx.fillStyle = C.gold;
    ctx.fillText(scoreFit.lines[0] ?? art.score, cx, y);

    if (!art.best) return;
    y += labelSize * 2;
    ctx.font = `600 ${labelSize}px ${fonts.mono}`;
    ctx.fillStyle = C.inkSoft;
    ctx.fillText(art.best, cx, y);
}

function drawArt(frame: Frame, box: Box, art: Art) {
    drawTerminal(frame, box, art.path, body => {
        if (art.kind === "graph") drawGraphArt(frame, body, art);
        else if (art.kind === "rail") drawRailArt(frame, body, art);
        else drawScoreArt(frame, body, art);
    });
}

/** The landing page's lime command ticker, now carrying the card's call to action. */
function drawTicker(frame: Frame, phrase: string) {
    const { ctx, spec, fonts, rtl } = frame;
    const { center, height, angle, size } = spec.ticker;
    ctx.save();
    ctx.translate(spec.width / 2, center);
    ctx.rotate((angle * Math.PI) / 180);
    const w = spec.width * 1.2;
    ctx.fillStyle = C.lime;
    ctx.fillRect(-w / 2, -height / 2, w, height);
    ctx.fillStyle = C.limeEdge;
    const edge = Math.max(4, height / 14);
    ctx.fillRect(-w / 2, -height / 2, w, edge);
    ctx.fillRect(-w / 2, height / 2 - edge, w, edge);

    ctx.font = `400 ${size}px ${fonts.display}`;
    ctx.fillStyle = C.void;
    ctx.textBaseline = "middle";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = "left";
    const unit = `${phrase}  ✦  gitmastery.me  ✦  `;
    const unitWidth = Math.max(1, ctx.measureText(unit).width);
    // Start the run so the URL sits near the middle of the card, where nothing covers it.
    let x = -w / 2 - unitWidth * 0.35;
    while (x < w / 2) {
        ctx.fillText(unit, x, size * 0.06);
        x += unitWidth;
    }
    ctx.restore();
}

function drawTagline(frame: Frame, text: string) {
    const { ctx, spec, fonts, rtl } = frame;
    ctx.save();
    ctx.font = `600 ${spec.label}px ${fonts.sans}`;
    ctx.fillStyle = C.inkSoft;
    ctx.textAlign = "center";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textBaseline = "alphabetic";
    const line = truncateToWidth(text, spec.width - spec.pad * 2, measurer(ctx, ctx.font));
    ctx.fillText(line, spec.width / 2, spec.height - spec.pad * 0.75);
    ctx.restore();
}

function layoutCard(frame: Frame, hero: Hero, t: Translate) {
    const { spec, rtl } = frame;
    const mirror = (box: Box): Box => (rtl ? { ...box, x: spec.width - box.x - box.width } : box);
    const headerBottom = spec.headerTop + spec.mark + spec.gap * 1.4;

    if (spec.layout === "side") {
        const column = mirror({ x: spec.pad, y: 0, width: 540, height: 0 });
        const art = { x: 656, y: 58, width: 486, height: 452 };
        // A short column (a score, a rank) sits centred beside the terminal instead of leaving the
        // lower half of the card empty; a full one starts right under the logo as before.
        const place = (top: number, draw: boolean) => {
            const headBottom = drawHead(frame, hero, { x: column.x, width: column.width, top }, draw);
            return drawBadges(
                frame,
                hero,
                { x: column.x, width: column.width, top: headBottom + spec.gap },
                "row",
                draw,
            );
        };
        const height = place(headerBottom, false) - headerBottom;
        const room = art.y + art.height - headerBottom;
        place(headerBottom + Math.max(0, (room - height) / 2), true);
        drawArt(frame, mirror(art), hero.art);
        drawTicker(frame, hero.ticker);
        return;
    }

    const full = { x: spec.pad, width: spec.width - spec.pad * 2, top: headerBottom };
    const headBottom = drawHead(frame, hero, full, true);

    if (spec.layout === "split") {
        const leftWidth = 330;
        const top = headBottom + spec.gap * 1.3;
        const left = mirror({ x: spec.pad, y: top, width: leftWidth, height: 0 });
        drawBadges(frame, hero, { x: left.x, width: left.width, top }, "stack", true);
        const artX = spec.pad + leftWidth + spec.gap * 1.4;
        const artBottom = spec.ticker.center - spec.ticker.height - spec.gap * 0.4;
        const artTop = Math.min(top + spec.gap * 0.2, artBottom - 300);
        drawArt(
            frame,
            mirror({ x: artX, y: artTop, width: spec.width - spec.pad - artX, height: artBottom - artTop }),
            hero.art,
        );
        drawTicker(frame, hero.ticker);
        return;
    }

    // Story: everything stacked, the art gets whatever height is left.
    const badgesBottom = drawBadges(frame, hero, { ...full, top: headBottom + spec.gap * 1.2 }, "row", true);
    const artTop = badgesBottom + spec.gap * 1.6;
    const artBottom = spec.ticker.center - spec.ticker.height - spec.gap;
    drawArt(
        frame,
        mirror({ x: spec.pad, y: artTop, width: spec.width - spec.pad * 2, height: Math.max(360, artBottom - artTop) }),
        hero.art,
    );
    drawTicker(frame, hero.ticker);
    drawTagline(frame, t("share.card.footer"));
}

/** Renders a social share card (not the certificate format). */
export async function renderShareCard(
    card: ShareCard,
    format: Exclude<ShareFormat, "certificate">,
    { t, language }: RenderShareOptions,
): Promise<HTMLCanvasElement> {
    const spec = SPECS[format];
    const hero = buildHero(card, t, language);
    const fonts = resolveFonts();
    await loadFonts(fonts, `${hero.title} ${hero.kicker} GitMastery 0123456789`);

    const canvas = document.createElement("canvas");
    canvas.width = spec.width;
    canvas.height = spec.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not supported in this browser");

    const frame: Frame = { ctx, spec, fonts, rtl: language === "fa" };
    drawBackground(frame);
    drawHeader(frame);
    layoutCard(frame, hero, t);
    return canvas;
}

/** PNG for any format, including the course certificate itself. */
export async function renderShareImage(
    card: ShareCard,
    format: ShareFormat,
    options: RenderShareOptions,
): Promise<Blob> {
    if (format === "certificate") {
        if (card.kind !== "certificate") throw new Error("Only a course certificate has a certificate format");
        const canvas = await renderCertificate({
            name: card.holderName,
            certificate: card.certificate,
            certId: card.certId,
            issuedAt: new Date(card.issuedAt),
        });
        return canvasToBlob(canvas);
    }
    return canvasToBlob(await renderShareCard(card, format, options));
}
