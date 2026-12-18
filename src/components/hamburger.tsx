// Three solid squares in a row, sitting on the logo's baseline: the box is as tall as the logo so
// the header still centers it the same way, and the squares sit at its bottom. Open, the outer two
// slide into the middle one, the dot grows 1.4×, and a square frame grows around it as the close icon.
// Everything is in em, and 1em is 5/18 of the logo's height, so the icon tracks the logo: 5px squares
// 4px apart at the 18px logo, 6px squares 4.8px apart at the desktop 21.6px logo.
const square = "absolute bottom-0 size-[1em] bg-current transition-all duration-200";

export function Hamburger({ open }: { open: boolean }) {
  return (
    <span
      className="relative block h-logo w-[4.6em] text-[length:calc(var(--spacing-logo)*5/18)]"
      aria-hidden
    >
      <span className={`${square} left-0 ${open ? "translate-x-[1.8em] scale-[1.4]" : ""}`} />
      <span className={`${square} left-[1.8em] ${open ? "scale-[1.4]" : ""}`} />
      <span className={`${square} left-[3.6em] ${open ? "-translate-x-[1.8em] scale-[1.4]" : ""}`} />
      {/* Frame: 3.4em across with a 0.5em border, centered on the middle square, 0.5em clear of the grown dot (border = gap). */}
      <span
        className={`absolute -bottom-[1.2em] left-[0.6em] size-[3.4em] border-[length:0.5em] border-current transition-all duration-200 ${open ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
      />
    </span>
  );
}
