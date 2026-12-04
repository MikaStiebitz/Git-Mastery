"use client";

import { Coffee, Github } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { BUY_ME_A_COFFEE_URL, GITHUB_SPONSORS_URL } from "~/lib/support/links";

/** The two places to sponsor, as the arcade buttons the sponsor dialog has always used. */
export function SupportLinks({ onFollow, className = "" }: { onFollow?: () => void; className?: string }) {
    const { t } = useLanguage();
    return (
        <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
            <a
                href={GITHUB_SPONSORS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onFollow}
                className="btn-arcade btn-arcade-gold btn-arcade-sm flex-1">
                <Github className="h-4 w-4" aria-hidden="true" />
                {t("sponsor.github")}
            </a>
            <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onFollow}
                className="btn-arcade btn-arcade-night btn-arcade-sm flex-1">
                <Coffee className="text-gm-gold h-4 w-4" aria-hidden="true" />
                {t("sponsor.coffee")}
            </a>
        </div>
    );
}
