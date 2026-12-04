"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { Check, Copy, Download, ImageIcon, Link2, RotateCcw, Share2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";
import { PLATFORM_NAMES, PlatformIcon } from "~/components/share/shareIcons";
import { useLanguage } from "~/contexts/LanguageContext";
import {
    SHARE_PLATFORMS,
    fillTemplate,
    formatsFor,
    getPlatformShareUrl,
    getShareFilename,
    getShareMessage,
    getShareText,
    getShareUrl,
    type ShareCard,
    type ShareFormat,
    type SharePlatform,
} from "~/lib/share/shareCard";
import { renderShareImage } from "~/lib/share/renderShareCard";
import { canCopyImage, canShareFile, copyImage, copyText, downloadBlob, shareNatively } from "~/lib/share/shareActions";
import { cn } from "~/lib/utils";

interface ShareDialogProps {
    /** The card to share. Built by the caller when the player asks to share, so it is a snapshot. */
    card: ShareCard | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /**
     * Called once, right before the image first leaves the page (download, copy, share sheet,
     * network). Returns the card as it is actually issued. A certificate uses it to lock the name
     * only when it is really shared, so opening the preview to look commits nothing.
     */
    commit?: () => ShareCard | null;
    /** Where focus goes when the dialog closes: the button that opened it. */
    returnFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * One share dialog for every card: a live preview, the shape to post it in, and every way out —
 * the system share sheet where there is one, the clipboard, a download, and the big networks.
 */
export function ShareDialog({ card, open, onOpenChange, commit, returnFocusRef }: ShareDialogProps) {
    const { language } = useLanguage();
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-3xl"
                onCloseAutoFocus={event => {
                    // The dialog is opened from state, not a Radix trigger, so Radix has nowhere to
                    // send focus back to and would drop it on <body>.
                    if (!returnFocusRef?.current) return;
                    event.preventDefault();
                    returnFocusRef.current.focus();
                }}>
                {/* Keyed by language: a new language redraws every card and resets the caption. */}
                {open && card && <ShareContent key={language} card={card} commit={commit} />}
            </DialogContent>
        </Dialog>
    );
}

type Rendered = { status: "ready"; blob: Blob; url: string } | { status: "error" };

