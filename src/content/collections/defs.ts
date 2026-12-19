/**
 * What each collection holds. The data itself lives next to this file as
 * games.json, records.json, movies.json and books.json: edit those by hand, or
 * run `bun dev` and use /collections/edit.
 *
 * Every item has: id, title, year?, cover?, note?, tags. Each collection adds
 * the fields listed in its `fields`. A value that breaks these rules (an
 * unknown status, a bad date) fails the build with a message naming the item.
 *
 * `cover.src` is a path under /public (the editor saves uploads to
 * /public/collections/<collection>/) or a URL allowed by
 * `images.remotePatterns` in next.config.ts. Covers are cropped to the
 * collection's `coverAspect`, so any size works.
 */
import { formatEntryDate } from "@/content/journal";

export type FieldSpec =
  | { key: string; label: string; kind: "text" | "date"; required?: boolean }
  | { key: string; label: string; kind: "select"; options: readonly string[] };

export type Item = {
  id: string;
  title: string;
  year?: number;
  cover?: { src: string; alt: string };
  note?: string;
  tags: string[];
  [field: string]: unknown;
};

export type CollectionDef = {
  slug: string;
  label: string; // plural, lowercase: "games"
  noun: string; // singular: "game"
  coverAspect: string; // Tailwind aspect class
  coverRatio: number; // width / height, same shape as coverAspect
  creator: string; // key of the field shown before the year, e.g. "artist"
  fields: readonly FieldSpec[];
  dates: readonly { key: string; label: string }[]; // first one set is the item's date on cards
};

export const defs = [
  {
    slug: "games",
    label: "games",
    noun: "game",
    coverAspect: "aspect-3/4",
    coverRatio: 3 / 4,
    creator: "platform",
    fields: [
      { key: "platform", label: "platform", kind: "text", required: true },
      { key: "playthrough", label: "played", kind: "select", options: ["unplayed", "playing", "beaten", "100%", "dropped"] },
      { key: "ownership", label: "own", kind: "select", options: ["owned", "wishlist"] },
      { key: "finished", label: "finished", kind: "date" },
    ],
    dates: [{ key: "finished", label: "finished" }],
  },
  {
    slug: "records",
    label: "records",
    noun: "record",
    coverAspect: "aspect-square",
    coverRatio: 1,
    creator: "artist",
    fields: [
      { key: "artist", label: "artist", kind: "text", required: true },
      { key: "ownership", label: "own", kind: "select", options: ["owned", "wishlist"] },
      { key: "acquired", label: "got it", kind: "date" },
    ],
    dates: [{ key: "acquired", label: "got" }],
  },
  {
    slug: "movies",
    label: "movies",
    noun: "movie",
    coverAspect: "aspect-2/3",
    coverRatio: 2 / 3,
    creator: "director",
    fields: [
      { key: "director", label: "director", kind: "text", required: true },
      { key: "watched", label: "watched", kind: "date", required: true },
    ],
    dates: [{ key: "watched", label: "watched" }],
  },
  {
    slug: "books",
    label: "books",
    noun: "book",
    coverAspect: "aspect-2/3",
    coverRatio: 2 / 3,
    creator: "author",
    fields: [
      { key: "author", label: "author", kind: "text", required: true },
      { key: "status", label: "status", kind: "select", options: ["reading", "read", "want to read"] },
      { key: "started", label: "started", kind: "date" },
      { key: "finished", label: "finished", kind: "date" },
    ],
    dates: [
      { key: "finished", label: "finished" },
      { key: "started", label: "started" },
    ],
  },
] as const satisfies readonly CollectionDef[];

export type CollectionSlug = (typeof defs)[number]["slug"];

export const getDef = (slug: string): CollectionDef | undefined => defs.find((d) => d.slug === slug);

/** A row of statuses a visitor can filter by: one per select field. */
export type FilterGroup = { name: string; options: readonly string[] };

