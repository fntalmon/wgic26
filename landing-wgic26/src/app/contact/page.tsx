import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import { congressContactEmail, congressContactHref } from "@/lib/congress-contact";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contactPage");
  return { title: `${t("title")} | WGIC26 Barcelona-Lleida`, description: t("notice") };
}

export default async function Contact() {
  const t = await getTranslations("contactPage");

  return (
    <div>
      <PageHeader
        title={t("title")}
        description={t("notice")}
        buttonText=""
        buttonUrl=""
        buttonIcon=""
        buttonVariant="yellow"
      />
      <section className="flex flex-col items-center gap-4 border-1 border-potus/40 p-6 text-center md:p-12 lg:p-16">
        <p>{t("emailIntro")}</p>
        <a href={congressContactHref} className="break-all text-potus underline underline-offset-4">
          {congressContactEmail}
        </a>
      </section>
    </div>
  );
}
