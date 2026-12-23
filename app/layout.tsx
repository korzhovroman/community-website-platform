import {getPublishedDesign} from "./design/server";
import {DesignProvider} from "./design/context";
import {listPublishedMenuPages} from "./site-pages/server";
import {PageMenuProvider,PublicThemeBoundary} from "./site-pages/context";
import {getPublicTheme} from "./theme/server";
import { getPublicProfile } from "./profile/server";
import { ProfileProvider } from "./profile/context";
import { profileLogoUrl } from "./profile/model";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { installationState } from "./installation-server";
import { defaultInstallation } from "./installation-model";
import { ChurchSchema } from "./church-schema";
import { getPublicSiteSettings } from "./site-settings-server";
import { GoogleAnalytics } from "./google-analytics";
import { FooterProvider } from "./public-footer";
import { getPublicFooter } from "./public-content-server";
import type { Metadata } from "next";
import "./globals.css";
import "./profile.css";
import "./builder.css";
import "./support.css";
import "./public-glass.css";
import "./design/public.css";
import { SermonAudioProvider } from "./sermon-audio";
import { LocaleProvider } from "./locale-provider";
import { serverLocale, siteOrigin } from "./locale-server";
import { localeTag } from "./i18n";
import { buildPageMetadata } from "./page-metadata";
import { pathLocale } from "./locale-routing";
import { WebVitalsReporter } from "./web-vitals-reporter";

const baseMetadata: Metadata = {
  icons: {
    icon: { url: "/images/logo.png?v=20261025", type: "image/png", sizes: "100x100" },
    shortcut: "/images/logo.png?v=20261025",
  },
};
export async function generateMetadata({ params }: { params: Promise<{ lang?: string }> }): Promise<Metadata> {
  const locale = pathLocale("/" + (await params).lang) ?? await serverLocale();
  const settings = await getPublicSiteSettings();
  const profile = await getPublicProfile();
  const icon = profileLogoUrl(profile?.logoId);
  return { ...baseMetadata, ...(icon ? { icons: { icon, shortcut: icon } } : {}), ...await buildPageMetadata("/", locale), metadataBase: new URL(siteOrigin()), verification: settings.googleSiteVerification ? { google: settings.googleSiteVerification } : undefined };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang?: string }>;
}>) {
  const installation = await installationState().catch(() => null);
  const requestPath = (await headers()).get("x-platform-path") ?? "/";
  if (!installation?.installed && requestPath !== "/install") redirect("/install");
  const locale = pathLocale("/" + (await params).lang) ?? await serverLocale();
  const settings = await getPublicSiteSettings();
  const profile = await getPublicProfile();
  const [menuPages,theme,design]=await Promise.all([listPublishedMenuPages(),getPublicTheme(),getPublishedDesign()]);
  const footer = await getPublicFooter().catch(() => null);
  const configuration = installation?.installed && installation.settings ? installation.settings : defaultInstallation;
  const sampleRate = Math.min(1, Math.max(0, Number(process.env.PERFORMANCE_SAMPLE_RATE) || 0));
  return (
    <html lang={localeTag(locale)}>

      <body className="antialiased"><ChurchSchema footer={footer} locale={locale} profile={profile}/><LocaleProvider initialLocale={locale} settings={configuration}><ProfileProvider profile={profile}><FooterProvider block={footer}><PageMenuProvider pages={menuPages}><DesignProvider design={design}><PublicThemeBoundary theme={theme}><SermonAudioProvider>{children}{settings.analyticsEnabled && <GoogleAnalytics measurementId={settings.ga4MeasurementId}/>}</SermonAudioProvider></PublicThemeBoundary></DesignProvider></PageMenuProvider></FooterProvider></ProfileProvider></LocaleProvider>{sampleRate > 0 && <WebVitalsReporter sampleRate={sampleRate}/>}</body>
    </html>
  );
}
