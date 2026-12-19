import { defs, filterGroups, toCard, validate, type Card, type CollectionDef, type FilterGroup } from "./defs";
import books from "./books.json";
import games from "./games.json";
import movies from "./movies.json";
import records from "./records.json";

export type Collection = CollectionDef & { cards: Card[]; groups: FilterGroup[] };

const raw: Record<string, unknown> = { games, records, movies, books };

// Validating at import means a bad entry fails `next build` instead of shipping.
export const collections: Collection[] = defs.map((def) => ({
  ...def,
  cards: validate(def, raw[def.slug]).map((item) => toCard(def, item)),
  groups: filterGroups(def),
}));

export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);

export type { Card, FilterGroup };
