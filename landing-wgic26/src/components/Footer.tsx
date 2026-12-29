
import Link from "next/link";
import React from "react";
import { getTranslations } from "next-intl/server";
import { congressContactEmail, congressContactHref } from "@/lib/congress-contact";
import { NewsletterSignup } from "./NewsletterSignup";

const Footer = async () => {
  const t = await getTranslations("footer");
  const nav = await getTranslations("navigation");
  const contact = await getTranslations("contactPage");

  const usefulLinks: { label: string; href: string; external?: boolean }[] = [
    { label: t("papersProjects"), href: "/program/oral-presentations" },
    { label: nav("posters"), href: "/program/posters" },
    { label: nav("specialIssues"), href: "/program/special-issues" },
    { label: nav("mainTopics"), href: "/program/topics" },
    { label: t("program"), href: "/program/congress" },
    { label: t("workshops"), href: "/program/workshops" },
    { label: t("technicalVisits"), href: "/program/technical-visits" },
    { label: nav("innovationDay"), href: "/program/innovation-day" },
    { label: nav("wginAwards"), href: "/program/wgin-awards" },
    { label: nav("speakers"), href: "/program/speakers" },
    { label: nav("sponsorsPartners"), href: "/sponsors" },
    { label: nav("gallery"), href: "/gallery" },
    { label: t("blog"), href: "/blog" },
  ];

  const socialLinks = [
    { label: t("linkedin"), href: "https://www.linkedin.com/company/wgic26" },
    { label: t("instagram"), href: "https://www.instagram.com/wgic2026" },
  ];

  return (
    <footer className="flex flex-col lg:pt-3 lg:pb-1.5 lg:px-8 p-0 gap-0">
      <div className="flex flex-col gap-4 bg-cactus lg:rounded-xl text-cement w-full px-8 md:px-12 lg:px-18 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="text-xl sm:text-lg lg:text-xl xl:text-2xl uppercase leading-tight">
              {t("title")}
            </div>
            <div className="text-xs font-light text-white/60">{t("date")}</div>
          </div>

          {/* Useful Links */}
          <div className="flex flex-col gap-4">
            <div className="uppercase text-xs text-white/40">{t("usefulLinks")}</div>
            <ul className="flex flex-col gap-3 text-xs">
              {usefulLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="hover:underline hover:underline-offset-8 hover:decoration-2 hover:decoration-potus"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-4">
            <Link href="/contact" className="uppercase text-xs text-white/40 hover:underline hover:underline-offset-4">
              {contact("title")}
            </Link>
            <div className="flex flex-col gap-3 text-xs">
              <p>{contact("emailIntro")}</p>
              <a
                href={congressContactHref}
                className="break-all hover:underline hover:underline-offset-8 hover:decoration-2 hover:decoration-potus"
              >
                {congressContactEmail}
              </a>
            </div>
          </div>

          {/* Stay Updated */}
          <div className="flex flex-col gap-4">
            <div className="uppercase text-xs text-white/40">{t("stayUpdated")}</div>
            <ul className="flex flex-col gap-3 text-xs">
              {socialLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:underline-offset-8 hover:decoration-2 hover:decoration-potus"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <NewsletterSignup />
      </div>
      <div className="flex flex-col sm:flex-row py-8 px-8 sm:px-6 sm:py-8 lg:py-6 text-white/60 bg-cactus/60 lg:bg-cactus/60 justify-between gap-2 text-[10px]">
        <div>{t("copyright")}</div>
        <Link href="/terms" className="hover:underline hover:underline-offset-4">{t("terms")}</Link>
        <Link href="/privacy" className="hover:underline hover:underline-offset-4">
          {t("privacyPolicy")}
        </Link>
      </div>
    </footer>
  );
};

export { Footer };
