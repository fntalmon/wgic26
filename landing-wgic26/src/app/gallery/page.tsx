import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PhotoGallery } from "@/components/PhotoGallery";
import gallery from "@/data/gallery.json";
import { getArchiveMetadata } from "@/lib/archive-metadata";

export function generateMetadata(): Promise<Metadata> {
  return getArchiveMetadata("galleryPage");
}

export default async function GalleryPage() {
  const t = await getTranslations("galleryPage");

  return (
    <div className="flex flex-col gap-4">
      <section className="gap-8 pb-6">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-4 text-[10px] uppercase tracking-[0.2em] sm:text-xs">
            <span className="flex items-center gap-3 text-potus"><span aria-hidden="true" className="size-1.5 rounded-full bg-potus" />{t("eyebrow")}</span>
            <span className="text-white/50">Barcelona · Lleida / 2026</span>
          </div>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <h1 className="text-4xl font-normal uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="block">{t("headline")}</span>
              <span className="block text-potus">{t("headlineAccent")}</span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-white/65 lg:pb-2">{t("description")}</p>
          </div>
        </div>
      </section>
      <section className="pt-0">
        <div className="mx-auto w-full max-w-7xl">
          <PhotoGallery cloudName={gallery.cloudName} photos={gallery.photos} />
        </div>
      </section>
    </div>
  );
}
