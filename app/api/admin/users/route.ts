import { editorialRole, supabaseAuthAdmin, verifyAdministrator, type SupabaseUser } from "../../../supabase-server";

export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
const roles = ["administrator", "author", "user"];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function dto(user: SupabaseUser, viewerId: string) {
  // Display assigned rights independently of account status, including legacy allowlists.
  const role = editorialRole({ ...user, app_metadata: { ...user.app_metadata, church_disabled: false } }) ?? "user";
  return { id: user.id, email: user.email ?? "", name: String(user.user_metadata?.full_name ?? ""), role, disabled: user.app_metadata?.church_disabled === true || Boolean(user.banned_until && Date.parse(user.banned_until) > Date.now()), createdAt: user.created_at ?? "", lastSignInAt: user.last_sign_in_at ?? "", self: user.id === viewerId };
}
function mutationAllowed(request: Request) {
  // Explicit tokens prevent cookie-based CSRF and work behind the HTTPS proxy.
  return /^Bearer\s+\S+$/i.test(request.headers.get("authorization") ?? "");
}
export async function GET(request: Request) {
  try {
    const admin = await verifyAdministrator(request);
    if (!admin) return reply({ error: "Brak uprawnień administratora." }, 403);
    const raw = Number(new URL(request.url).searchParams.get("page") ?? 1);
    const page = Number.isSafeInteger(raw) && raw > 0 ? raw : 1;
    const response = await supabaseAuthAdmin(`users?page=${page}&per_page=50`);
    if (!response.ok) return reply({ error: "Nie udało się pobrać użytkowników." }, 502);
    const result = await response.json() as { users: SupabaseUser[] };
    return reply({ items: result.users.map(user => dto(user, admin.id)), page, hasMore: result.users.length === 50 });
  } catch { return reply({ error: "Serwis kont jest chwilowo niedostępny." }, 503); }
}
export async function POST(request: Request) {
  try {
    const admin = await verifyAdministrator(request);
    if (!admin || !mutationAllowed(request)) return reply({ error: "Brak uprawnień administratora." }, 403);
    const body = await request.json() as { email?: unknown; name?: unknown; password?: unknown; role?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof body.role !== "string" || !roles.includes(body.role)) return reply({ error: "Podaj poprawny e-mail i rolę." }, 400);
    if (typeof body.password !== "string" || body.password.length < 12 || body.password.length > 128) return reply({ error: "Hasło musi mieć od 12 do 128 znaków." }, 400);
    const response = await supabaseAuthAdmin("users", { method: "POST", body: JSON.stringify({ email, password: body.password, email_confirm: true, user_metadata: { full_name: name }, app_metadata: { church_role: body.role, church_disabled: false, church_updated_by: admin.id, church_updated_at: new Date().toISOString() } }) });
    if (!response.ok) return reply({ error: response.status === 422 ? "Nie można utworzyć konta. Sprawdź, czy ten adres nie ma już konta i czy hasło spełnia wymagania." : "Nie udało się utworzyć konta." }, response.status === 422 ? 409 : 502);
    return reply({ item: dto(await response.json(), admin.id) }, 201);
  } catch { return reply({ error: "Nie udało się utworzyć konta. Sprawdź dane i spróbuj ponownie." }, 400); }
}
export async function PATCH(request: Request) {
  return mutateUsers(request, false);
}

export async function DELETE(request: Request) {
  return mutateUsers(request, true);
}

async function mutateUsers(request: Request, deleting: boolean) {
  try {
    const admin = await verifyAdministrator(request);
    if (!admin || !mutationAllowed(request)) return reply({ error: "Brak uprawnień administratora." }, 403);
    const body = await request.json() as { id?: unknown; ids?: unknown; role?: unknown; disabled?: unknown };
    const batch = body.ids !== undefined;
    const rawIds = batch ? body.ids : [body.id];
    if (!Array.isArray(rawIds) || rawIds.length < 1 || rawIds.length > 100 || !rawIds.every((id): id is string => typeof id === "string" && uuid.test(id))) return reply({ error: "Wybierz od 1 do 100 poprawnych kont." }, 400);
    const ids = [...new Set(rawIds)];
    // Reject the entire request before touching any account, even in a batch.
    if (ids.includes(admin.id)) return reply({ error: "Nie możesz zmienić uprawnień, zablokować ani usunąć własnego konta." }, 400);
    if (!deleting && ((body.role !== undefined && (typeof body.role !== "string" || !roles.includes(body.role))) || (body.disabled !== undefined && typeof body.disabled !== "boolean") || (body.role === undefined && body.disabled === undefined))) return reply({ error: "Wybierz rolę lub zmianę blokady dostępu." }, 400);
    const items: ReturnType<typeof dto>[] = [];
    const deletedIds: string[] = [];
    const failures: { id: string; error: string }[] = [];
    for (const id of ids) {
      try {
        const currentResponse = await supabaseAuthAdmin(`users/${id}`);
        if (!currentResponse.ok) { failures.push({ id, error: "Nie można odczytać konta. Odśwież listę i spróbuj ponownie." }); continue; }
        const current = await currentResponse.json() as SupabaseUser;
        if (deleting) {
          const response = await supabaseAuthAdmin(`users/${id}`, { method: "DELETE" });
          if (response.ok) deletedIds.push(id);
          else failures.push({ id, error: "Nie udało się usunąć konta. Konto może być właścicielem plików." });
        } else {
          const metadata = { ...current.app_metadata, ...(body.role !== undefined ? { church_role: body.role } : {}), ...(body.disabled !== undefined ? { church_disabled: body.disabled } : {}), church_updated_by: admin.id, church_updated_at: new Date().toISOString() };
          const response = await supabaseAuthAdmin(`users/${id}`, { method: "PUT", body: JSON.stringify({ app_metadata: metadata }) });
          if (response.ok) items.push(dto(await response.json(), admin.id));
          else failures.push({ id, error: "Nie udało się zapisać uprawnień." });
        }
      } catch { failures.push({ id, error: "Przerwano połączenie. Odśwież listę, aby sprawdzić stan konta." }); }
    }
    if (!batch && failures.length) return reply({ error: failures[0].error }, 502);
    return reply({ ...(batch ? {} : deleting ? { deleted: true, id: deletedIds[0] } : { item: items[0] }), items, deletedIds, failures }, failures.length ? 207 : 200);
  } catch { return reply({ error: "Nie udało się przetworzyć operacji. Sprawdź dane i spróbuj ponownie." }, 400); }
}
