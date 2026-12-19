// One monochrome glyph per link in src/content/links.ts, on a 24×24 grid, filled with the
// current text color (#212121). The brand marks are from Simple Icons v10 (CC0): v10 is the
// last with both the Twitter bird and LinkedIn. Instagram is drawn solid with its lens and dot
// cut out, and GitHub is just the cat (the mark's circle removed). The envelope is drawn to sit
// with them.
const paths: Record<string, string> = {
  twitter:
    "M21.543 7.104c.015.211.015.423.015.636 0 6.507-4.954 14.01-14.01 14.01v-.003A13.94 13.94 0 0 1 0 19.539a9.88 9.88 0 0 0 7.287-2.041 4.93 4.93 0 0 1-4.6-3.42 4.916 4.916 0 0 0 2.223-.084A4.926 4.926 0 0 1 .96 9.167v-.062a4.887 4.887 0 0 0 2.235.616A4.928 4.928 0 0 1 1.67 3.148 13.98 13.98 0 0 0 11.82 8.292a4.929 4.929 0 0 1 8.39-4.49 9.868 9.868 0 0 0 3.128-1.196 4.941 4.941 0 0 1-2.165 2.724A9.828 9.828 0 0 0 24 4.555a10.019 10.019 0 0 1-2.457 2.549z",
  instagram:
    "M6 0h12a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6V6a6 6 0 0 1 6-6zM12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM18.406 4.155a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 1 0 0-2.88z",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  github:
    "M8.205 23.682c.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57Z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  contact:
    "M2.25 3.5h19.5A2.25 2.25 0 0 1 24 5.75v.62l-12 7.2-12-7.2v-.62A2.25 2.25 0 0 1 2.25 3.5zM0 8.7l12 7.2 12-7.2v9.55a2.25 2.25 0 0 1-2.25 2.25H2.25A2.25 2.25 0 0 1 0 18.25z",
};

// Each glyph's exact bounds on that grid, used as its viewBox, so the drawing fills the svg edge
// to edge: give every icon the same height and their tops and bottoms line up, whatever their
// shape (their widths then follow their proportions).
const bounds: Record<string, string> = {
  twitter: "0 2.253 24 19.497",
  instagram: "0 0 24 24",
  youtube: "0 3.545 24 16.91",
  github: "3.171 5.246 16.448 18.456",
  linkedin: "0 0 24 24",
  contact: "0 3.5 24 17",
};

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox={bounds[name]} className={className} fill="currentColor" aria-hidden>
      {/* Instagram's lens ring is a cut-out inside a cut-out, which only even-odd fill can draw. */}
      <path d={paths[name]} fillRule={name === "instagram" ? "evenodd" : undefined} />
    </svg>
  );
}
