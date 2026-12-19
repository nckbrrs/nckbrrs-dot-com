import Image from "next/image";
import { cn } from "cn";
import type { Card } from "@/content/collections";

/**
 * A cover cropped to the collection's shape. Items without one get a quiet
 * block with the title set in it, so a missing cover still reads as designed.
 */
export function Cover({
  card,
  ratio,
  sizes,
  className,
  titleClassName,
  preload,
  style,
}: {
  card: Card;
  ratio: number;
  sizes: string;
  className?: string;
  titleClassName?: string;
  preload?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div className={cn("relative w-full overflow-hidden bg-muted", className)} style={{ aspectRatio: ratio, ...style }}>
      {card.cover ? (
        <Image src={card.cover.src} alt={card.cover.alt} fill sizes={sizes} preload={preload} className="object-cover" />
      ) : (
        <span
          className={cn(
            "absolute inset-0 flex items-end p-[8%] text-sm leading-tight font-semibold tracking-tight text-muted-foreground",
            titleClassName,
          )}
        >
          {card.title}
        </span>
      )}
    </div>
  );
}
