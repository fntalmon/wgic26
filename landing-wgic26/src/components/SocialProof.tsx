"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import archive from "@/data/oral-presentations.json";
import { posters } from "@/data/posters";

export function SocialProof() {
  const t = useTranslations("home");
  // These counts describe the published catalogue, never estimated attendance.
  const stats = [
    { value: archive.items.length, label: t("oralCatalogue"), href: "/program/oral-presentations" },
    { value: posters.length, label: t("posterCatalogue"), href: "/program/posters" },
  ];
  return <section className="border-y border-white/15 py-10 px-6 mt-10 flex flex-col gap-6">
    <h2 className="text-center text-xl sm:text-2xl">{t("archiveNumbers")}</h2>
    <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">{stats.map((stat) => <Link key={stat.href} href={stat.href} className="text-center flex flex-col gap-3 p-6 rounded-xl bg-cactus hover:bg-cactus/70">
      <span className="text-4xl md:text-5xl text-potus">{stat.value}</span>
      <span className="text-sm uppercase">{stat.label} →</span>
    </Link>)}</div>
    <p className="text-center text-white/60 text-sm">{t("catalogueNote")}</p>
  </section>;
}
