import "server-only";
import { isGatheringId } from "./gathering-data";
import { aboutImageFiles } from "./about-media";
import { defaultHomeBlocks, homeDefinitions, homeImageFile, isHomeBlockId, validateHomeBlock, type HomeBlock, type HomeEntry } from "./homepage-model";
import { supabaseRest, supabaseStorage } from "./supabase-server";

export const homepageBucket = "homepage";
export const homepageImageLimit = 8 * 1024 * 1024;
export const homepageJsonLimit = 128 * 1024;
type Row = { id: HomeBlock["id"]; draft: HomeBlock; published: HomeBlock | null; revision: number; published_at: string | null };
export function homepageEntry(value: unknown): HomeEntry {
  if (!value || typeof value !== "object") throw new Error("Nieprawidłowa odpowiedź zapisu strony głównej.");
  const row = value as Partial<Row>;
  if (!isHomeBlockId(row.id) || !Number.isSafeInteger(row.revision) || (row.revision ?? 0) < 1 || !(row.published_at === null || typeof row.published_at === "string") || !(row.published === null || (row.published && typeof row.published === "object"))) throw new Error("Nieprawidłowa wersja strony głównej.");
  const draft = validateHomeBlock(row.draft), published = row.published ? validateHomeBlock(row.published) : null;
  if (draft.id !== row.id || (published && published.id !== row.id)) throw new Error("Nieprawidłowy identyfikator bloku.");
  return { id: row.id, draft, published, revision: row.revision!, publishedAt: row.published_at };
}
export async function getHomepageEntries(): Promise<HomeEntry[]> {
  const response = await supabaseRest("homepage_blocks?select=id,draft,published,revision,published_at");
  if (!response.ok) throw new Error("Nie udało się odczytać strony głównej.");
  const rows = await response.json() as Row[];
  return [...defaultHomeBlocks(), ...rows.filter(row => isGatheringId(row.id) && !homeDefinitions.some(item => item.id === row.id)).map(row => row.draft)].map(block => {
    const row = rows.find(item => item.id === block.id);
    return row ? homepageEntry(row) : { id: block.id, draft: block, published: null, revision: 0, publishedAt: null };
  });
}
export async function getHomepageBlocks(): Promise<HomeBlock[]> {
  // A separate projection is deliberate: public reads never load draft content.
  const response = await supabaseRest("homepage_blocks?select=id,published&published=not.is.null");
  if (!response.ok) throw new Error("Nie udało się odczytać strony głównej.");
  const rows = await response.json() as Pick<Row, "id" | "published">[];
  return [...defaultHomeBlocks(), ...rows.filter(row => isGatheringId(row.id) && !homeDefinitions.some(item => item.id === row.id)).map(row => validateHomeBlock(row.published))].map(block => {
    const stored = rows.find(item => item.id === block.id)?.published;
    return stored ? validateHomeBlock(stored) : block;
  });
}
export function homepageWriteAllowed(request: Request): boolean {
  if (/^Bearer\s+\S+$/i.test(request.headers.get("authorization") ?? "")) return true;
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
export class HomepageSizeError extends Error {}
export async function homepageReadBody(request: Request, limit: number): Promise<Uint8Array> {
  const declared = Number(request.headers.get("content-length"));
  if (declared > limit) throw new HomepageSizeError();
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = []; let length = 0;
  try {
    while (true) {
      const result = await reader.read(); if (result.done) break;
      length += result.value.byteLength;
      if (length > limit) { await reader.cancel(); throw new HomepageSizeError(); }
      chunks.push(result.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}
export const homepageImageMime: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };
export function homepageRasterExtension(bytes: Uint8Array, mime: string): string | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  if (mime === "image/jpeg" && bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (mime === "image/png" && bytes.length >= 24 && [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => bytes[i] === n) && ascii(12, 16) === "IHDR") return "png";
  if (mime === "image/webp" && bytes.length >= 16 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP" && ["VP8 ", "VP8L", "VP8X"].includes(ascii(12, 16))) return "webp";
  if (mime === "image/avif" && bytes.length >= 16 && ascii(4, 8) === "ftyp") {
    const size = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0);
    if (size >= 16 && size <= bytes.length && size <= 4096) {
      const brands = [ascii(8, 12)];
      for (let i = 16; i + 4 <= size; i += 4) brands.push(ascii(i, i + 4));
      if (brands.some(brand => brand === "avif" || brand === "avis")) return "avif";
    }
  }
  return null;
}
export function homepageImageFiles(blocks: HomeBlock[]): string[] {
  const files = new Set<string>();
  for (const block of blocks) for (const variants of Object.values(block.images)) for (const image of Object.values(variants)) {
    const file = image?.url.slice("/api/homepage/images/".length);
    if (file && homeImageFile(file)) files.add(file);
  }
  for (const file of aboutImageFiles(blocks)) files.add(file);
  return [...files];
}
export async function assertHomepageImagesExist(block: HomeBlock) {
  for (const file of homepageImageFiles([block])) {
    const response = await supabaseStorage(`${homepageBucket}/${file}`, { method: "HEAD" });
    if (!response.ok) throw new Error("Zdjęcie nie istnieje lub jest niedostępne. Prześlij je ponownie.");
  }
}
export const homepageBlockIds = homeDefinitions.map(item => item.id);
