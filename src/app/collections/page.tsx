import type { Metadata } from "next";
import { CollectionsIndex } from "@/components/collections/collections-index";
import { collections } from "@/content/collections";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return <CollectionsIndex collections={collections} showEdit={process.env.NODE_ENV === "development"} />;
}
