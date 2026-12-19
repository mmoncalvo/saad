import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { SiteContent } from "@shared/types";
import { Section } from "@/components/layout/section";
import { GalleryGrid } from "@/components/gallery/gallery-grid";

/** Fotos que se ven en la portada; el resto, en /galeria. */
const PREVIEW_COUNT = 6;

export function GallerySection({ photos }: { photos: SiteContent["gallery"] }) {
  if (photos.length === 0) return null;
  return (
    <Section id="galeria" eyebrow="Actividades" title="Galería">
      <GalleryGrid photos={photos.slice(0, PREVIEW_COUNT)} />
      {photos.length > PREVIEW_COUNT && (
        <Link
          to="/galeria"
          className="mt-10 inline-flex items-center gap-1.5 font-sans text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Ver las {photos.length} fotos <ArrowRight className="size-4" />
        </Link>
      )}
    </Section>
  );
}
