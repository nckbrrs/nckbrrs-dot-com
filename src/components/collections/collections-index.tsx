"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import type { Collection } from "@/content/collections";
import { Cover } from "./cover";
import { Shell } from "./shell";

/** The collections overview: big names; hovering one fans out a few of its covers. */
export function CollectionsIndex({ collections, showEdit }: { collections: Collection[]; showEdit: boolean }) {
  const [active, setActive] = useState(collections[0]?.slug);
  const current = collections.find((c) => c.slug === active) ?? collections[0];

  return (
    <Shell title="collections">
      <div className="mt-12 ml-leg grid max-w-5xl items-center gap-10 md:grid-cols-2">
        <ul className="flex flex-col">
          {collections.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                onMouseEnter={() => setActive(c.slug)}
                onFocus={() => setActive(c.slug)}
                className={cn(
                  "flex items-baseline gap-3 py-1 text-5xl font-bold tracking-tighter transition-opacity duration-200 lg:text-7xl",
                  c.slug === current?.slug ? "opacity-100" : "opacity-20 hover:opacity-60",
                )}
              >
                {c.label}
                <span className="text-sm font-normal tracking-normal tabular-nums">{c.cards.length}</span>
              </Link>
            </li>
          ))}
        </ul>
        {current && (
          <div key={current.slug} aria-hidden className="relative hidden h-96 md:block">
            {current.cards.slice(0, 3).map((card, i) => (
              <Cover
                key={card.id}
                card={card}
                ratio={current.coverRatio}
                sizes="256px"
                preload={i === 0}
                className="absolute top-1/2 left-1/2 w-56 animate-in shadow-xl duration-500 ease-out fade-in slide-in-from-bottom-6 fill-mode-backwards"
                titleClassName="text-base"
                // Fanned like a hand of cards, the first on top. `translate` and `rotate`
                // are their own properties, so they don't fight the entrance animation.
                style={{
                  translate: `calc(-50% + ${(i - 1) * 72}px) -50%`,
                  rotate: `${(i - 1) * 7}deg`,
                  zIndex: 3 - i,
                  animationDelay: `${i * 60}ms`,
                }}
              />
            ))}
          </div>
        )}
      </div>
      {showEdit && (
        <Link
          href="/collections/edit"
          className="mt-12 ml-leg self-start rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-80"
        >
          edit entries →
        </Link>
      )}
    </Shell>
  );
}
