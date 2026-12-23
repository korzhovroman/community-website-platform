const uuid = "[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}";
const file = "[A-Za-z0-9_-][A-Za-z0-9._-]{0,179}\\.(?:jpg|jpeg|png|webp|avif)";
const protectedPath = new RegExp(`^/api/(?:(?:homepage|support)/images/${uuid}\\.(?:jpg|png|webp|avif)|events/images/${uuid}/${uuid}\\.(?:jpg|png|webp|avif)|weekly-prayers/images/${uuid}/${uuid}\\.webp|news/images/${uuid}/${file})$`);
const publicNewsPath = new RegExp(`^/storage/v1/object/public/news/(${uuid})/(${file})$`);
export function siteImageSource(value: string): string {
  if (value.includes("\\")) return value;
  if (protectedPath.test(value)) return value;
  const [base, query] = value.split("?");
  if (protectedPath.test(base) && query && /^w=(320|480|640|960|1280|1920)$/.test(query)) return base;
  try {
    const url = new URL(value, "https://relative.invalid");
    if (url.search || url.hash || url.username || url.password) return value;
    const configured = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const ownOrigin = value.startsWith("/") && url.origin === "https://relative.invalid" || configured && url.origin === new URL(configured).origin;
    const match = ownOrigin && publicNewsPath.exec(url.pathname);
    return match ? `/api/news/images/${match[1]}/${match[2]}` : value;
  } catch { return value; }
}
