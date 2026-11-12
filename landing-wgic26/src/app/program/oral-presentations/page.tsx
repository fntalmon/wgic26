import PageHeader from "@/components/PageHeader";
import { KnowledgeArchive } from "@/components/KnowledgeArchive";
import archive from "@/data/oral-presentations.json";
import { getArchiveMetadata } from "@/lib/archive-metadata";
import { getTranslations } from "next-intl/server";

export function generateMetadata() { return getArchiveMetadata("oralPresentationsPage"); }
export default async function OralPresentations() {
  const t = await getTranslations("oralPresentationsPage");
  const nav = await getTranslations("navigation");
  return <div>
    <PageHeader title={t("title")} description={t("description")} section={nav("papersPosters")} />
    <KnowledgeArchive kind="oral" contributions={archive.items.map((item) => ({ ...item, people: item.presenters }))} />
  </div>;
}
