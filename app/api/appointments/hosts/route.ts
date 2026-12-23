import type { AppointmentHost } from "../../../appointment-model";
import { supabaseRest, verifyAdministrator, verifyChurchUser } from "../../../supabase-server";

export const dynamic = "force-dynamic";

type StoredHost = {
  id: string;
  display_name: string;
  role_label: string;
  description: string;
  booking_url: string;
  active: boolean;
  sort_order: number;
  created_by: string;
};

const mapHost = (row: StoredHost): AppointmentHost => ({
  id: row.id,
  displayName: row.display_name,
  roleLabel: row.role_label,
  description: row.description,
  bookingUrl: row.booking_url,
  active: row.active,
  sortOrder: row.sort_order,
});

function validBookingUrl(value: string) {
  const url = new URL(value);
  const allowedHost = process.env.OPENCALENDAR_PUBLIC_HOST ?? "community.example.invalid";
  if (url.protocol !== "https:" || url.hostname !== allowedHost || url.username || url.password) {
    throw new Error(`Link musi prowadzić do https://${allowedHost}.`);
  }
  return url.toString();
}

const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Nieoczekiwany błąd";

export async function GET(request: Request) {
  try {
    const editorScope = new URL(request.url).searchParams.get("scope") === "editor";
    const viewer = editorScope ? await verifyAdministrator(request) : await verifyChurchUser(request);
    if (!viewer) return Response.json(
      { error: editorScope ? "Tylko administrator może zarządzać spotkaniami prywatnymi." : "Zaloguj się, aby zobaczyć dostępne spotkania." },
      { status: editorScope ? 403 : 401, headers: { "cache-control": "private, no-store" } },
    );
    const filter = editorScope ? "" : "&active=eq.true";
    const response = await supabaseRest(`appointment_hosts?select=id,display_name,role_label,description,booking_url,active,sort_order,created_by${filter}&order=sort_order.asc,display_name.asc`);
    if (!response.ok) throw new Error(`Nie udało się pobrać listy (${response.status}).`);
    const rows = await response.json() as StoredHost[];
    return Response.json({ items: rows.map(mapHost) }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 503, headers: { "cache-control": "private, no-store" } });
  }
}

export async function PUT(request: Request) {
  try {
    const author = await verifyAdministrator(request);
    if (!author) return Response.json({ error: "Tylko administrator może zarządzać spotkaniami prywatnymi." }, { status: 403 });
    const item = await request.json() as AppointmentHost;
    const displayName = item.displayName?.trim();
    const roleLabel = item.roleLabel?.trim();
    if (!item.id || !displayName || displayName.length > 100) return Response.json({ error: "Podaj imię i nazwisko." }, { status: 400 });
    if (!roleLabel || roleLabel.length > 80) return Response.json({ error: "Podaj funkcję osoby." }, { status: 400 });
    const bookingUrl = validBookingUrl(item.bookingUrl ?? "");
    const existingResponse = await supabaseRest(`appointment_hosts?id=eq.${encodeURIComponent(item.id)}&select=created_by&limit=1`);
    const existing = existingResponse.ok ? await existingResponse.json() as { created_by: string }[] : [];
    const stored = {
      id: item.id,
      display_name: displayName,
      role_label: roleLabel,
      description: (item.description ?? "").trim().slice(0, 500),
      booking_url: bookingUrl,
      active: Boolean(item.active),
      sort_order: Math.max(0, Math.min(999, Math.trunc(item.sortOrder || 0))),
      created_by: existing[0]?.created_by ?? author.id,
      updated_by: author.id,
      updated_at: new Date().toISOString(),
    };
    const response = await supabaseRest("appointment_hosts?on_conflict=id", {
      method: "POST",
      headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(stored),
    });
    if (!response.ok) throw new Error(`Nie udało się zapisać osoby (${response.status}).`);
    return Response.json({ item: mapHost(stored) });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const author = await verifyAdministrator(request);
    if (!author) return Response.json({ error: "Tylko administrator może zarządzać spotkaniami prywatnymi." }, { status: 403 });
    const { id } = await request.json() as { id?: string };
    if (!id) return Response.json({ error: "Brak identyfikatora." }, { status: 400 });
    const response = await supabaseRest(`appointment_hosts?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!response.ok) throw new Error(`Nie udało się usunąć osoby (${response.status}).`);
    return Response.json({ deleted: true, id });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 500 });
  }
}
