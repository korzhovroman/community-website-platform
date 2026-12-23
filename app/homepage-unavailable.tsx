"use client";
import { useRouter } from "next/navigation";
import { useLocale } from "./locale-provider";
import { PublicHeader, PublicFooter } from "./public-layout";
export function HomepageUnavailable() {
  const { t } = useLocale(), router = useRouter();

  return <div className="site-shell"><PublicHeader/><main className="sermon-section"><h1>{t("Nie udało się wczytać strony głównej.")}</h1><p role="alert">{t("Nie udało się wczytać strony głównej.")}</p><button className="button button-secondary" onClick={() => router.refresh()}>{t("Spróbuj ponownie")}</button></main><PublicFooter/></div>;
}
