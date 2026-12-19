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

// Optical corrections on top of the shared height. Instagram and GitHub read small next to the
// others at the same height (a square and a narrow cat), so they're drawn a touch taller; the
// bird's open right side and the cat's narrowness make the gaps after them look wide, so those
// gaps are a little shorter.
const iconHeights: Record<string, string> = {
  instagram: "h-[15px] sm:h-[18.5px]",
  github: "h-[15px] sm:h-[18.5px]",
};
const slotNudges: Record<string, string> = {
  twitter: "-mr-[2px] sm:-mr-[3px]",
  github: "-mr-[1px] sm:-mr-[2px]",
};

/**
 * The homepage links: a frosted pill of icons, floating at the bottom of the screen (on phones it
 * sits under the tagline instead, against the right edge and a size smaller). The hovered icon
 * swells, lifts and shows its name; its neighbours swell a little.
 */
export function HomeLinks() {
  return (
    <nav
      aria-label="Links"
      className={cn(
        "mt-10 flex translate-y-2 items-end self-end gap-0.5 rounded-full bg-background/70 px-3 py-1.5 sm:fixed sm:bottom-8 sm:left-1/2 sm:mt-0 sm:-translate-x-1/2 sm:translate-y-0 sm:gap-1 sm:px-[18px] sm:py-2.5 shadow-[0_8px_30px_rgba(33,33,33,0.08)] ring-1 ring-foreground/10 backdrop-blur-md",
        "animate-in fade-in slide-in-from-bottom-6 fill-mode-backwards delay-700 [animation-duration:700ms] ease-out",
      )}
    >
      {links.map((link) => (
        <IconLink
          key={link.href}
          link={link}
          className={cn(
            "group/dock relative flex size-9 origin-bottom items-center justify-center transition-[scale,translate] duration-200 ease-out hover:-translate-y-1.5 hover:scale-[1.35] [&:has(+_a:hover)]:scale-[1.15] [a:hover+&]:scale-[1.15] sm:size-10",
            slotNudges[link.label],
          )}
        >
          <SocialIcon name={link.label} className={cn("w-auto", iconHeights[link.label] ?? "h-[14px] sm:h-[17px]")} />
          <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 scale-75 rounded-full bg-foreground px-2 py-0.5 text-[0.55rem] tracking-[0.15em] whitespace-nowrap text-background uppercase opacity-0 transition-all duration-150 group-hover/dock:scale-100 group-hover/dock:opacity-100">
            {link.label}
          </span>
        </IconLink>
      ))}
    </nav>
  );
}
