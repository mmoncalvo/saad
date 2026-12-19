import { useEffect, useRef, useState } from "react";
import { ImageIcon, ImageUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { UploadedMedia } from "@shared/types";
import { api } from "@/api";
import { mediaUrl } from "@/lib/media";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Lado mayor de la foto guardada y de su miniatura, en píxeles. */
const IMAGE_SIDE = 1600;
const THUMB_SIDE = 800;

/** Dibuja la imagen reducida y la devuelve como data URL: WebP si el navegador lo genera, si no JPEG. */
function encode(bitmap: ImageBitmap, maxSide: number, quality: number) {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la imagen.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", quality);
  return { url: webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", quality), width: canvas.width, height: canvas.height };
}

/** Reduce la foto en el navegador (respetando la orientación de la cámara) y la sube. */
async function upload(file: File) {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("No se pudo leer la imagen. Probá con una foto JPEG o PNG.");
  }
  const image = encode(bitmap, IMAGE_SIDE, 0.82);
  const thumb = encode(bitmap, THUMB_SIDE, 0.78);
  bitmap.close();
  return api<UploadedMedia>("/admin/media", {
    method: "POST",
    body: { image: image.url, thumb: thumb.url, width: image.width, height: image.height },
  });
}

// Campo de foto del panel: vista previa y botón para elegir otra. La foto se sube al elegirla y el formulario
// guarda su id (input oculto); hasta guardar, el sitio sigue mostrando la anterior.
export function ImageField({
  id,
  name,
  value,
  invalid,
  onCommit,
}: {
  id: string;
  name: string;
  value: string;
  invalid?: boolean;
  /** Avisa al formulario que el valor cambió, para validar y marcar cambios. */
  onCommit: (name: string) => void;
}) {
  const [imageId, setImageId] = useState(value);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // El formulario lee el input oculto: se le avisa recién cuando ya tiene la foto nueva.
  const initial = useRef(value);
  useEffect(() => {
    if (imageId !== initial.current) onCommit(name);
  }, [imageId]); // solo cuando cambia la foto

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const media = await upload(file);
      setImageId(media.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo subir la foto.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <input type="hidden" name={name} value={imageId} />
      <div
        className={cn(
          "flex h-28 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-muted-foreground",
          invalid && "border-destructive",
          !imageId && "border-dashed",
        )}
      >
        {imageId ? <img src={mediaUrl(imageId, "thumb")} alt="Foto elegida" className="size-full object-cover" /> : <ImageIcon className="size-7" />}
      </div>
      <div className="space-y-2">
        <Button id={id} type="button" variant="outline" disabled={busy} aria-invalid={invalid || undefined} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 className="animate-spin" /> : <ImageUp />}
          {busy ? "Subiendo…" : imageId ? "Cambiar foto" : "Elegir foto"}
        </Button>
        <p className="text-xs text-muted-foreground">JPEG, PNG o WebP. Se reduce sola a {IMAGE_SIDE} px.</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
