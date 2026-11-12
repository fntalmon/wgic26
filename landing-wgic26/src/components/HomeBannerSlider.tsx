"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export interface BannerSlide {
  desktop: string;
  mobile: string;
  alt: string;
  href?: string;
  title?: string;
  subtitle?: string;
  cta?: string;
}

export function HomeBannerSlider({ slides }: { slides: BannerSlide[] }) {
  const t = useTranslations("home.bannerControls");
  const [current, setCurrent] = useState(0);
  if (!slides.length) return null;
  return (
    <div role="region" aria-roledescription={t("carousel")} aria-label={t("label")} className="bg-cactus rounded-2xl overflow-hidden">
      {slides.map((slide, index) => (
        <div key={slide.desktop} hidden={index !== current}>
          {index === current && (
            <div className="grid md:grid-cols-2">
              <div className="relative min-h-60 md:min-h-96 md:order-2">
                <Image src={slide.desktop} alt={slide.alt} fill priority={index === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center items-start gap-5 p-6 sm:p-10 lg:p-14">
                <p className="text-xs uppercase tracking-wider text-potus">{t("eventDates")}</p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl uppercase font-normal">{slide.title}</h2>
                <p className="text-sm sm:text-base text-white/80">{slide.subtitle}</p>
                {slide.href && slide.cta && <Button asChild><Link href={slide.href}>{slide.cta}</Link></Button>}
              </div>
            </div>
          )}
        </div>
      ))}
      {slides.length > 1 && <div className="flex items-center justify-center gap-5 p-5 border-t border-white/10">
        <button type="button" onClick={() => setCurrent((current - 1 + slides.length) % slides.length)} aria-label={t("previous")} className="p-2 rounded-full border border-white/30 hover:bg-white/10"><ChevronLeft aria-hidden /></button>
        <div className="flex gap-3">{slides.map((_, index) => <button key={index} type="button" onClick={() => setCurrent(index)} aria-label={t("goTo", { number: index + 1 })} aria-current={index === current ? "true" : undefined} className={`w-8 h-8 rounded-full border border-white/30 ${index === current ? "bg-potus text-cactus" : "hover:bg-white/10"}`}>{index + 1}</button>)}</div>
        <button type="button" onClick={() => setCurrent((current + 1) % slides.length)} aria-label={t("next")} className="p-2 rounded-full border border-white/30 hover:bg-white/10"><ChevronRight aria-hidden /></button>
      </div>}
    </div>
  );
}
