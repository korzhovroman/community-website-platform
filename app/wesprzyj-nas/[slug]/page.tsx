import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSupport } from "../../support-server";
import { SupportPage } from "../../support-public";
import { serverLocale } from "../../locale-server";
import { getPageMetadata } from "../../page-metadata";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return getPageMetadata(`/wesprzyj-nas/${encodeURIComponent(slug)}`, await serverLocale());
}
export default async function Page({ params }: Props) {
  const { slug } = await params, data = await getPublicSupport().catch(() => null);
  const locale = await serverLocale();
  if (!data) return <SupportPage general={null} projects={[]} unavailable locale={locale}/>;
  const item = data.projects.find(project => project.slug === slug);
  if (!item) notFound();
  return <SupportPage {...data} item={item} locale={locale}/>;
}
