import { analyticsPath } from "./site-settings-model";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean };
export function stopAnalytics(id: string) {
  const target = window as unknown as AnalyticsWindow;
  target[`ga-disable-${id}`] = true;
  target.gtag?.("consent", "update", { analytics_storage: "denied" });
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.trim().split("=")[0];
    if (name !== "_ga" && name !== `_ga_${id.slice(2)}`) continue;
    const parts = location.hostname.split(".");
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.${parts.slice(i).join(".")}`;
  }
}
export function trackPage(id: string, pathname: string) {
  const path = analyticsPath(pathname);
  if (!path || !/^G-[A-Z0-9]{4,20}$/.test(id)) return;
  const target = window as unknown as AnalyticsWindow;
  target[`ga-disable-${id}`] = false;
  if (!target.gtag) {
    target.dataLayer = [];
    // gtag queues the Arguments object used by Google’s command API.
    // eslint-disable-next-line prefer-rest-params
    target.gtag = function () { target.dataLayer!.push(arguments); };
    target.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    target.gtag("js", new Date());
  }
  target.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  target.gtag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location.origin + path, page_referrer: "", page_title: "Wspólnota demonstracyjna w mieście demonstracyjnym" });
  target.gtag("event", "page_view", { send_to: id, page_location: location.origin + path, page_referrer: "", page_title: "Wspólnota demonstracyjna w mieście demonstracyjnym" });
  if (!document.getElementById("church-ga4")) {
    const script = document.createElement("script");
    script.id = "church-ga4"; script.async = true; script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }
}
