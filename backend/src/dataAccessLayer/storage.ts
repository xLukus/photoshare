import { writeFile, readFile, rm, mkdir } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "uploads");
export async function put(key: string, buffer: Buffer) {
  const full = path.join(ROOT, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, buffer);
}
export async function get(key: string) {
  const full = path.join(ROOT, key);
  return readFile(full);
}
export async function remove(key: string) {
  const full = path.join(ROOT, key);
  await rm(full, { recursive: true, force: true });
}
