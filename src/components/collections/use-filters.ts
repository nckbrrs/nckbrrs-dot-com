"use client";

import { useState } from "react";
import type { Card, FilterGroup } from "@/content/collections";

const pageSize = 20; // fills whole rows at 2, 4 and 5 columns

/**
 * Filter and page state for a collection. A visitor picks at most one value per
 * status group and any number of tags; an item shows only if it has all of them.
 * Changing a filter goes back to page 1.
 */
export function useFilters(cards: Card[], groups: FilterGroup[]) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [tags, setTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const allTags = [...new Set(cards.flatMap((c) => c.tags))].sort();
  const values = Object.values(picked);
  const shown = cards.filter((c) => values.every((v) => c.facets.includes(v)) && tags.every((t) => c.tags.includes(t)));
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(page, pageCount);

  return {
    groups,
    allTags,
    picked,
    tags,
    shown,
    total: cards.length,
    active: values.length > 0 || tags.length > 0,
    page: current,
    pageCount,
    pageItems: shown.slice((current - 1) * pageSize, current * pageSize),
    setPage,
    /** Picks `value` in `group`; picking the current value again (or "") clears the group. */
    setGroup: (group: string, value: string) => {
      setPicked(({ [group]: current, ...rest }) => (value && current !== value ? { ...rest, [group]: value } : rest));
      setPage(1);
    },
    toggleTag: (tag: string) => {
      setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]));
      setPage(1);
    },
    clear: () => {
      setPicked({});
      setTags([]);
      setPage(1);
    },
  };
}

export type Filters = ReturnType<typeof useFilters>;
