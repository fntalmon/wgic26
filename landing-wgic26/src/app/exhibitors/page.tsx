import { getArchiveMetadata } from "@/lib/archive-metadata";
import type { Metadata } from "next";
import Sponsors from "../sponsors/page";

export function generateMetadata(): Promise<Metadata> {
  return getArchiveMetadata("sponsorsPage");
}

export default function Exhibitors() {
  return <Sponsors />;
}
