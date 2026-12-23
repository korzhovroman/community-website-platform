import type { Metadata } from "next";
import { LegalPage, legalPages } from "../legal-public";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await serverLocale();
  return getPageMetadata(legalPages.privacy.path, locale);
}

export default async function Page() {
  return <LegalPage kind="privacy" locale={await serverLocale()} />;
}
