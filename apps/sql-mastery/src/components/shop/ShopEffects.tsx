"use client";

import { useEffect } from "react";

import { applyShop } from "~/lib/shop";
import { useShop } from "~/lib/shopStore";

/** Keeps the attributes on <html> (the theme, the extras) in step with what the learner owns and has switched on. */
export function ShopEffects() {
    const shop = useShop();
    useEffect(() => applyShop(shop), [shop]);
    return null;
}
