import type { MetadataRoute } from "next";
import { siteOrigin } from "./locale-server";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const privatePaths = ["/redakcja", "/install", "/api/", "/umow-spotkanie"];
  const publicMedia = ["homepage", "news", "events", "support"].map(bucket => `/api/${bucket}/images/`);
  return {
    rules: { userAgent: "*", allow: ["/", ...publicMedia, "/api/sermons/*/audio$", "/api/sermons/*/video$"], disallow: ["", "/pl", "/uk", "/en", "/de", "/es"].flatMap(prefix => privatePaths.map(path => prefix + path)) },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
