import { Database } from "lucide-react";
import Link from "next/link";

/**
 * The keycap mark. Git Mastery's is grape with a branch; SQL Mastery's is cyan with a database, so
 * the two read as one family at a glance and still never get confused.
 */
export function Brand({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
    return (
        <Link
            href="/"
            className={`group focus-visible:outline-gm-cyan flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4 ${className}`}>
            <span className="border-gm-cyan-edge bg-gm-cyan text-gm-void group-hover:border-gm-lime-edge group-hover:bg-gm-lime flex h-9 w-9 items-center justify-center rounded-[0.7rem] border-2 transition-colors duration-150">
                <Database className="h-5 w-5" aria-hidden="true" />
            </span>
            {/* Compact (the phone navigation) shows only the mark, but the link keeps its name: with
                accounts on, it is the phone's only link home. */}
            <span className={`font-display text-gm-ink text-lg ${compact ? "sr-only sm:not-sr-only" : ""}`}>
                SQL Mastery
            </span>
        </Link>
    );
}
