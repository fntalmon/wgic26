import PageHeader from "@/components/PageHeader";
import { KnowledgeArchive } from "@/components/KnowledgeArchive";
import { posters } from "@/data/posters";
import { getArchiveMetadata } from "@/lib/archive-metadata";
import { getTranslations } from "next-intl/server";

export function generateMetadata() { return getArchiveMetadata("postersPage"); }
export default async function Posters() {
  const t = await getTranslations("postersPage");
  const nav = await getTranslations("navigation");
  return <div>
    <PageHeader title={t("title")} description={t("description")} section={nav("papersPosters")} />
    <KnowledgeArchive kind="poster" contributions={posters.map((poster) => ({ ...poster, people: poster.authors, organisations: poster.organisation ? [poster.organisation] : [] }))} />
  </div>;
}
