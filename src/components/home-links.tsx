"use client";

import { cn } from "cn";
import { links, type NavLink } from "@/content/links";
import { SocialIcon } from "./social-icons";

function IconLink({ link, className, children }: { link: NavLink; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={link.href}
      target={link.external && !link.href.startsWith("mailto:") ? "_blank" : undefined}
      rel={link.external ? "noopener noreferrer" : undefined}
      aria-label={link.label}
      title={link.label}
      className={className}
    >
      {children}
    </a>
  );
}

/**
 * The homepage links: a frosted pill of icons, floating at the bottom of the screen (on phones it
 * sits under the tagline instead, against the right edge and a size smaller). The hovered icon swells, lifts
 * and shows its name; its neighbours swell a little.
 */
export function HomeLinks() {
  return (
    <nav
      aria-label="Links"
      className={cn(
        "mt-10 flex translate-y-2 items-end self-end gap-0.5 rounded-full bg-background/70 px-2 py-1.5 sm:fixed sm:bottom-8 sm:left-1/2 sm:mt-0 sm:-translate-x-1/2 sm:translate-y-0 sm:gap-1 sm:px-3 sm:py-2.5 shadow-[0_8px_30px_rgba(33,33,33,0.08)] ring-1 ring-foreground/10 backdrop-blur-md",
        "animate-in fade-in slide-in-from-bottom-6 fill-mode-backwards delay-700 [animation-duration:700ms] ease-out",
      )}
    >
      {links.map((link) => (
        <IconLink
          key={link.href}
          link={link}
          className="group/dock relative flex size-9 origin-bottom items-center justify-center transition-[scale,translate] duration-200 ease-out hover:-translate-y-1.5 hover:scale-[1.35] [&:has(+_a:hover)]:scale-[1.15] [a:hover+&]:scale-[1.15] sm:size-10"
        >
          <SocialIcon name={link.label} className="size-[18px] sm:size-[22px]" />
          <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 scale-75 rounded-full bg-foreground px-2 py-0.5 text-[0.55rem] tracking-[0.15em] whitespace-nowrap text-background uppercase opacity-0 transition-all duration-150 group-hover/dock:scale-100 group-hover/dock:opacity-100">
            {link.label}
          </span>
        </IconLink>
      ))}
    </nav>
  );
}
