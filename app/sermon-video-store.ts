import { existsSync } from "node:fs";
import { join } from "node:path";

export const sermonVideoRoot = () => process.env.SERMON_VIDEO_DIR || "";

export function sermonVideoFile(id: string, suffix: "mp4" | "pending" | "failed") {
  const root = sermonVideoRoot();
  return root && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)
    ? join(root, id + "." + suffix) : "";
}

export function sermonVideoStatus(id: string) {
  if (existsSync(sermonVideoFile(id, "mp4"))) return "ready";
  if (existsSync(sermonVideoFile(id, "pending"))) return "processing";
  if (existsSync(sermonVideoFile(id, "failed"))) return "failed";
  return "empty";
}
