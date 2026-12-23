import { verifyNewsAuthor } from "../../../supabase-server";
import { homepageReadBody, HomepageSizeError } from "../../../homepage-server";
import { bulkActions, bulkKinds, bulkLimit, type ContentKind, type ContentAction } from "../../../content-bulk-model";
import { bulkPatch, mutateContent } from "../../../content-bulk-server";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(request: Request) {
  const author = await verifyNewsAuthor(request).catch(() => null);
  if (!author || !/^Bearer\s+\S+$/i.test(request.headers.get("authorization") ?? "")) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
  try {
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 32 * 1024)));
    if (!bulkKinds.includes(body.kind) || !bulkActions.includes(body.action) || !Array.isArray(body.ids) || !body.ids.length || body.ids.length > bulkLimit || !body.ids.every((id: unknown) => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) return reply({ error: "Wybierz od 1 do 100 wpisów i prawidłowe działanie." }, 400);
    const kind = body.kind as ContentKind, action = body.action as ContentAction;
    const patch = bulkPatch(kind, action, body.changes);
    const result = await mutateContent(kind, [...new Set<string>(body.ids.map((id: string) => id.toLowerCase()))], action, patch, author.id);
    return reply(result, result.failures.length ? 207 : 200);
  } catch (error) { return reply({ error: error instanceof SyntaxError ? "Nieprawidłowy formularz." : error instanceof HomepageSizeError ? "Formularz jest zbyt duży." : error instanceof Error ? error.message : "Nie udało się przetworzyć operacji." }, error instanceof HomepageSizeError ? 413 : 400); }
}
