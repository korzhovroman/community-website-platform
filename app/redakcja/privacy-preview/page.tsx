import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import Link from "next/link";
import {verifyEditorialToken} from "../../supabase-server";
import {configuredInstallation} from "../../locale-server";
import {isInstallationLocale} from "../../installation-model";
import {LocaleScope} from "../../locale-provider";
import {localeTag} from "../../i18n";
import {editorialText} from "../../editorial-text";
import {getPrivacyEntry} from "../../privacy/server";
import {PrivacyContent} from "../../privacy/view";
export const dynamic = "force-dynamic";
export const metadata = {robots: {index: false, follow: false, nocache: true}};
export default async function PrivacyPreview({searchParams}: {searchParams: Promise<{lang?: string}>}) {
  const token = (await cookies()).get("news_author_session")?.value;
  const editor = token ? await verifyEditorialToken(token).catch(() => null) : null;
  if (editor?.role !== "administrator") redirect("/redakcja");
  const settings = await configuredInstallation(), query = await searchParams;
  const locale = isInstallationLocale(query.lang) ? query.lang : settings.defaultLocale;
  const policy = await getPrivacyEntry();
  return <LocaleScope locale={locale}><main className="article-page legal-page"><div lang={localeTag(settings.adminLocale)}><Link href="/redakcja?section=privacy">{editorialText("Wróć do polityki prywatności", settings.adminLocale)}</Link><p role="status">{editorialText("Podgląd zapisanego szkicu. Strona publiczna nie zmieniła się.", settings.adminLocale)}</p></div><PrivacyContent document={policy.draft} locale={locale} defaultLocale={settings.defaultLocale}/></main></LocaleScope>;
}
