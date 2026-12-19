import type { Metadata } from "next";

// Not linked from the menu yet. Keep search engines out until it is.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CollectionsLayout({ children }: LayoutProps<"/collections">) {
  return children;
}
