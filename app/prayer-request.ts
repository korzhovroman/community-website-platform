export function sameOriginPrayerRequest(request: Request): boolean {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    // nginx overwrites Host and X-Forwarded-Proto; Next's internal URL uses its container hostname.
    const protocol = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
    if (!origin || !host || !["http", "https"].includes(protocol) || request.headers.get("sec-fetch-site") === "cross-site") return false;
    return new URL(origin).origin === new URL(`${protocol}://${host}`).origin;
  } catch { return false; }
}
