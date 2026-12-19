import Link from "next/link";

/** The frame every collections page shares: an optional way back, the big heading, then the page. */
export function Shell({
  back,
  title,
  children,
}: {
  back?: { href: string; label: string };
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col px-6 pt-20 pb-24 md:px-16 md:pt-32">
      {back && (
        <Link
          href={back.href}
          className="mb-2 ml-leg self-start text-xs tracking-[0.2em] text-muted-foreground uppercase hover:text-foreground"
        >
          ← {back.label}
        </Link>
      )}
      <h1 className="ml-leg -translate-x-[0.0675em] text-6xl font-bold tracking-tighter lg:text-8xl">{title}</h1>
      {children}
    </main>
  );
}
