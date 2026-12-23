"use client";
import Link from "./localized-link";
import { PublicHeader, PublicFooter } from "./public-layout";
import { useLocale } from "./locale-provider";
export default function NotFound() {
  const { t } = useLocale();
  return <div className="site-shell"><PublicHeader/><main className="events-page"><p className="eyebrow">404</p><h1>{t("Nie znaleziono strony")}</h1><Link className="button button-primary" href="/">{t("Wróć na stronę główną")}</Link></main><PublicFooter/></div>;
}
