import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

// Use the same archived, localized copy in search previews and on the page.
export async function getArchiveMetadata(namespace: string): Promise<Metadata> {
  const [t, home] = await Promise.all([
    getTranslations(namespace),
    getTranslations("home"),
  ]);
  return {
    title: `${t("title")} | WGIC26 Barcelona-Lleida`,
    description: t("description") || home("metaDescription"),
  };
}
