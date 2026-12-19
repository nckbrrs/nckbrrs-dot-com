// Reads and writes the collection JSON files and uploaded covers. Server-only, dev-only.
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { validate, type CollectionDef, type Item } from "@/content/collections/defs";

const dataDir = path.join(process.cwd(), "src/content/collections");
const publicDir = path.join(process.cwd(), "public");

/** Editing writes to the source tree, which only exists under `bun dev`. */
export const editingEnabled = () => process.env.NODE_ENV === "development";

export async function readItems(def: CollectionDef): Promise<Item[]> {
  const text = await readFile(path.join(dataDir, `${def.slug}.json`), "utf8");
  return validate(def, JSON.parse(text));
}

export async function writeItems(def: CollectionDef, items: Item[]) {
  await writeFile(path.join(dataDir, `${def.slug}.json`), `${JSON.stringify(items, null, 2)}\n`);
}

/** Where an uploaded cover for this item will be served from. */
export const coverSrc = (def: CollectionDef, id: string, ext: string) =>
  `/collections/${def.slug}/${id}-${Date.now().toString(36)}.${ext}`;

export async function writeCover(src: string, file: File) {
  const dest = path.join(publicDir, src);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
}

/** Deletes an uploaded cover. Leaves remote URLs and anything outside the collection's folder alone. */
export async function removeCover(def: CollectionDef, src: string | undefined) {
  const folder = path.join(publicDir, "collections", def.slug) + path.sep;
  if (!src?.startsWith("/")) return;
  const file = path.join(publicDir, src);
  if (!file.startsWith(folder)) return;
  await unlink(file).catch((e: NodeJS.ErrnoException) => {
    if (e.code !== "ENOENT") throw e;
  });
}