export const filterGroups = (def: CollectionDef): FilterGroup[] =>
  def.fields.flatMap((f) => (f.kind === "select" ? [{ name: f.label, options: f.options }] : []));

/** One item, shaped for display. */
export type Card = {
  id: string;
  title: string;
  creator: string;
  year?: number;
  byline: string; // "Fleetwood Mac · 1977"
  facets: string[]; // select values, in field order
  date?: { label: string; iso: string; text: string };
  cover?: { src: string; alt: string };
  note?: string;
  tags: string[];
};

export function toCard(def: CollectionDef, item: Item): Card {
  const creator = String(item[def.creator] ?? "");
  const dated = def.dates.find((d) => typeof item[d.key] === "string");
  const iso = dated && (item[dated.key] as string);
  return {
    id: item.id,
    title: item.title,
    creator,
    year: item.year,
    byline: [creator, item.year].filter(Boolean).join(" · "),
    facets: def.fields.flatMap((f) => (f.kind === "select" ? [String(item[f.key])] : [])),
    date: dated && iso ? { label: dated.label, iso, text: formatEntryDate(iso) } : undefined,
    cover: item.cover,
    note: item.note,
    tags: item.tags,
  };
}

const isoDate = /^\d{4}-\d{2}-\d{2}$/;
export const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Checks a collection's items and returns them with keys in a fixed order.
 * Throws a message naming the collection and item on the first problem.
 */
export function validate(def: CollectionDef, raw: unknown): Item[] {
  if (!Array.isArray(raw)) throw new Error(`${def.slug}.json must be a list of items`);
  const seen = new Set<string>();
  return raw.map((value, i) => {
    const v = (value ?? {}) as Record<string, unknown>;
    const where = `${def.slug}.json, item ${typeof v.id === "string" ? `"${v.id}"` : i + 1}`;
    const fail = (problem: string): never => {
      throw new Error(`${where}: ${problem}`);
    };

    if (typeof v.id !== "string" || !idPattern.test(v.id)) fail(`id must be lowercase-with-dashes`);
    if (seen.has(v.id as string)) fail(`id is used twice`);
    seen.add(v.id as string);
    if (typeof v.title !== "string" || !v.title.trim()) fail(`title is required`);
    if (v.year !== undefined && !(Number.isInteger(v.year) && (v.year as number) > 0)) fail(`year must be a whole number`);
    if (v.note !== undefined && typeof v.note !== "string") fail(`note must be text`);
    if (!Array.isArray(v.tags) || v.tags.some((t) => typeof t !== "string" || !t.trim())) fail(`tags must be a list of words`);
    const cover = v.cover as Record<string, unknown> | undefined;
    if (cover !== undefined && (typeof cover?.src !== "string" || typeof cover?.alt !== "string")) {
      fail(`cover needs a src and an alt`);
    }

    const item = { id: v.id as string, title: v.title as string } as Item; // tags go on last
    // Field order here is the order keys are written back to the JSON file.
    if (v.year !== undefined) item.year = v.year as number;
    for (const f of def.fields) {
      const fv = v[f.key];
      if (f.kind === "select") {
        if (!f.options.includes(fv as string)) fail(`${f.key} must be one of: ${f.options.join(", ")} (got ${JSON.stringify(fv)})`);
      } else if (fv === undefined || fv === "") {
        if (f.required) fail(`${f.key} is required`);
        continue;
      } else if (typeof fv !== "string" || (f.kind === "date" && !isoDate.test(fv))) {
        fail(`${f.key} must be ${f.kind === "date" ? "a date like 2026-10-04" : "text"}`);
      }
      item[f.key] = fv;
    }
    if (cover) item.cover = { src: cover.src as string, alt: cover.alt as string };
    if (v.note) item.note = v.note as string;
    item.tags = (v.tags as string[]).map((t) => t.trim().toLowerCase());
    return item;
  });
}
