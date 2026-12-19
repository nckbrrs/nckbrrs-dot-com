"use client";

import { Menu } from "@base-ui/react/menu";
import { cn } from "cn";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import type { Filters } from "./use-filters";

/**
 * The filter controls: a dropdown per status group and one for tags, with the
 * chosen tags beside them as pills that remove themselves when clicked.
 */
export function FilterBar({ filters, className }: { filters: Filters; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <FilterDropdowns filters={filters} />
      <ActivePills filters={filters} />
    </div>
  );
}

const menuPopup =
  "min-w-44 origin-(--transform-origin) rounded-xl bg-popover p-1.5 text-sm shadow-xl ring-1 ring-foreground/10 outline-none data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95";
const menuItem =
  "flex cursor-pointer items-center gap-2 rounded-md py-1.5 pr-3 pl-2 outline-none select-none data-highlighted:bg-muted";

function FilterDropdowns({ filters }: { filters: Filters }) {
  const { groups, allTags, picked, tags, setGroup, toggleTag } = filters;
  return (
    <>
      {groups.map((group) => (
        <Menu.Root key={group.name}>
          <Menu.Trigger render={<DropdownButton label={group.name} value={picked[group.name]} />} />
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
              <Menu.Popup className={menuPopup}>
                <Menu.RadioGroup value={picked[group.name] ?? ""} onValueChange={(v) => setGroup(group.name, v)}>
                  {["", ...group.options].map((option) => (
                    <Menu.RadioItem key={option} value={option} closeOnClick className={menuItem}>
                      <span className="flex size-4 items-center justify-center">
                        <Menu.RadioItemIndicator>
                          <CheckIcon className="size-3.5" />
                        </Menu.RadioItemIndicator>
                      </span>
                      {option || <span className="text-muted-foreground">any</span>}
                    </Menu.RadioItem>
                  ))}
                </Menu.RadioGroup>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      ))}
      {allTags.length > 0 && (
        <Menu.Root>
          <Menu.Trigger
            render={<DropdownButton label="tags" value={tags.length ? String(tags.length) : undefined} />}
          />
          <Menu.Portal>
            <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
              <Menu.Popup className={cn(menuPopup, "max-h-80 overflow-y-auto")}>
                {allTags.map((tag) => (
                  <Menu.CheckboxItem
                    key={tag}
                    checked={tags.includes(tag)}
                    onCheckedChange={() => toggleTag(tag)}
                    className={menuItem}
                  >
                    <span className="flex size-4 items-center justify-center">
                      <Menu.CheckboxItemIndicator>
                        <CheckIcon className="size-3.5" />
                      </Menu.CheckboxItemIndicator>
                    </span>
                    #{tag}
                  </Menu.CheckboxItem>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      )}
    </>
  );
}

function DropdownButton({ label, value, ...props }: { label: string; value?: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors data-popup-open:bg-muted",
        value ? "border-foreground" : "bg-background/60 hover:bg-muted",
      )}
    >
      <span className={value ? "text-muted-foreground" : undefined}>{label}</span>
      {value && <span className="font-medium">{value}</span>}
      <ChevronDownIcon className="size-3.5 text-muted-foreground" />
    </button>
  );
}

/** Chosen tags as pills that remove themselves. A chosen status already shows on its dropdown. */
function ActivePills({ filters }: { filters: Filters }) {
  if (!filters.active) return null;
  return (
    <>
      {filters.tags.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => filters.toggleTag(tag)}
          aria-label={`Remove #${tag}`}
          className="group inline-flex animate-in items-center gap-1 rounded-full bg-foreground py-1.5 pr-2.5 pl-3.5 text-sm text-background duration-150 fade-in zoom-in-95"
        >
          #{tag}
          <XIcon className="size-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
        </button>
      ))}
      <button
        type="button"
        onClick={filters.clear}
        className="ml-1 text-xs tracking-[0.2em] text-muted-foreground uppercase hover:text-foreground hover:underline"
      >
        clear
      </button>
    </>
  );
}

// —— pagination ———————————————————————————————————————————————————————

/** Page numbers to show: all of them when few, else the ends and the current page's neighbours. */
function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const near = [page - 1, page, page + 1].filter((p) => p > 1 && p < count);
  const list: (number | "…")[] = [1];
  if (near[0] > 2) list.push("…");
  list.push(...near);
  if (near[near.length - 1] < count - 1) list.push("…");
  list.push(count);
  return list;
}

export function Pagination({ filters, onPage }: { filters: Filters; onPage: (page: number) => void }) {
  const { page, pageCount, shown, total } = filters;
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4 border-t pt-5">
      <span aria-live="polite" className="text-xs tracking-[0.2em] text-muted-foreground uppercase tabular-nums">
        {shown.length} of {total}
      </span>
      <div className="flex items-center gap-1 text-sm tabular-nums">
        <PageButton label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)}>
          ←
        </PageButton>
        {pageList(page, pageCount).map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <PageButton key={p} label={`Page ${p}`} current={p === page} onClick={() => onPage(p)}>
              {p}
            </PageButton>
          ),
        )}
        <PageButton label="Next page" disabled={page === pageCount} onClick={() => onPage(page + 1)}>
          →
        </PageButton>
      </div>
    </nav>
  );
}

function PageButton({
  label,
  current,
  ...props
}: { label: string; current?: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex size-8 items-center justify-center rounded-full transition-colors disabled:opacity-25 disabled:hover:bg-transparent",
        current ? "bg-foreground text-background" : "hover:bg-muted",
      )}
      {...props}
    />
  );
}

export function Empty({ filters }: { filters: Filters }) {
  if (filters.shown.length > 0) return null;
  return (
    <p className="text-sm text-muted-foreground">
      {filters.total === 0 ? "Nothing here yet." : "Nothing matches those filters."}
    </p>
  );
}
