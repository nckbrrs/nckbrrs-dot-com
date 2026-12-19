"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { cn } from "cn";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { CollectionDef, Item } from "@/content/collections/defs";
import { deleteItem, moveItem, saveItem, type Result } from "./actions";

type Props = { defs: readonly CollectionDef[]; initial: Record<string, Item[]> };

export function Editor({ defs, initial }: Props) {
  const [slug, setSlug] = useState(defs[0].slug);
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const def = defs.find((d) => d.slug === slug)!;
  const list = items[slug] ?? [];
  const allTags = [...new Set(list.flatMap((i) => i.tags))].sort();

  // Every action answers with the collection as it now is on disk.
  const apply = (result: Result, done: string) => {
    if (result.ok) {
      setItems((all) => ({ ...all, [slug]: result.items }));
      setStatus({ tone: "ok", text: done });
    } else {
      setStatus({ tone: "error", text: result.error });
    }
    return result.ok;
  };

  return (
    <div className="mt-10 ml-leg max-w-3xl">
      <div role="tablist" className="flex flex-wrap gap-x-6 gap-y-2">
        {defs.map((d) => (
          <button
            key={d.slug}
            role="tab"
            aria-selected={d.slug === slug}
            onClick={() => {
              setSlug(d.slug);
              setConfirming(null);
              setStatus(null);
            }}
            className={cn(
              "text-2xl font-semibold tracking-tight transition-opacity md:text-3xl",
              d.slug === slug ? "opacity-100" : "opacity-30 hover:opacity-60",
            )}
          >
            {d.label}
            <span className="ml-1.5 align-top text-xs font-normal tabular-nums">{items[d.slug]?.length ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button
          onClick={() => setEditing("new")}
          className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80"
        >
          + add a {def.noun}
        </button>
        <p
          aria-live="polite"
          className={cn("text-sm", status?.tone === "error" ? "text-red-700" : "text-muted-foreground")}
        >
          {status?.text}
        </p>
      </div>

      <ul className={cn("mt-6 divide-y border-y transition-opacity", pending && "opacity-60")}>
        {list.length === 0 && <li className="py-6 text-sm text-muted-foreground">Nothing here yet.</li>}
        {list.map((item, i) => (
          <li key={item.id} className="flex items-center gap-4 py-3">
            <Thumb def={def} item={item} />
            <button onClick={() => setEditing(item)} className="min-w-0 flex-1 text-left">
              <span className="block truncate font-semibold tracking-tight">{item.title}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {[item[def.creator] as string, item.year, ...selectValues(def, item)].filter(Boolean).join(" · ")}
              </span>
            </button>
            {confirming === item.id ? (
              <span className="flex items-center gap-3 text-sm">
                delete?
                <button
                  className="font-medium text-red-700 hover:underline"
                  onClick={() =>
                    startTransition(async () => {
                      apply(await deleteItem(slug, item.id), `Deleted ${item.title}.`);
                      setConfirming(null);
                    })
                  }
                >
                  yes
                </button>
                <button className="hover:underline" onClick={() => setConfirming(null)}>
                  no
                </button>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground">
                <IconButton
                  label={`Move ${item.title} up`}
                  disabled={i === 0 || pending}
                  onClick={() => startTransition(async () => void apply(await moveItem(slug, item.id, -1), "Moved."))}
                >
                  ↑
                </IconButton>
                <IconButton
                  label={`Move ${item.title} down`}
                  disabled={i === list.length - 1 || pending}
                  onClick={() => startTransition(async () => void apply(await moveItem(slug, item.id, 1), "Moved."))}
                >
                  ↓
                </IconButton>
                <IconButton label={`Edit ${item.title}`} onClick={() => setEditing(item)}>
                  edit
                </IconButton>
                <IconButton label={`Delete ${item.title}`} onClick={() => setConfirming(item.id)}>
                  delete
                </IconButton>
              </span>
            )}
          </li>
        ))}
      </ul>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto p-6 sm:max-w-lg">
          {editing !== null && (
            <ItemForm
              key={editing === "new" ? "new" : editing.id}
              def={def}
              item={editing === "new" ? null : editing}
              allTags={allTags}
              onSave={async (form) => {
                const result = await saveItem(form);
                if (!result.ok) return result.error; // shown in the form, which stays open
                apply(result, `Saved ${JSON.parse(String(form.get("item"))).title}.`);
                setEditing(null);
                return null;
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const selectValues = (def: CollectionDef, item: Item) =>
  def.fields.flatMap((f) => (f.kind === "select" ? [item[f.key] as string] : []));

function Thumb({ def, item }: { def: CollectionDef; item: Item }) {
  return (
    <span className="relative block w-10 shrink-0 overflow-hidden bg-muted" style={{ aspectRatio: def.coverRatio }}>
      {item.cover && <Image src={item.cover.src} alt="" fill sizes="40px" className="object-cover" />}
    </span>
  );
}

function IconButton({ label, ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      aria-label={label}
      title={label}
      className="rounded-md px-2 py-1 text-sm transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
      {...props}
    />
  );
}

/** Downscales a picked image so uploads stay small and covers stay light. */
async function shrink(file: Blob): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.85));
  let blob = await encode("image/webp");
  if (blob?.type !== "image/webp") blob = await encode("image/jpeg"); // Safari can't write WebP
  if (!blob) throw new Error("Couldn't read that image.");
  return new File([blob], blob.type === "image/webp" ? "cover.webp" : "cover.jpg", { type: blob.type });
}

const inputClass =
  "w-full rounded-lg border bg-background px-3 py-2 text-base outline-none transition-shadow focus:ring-3 focus:ring-ring/40 sm:text-sm";

function ItemForm({
  def,
  item,
  allTags,
  onSave,
}: {
  def: CollectionDef;
  item: Item | null;
  allTags: string[];
  onSave: (form: FormData) => Promise<string | null>; // resolves to an error, or null once saved
}) {
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      def.fields.map((f) => {
        const current = item?.[f.key];
        if (typeof current === "string") return [f.key, current];
        if (f.kind === "select") return [f.key, f.options[0]];
        return [f.key, f.kind === "date" && "required" in f && f.required ? today : ""];
      }),
    ),
  );
  const [title, setTitle] = useState(item?.title ?? "");
  const [year, setYear] = useState(item?.year ? String(item.year) : "");
  const [note, setNote] = useState(item?.note ?? "");
  const [tags, setTags] = useState(item?.tags.join(", ") ?? "");
  const [cover, setCover] = useState<{ file: File | null; preview: string | null }>({
    file: null,
    preview: item?.cover?.src ?? null,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  const tagList = tags
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const set = (key: string, value: string) => setValues((v) => ({ ...v, [key]: value }));

  const takeImage = async (blob: Blob | undefined | null) => {
    if (!blob || !blob.type.startsWith("image/")) return;
    try {
      const file = await shrink(blob);
      setCover({ file, preview: URL.createObjectURL(file) });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read that image.");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const draft: Record<string, unknown> = { title: title.trim(), tags: [...new Set(tagList)] };
    if (year.trim()) draft.year = Number(year);
    for (const f of def.fields) if (values[f.key]) draft[f.key] = values[f.key].trim();
    if (note.trim()) draft.note = note.trim();

    const form = new FormData();
    form.set("slug", def.slug);
    form.set("originalId", item?.id ?? "");
    form.set("item", JSON.stringify(draft));
    if (cover.file) form.set("cover", cover.file);
    if (!cover.preview) form.set("clearCover", "1");
    startSaving(async () => {
      setError(await onSave(form));
    });
  };

  return (
    <form
      onSubmit={submit}
      onPaste={(e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
        if (file) {
          e.preventDefault();
          void takeImage(file);
        }
      }}
      className="flex flex-col gap-5"
    >
      <DialogTitle className="text-2xl font-bold tracking-tight">
        {item ? `edit ${def.noun}` : `new ${def.noun}`}
      </DialogTitle>

      <div className="flex gap-4">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void takeImage(e.dataTransfer.files[0]);
          }}
          className="group relative block w-28 shrink-0 cursor-pointer overflow-hidden rounded-md border border-dashed bg-muted"
          style={{ aspectRatio: def.coverRatio }}
        >
          {cover.preview ? (
            // A blob: preview can't go through next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover.preview} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center p-2 text-center text-xs text-muted-foreground">
              drop, paste or pick a cover
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => void takeImage(e.target.files?.[0])}
          />
        </label>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Field label="title">
            <input required autoFocus className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="flex gap-3">
            {def.fields
              .filter((f) => f.key === def.creator)
              .map((f) => (
                <Field key={f.key} label={f.label} className="flex-1">
                  <input
                    required
                    className={inputClass}
                    value={values[f.key]}
                    onChange={(e) => set(f.key, e.target.value)}
                  />
                </Field>
              ))}
            <Field label="year" className="w-24">
              <input
                inputMode="numeric"
                pattern="[0-9]{1,4}"
                className={inputClass}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </Field>
          </div>
          {cover.preview && (
            <button
              type="button"
              onClick={() => setCover({ file: null, preview: null })}
              className="self-start text-xs text-muted-foreground hover:text-foreground hover:underline"
            >
              remove cover
            </button>
          )}
        </div>
      </div>

      {def.fields.map((f) =>
        f.kind === "select" ? (
          <fieldset key={f.key} className="flex flex-col gap-2">
            <legend className="mb-2 text-xs tracking-[0.2em] text-muted-foreground uppercase">{f.label}</legend>
            <div className="flex flex-wrap gap-2">
              {f.options.map((o) => (
                <label
                  key={o}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40",
                    values[f.key] === o ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={f.key}
                    value={o}
                    checked={values[f.key] === o}
                    onChange={() => set(f.key, o)}
                    className="sr-only"
                  />
                  {o}
                </label>
              ))}
            </div>
          </fieldset>
        ) : f.kind === "date" ? (
          <Field key={f.key} label={f.label}>
            <span className="flex items-center gap-3">
              <input
                type="date"
                required={"required" in f && f.required}
                className={cn(inputClass, "w-auto")}
                value={values[f.key]}
                onChange={(e) => set(f.key, e.target.value)}
              />
              <button
                type="button"
                onClick={() => set(f.key, today)}
                className="text-xs text-muted-foreground hover:text-foreground hover:underline"
              >
                today
              </button>
              {values[f.key] && !("required" in f && f.required) && (
                <button
                  type="button"
                  onClick={() => set(f.key, "")}
                  className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                >
                  clear
                </button>
              )}
            </span>
          </Field>
        ) : null,
      )}

      <Field label="note">
        <textarea rows={3} className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>

      <Field label="tags, comma separated">
        <input className={inputClass} value={tags} onChange={(e) => setTags(e.target.value)} />
        {allTags.some((t) => !tagList.includes(t)) && (
          <span className="mt-2 flex flex-wrap gap-1.5">
            {allTags
              .filter((t) => !tagList.includes(t))
              .map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTags([...tagList, t].join(", "))}
                  className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  + {t}
                </button>
              ))}
          </span>
        )}
      </Field>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="self-end rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50"
      >
        {saving ? "saving…" : "save"}
      </button>
    </form>
  );
}

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-xs tracking-[0.2em] text-muted-foreground uppercase">{label}</span>
      {children}
    </label>
  );
}
