export const PARTICIPATION_KEY = "church.prayer-participation.v2";
export type Participation = Record<string, { token: string; marked: boolean }>;
export function parseParticipation(raw: string | null): Participation {
  try {
    const value = JSON.parse(raw || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, entry]) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) && entry && typeof entry === "object" && "token" in entry && typeof entry.token === "string" && /^[0-9a-f]{64}$/.test(entry.token) && "marked" in entry && typeof entry.marked === "boolean").slice(-52)) as Participation;
  } catch { return {}; }
}
