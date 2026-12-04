"use client";

import { Home } from "lucide-react";
import Link from "next/link";

import { PageLayout } from "~/components/layout/PageLayout";
import { useI18n } from "~/contexts/LanguageContext";

export default function NotFound() {
    const { t } = useI18n();
    return (
        <PageLayout>
            <section className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 py-20 text-center">
                <p className="font-display text-gm-cyan text-[clamp(4rem,14vw,9rem)] leading-none">404</p>
                <h1 className="font-display text-gm-ink text-2xl sm:text-3xl">{t("notFound.title")}</h1>
                <p className="text-gm-ink-soft max-w-md [font-family:var(--font-code)] text-sm">{t("notFound.body")}</p>
                <Link href="/" className="btn-arcade btn-arcade-lime">
                    <Home className="h-4 w-4" aria-hidden="true" />
                    {t("notFound.home")}
                </Link>
            </section>
        </PageLayout>
    );
}
