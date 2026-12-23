import type { Metadata } from "next";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await serverLocale();
  return getPageMetadata("/umow-spotkanie", locale);
}

export default function AppointmentLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
