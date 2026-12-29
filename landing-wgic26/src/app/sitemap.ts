import type { MetadataRoute } from "next";
import { getPostSlugs } from "@/lib/blog";

// Locale is selected by cookie: each public URL is listed only once.
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "", "/about/congress", "/about/univeristy-of-lleida", "/about/wgi-network",
    "/about/committees", "/about/locations", "/program/oral-presentations",
    "/program/posters", "/program/special-issues", "/program/topics",
    "/program/congress", "/program/workshops", "/program/technical-visits",
    "/program/innovation-day", "/program/wgin-awards", "/program/speakers",
    "/sponsors", "/blog", "/gallery", "/contact", "/privacy", "/terms",
    ...getPostSlugs().map((slug) => `/blog/${slug}`),
  ];
  return routes.map((route) => ({ url: `https://www.wgic26.barcelona${route}` }));
}
