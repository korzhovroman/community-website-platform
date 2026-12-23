import { configuredInstallation } from "../../locale-server";
import { getPublicNewsList } from "../../public-content-server";
import { invalidatePublicContent } from "../../public-cache";
import type { Locale, NewsItem, NewsStatus } from "../../news-model";
import { sanitizeNewsBody } from "../../rich-text";
import { mapItem, type StoredItem } from "../../news-data";
import { newsImagePaths, validNewsId } from "../../news-media";
const locales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];
import { supabaseRest, supabaseStorage, verifyNewsAuthor } from "../../supabase-server";

export const dynamic = "force-dynamic";
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Nieoczekiwany błąd";
const dateOrNull = (value?: string) => value ? new Date(value).toISOString() : null;
const slugify = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72);

export async function GET(request: Request) {
  try {
    const editorScope = new URL(request.url).searchParams.get("scope") === "editor";
    const author = editorScope ? await verifyNewsAuthor(request) : null;
    if (editorScope && !author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403, headers: { "cache-control": "private, no-store" } });
    if (!editorScope) return Response.json({ items: await getPublicNewsList() }, { headers: { "cache-control": "private, no-store" } });
    const response = await supabaseRest(`news_items?select=*,news_translations(locale,title,excerpt,body,image_alt,translation_status)&order=updated_at.desc`);
    if (!response.ok) throw new Error(`Supabase: ${response.status}`);
    const rows = await response.json() as StoredItem[];
    const mapped = rows.map(mapItem);
    const items = mapped;
    return Response.json({ items }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const author = await verifyNewsAuthor(request);
    if (!author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403 });
    const item = await request.json() as NewsItem;
    const { defaultLocale } = await configuredInstallation();
    if (!item.id || !item.translations?.[defaultLocale]?.title?.trim()) return Response.json({ error: "Tytuł w domyślnym języku strony jest wymagany." }, { status: 400 });
    if (item.imageUrl && !item.imageRightsConfirmed) return Response.json({ error: "Potwierdź prawo do publikacji obrazu." }, { status: 400 });
    const existingResponse = await supabaseRest(`news_items?id=eq.${encodeURIComponent(item.id)}&select=slug,created_by&limit=1`);
    const existing = existingResponse.ok ? await existingResponse.json() as { slug: string; created_by: string }[] : [];
    const slug = existing[0]?.slug || item.slug || `${slugify(item.translations[defaultLocale].title)}-${item.id.slice(0, 8)}`;
    const publishAt = dateOrNull(item.publishAt);
    const unpublishAt = dateOrNull(item.unpublishAt);
    const nextStatus: NewsStatus = item.archived ? "Archiwalne" : publishAt && new Date(publishAt).getTime() > Date.now() ? "Zaplanowane" : item.status;
    const itemResponse = await supabaseRest("news_items?on_conflict=id", {
      method: "POST", headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({
        id: item.id, slug, category: item.category, date_label: item.date, status: nextStatus, audience: item.audience,
        featured: item.featured, urgent: item.urgent, publish_at: publishAt, unpublish_at: unpublishAt,
        pinned_until: dateOrNull(item.pinnedUntil), urgent_until: dateOrNull(item.urgentUntil), archived: item.archived,
        image_url: item.imageUrl, image_credit: item.imageCredit, image_rights_confirmed: item.imageRightsConfirmed,
        created_by: existing[0]?.created_by ?? author.id, updated_by: author.id, updated_at: new Date().toISOString(),
      }),
    });
    if (!itemResponse.ok) throw new Error(`Nie udało się zapisać aktualności (${itemResponse.status}).`);
    invalidatePublicContent("news");
    const translations = locales.map(locale => ({
      news_id: item.id, locale, title: item.translations[locale].title.trim(), excerpt: item.translations[locale].excerpt.trim(),
      body: sanitizeNewsBody(item.translations[locale].body ?? ""), image_alt: (item.translations[locale].imageAlt ?? "").trim(),
      translation_status: item.translations[locale].title.trim() ? item.translations[locale].status : "brak",
    }));
    const translationResponse = await supabaseRest("news_translations?on_conflict=news_id,locale", {
      method: "POST", headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates" }, body: JSON.stringify(translations),
    });
    if (!translationResponse.ok) throw new Error(`Nie udało się zapisać tłumaczeń (${translationResponse.status}).`);
    const sanitizedItem = { ...item, translations: Object.fromEntries(locales.map(locale => [locale, { ...item.translations[locale], body: translations.find(value => value.locale === locale)?.body ?? "" }])) as NewsItem["translations"] };
    invalidatePublicContent("news");
    await supabaseRest("news_versions", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ news_id: item.id, changed_by: author.id, snapshot: { ...sanitizedItem, slug, status: nextStatus, publishAt: publishAt ?? "", unpublishAt: unpublishAt ?? "" } }),
    });
    return Response.json({ item: { ...sanitizedItem, slug, status: nextStatus, publishAt: publishAt ?? "", unpublishAt: unpublishAt ?? "" } });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const author = await verifyNewsAuthor(request);
    if (!author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403 });
    const payload = await request.json() as { id?: string; imageUrl?: string; bodies?: string[] };
    const id = payload.id?.trim();
    if (!validNewsId(id)) return Response.json({ error: "Nieprawidłowy identyfikator aktualności." }, { status: 400 });

    const existingResponse = await supabaseRest(`news_items?id=eq.${encodeURIComponent(id)}&select=id,image_url,news_translations(body)&limit=1`);
    if (!existingResponse.ok) throw new Error(`Nie udało się odczytać aktualności (${existingResponse.status}).`);
    const existing = await existingResponse.json() as { id: string; image_url: string; news_translations?: { body: string }[] }[];

    if (existing.length) {
      const itemResponse = await supabaseRest(`news_items?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!itemResponse.ok) throw new Error(`Nie udało się usunąć aktualności (${itemResponse.status}).`);
      invalidatePublicContent("news");
    }

    const bodies = [...(existing[0]?.news_translations?.map(value => value.body) ?? []), ...(payload.bodies ?? [])];
    const inlineUrls = bodies.flatMap(body => [...body.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map(match => match[1]));
    const imageUrls = [existing[0]?.image_url, payload.imageUrl, ...inlineUrls].filter((value): value is string => Boolean(value));
    const storagePaths = newsImagePaths(id, imageUrls);
    await Promise.all(storagePaths.map(path => supabaseStorage(path, { method: "DELETE" })));

    return Response.json({ deleted: true, id });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 500 });
  }
}
