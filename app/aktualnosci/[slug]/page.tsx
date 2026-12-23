import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsArticle } from "../../news-article";
import { serverLocale } from "../../locale-server";
import { getPageMetadata } from "../../page-metadata";
import { getPublicNews } from "../../news-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await serverLocale();
  return getPageMetadata(`/aktualnosci/${encodeURIComponent(slug)}`, locale);
}

export default async function NewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getPublicNews(slug);
  if (!item) notFound();
  return <NewsArticle item={item}/>;
}
