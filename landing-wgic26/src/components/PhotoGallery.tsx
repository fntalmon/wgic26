"use client";

/* eslint-disable @next/next/no-img-element -- Explicit Cloudinary srcsets avoid Vercel's image optimizer. */
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { galleryImageSrcSet, galleryImageUrl, type GalleryPhoto } from "@/lib/cloudinary";
import styles from "./PhotoGallery.module.css";

const PAGE_SIZE = 24;
const THUMBNAIL_SIZES = "(min-width: 1408px) 416px, (min-width: 1024px) calc((100vw - 160px) / 3), (min-width: 768px) calc((100vw - 112px) / 2), (min-width: 640px) calc((100vw - 80px) / 2), calc(100vw - 64px)";
const FEATURED_SIZES = "(min-width: 1408px) 848px, (min-width: 1024px) calc((200vw - 272px) / 3), " + THUMBNAIL_SIZES;

function PhotoPreview({ cloudName, photo, number, onNavigate }: {
  cloudName: string;
  photo: GalleryPhoto;
  number: number;
  onNavigate: (direction: number) => void;
}) {
  const t = useTranslations("galleryPage");
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className="relative flex min-h-0 flex-1 touch-pan-y touch-pinch-zoom items-center justify-center overflow-hidden rounded-lg bg-black/15"
      onTouchStart={(event) => {
        const touch = event.touches[0];
        touchStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchCancel={() => { touchStart.current = null; }}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const end = event.changedTouches[0];
        touchStart.current = null;
        if (!start || !end) return;
        const horizontal = end.clientX - start.x;
        const vertical = end.clientY - start.y;
        if (Math.abs(horizontal) > 60 && Math.abs(horizontal) > Math.abs(vertical) * 1.5) {
          onNavigate(horizontal < 0 ? 1 : -1);
        }
      }}
    >
      {status === "loading" && <span className="absolute text-sm text-white/60" role="status">{t("loading")}</span>}
      {status === "error" && <span className="px-6 text-center text-sm text-white/70" role="alert">{t("imageError")}</span>}
      <img
        src={galleryImageUrl(cloudName, photo, 1280, "preview")}
        srcSet={galleryImageSrcSet(cloudName, photo, "preview")}
        sizes={`min(calc(100vw - 80px), ${70 * photo.width / photo.height}dvh)`}
        width={photo.width}
        height={photo.height}
        alt={t("photoAlt", { number })}
        className={`relative max-h-full max-w-full select-none object-contain transition-opacity duration-300 motion-reduce:transition-none ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
        draggable={false}
        decoding="async"
        onLoad={() => setStatus("loaded")}
        onError={() => setStatus("error")}
      />
    </div>
  );
}

export function PhotoGallery({ cloudName, photos }: {
  cloudName: string;
  photos: GalleryPhoto[];
}) {
  const t = useTranslations("galleryPage");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const focusAfterLoad = useRef<number | null>(null);
  const shownCount = Math.min(visibleCount, photos.length);
  const activePhoto = activeIndex === null ? null : photos[activeIndex];

  useEffect(() => {
    if (focusAfterLoad.current !== null) {
      thumbnailRefs.current[focusAfterLoad.current]?.focus();
      focusAfterLoad.current = null;
    }
  }, [visibleCount]);

  function movePhoto(direction: number) {
    setActiveIndex((index) => index === null ? null : (index + direction + photos.length) % photos.length);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-5">
        <span className="text-sm uppercase tracking-wider text-potus">{t("photoCount", { count: photos.length })}</span>
        <span className="text-xs text-white/50">{t("browseHint")}</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.slice(0, visibleCount).map((photo, index) => {
          const featured = index % 12 === 0;
          return (
          <button
            key={photo.publicId}
            type="button"
            ref={(element) => { thumbnailRefs.current[index] = element; }}
            aria-label={t("openPhoto", { number: index + 1 })}
            aria-haspopup="dialog"
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setActiveIndex(index);
            }}
            style={{ animationDelay: `${(index % 6) * 40}ms` }}
            className={`${styles.card} group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-xl bg-cactus text-left ring-1 ring-inset ring-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-potus ${featured ? "lg:col-span-2 lg:row-span-2 lg:aspect-auto" : ""}`}
          >
            <img
              src={galleryImageUrl(cloudName, photo, 640, "thumbnail")}
              srcSet={galleryImageSrcSet(cloudName, photo, "thumbnail")}
              sizes={featured ? FEATURED_SIZES : THUMBNAIL_SIZES}
              width={640}
              height={480}
              alt={t("photoAlt", { number: index + 1 })}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-visible:scale-[1.035] motion-reduce:transition-none"
            />
            <span aria-hidden="true" className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/25 px-3 py-1 text-[10px] tabular-nums tracking-wider text-white/90">
              {String(index + 1).padStart(2, "0")} / {photos.length}
            </span>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/75 via-black/20 to-transparent px-5 pb-5 pt-16 text-white">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/80">WGIC26 <span className="mx-1 text-potus">/</span> {t("photoNumber", { number: index + 1 })}</span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/5 transition-colors duration-300 group-hover:border-potus group-hover:bg-potus group-hover:text-cactus group-focus-visible:border-potus group-focus-visible:bg-potus group-focus-visible:text-cactus motion-reduce:transition-none"><ArrowUpRight size={20} /></span>
            </span>
          </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-5 pt-4">
        <div aria-hidden="true" className="h-px w-24 bg-white/15"><div className="h-full bg-potus" style={{ width: `${shownCount / photos.length * 100}%` }} /></div>
        <p className="text-sm text-white/60" role="status">{t("shownCount", { shown: shownCount, total: photos.length })}</p>
        {shownCount < photos.length && (
          <Button variant="secondary" onClick={() => {
            focusAfterLoad.current = shownCount;
            setVisibleCount((count) => Math.min(count + PAGE_SIZE, photos.length));
          }}>
            {t("loadMore")} <ArrowRight size={16} aria-hidden="true" />
          </Button>
        )}
      </div>

      <Dialog.Root open={activePhoto !== null} onOpenChange={(open) => { if (!open) setActiveIndex(null); }}>
        {activePhoto && activeIndex !== null && (
          <Dialog.Portal>
            <Dialog.Overlay className={`${styles.overlay} fixed inset-0 z-[100] bg-black/90`} />
            <Dialog.Content
              className={`${styles.viewer} fixed inset-3 z-[101] flex flex-col gap-4 rounded-2xl border border-white/10 bg-cactus p-4 text-white shadow-2xl sm:inset-6 sm:p-6`}
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                openerRef.current?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  movePhoto(event.key === "ArrowLeft" ? -1 : 1);
                }
              }}
            >
              <div className="flex shrink-0 items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <Dialog.Title className="text-xs font-normal uppercase tracking-wider text-potus sm:text-sm">{t("viewerTitle")}</Dialog.Title>
                  <span className="text-[10px] tracking-wide text-white/45">Barcelona · Lleida / 2026</span>
                </div>
                <Dialog.Close asChild>
                  <button type="button" aria-label={t("close")} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-potus">
                    <X size={22} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">{t("instructions")}</Dialog.Description>
              <PhotoPreview key={activePhoto.publicId} cloudName={cloudName} photo={activePhoto} number={activeIndex + 1} onNavigate={movePhoto} />
              <div className="flex shrink-0 items-center justify-between gap-4">
                <Button variant="secondary" size="icon" aria-label={t("previous")} onClick={() => movePhoto(-1)}><ArrowLeft size={20} aria-hidden="true" /></Button>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs tabular-nums text-white/80" role="status" aria-atomic="true">{t("shownPhoto", { number: activeIndex + 1, total: photos.length })}</span>
                  <span className="hidden text-[10px] text-white/40 sm:block">{t("keyboardHint")}</span>
                  <span className="text-[10px] text-white/40 sm:hidden">{t("swipeHint")}</span>
                </div>
                <Button variant="secondary" size="icon" aria-label={t("next")} onClick={() => movePhoto(1)}><ArrowRight size={20} aria-hidden="true" /></Button>
              </div>
              <div aria-hidden="true" className="h-px shrink-0 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-potus transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(activeIndex + 1) / photos.length * 100}%` }} /></div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </Dialog.Root>
    </div>
  );
}
