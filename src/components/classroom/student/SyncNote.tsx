"use client";

import { CloudUpload, Loader2 } from "lucide-react";

import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";

/**
 * Said only while progress is still waiting to upload: the student sees a level cleared at once,
 * but the teacher sees the synced account, and those differ until the next sync lands. Without
 * this line a student who plays offline would reasonably assume their teacher can see it.
 */
export function SyncNote() {
    const { t } = useLanguage();
    const auth = useAuth();

    if (auth.pendingCount === 0) return null;
    const syncing = auth.status === "syncing";

    return (
        <div className="text-gm-ink-dim mt-4 flex flex-wrap items-center gap-x-2 text-xs">
            <p role="status" className="flex items-center gap-2">
                <CloudUpload className="text-gm-ink-soft h-4 w-4 shrink-0" aria-hidden="true" />
                {t("classroom.class.pending")}
            </p>
            <button
                type="button"
                disabled={syncing}
                onClick={() => void auth.syncNow()}
                className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan -mx-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-1 font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:-outline-offset-2 disabled:cursor-default disabled:no-underline">
                {syncing && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {syncing ? t("account.status.syncing") : t("account.syncNow")}
            </button>
        </div>
    );
}
