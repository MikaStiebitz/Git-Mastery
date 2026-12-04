"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useSupporter } from "~/lib/supporter/store";

export interface TerminalTheme {
    id: string;
    name: string;
    /**
     * Class that gives this theme its material — bezel, glow, motion — defined in globals.css.
     * The default theme has none: the free terminal is the design system's own panel, and the
     * material layer is the thing a purchase actually buys.
     */
    frameClass?: string;
    colors: {
        background: string;
        text: string;
        accent: string;
        border: string;
        prompt: string;
        success: string;
        error: string;
        warning: string;
    };
    locked?: boolean;
    /** Unlocked by being a supporter (src/lib/supporter), not by buying it. */
    supporter?: boolean;
}

const TERMINAL_THEMES: TerminalTheme[] = [
    {
        // The default theme is the arcade design system itself, so it reads as the same
        // object as the landing page terminal. The purchasable themes below keep their own
        // literal colours untouched.
        id: "default",
        name: "Default Purple",
        colors: {
            background: "var(--color-gm-night)",
            text: "var(--color-gm-ink)",
            // Cyan, not grape-hi: grape-hi is a graphics colour and fails as terminal text.
            // Gold stays reserved for points, so "needs attention" is coral.
            accent: "var(--color-gm-cyan)",
            border: "var(--color-gm-line)",
            prompt: "var(--color-gm-lime)",
            success: "var(--color-gm-lime)",
            error: "var(--color-gm-coral)",
            warning: "var(--color-gm-coral)",
        },
    },
    // The purchased themes below follow one rule, the same one the default theme follows: the theme's
    // colour is the frame and the accents, never the body text, and success / error / warning stay
    // distinguishable from each other and from the accent.
    //
    // They used to collapse those roles onto a single literal — Matrix set text, accent, prompt and
    // success all to #00ff00, Golden set text, accent, prompt and warning to the same amber — so the
    // whole terminal came out as one flat wash and the colour coding that tells a branch from an
    // error was lost the moment you bought one. Each theme keeps its identity here; what changed is
    // that the identity lives in the accents, and long output is readable.
    {
        id: "dark-terminal",
        name: "Dark Blue",
        frameClass: "gm-term-blue",
        colors: {
            background: "#0f172a",
            text: "#cbd5e1",
            accent: "#38bdf8",
            border: "#1e3a5f",
            prompt: "#60a5fa",
            success: "#4ade80",
            error: "#f87171",
            warning: "#fbbf24",
        },
        locked: true,
    },
    {
        id: "matrix-terminal",
        name: "Matrix Green",
        frameClass: "gm-term-matrix",
        colors: {
            // Phosphor on black, but a mint body text instead of pure #00ff00, which is unreadable
            // over a screen of output. The bright phosphor stays for the prompt and accents.
            background: "#050b05",
            text: "#b8f5c0",
            accent: "#39ff7a",
            border: "#1c4a28",
            prompt: "#39ff7a",
            success: "#39ff7a",
            error: "#ff5f56",
            warning: "#ffd166",
        },
        locked: true,
    },
    {
        id: "golden-terminal",
        name: "Golden Luxury",
        frameClass: "gm-term-gold",
        colors: {
            // Gold as the accent on warm near-black, not gold as every character on screen — which
            // is both what luxury actually looks like and what keeps a long log legible.
            background: "#16120c",
            text: "#ece3d4",
            accent: "#f5c451",
            border: "#4a3a1c",
            prompt: "#f0b429",
            success: "#a3d977",
            error: "#f07167",
            warning: "#e8963c",
        },
        locked: true,
    },
    // The limited themes. Same rule as above — the identity lives in the frame and the accents,
    // never in a body text you cannot read for twenty minutes — and every role is its own colour.
    // Each one is measured against its own background: body text 14.8–15.9:1, the dimmest role
    // (an error line) 6.5:1, all above AA. They are sold only while their seasonal event runs —
    // SEASONAL_EVENTS in src/lib/seasonalEvents.ts says which event sells which — and owning one is
    // still the only thing that unlocks it, so once bought it behaves like any other theme, all year.
    {
        id: "frost-terminal",
        name: "Frost",
        frameClass: "gm-term-frost",
        colors: {
            // Glacier night with snow-white text. Ice cyan for the prompt and aurora colours for
            // the rest, so it reads as cold without collapsing into Dark Blue's single sky blue.
            background: "#0a1824",
            text: "#dcecf5",
            accent: "#c3b5ff",
            border: "#2c5672",
            prompt: "#9fe3ff",
            success: "#7ff0c6",
            error: "#ff8fa3",
            warning: "#ffd88f",
        },
        locked: true,
    },
    {
        id: "confetti-terminal",
        name: "Confetti",
        frameClass: "gm-term-confetti",
        colors: {
            // Birthday cake: vanilla frosting on dark chocolate, sprinkles for every role.
            background: "#1f1218",
            text: "#fbeee4",
            accent: "#7ddfe0",
            border: "#5a2f45",
            prompt: "#ff8cc6",
            success: "#c3f07a",
            error: "#ff6b5b",
            warning: "#ffd25e",
        },
        locked: true,
    },
    {
        id: "lantern-terminal",
        name: "Lantern",
        frameClass: "gm-term-lantern",
        colors: {
            // A carved pumpkin at night: candle-lit text on aubergine, pumpkin orange for the prompt.
            // Kept clear of Golden Luxury's amber-on-brown by the violet night behind it.
            background: "#150c16",
            text: "#f4e6dc",
            accent: "#c9a2ff",
            border: "#4d2a3f",
            prompt: "#ff9b3d",
            success: "#a6e36e",
            error: "#ff5f6e",
            warning: "#ffd166",
        },
        locked: true,
    },
    // The supporters' theme. Not in the shop and not for coins: a thank-you, so a visitor who has
    // not redeemed a supporter code sees it locked, with a way to the sponsor dialog. Same rule as
    // every theme above: the identity is the bezel and the accents, body text stays readable.
    {
        id: "barista-terminal",
        name: "Barista",
        frameClass: "gm-term-barista",
        colors: {
            // Latte-cream text on a dark roast; caramel for the prompt, steamed-milk mint for success.
            background: "#17100c",
            text: "#f1e4d4",
            accent: "#e8b27a",
            border: "#4a3426",
            prompt: "#f0a45d",
            success: "#9fe0b4",
            error: "#ff8a7a",
            warning: "#f2c46b",
        },
        locked: true,
        supporter: true,
    },
];

