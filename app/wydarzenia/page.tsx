import { getPublicEvents } from "../public-content-server";
import { EventsPage } from "../events-public";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";
export async function generateMetadata() { return getPageMetadata("/wydarzenia", await serverLocale()); }

export default async function Page() {
  return <EventsPage initialItems={await getPublicEvents().catch(() => undefined)}/>;
}
