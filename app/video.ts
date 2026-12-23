export function videoEmbed(input: string): string | null {
  let u: URL;
  try { u = new URL(input.trim()); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  const parts=u.pathname.split("/").filter(Boolean);
  let youtube: string | null = null;
  if (u.hostname === "youtu.be" && parts.length === 1) youtube=parts[0];
  if (u.hostname === "www.youtube.com" || u.hostname === "youtube.com" || u.hostname === "m.youtube.com") {
    if (u.pathname === "/watch") youtube=u.searchParams.get("v");
    if (parts.length === 2 && (parts[0] === "shorts" || parts[0] === "embed")) youtube=parts[1];
  }
  if (youtube && /^[A-Za-z0-9_-]{11}$/.test(youtube)) return `https://www.youtube-nocookie.com/embed/${youtube}`;
  if ((u.hostname==="vimeo.com"||u.hostname==="www.vimeo.com")&&parts.length===1&&/^\d{1,15}$/.test(parts[0])) return `https://player.vimeo.com/video/${parts[0]}?dnt=1`;
  return null;
}