/** A theme by id, for previews of a theme the player may not own yet (the shop, the event banner). */
export function getTerminalTheme(id: string): TerminalTheme | undefined {
    return TERMINAL_THEMES.find(theme => theme.id === id);
}

interface TerminalThemeContextType {
    currentTheme: TerminalTheme;
    availableThemes: TerminalTheme[];
    setTheme: (themeId: string) => void;
    isThemeUnlocked: (themeId: string) => boolean;
}

const TerminalThemeContext = createContext<TerminalThemeContextType | undefined>(undefined);

interface TerminalThemeProviderProps {
    children: ReactNode;
    purchasedItems: string[];
}

export function TerminalThemeProvider({ children, purchasedItems }: TerminalThemeProviderProps) {
    const [currentThemeId, setCurrentThemeId] = useState<string>("default");
    const isSupporter = useSupporter() !== null;

    // Load saved theme from localStorage
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedTheme = localStorage.getItem("terminal-theme");
            if (savedTheme) {
                setCurrentThemeId(savedTheme);
            }
        }
    }, []);

    // Save theme to localStorage when it changes
    useEffect(() => {
        if (typeof window !== "undefined") {
            localStorage.setItem("terminal-theme", currentThemeId);
        }
    }, [currentThemeId]);

    const isThemeUnlocked = (themeId: string): boolean => {
        if (themeId === "default") return true;
        if (TERMINAL_THEMES.find(theme => theme.id === themeId)?.supporter) return isSupporter;
        return purchasedItems.includes(themeId);
    };

    const setTheme = (themeId: string) => {
        if (isThemeUnlocked(themeId)) {
            setCurrentThemeId(themeId);
        }
    };

    // A supporter theme saved in this browser does not outlive the supporter record.
    const savedTheme = TERMINAL_THEMES.find(theme => theme.id === currentThemeId);
    const currentTheme = savedTheme && (!savedTheme.supporter || isSupporter) ? savedTheme : TERMINAL_THEMES[0]!;

    const value = {
        currentTheme,
        availableThemes: TERMINAL_THEMES,
        setTheme,
        isThemeUnlocked,
    };

    return <TerminalThemeContext.Provider value={value}>{children}</TerminalThemeContext.Provider>;
}

export function useTerminalTheme() {
    const context = useContext(TerminalThemeContext);
    if (context === undefined) {
        throw new Error("useTerminalTheme must be used within a TerminalThemeProvider");
    }
    return context;
}
