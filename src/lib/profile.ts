import fs from "node:fs";
import path from "node:path";

let cached: string | null = null;

/**
 * Read CLAUDE.md from the repo root. Cached in memory for the process lifetime.
 * Returns the raw markdown body or a short default string if the file is missing.
 */
export function getProfile(): string {
  if (cached !== null) return cached;
  const filePath = path.join(process.cwd(), "CLAUDE.md");
  try {
    cached = fs.readFileSync(filePath, "utf8").trim();
  } catch {
    cached =
      "# Interview Candidate Profile\n\n(No CLAUDE.md provided — generate generic questions suitable for a mid-level professional.)";
  }
  return cached;
}
