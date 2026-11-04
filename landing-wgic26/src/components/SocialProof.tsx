"use client";

import { useTranslations } from "next-intl";
import { congressSummary } from "@/data/congress-summary";

export function SocialProof() {
  const t = useTranslations("home.socialProof");

  const stats = [
    { value: congressSummary.registrations, label: t("registrations") },
    { value: congressSummary.speakers, label: t("speakers") },
    { value: congressSummary.posterAuthors, label: t("posterAuthors") },
    { value: congressSummary.institutionsAndSponsors, label: t("institutionsAndSponsors") },
  ];

  return (
    <div className="w-full border-y border-white/10 py-10">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <div className="text-3xl sm:text-4xl md:text-5xl font-medium text-potus">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm uppercase tracking-wide text-white/70">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-white/70">{t("registrationsNote")}</p>
      </div>
    </div>
  );
}
