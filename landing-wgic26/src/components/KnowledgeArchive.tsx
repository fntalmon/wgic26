"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

export interface Contribution {
  id: string;
  title: string;
  people: string[];
  organisations?: string[];
  topic?: string;
  date?: string;
  room?: string;
  materialUrl?: string | null;
}

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const safeMaterial = (url?: string | null) => url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : null;

export function KnowledgeArchive({ kind, contributions }: { kind: "oral" | "poster"; contributions: Contribution[] }) {
  const t = useTranslations("knowledgeArchive");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const topics = [...new Set(contributions.map((item) => item.topic).filter((value): value is string => !!value))].sort();
  const visible = useMemo(() => contributions.filter((item) =>
    (!topic || topic === item.topic) &&
    (!availableOnly || safeMaterial(item.materialUrl)) &&
    normalize([item.title, ...item.people, ...(item.organisations ?? []), item.topic ?? ""].join(" ")).includes(normalize(query.trim()))
  ).sort((a, b) => a.title.localeCompare(b.title, locale)), [contributions, topic, availableOnly, query, locale]);
  const inputClass = "w-full rounded-md bg-cactus border border-white/30 px-3 py-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-potus";

  return <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 flex flex-col gap-6" aria-label={t("title")}>
    <label className="flex flex-col gap-2 max-w-lg text-sm">
      {t("selectType")}
      <select aria-label={t("selectType")} value={kind} onChange={(event) => { window.location.assign(event.target.value === "oral" ? "/program/oral-presentations" : "/program/posters"); }} className={inputClass}>
        <option value="oral">{t("oral")}</option><option value="poster">{t("posters")}</option>
      </select>
    </label>
    <nav aria-label={t("selectType")} className="flex flex-wrap gap-5 text-sm text-potus underline underline-offset-4">
      <Link href="/program/oral-presentations" aria-current={kind === "oral" ? "page" : undefined}>{t("oral")}</Link>
      <Link href="/program/posters" aria-current={kind === "poster" ? "page" : undefined}>{t("posters")}</Link>
      <Link href="/program/special-issues">{t("publications")}</Link>
    </nav>
    <p className="text-white/70 text-sm">{t(kind === "oral" ? "oralNote" : "posterNote")}</p>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="flex flex-col gap-2 text-sm">{t("search")}<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className={inputClass} /></label>
      {topics.length > 0 && <label className="flex flex-col gap-2 text-sm">{t("topic")}<select aria-label={t("topic")} value={topic} onChange={(event) => setTopic(event.target.value)} className={inputClass}><option value="">{t("allTopics")}</option>{topics.map((value) => <option key={value}>{value}</option>)}</select></label>}
    </div>
    <label className="flex gap-3 items-center text-sm"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} className="accent-potus w-5 h-5" />{t("availableOnly")}</label>
    <p role="status" className="text-sm text-white/70">{t("count", { count: visible.length })}</p>
    {visible.length === 0 ? <div className="rounded-xl border border-white/20 p-8 flex flex-col gap-4 items-start">
      <p>{t(contributions.length === 0 ? "empty" : "noResults")}</p>
      {contributions.length > 0 && <button type="button" onClick={() => { setQuery(""); setTopic(""); setAvailableOnly(false); }} className="text-potus underline underline-offset-4">{t("reset")}</button>}
    </div> : <ul className="flex flex-col gap-4">{visible.map((item) => {
      const material = safeMaterial(item.materialUrl);
      return <li id={item.id} key={item.id} className="scroll-mt-40 bg-cactus rounded-xl border border-white/15 p-5 sm:p-7 break-words">
        <h2 className="text-lg sm:text-xl font-normal normal-case"><a href={`#${item.id}`} className="hover:underline">{item.title}</a></h2>
        {item.people.length > 0 && <p className="mt-3 text-sm"><span className="text-potus">{t(kind === "oral" ? "presenters" : "authors")}: </span>{item.people.join(", ")}</p>}
        {item.organisations?.length ? <p className="mt-2 text-white/70 text-sm">{item.organisations.join(" · ")}</p> : null}
        {item.topic && <p className="mt-2 text-white/70 text-sm">{t("topic")}: {item.topic}</p>}
        {(item.date || item.room) && <p className="mt-2 text-white/60 text-sm">
          {item.date && /^\d{8}$/.test(item.date) && <time dateTime={`${item.date.slice(0, 4)}-${item.date.slice(4, 6)}-${item.date.slice(6, 8)}`}>{new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${item.date.slice(0, 4)}-${item.date.slice(4, 6)}-${item.date.slice(6, 8)}T12:00:00Z`))}</time>}
          {item.room && <span>{item.date ? " · " : ""}{item.room}</span>}
        </p>}
        {material ? <a href={material} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 text-potus underline underline-offset-4">{t("openMaterial")}<span className="sr-only">: {item.title}</span></a> : <p className="mt-4 text-white/60 text-sm">{t("noMaterial")}</p>}
      </li>;
    })}</ul>}
  </section>;
}
