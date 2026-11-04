import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home");
  return {
    title: `WGIC26 – ${t("slide1Title")} | Barcelona-Lleida`,
    description: t("metaDescription"),
  };
}

export default function Home() {
  return <HomeClient />;
}
