import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { defs } from "@/content/collections/defs";
import { Editor } from "./editor";
import { editingEnabled, readItems } from "./store";

export const metadata: Metadata = { title: "Edit collections" };

export default async function EditPage() {
  await connection(); // read the files fresh on every visit
  if (!editingEnabled()) notFound();
  const items = Object.fromEntries(await Promise.all(defs.map(async (d) => [d.slug, await readItems(d)])));

  return (
    <main className="flex flex-1 flex-col px-6 pt-20 pb-24 md:px-16 md:pt-32">
      <Link
        href="/collections"
        className="mb-2 ml-leg self-start text-xs tracking-[0.2em] text-muted-foreground uppercase hover:text-foreground"
      >
        ← collections
      </Link>
      <h1 className="ml-leg -translate-x-[0.0675em] text-6xl font-bold tracking-tighter lg:text-8xl">edit</h1>
      <p className="mt-4 ml-leg max-w-prose text-sm text-muted-foreground">
        Changes save straight to <code>src/content/collections/*.json</code> and covers to{" "}
        <code>public/collections/</code>. The pages update as you go; commit and push to publish.
      </p>
      <Editor defs={defs} initial={items} />
    </main>
  );
}
