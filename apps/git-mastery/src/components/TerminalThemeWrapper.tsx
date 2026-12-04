"use client";

import { TerminalThemeProvider } from "~/contexts/TerminalThemeContext";
import { useGameContext } from "~/contexts/GameContext";
import { ProgressManager } from "~/models/ProgressManager";
import { useEffect, useState, type ReactNode } from "react";

interface TerminalThemeWrapperProps {
    children: ReactNode;
}

export function TerminalThemeWrapper({ children }: TerminalThemeWrapperProps) {
    const { progressManager } = useGameContext();
    const [purchasedItems, setPurchasedItems] = useState(() => progressManager.getPurchasedItems());

    // Follow purchases as they happen. This used to read the list once per render of the game
    // provider, so a theme bought in the shop stayed locked in the switcher until something else
    // re-rendered — which matters most for a limited theme, bought on the last day of its event
    // precisely to wear it. Compared by content, so an unrelated save does not re-render the tree.
    useEffect(() => {
        const read = () => {
            const next = progressManager.getPurchasedItems();
            setPurchasedItems(prev => (prev.join("\n") === next.join("\n") ? prev : next));
        };
        read();
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        return () => window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
    }, [progressManager]);

    return <TerminalThemeProvider purchasedItems={purchasedItems}>{children}</TerminalThemeProvider>;
}
