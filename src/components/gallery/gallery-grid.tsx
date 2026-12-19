import { useState } from "react";
import type { GalleryItem } from "@shared/types";
import { mediaUrl } from "@/lib/media";
import { PlaceholderNote } from "@/components/placeholder-note";
import { Lightbox } from "./lightbox";
import { photoDate } from "./format";

// Grilla de fotos: miniaturas recortadas a 4:3 con fecha y leyenda; al hacer clic se abre la foto completa.
export function GalleryGrid({ photos }: { photos: GalleryItem[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 lg:gap-x-6">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <figure>
              <button
                type="button"
                onClick={() => {
                  setIndex(i);
                  setOpen(true);
                }}
                aria-label={`Ampliar foto: ${photo.alt || photo.caption}`}
                className="group block w-full overflow-hidden rounded-xl bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <img
                  src={mediaUrl(photo.imageId, "thumb")}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </button>
              <figcaption className="mt-3 space-y-1 font-sans">
                <p className="text-xs tracking-wide text-muted-foreground uppercase">{photoDate(photo.date)}</p>
                <p className="line-clamp-2 text-sm leading-snug text-foreground/85">{photo.caption}</p>
                {photo.pending && <PlaceholderNote>Por confirmar</PlaceholderNote>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos} index={index} onIndexChange={setIndex} open={open} onOpenChange={setOpen} />
    </>
  );
}
