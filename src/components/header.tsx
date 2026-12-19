"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { SMILEY_PATHS, SMILEY_VIEWBOX } from "@/components/smiley";

/** The site header: just the logo, which links home. The links live on the homepage. */
export function Header() {
  // Taps so far. Each one replays the wink at once; before any, it waits 2.5s after load.
  const [taps, setTaps] = useState(0);

  return (
    <header className="flex h-20 items-end justify-end px-6 sm:h-24 md:h-28 md:px-16">
      <Link
        href="/"
        aria-label="Home"
        className="group relative block"
        // Touch screens can't hover, so a tap plays the face instead. (A mouse already sees it on hover.)
        onPointerUp={(e) => e.pointerType !== "mouse" && setTaps((n) => n + 1)}
      >
        <Logo />
        {/* On hover the rest of the face fades in around the n, which stays put as the
            top-right eye. It also plays once on its own, 2.5s after load, so touch screens
            (no hover) see it too, and again whenever the n is tapped. The face is drawn at
            the eye's scale: its 571.12 height is 571.12/122.74 of the logo's. The other eye
            is the n again (the face's own right eye is drawn a touch wider): placed 286.69
            in, it ends at the face's right edge, mirroring the left eye about the nose and
            mouth. */}
        <svg
          key={taps}
          viewBox={SMILEY_VIEWBOX}
          className="pointer-events-none absolute top-0 right-0 h-[calc(var(--spacing-logo)*571.12/122.74)] w-auto"
          fill="currentColor"
          aria-hidden
        >
          {[SMILEY_PATHS[0], SMILEY_PATHS[2], SMILEY_PATHS[3]].map((d, i) => (
            <path
              key={d}
              d={d}
              style={{ transitionDelay: `${i * 60}ms`, animationDelay: `${(taps ? 0 : 2500) + i * 60}ms` }}
              className="origin-center scale-50 opacity-0 transition-all duration-200 [transform-box:fill-box] group-hover:scale-100 group-hover:opacity-100 motion-safe:animate-wink"
            />
          ))}
        </svg>
      </Link>
    </header>
  );
}
