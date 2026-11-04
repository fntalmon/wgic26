"use client";

import { HomeBannerSlider } from "@/components/HomeBannerSlider";
import { KeynoteSpeakersCarousel } from "@/components/KeynoteSpeakersCarousel";
import { SocialProof } from "@/components/SocialProof";
import { SupportersCarousel } from "@/components/SupportersCarousel";
import { supporters } from "@/data/supporters";
import { featuredSpeakers } from "@/data/featured-speakers";
import { sponsorTiers, sponsorTierBox as homeSponsorTierBox } from "@/data/sponsors";
import { MapPin, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

// Extrae la primera frase sin cortar en iniciales tipo "Wendy Y. Chen".
const firstSentence = (text: string) => {
  const parts = text.split(". ");
  let sentence = parts[0];
  let index = 0;
  while (
    index < parts.length - 1 &&
    /^[A-ZÀ-Ž]$/.test(sentence.trim().split(/\s+/).pop() ?? "")
  ) {
    index += 1;
    sentence += ". " + parts[index];
  }
  return sentence;
};

export default function HomeClient() {
  const t = useTranslations("home");
  const tKeynoteSpeakers = useTranslations("keyNoteSpeakersPage");

  const whereCards = [
    {
      date: t("whereCongressDate"),
      title: t("whereCongressTitle"),
      text: t("whereCongressText"),
      place: t("whereCongressPlace"),
      href: "/program/congress",
      image: "/img/ccib.jpg",
    },
    {
      date: t("whereVisitsDate"),
      title: t("whereVisitsTitle"),
      text: t("whereVisitsText"),
      place: t("whereVisitsPlace"),
      href: "/program/technical-visits",
      image: "/img/visits/Perez%20Iborra-School.jpg",
    },
    {
      date: t("whereWorkshopsDate"),
      title: t("whereWorkshopsTitle"),
      text: t("whereWorkshopsText"),
      place: t("whereWorkshopsPlace"),
      href: "/program/innovation-day",
      image: "/img/univ_lleida.jpg",
    },
  ];

  return (
    <div>
      <section className="flex flex-col gap-0 px-0 pt-4 md:pt-6 lg:pt-8">
        <HomeBannerSlider
          slides={[
            {
              desktop: "/img/banners/congress-en-desktop.webp",
              mobile: "/img/banners/congress-en-mobile.webp",
              alt: t("slide1Title"),
              title: t("slide1Title"),
              subtitle: t("slide1Subtitle"),
              cta: t("slide3Cta"),
              href: "/program/congress",
            },
            {
              desktop: "/img/banners/banner-impact-desktop.jpg",
              mobile: "/img/banners/banner-impact-mobile.jpg",
              alt: t("slide2Title"),
              title: t("slide2Title"),
              subtitle: t("slide2Subtitle"),
              cta: t("slide2Cta"),
              href: "/program/topics",
            },
            {
              desktop: "/img/banners/banner-programme-desktop.jpg",
              mobile: "/img/banners/banner-programme-mobile.jpg",
              alt: t("slide3Title"),
              title: t("slide3Title"),
              subtitle: t("slide3Subtitle"),
              cta: t("slide3Cta"),
              href: "/program/congress",
            },
            {
              desktop: "/img/banners/banner-visits-desktop.jpg",
              mobile: "/img/banners/banner-visits-mobile.jpg",
              alt: t("slide4Title"),
              title: t("slide4Title"),
              subtitle: t("slide4Subtitle"),
              cta: t("slide4Cta"),
              href: "/program/workshops",
            },
          ]}
        />
      </section>

      <section className="flex flex-col gap-4 mt-8 text-center py-6">
        <h1 className="uppercase font-normal text-3xl md:text-5xl">{t("closingTitle")}</h1>
        <p className="text-white/80 max-w-4xl mx-auto">{t("closingText")}</p>
      </section>

      {/* Bloque editorial: de proyecto piloto a política urbana */}
      <section className="flex flex-col gap-6 mt-8">
        <div className="bg-cactus rounded-2xl p-6 sm:p-10 lg:p-14 flex flex-col gap-6 max-w-none">
          <h2 className="uppercase text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight max-w-5xl">
            {t("introBlockTitle")}
          </h2>
          <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-4xl">
            {t("introBlockP1")}
          </p>
          <p className="text-white/80 text-sm sm:text-base md:text-lg max-w-4xl">
            {t("introBlockP2")}
          </p>
        </div>
      </section>

      <SocialProof />

      <section id="keynote-speakers" className="flex flex-col gap-6 mt-16">
        <div className="bg-cactus rounded-2xl p-6 sm:p-10 lg:p-14 flex flex-col gap-8">
          <div className="flex flex-col gap-4 max-w-4xl">
            <div className="text-xs uppercase tracking-[0.3em] text-white/60">
              {t("featuredSpeakersEyebrow")}
            </div>
            <h2 className="uppercase text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight">
              {t("featuredSpeakersTitle")}
            </h2>
          </div>

          <KeynoteSpeakersCarousel
            speakers={featuredSpeakers.map((speaker) => ({
              id: speaker.id,
              image: speaker.image,
              name: tKeynoteSpeakers(`speakers.${speaker.id}.name`),
              bio: firstSentence(tKeynoteSpeakers(`speakers.${speaker.id}.bio`)),
            }))}
          />

          <div className="flex flex-col sm:flex-row gap-4 self-start">
            <Link href="/program/speakers">
              <Button variant="default" size="lg">
                {t("seeAllSpeakers")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* WHERE IT HAPPENS: tres tarjetas clicables */}
      <section id="locations" className="flex flex-col gap-6 mt-16">
        <div className="text-xs uppercase w-full border-b border-white/50 py-2 tracking-wider">
          {t("whereEyebrow")}
        </div>
        <h2 className="uppercase text-2xl sm:text-3xl md:text-4xl leading-tight">
          {t("whereTitle")}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {whereCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col bg-cactus rounded-xl overflow-hidden border border-white/10 hover:border-potus/60 transition-colors"
            >
              <div
                className="w-full h-44 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                style={{ backgroundImage: `url(${card.image})` }}
              />
              <div className="flex flex-col gap-3 p-6 flex-1">
                <span className="text-xs uppercase tracking-[0.25em] text-potus">
                  {card.date}
                </span>
                <span className="uppercase text-xl sm:text-2xl text-white">
                  {card.title}
                </span>
                <p className="text-sm text-white/70 leading-relaxed flex-1">
                  {card.text}
                </p>
                <span className="flex items-center gap-2 text-xs text-white/60">
                  <MapPin size={14} className="shrink-0 text-potus" />
                  {card.place}
                </span>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-potus mt-2 group-hover:gap-3 transition-all">
                  {card.title} <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SPONSORS al final, con la estructura de /sponsors */}
      <section id="sponsors" className="flex flex-col gap-6 mt-16 pb-24">
        <div className="text-xs uppercase w-full border-b border-white/50 py-2 tracking-wider">
          {t("sponsorsPartners")}
        </div>

        <div className="flex flex-col gap-8">
          {/* ORGANISED */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("organizedBy")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10">
              {sponsorTiers[0].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${homeSponsorTierBox.organizedBy}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* ELITE PARTNERS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("elitePartners")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10">
              {sponsorTiers[1].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${homeSponsorTierBox.elitePartners}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* PLATINUM PARTNERS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("platinumPartners")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10">
              {sponsorTiers[2].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${logo.homeBoxClassName ?? homeSponsorTierBox.platinumPartners}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* GOLD PARTNERS (co-partners: siempre juntos, orden alfabético) */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold text-gray-800 uppercase tracking-wider">
              {t("goldPartners")}
            </h3>
            <p className="text-center text-xs text-gray-500 uppercase tracking-[0.2em] mt-1 mb-5">
              {t("coPartners")}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-4 md:gap-x-8">
              {sponsorTiers[3].logos.map((logo, i) => (
                <div key={logo.href} className="flex items-center gap-6 md:gap-8">
                  {i > 0 && <span aria-hidden className="hidden sm:block h-12 w-px bg-gray-300" />}
                  <a
                    href={logo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center ${logo.homeBoxClassName ?? homeSponsorTierBox.goldPartners}`}
                  >
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      width={logo.width}
                      height={logo.height}
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  </a>
                </div>
              ))}
            </div>
            {sponsorTiers[3].soloLogos && (
              <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-4 mt-5">
                {sponsorTiers[3].soloLogos.map((logo) => (
                  <a
                    key={logo.href}
                    href={logo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center ${logo.homeBoxClassName ?? homeSponsorTierBox.goldPartners}`}
                  >
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      width={logo.width}
                      height={logo.height}
                      className="max-h-full max-w-full w-auto h-auto object-contain"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* GARDEN BIG EXHIBITORS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("gardenBigExhibitors")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 min-h-[60px]">
              {sponsorTiers[4].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${homeSponsorTierBox.gardenBigExhibitors}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* GARDEN MEDIUM EXHIBITORS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("gardenMediumExhibitors")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 min-h-[60px]">
              {sponsorTiers[5].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${logo.homeBoxClassName ?? homeSponsorTierBox.gardenMediumExhibitors}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* FLOWER EXHIBITORS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("flowerExhibitors")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10 min-h-[60px]">
              {sponsorTiers[6].logos.map((logo) => (
                <a
                  key={logo.href}
                  href={logo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center ${logo.homeBoxClassName ?? homeSponsorTierBox.flowerExhibitors}`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* MEDIA PARTNERS */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("mediaPartners")}
            </h3>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-10">
              {sponsorTiers[7].logos.map((logo) => {
                const Container = logo.href ? "a" : "div";
                return (
                <Container
                  key={logo.src}
                  href={logo.href}
                  target={logo.href ? "_blank" : undefined}
                  rel={logo.href ? "noopener noreferrer" : undefined}
                  className={`flex items-center justify-center ${
                    logo.width / logo.height > 4
                      ? "h-8 w-32 md:h-10 md:w-40"
                      : homeSponsorTierBox.mediaPartners
                  }`}
                >
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="max-h-full max-w-full w-auto h-auto object-contain"
                  />
                </Container>
                );
              })}
            </div>
          </div>

          {/* WITH THE SUPPORT OF */}
          <div className="bg-white rounded-3xl border border-white/10 p-6 md:p-8">
            <h3 className="text-center text-base font-bold mb-5 text-gray-800 uppercase tracking-wider">
              {t("withTheSupportOf")}
            </h3>
            <SupportersCarousel
              supporters={supporters}
              visibleCount={5}
              logoBoxClassName={homeSponsorTierBox.mediaPartners}
            />
          </div>

          <Link
            href="/sponsors"
            className="self-center inline-flex items-center gap-2 text-sm uppercase tracking-wider font-medium text-white/80 border-b border-white/40 hover:border-white hover:text-white transition-colors pb-0.5"
          >
            {t("viewAllSponsors")}
          </Link>
        </div>
      </section>
    </div>
  );
}
