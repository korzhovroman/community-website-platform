import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { metadataCopy } from "../../metadata-copy";
import { pathLocale } from "../../locale-routing";

export const runtime = "nodejs";
const font = readFile(join(process.cwd(), "public/fonts/NotoSans-Regular.ttf"));
const logo = readFile(join(process.cwd(), "public/images/logo.png")).then(value => `data:image/png;base64,${value.toString("base64")}`);

export async function GET(request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = pathLocale("/" + lang);
  const path = new URL(request.url).searchParams.get("page") || "/";
  if (!locale || !metadataCopy[path]) return new Response("Not found", { status: 404 });
  const title = path === "/" ? { PL: "Dobrze, że jesteś.", UA: "Раді, що ви з нами.", EN: "We’re glad you’re here.", DE: "Schön, dass du da bist.", ES: "Nos alegra que estés aquí." }[locale] : metadataCopy[path][locale].title;
  const subtitle = metadataCopy["/"][locale].title;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#103c38", color: "#f6f1e6", fontFamily: "Noto", position: "relative", padding: "58px 70px", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", position: "absolute", right: -80, top: -150, width: 540, height: 850, border: "1px solid #6f9c81", borderRadius: 280, transform: "rotate(28deg)", opacity: 0.3 }} />
      <div style={{ display: "flex", position: "absolute", right: -155, top: -150, width: 540, height: 850, border: "1px solid #6f9c81", borderRadius: 280, transform: "rotate(28deg)", opacity: 0.3 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders embedded bytes, not browser images */}
        <img src={await logo} width={84} height={84} alt="" />
        <div style={{ display: "flex", fontSize: 26, maxWidth: 760, lineHeight: 1.35 }}>{subtitle}</div>
      </div>
      <div style={{ display: "flex", fontSize: title.length > 35 ? 68 : 84, lineHeight: 1.12, maxWidth: 950, letterSpacing: -2 }}>{title}</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 25, borderTop: "1px solid #64867c", paddingTop: 24 }}><span>community.example.invalid</span><span>Miasto</span></div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Noto", data: await font, weight: 400 }], headers: { "cache-control": "public, max-age=86400" } },
  );
}
