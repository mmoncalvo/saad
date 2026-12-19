import { useEffect, useRef } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, XIcon } from "lucide-react";
import type { GalleryItem } from "@shared/types";
import { mediaUrl } from "@/lib/media";
import { PlaceholderNote } from "@/components/placeholder-note";
import { photoDate } from "./format";

const navButton =
  "absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors outline-none hover:bg-black/70 focus-visible:ring-3 focus-visible:ring-white/60 disabled:pointer-events-none disabled:opacity-0";

// Foto ampliada a pantalla completa, con su leyenda. Se pasa de foto con las flechas (pantalla o teclado)
// o deslizando el dedo; Esc o la X cierran.
export function Lightbox({
  photos,
  index,
  onIndexChange,
  open,
  onOpenChange,
}: {
  photos: GalleryItem[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const photo = photos[index];
  const hasPrev = index > 0;
  const hasNext = index < photos.length - 1;
  const go = (delta: number) => {
    const next = index + delta;
    if (next >= 0 && next < photos.length) onIndexChange(next);
  };

  // Precarga las vecinas para que el cambio sea inmediato.
  useEffect(() => {
    if (!open) return;
    for (const neighbor of [photos[index - 1], photos[index + 1]]) if (neighbor) new Image().src = mediaUrl(neighbor.imageId);
  }, [open, index, photos]);

  const swipeStart = useRef<number | null>(null);

  if (!photo) return null;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/95 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Popup
          className="fixed inset-0 z-50 flex flex-col text-white outline-none transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 font-sans text-sm text-white/70 sm:px-6">
            <span aria-live="polite">
              {index + 1} de {photos.length}
            </span>
            <DialogPrimitive.Close
              aria-label="Cerrar"
              className="flex size-10 items-center justify-center rounded-full text-white/80 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-3 focus-visible:ring-white/60"
            >
              <XIcon className="size-5" />
            </DialogPrimitive.Close>
          </div>

          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-2 sm:px-20"
            onPointerDown={(e) => (swipeStart.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipeStart.current === null) return;
              const dx = e.clientX - swipeStart.current;
              swipeStart.current = null;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            <img
              key={photo.id}
              src={mediaUrl(photo.imageId)}
              alt={photo.alt || photo.caption}
              width={photo.width}
              height={photo.height}
              draggable={false}
              className="max-h-full max-w-full object-contain select-none"
            />
            <button type="button" aria-label="Foto anterior" disabled={!hasPrev} onClick={() => go(-1)} className={`${navButton} left-2 sm:left-5`}>
              <ChevronLeft className="size-6" />
            </button>
            <button type="button" aria-label="Foto siguiente" disabled={!hasNext} onClick={() => go(1)} className={`${navButton} right-2 sm:right-5`}>
              <ChevronRight className="size-6" />
            </button>
          </div>

          <div className="mx-auto w-full max-w-3xl space-y-1.5 px-4 pt-4 pb-6 text-center sm:px-6">
            <DialogPrimitive.Title className="font-sans text-xs tracking-wide text-white/60 uppercase">{photoDate(photo.date)}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="font-serif text-base leading-relaxed text-white/90 sm:text-lg">{photo.caption}</DialogPrimitive.Description>
            {photo.pending && <PlaceholderNote>Datos por confirmar</PlaceholderNote>}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
