export type Sermon = { id: string; title: string; preacher: string; date: string; bibleReference: string; series: string; topic: string; bibleBook: string; description: string; language: "PL" | "UA" | "EN" | "DE" | "ES"; status: "Szkic" | "Opublikowane" | "Archiwalne"; audioUrl: string; externalAudioUrl: string; hasUploadedAudio: boolean; videoUrl?: string };
export const VIDEO_MAX_BYTES = 2 * 1024 ** 3;
export function emptySermon(): Sermon {
  return { id: crypto.randomUUID(), title: "Nowe kazanie", preacher: "", date: new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date()), bibleReference: "", series: "", topic: "", bibleBook: "", description: "", language: "PL", status: "Szkic", audioUrl: "", externalAudioUrl: "", hasUploadedAudio: false };
}
export const AUDIO_MAX_BYTES = 100 * 1024 * 1024;
