import Link from "next/link";
import { Logo } from "@/components/logo";
import { SMILEY_PATHS, SMILEY_VIEWBOX } from "@/components/smiley";

/** The site header: just the logo, which links home. The links live on the homepage. */
export function Header() {
  return (
    <header className="flex h-20 items-end px-6 sm:h-24 md:h-28 md:px-16">
      <Link href="/" aria-label="Home" className="group relative block">
        <Logo />
        {/* On hover the rest of the face fades in around the n, which stays put as the
            top-left eye. It also plays once on its own, 2.5s after load, so touch screens
            (no hover) see it too. The face is drawn at the eye's scale: its 571.12 height
            is 571.12/122.74 of the logo's. */}
        <svg
          viewBox={SMILEY_VIEWBOX}
          className="pointer-events-none absolute top-0 left-0 h-[calc(var(--spacing-logo)*571.12/122.74)] w-auto"
          fill="currentColor"
          aria-hidden
        >
          {SMILEY_PATHS.slice(1).map((d, i) => (
            <path
              key={d}
              d={d}
              style={{ transitionDelay: `${i * 60}ms`, animationDelay: `${2500 + i * 60}ms` }}
              className="origin-center scale-50 opacity-0 transition-all duration-200 [transform-box:fill-box] group-hover:scale-100 group-hover:opacity-100 motion-safe:animate-wink"
            />
          ))}
        </svg>
      </Link>
    </header>
  );
}
