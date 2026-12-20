import fs from "node:fs";
import path from "node:path";

const SEED_DIR = path.join(process.cwd(), "data", "seed");

export function readSeedJson<T>(filename: string): T {
  const fullPath = path.join(SEED_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as T;
}
