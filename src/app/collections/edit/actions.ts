"use server";

import { getDef, idPattern, validate, type CollectionDef, type Item } from "@/content/collections/defs";
import { coverSrc, editingEnabled, readItems, removeCover, writeCover, writeItems } from "./store";

export type Result = { ok: true; items: Item[] } | { ok: false; error: string };

const imageTypes: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const maxCoverBytes = 900 * 1024; // under the 1MB Server Action body limit; the editor shrinks images first

// Server Actions are reachable by direct POST, so every one checks this first.
// In production there's nothing to write to anyway: the deploy is read-only.
async function withDef(slug: unknown, run: (def: CollectionDef) => Promise<Item[]>): Promise<Result> {
  if (!editingEnabled()) return { ok: false, error: "Editing only works under `bun dev`." };
  const def = typeof slug === "string" ? getDef(slug) : undefined;
  if (!def) return { ok: false, error: "Unknown collection." };
  try {
    return { ok: true, items: await run(def) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";

/**
 * Adds or updates one item. FormData fields:
 *   slug, item (JSON of the item's fields), originalId (empty when adding),
 *   cover (optional image file), clearCover ("1" to drop the current cover).
 */
export async function saveItem(form: FormData): Promise<Result> {
  return withDef(form.get("slug"), async (def) => {
    const items = await readItems(def);
    const draft = JSON.parse(String(form.get("item"))) as Item;
    const originalId = String(form.get("originalId") ?? "");
    const old = originalId ? items.find((i) => i.id === originalId) : undefined;
    if (originalId && !old) throw new Error("That item no longer exists. Reload the editor.");

    // Ids stay put once made, so links and cover filenames don't churn when a title changes.
    let id = old?.id;
    if (!id) {
      const base = slugify(String(draft.title ?? ""));
      id = base;
      for (let n = 2; items.some((i) => i.id === id); n++) id = `${base}-${n}`;
    }
    if (!idPattern.test(id)) throw new Error("Couldn't make an id from that title.");

    const file = form.get("cover");
    const upload = file instanceof File && file.size > 0 ? file : undefined;
    if (upload && !imageTypes[upload.type]) throw new Error("Covers must be JPEG, PNG or WebP.");
    if (upload && upload.size > maxCoverBytes) throw new Error("That image is too large even after shrinking.");

    const keepCover = form.get("clearCover") !== "1" ? old?.cover : undefined;
    const src = upload ? coverSrc(def, id, imageTypes[upload.type]) : keepCover?.src;
    const item: Item = { ...draft, id, cover: src ? { src, alt: `${draft.title} cover` } : undefined };

    const next = validate(def, old ? items.map((i) => (i.id === old.id ? item : i)) : [item, ...items]);
    if (upload && src) await writeCover(src, upload);
    await writeItems(def, next);
    if (old?.cover && old.cover.src !== src) await removeCover(def, old.cover.src);
    return next;
  });
}

export async function deleteItem(slug: string, id: string): Promise<Result> {
  return withDef(slug, async (def) => {
    const items = await readItems(def);
    const gone = items.find((i) => i.id === id);
    const next = items.filter((i) => i.id !== id);
    await writeItems(def, next);
    await removeCover(def, gone?.cover?.src);
    return next;
  });
}

/** Moves an item one place up (-1) or down (1). File order is display order. */
export async function moveItem(slug: string, id: string, by: -1 | 1): Promise<Result> {
  return withDef(slug, async (def) => {
    const items = await readItems(def);
    const from = items.findIndex((i) => i.id === id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= items.length) return items;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    await writeItems(def, next);
    return next;
  });
}
