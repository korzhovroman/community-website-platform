export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  const sampleRate = Number(process.env.PERFORMANCE_SAMPLE_RATE ?? 0);
  if (!(sampleRate > 0 && sampleRate <= 1)) return new Response(null, { status: 204 });
  if (!sameOriginRequest(request)) return new Response(null, { status: 403 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const chunks: Uint8Array[] = []; let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 2048) { await reader.cancel(); return new Response(null, { status: 413 }); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(length); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!["LCP", "INP", "CLS", "FCP", "TTFB"].includes(data.name) || typeof data.value !== "number" || !Number.isFinite(data.value) || data.value < 0 || data.value > (data.name === "CLS" ? 100 : 3600000) || typeof data.id !== "string" || !/^[a-zA-Z0-9.-]{1,80}$/.test(data.id) || !["pl", "uk", "en"].includes(data.locale) || !["home", "aktualnosci", "aktualnosci/detail", "wydarzenia", "wydarzenia/detail", "kazania"].includes(data.route) || !["mobile", "desktop"].includes(data.device)) return new Response(null, { status: 400 });
    console.info(JSON.stringify({ event: "church_web_vital", metric: data.name, value: data.value, id: data.id, locale: data.locale, route: data.route, device: data.device }));
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  } catch { return new Response(null, { status: 400 }); }
  finally { reader.releaseLock(); }
}
import { sameOriginPrayerRequest as sameOriginRequest } from "../../prayer-request";
