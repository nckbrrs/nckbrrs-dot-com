import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionGrid } from "@/components/collections/collection-grid";
import { collections, getCollection } from "@/content/collections";

export const dynamicParams = false;
export const generateStaticParams = () => collections.map((c) => ({ collection: c.slug }));

export async function generateMetadata({ params }: PageProps<"/collections/[collection]">): Promise<Metadata> {
  const label = getCollection((await params).collection)?.label ?? "";
  return { title: `${label[0]?.toUpperCase()}${label.slice(1)}` };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[collection]">) {
  const collection = getCollection((await params).collection);
  if (!collection) notFound();
  return <CollectionGrid collection={collection} />;
}
