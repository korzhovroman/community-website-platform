import "../editorial.css";
import "../admin-modern.css";
import { configuredInstallation } from "../locale-server";
import { translate } from "../i18n";
import type { Metadata } from "next";
import { EditorialInterface } from "../locale-provider";

const privateMetadata: Metadata = {
  title: "Panel redakcyjny",
  alternates: { canonical: null, languages: {} },
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export async function generateMetadata(): Promise<Metadata> {
  const { adminLocale } = await configuredInstallation();
  return { ...privateMetadata, title: translate("Panel redakcyjny", adminLocale) };
}

export default function RedakcjaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <EditorialInterface>{children}</EditorialInterface>;
}
