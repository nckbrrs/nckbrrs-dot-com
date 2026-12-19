"use client";

import { useRef } from "react";
import type { Collection } from "@/content/collections";
import { Cover } from "./cover";
import { Empty, FilterBar, Pagination } from "./filter-ui";
import { Shell } from "./shell";
import { useFilters } from "./use-filters";

/** One collection: a filter control under the heading, a grid of covers, pages at the bottom. */
export function CollectionGrid({ collection: c }: { collection: Collection }) {
  const filters = useFilters(c.cards, c.groups);
  const grid = useRef<HTMLUListElement>(null);

  return (
    <Shell back={{ href: "/collections", label: "collections" }} title={c.label}>
      <FilterBar filters={filters} className="mt-8 ml-leg" />
      <ul
        ref={grid}
        className="mt-10 ml-leg scroll-mt-8 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      >
        {filters.pageItems.map((card) => (
          <li key={card.id} className="group flex flex-col gap-3">
            <Cover
              card={card}
              ratio={c.coverRatio}
              sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-transform duration-300 ease-out group-hover:-translate-y-1"
            />
            <div className="flex flex-col gap-1">
              <h2 className="leading-tight font-semibold tracking-tight">{card.title}</h2>
              <p className="text-sm text-muted-foreground">{card.byline}</p>
              {card.facets.length > 0 && (
                <p className="text-[0.7rem] tracking-[0.2em] uppercase">{card.facets.join(" · ")}</p>
              )}
              {card.date && (
                <p className="text-[0.7rem] tracking-[0.2em] text-muted-foreground uppercase tabular-nums">
                  {card.date.label} {card.date.text}
                </p>
              )}
              {card.note && <p className="mt-1 text-sm leading-snug">{card.note}</p>}
              {card.tags.length > 0 && (
                <p className="text-xs text-muted-foreground">{card.tags.map((t) => `#${t}`).join(" ")}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 ml-leg">
        <Empty filters={filters} />
      </div>
      <div className="mt-16 ml-leg">
        <Pagination
          filters={filters}
          onPage={(p) => {
            filters.setPage(p);
            grid.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </div>
    </Shell>
  );
}