function ShareContent({ card: initialCard, commit }: { card: ShareCard; commit?: () => ShareCard | null }) {
    const { t, language } = useLanguage();
    const [card, setCard] = useState(initialCard);
    const formats = useMemo(() => formatsFor(card), [card]);
    const [format, setFormat] = useState<ShareFormat>(formats[0]!);
    const [images, setImages] = useState<Partial<Record<ShareFormat, Rendered>>>({});
    const [attempt, setAttempt] = useState(0);
    const [caption, setCaption] = useState(() => getShareText(card, t));
    const [status, setStatus] = useState<{ text: string; ok: boolean } | null>(null);
    const [canCopy, setCanCopy] = useState(false);
    const [sharing, setSharing] = useState(false);
    const urlsRef = useRef<string[]>([]);
    const committedRef = useRef(!commit);

    const shareUrl = getShareUrl(card);
    const current = images[format];
    const filename = getShareFilename(card, format);
    const file = useMemo(
        () => (current?.status === "ready" ? new File([current.blob], filename, { type: "image/png" }) : null),
        [current, filename],
    );
    const canShare = file ? canShareFile(file) : false;

    useEffect(() => setCanCopy(canCopyImage()), []);

    // Each format is drawn once, on first view, and kept while the dialog is open.
    useEffect(() => {
        if (images[format]) return;
        let cancelled = false;
        renderShareImage(card, format, { t, language })
            .then(blob => {
                if (cancelled) return;
                const url = URL.createObjectURL(blob);
                urlsRef.current.push(url);
                setImages(prev => ({ ...prev, [format]: { status: "ready", blob, url } }));
            })
            .catch(() => {
                if (!cancelled) setImages(prev => ({ ...prev, [format]: { status: "error" } }));
            });
        return () => {
            cancelled = true;
        };
        // `t` changes identity on every render; the language is what matters.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [card, format, language, attempt]);

    useEffect(() => {
        const urls = urlsRef.current;
        return () => urls.forEach(url => URL.revokeObjectURL(url));
    }, []);

    const say = useCallback((text: string, ok = true) => setStatus({ text, ok }), []);

    const blob = current?.status === "ready" ? current.blob : null;

    /**
     * Runs `commit` before the image first leaves the page. False when the issued card differs from
     * the one on screen (another tab locked a different name, the date rolled over): the preview is
     * redrawn and the player shares again, so an image never shows something that was not issued.
     */
    const ensureCommitted = (): boolean => {
        if (committedRef.current || !commit) return true;
        const issued = commit();
        if (!issued) return false;
        committedRef.current = true;
        if (JSON.stringify(issued) === JSON.stringify(card)) return true;
        setCard(issued);
        setImages({});
        say(t("share.status.cardUpdated"), false);
        return false;
    };

    const handleNativeShare = async () => {
        if (!file || sharing || !ensureCommitted()) return;
        // A second tap while the sheet is opening would be refused by the browser and read as a failure.
        setSharing(true);
        try {
            const result = await shareNatively(file, caption, shareUrl);
            if (result === "failed") say(t("share.status.shareFailed"), false);
        } finally {
            setSharing(false);
        }
    };

    const handleDownload = () => {
        if (!blob || !ensureCommitted()) return;
        downloadBlob(blob, filename);
        say(t("share.status.downloaded"));
    };

    const handleCopyImage = async () => {
        if (!blob || !ensureCommitted()) return;
        const ok = await copyImage(blob);
        say(t(ok ? "share.status.imageCopied" : "share.status.copyFailed"), ok);
    };

    const handleCopyText = async () => {
        const ok = await copyText(getShareMessage(card, t, caption));
        say(t(ok ? "share.status.textCopied" : "share.status.copyFailed"), ok);
    };

    const handleCopyLink = async () => {
        const ok = await copyText(shareUrl);
        say(t(ok ? "share.status.linkCopied" : "share.status.copyFailed"), ok);
    };

    // The networks only take text and a link from a web page, so the image goes along by hand:
    // onto the clipboard where the browser allows it, as a download where it does not.
    const handlePlatform = (event: MouseEvent<HTMLAnchorElement>, platform: SharePlatform) => {
        const name = PLATFORM_NAMES[platform];
        if (!blob) return;
        if (!ensureCommitted()) {
            // The image is being redrawn; going to the network now would leave without it.
            event.preventDefault();
            return;
        }
        if (canCopy) {
            void copyImage(blob).then(ok => {
                if (ok) say(fillTemplate(t("share.status.platformCopied"), { platform: name }));
                else {
                    downloadBlob(blob, filename);
                    say(fillTemplate(t("share.status.platformDownload"), { platform: name }));
                }
            });
        } else {
            downloadBlob(blob, filename);
            say(fillTemplate(t("share.status.platformDownload"), { platform: name }));
        }
    };

    const previewText = getShareText(card, t);

    return (
        <>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2.5">
                    <Share2 className="text-gm-lime h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden="true" />
                    {t(`share.dialog.title.${card.kind}`)}
                </DialogTitle>
                <DialogDescription>
                    {t(card.kind === "level" ? "share.dialog.description.level" : "share.dialog.description.default")}
                </DialogDescription>
            </DialogHeader>

            <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-start">
                <div className="flex min-w-0 flex-col gap-3">
                    {/* Fixed height, so switching between a wide card and a story never moves the page. */}
                    <figure className="gm-inset flex h-[clamp(12rem,30svh,16rem)] items-center justify-center overflow-hidden p-2.5 md:h-[clamp(13rem,38svh,21rem)]">
                        {current?.status === "ready" ? (
                            // A blob URL of an image drawn on this device; next/image has nothing to optimise.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={current.url}
                                alt={fillTemplate(t("share.preview.alt"), { text: previewText })}
                                className="border-gm-line block h-auto max-h-full w-auto max-w-full rounded-[0.6rem] border-2 object-contain"
                                draggable={false}
                            />
                        ) : current?.status === "error" ? (
                            <div className="flex flex-col items-center gap-3 px-4 text-center">
                                <p className="text-gm-coral text-sm font-semibold">{t("share.preview.error")}</p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setImages(prev => ({ ...prev, [format]: undefined }));
                                        setAttempt(n => n + 1);
                                    }}>
                                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                    {t("share.preview.retry")}
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3" role="status">
                                <span
                                    className="border-gm-line border-t-gm-lime h-8 w-8 rounded-full border-4 motion-safe:animate-spin"
                                    aria-hidden="true"
                                />
                                <span className="text-gm-ink-dim text-sm">{t("share.preview.loading")}</span>
                            </div>
                        )}
                    </figure>

                    <div
                        role="group"
                        aria-label={t("share.format.label")}
                        className={cn("gm-inset grid gap-1 p-1", formats.length > 3 ? "grid-cols-2" : "grid-cols-3")}>
                        {formats.map(option => {
                            const active = option === format;
                            return (
                                <button
                                    key={option}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                        setFormat(option);
                                        setStatus(null);
                                    }}
                                    className={cn(
                                        "focus-visible:outline-gm-cyan flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center rounded-[0.7rem] px-2 py-1.5 text-center transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                                        active
                                            ? "bg-gm-grape text-gm-ink"
                                            : "text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep",
                                    )}>
                                    <span className="w-full truncate text-sm font-semibold">
                                        {t(`share.format.${option}`)}
                                    </span>
                                    <span
                                        className={cn(
                                            "w-full truncate text-[11px]",
                                            active ? "text-gm-ink-soft" : "text-gm-ink-dim",
                                        )}>
                                        {t(`share.format.hint.${option}`)}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        {canShare ? (
                            <Button size="lg" onClick={() => void handleNativeShare()} disabled={!file || sharing}>
                                <Share2 className="h-5 w-5" aria-hidden="true" />
                                {t("share.action.native")}
                            </Button>
                        ) : (
                            <Button size="lg" onClick={handleDownload} disabled={!blob}>
                                <Download className="h-5 w-5" aria-hidden="true" />
                                {t("share.action.download")}
                            </Button>
                        )}
                        {(canShare || canCopy) && (
                            <div className={cn("grid gap-2", canShare && canCopy ? "grid-cols-2" : "grid-cols-1")}>
                                {canShare && (
                                    <Button variant="outline" onClick={handleDownload} disabled={!blob}>
                                        <Download className="h-4 w-4" aria-hidden="true" />
                                        <span className="truncate">{t("share.action.download")}</span>
                                    </Button>
                                )}
                                {canCopy && (
                                    <Button variant="outline" onClick={() => void handleCopyImage()} disabled={!blob}>
                                        <ImageIcon className="h-4 w-4" aria-hidden="true" />
                                        <span className="truncate">{t("share.action.copyImage")}</span>
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="share-caption" className="text-gm-ink-soft text-sm font-semibold">
                            {t("share.caption.label")}
                        </label>
                        <Textarea
                            id="share-caption"
                            value={caption}
                            onChange={event => setCaption(event.target.value)}
                            rows={3}
                            maxLength={500}
                            className="min-h-[5.5rem] text-sm leading-relaxed"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="ghost" size="sm" onClick={() => void handleCopyText()}>
                                <Copy className="h-4 w-4" aria-hidden="true" />
                                <span className="truncate">{t("share.action.copyText")}</span>
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => void handleCopyLink()}>
                                <Link2 className="h-4 w-4" aria-hidden="true" />
                                <span className="truncate">{t("share.action.copyLink")}</span>
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <p className="text-gm-ink-soft text-sm font-semibold" id="share-platforms-label">
                            {t("share.platforms.label")}
                        </p>
                        <ul aria-labelledby="share-platforms-label" className="grid grid-cols-6 gap-2">
                            {SHARE_PLATFORMS.map(platform => {
                                const name = PLATFORM_NAMES[platform];
                                return (
                                    <li key={platform}>
                                        <a
                                            href={getPlatformShareUrl(platform, caption, shareUrl)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={event => handlePlatform(event, platform)}
                                            aria-label={fillTemplate(t("share.action.platform"), { platform: name })}
                                            title={name}
                                            className="border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan flex aspect-square min-h-11 w-full items-center justify-center rounded-[0.85rem] border-2 shadow-[0_4px_0_var(--color-gm-line)] transition-[transform,box-shadow,color,border-color] duration-150 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-line)] focus-visible:outline-3 focus-visible:outline-offset-4 active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-line)] motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_4px_0_var(--color-gm-line)]">
                                            <PlatformIcon platform={platform} className="h-5 w-5" />
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                        <p className="text-gm-ink-dim text-xs leading-relaxed">{t("share.tip")}</p>
                    </div>
                </div>
            </div>

            <p
                role="status"
                aria-live="polite"
                className={cn(
                    "mt-4 flex min-h-5 items-center gap-2 text-sm font-semibold",
                    status?.ok === false ? "text-gm-coral" : "text-gm-lime",
                )}>
                {status && (status.ok ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null)}
                {status?.text}
            </p>
        </>
    );
}
