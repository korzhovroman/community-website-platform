import type { Metadata } from "next";
import { getPublicSupport } from "../support-server";
import { SupportPage } from "../support-public";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const locale = await serverLocale();
  return getPageMetadata("/wesprzyj-nas", locale);
}
export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const [data, locale, query] = await Promise.all([getPublicSupport().catch(() => null), serverLocale(), searchParams]);
  return <SupportPage general={data?.general ?? null} projects={data?.projects ?? []} unavailable={!data} locale={locale} status={query.status} page={Number(query.page || 1)}/>;
}
