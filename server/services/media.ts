// Imágenes subidas desde el panel. El navegador las reduce y las manda ya listas (foto y miniatura),
// así el servidor no necesita librerías de imágenes: solo comprueba que sean JPEG o WebP de verdad.
import { Op } from 'sequelize';
import { z } from 'zod';
import type { UploadedMedia } from '../../shared/types.js';
import { HttpError } from '../middleware/errorHandler.js';
import { GalleryPhoto, Media } from '../models/index.js';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_THUMB_BYTES = 1024 * 1024;
const MAX_SIDE = 4000;

/** Firma de los primeros bytes: el tipo declarado no alcanza. */
function sniffMime(bytes: Buffer) {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

const dataUrl = z.string().regex(/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/, 'Formato de imagen no admitido');
const side = z.number().int().min(1).max(MAX_SIDE);
export const uploadSchema = z.object({ image: dataUrl, thumb: dataUrl, width: side, height: side });

function decode(url: string, maxBytes: number) {
  const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  if (bytes.length > maxBytes) throw new HttpError(413, 'La imagen es demasiado grande.');
  const mime = sniffMime(bytes);
  if (!mime) throw new HttpError(400, 'Formato de imagen no admitido. Probá con una foto JPEG.');
  return { bytes, mime };
}

export async function saveMedia(input: z.infer<typeof uploadSchema>): Promise<UploadedMedia> {
  const image = decode(input.image, MAX_IMAGE_BYTES);
  const thumb = decode(input.thumb, MAX_THUMB_BYTES);
  const media = await Media.create({
    mime: image.mime,
    data: image.bytes,
    thumbMime: thumb.mime,
    thumb: thumb.bytes,
    width: input.width,
    height: input.height,
  });
  return { id: media.id, width: media.width, height: media.height };
}

export async function assertMediaExists(id: string) {
  if (!(await Media.count({ where: { id } }))) throw new HttpError(400, 'La foto ya no está disponible: volvé a subirla.', { imageId: 'Volvé a subir la foto' });
}

/**
 * Borra las imágenes que ninguna foto usa (reemplazadas, eliminadas o subidas sin guardar).
 * Las de la última hora se respetan: pueden ser de un formulario que todavía está abierto.
 */
export async function removeUnusedMedia() {
  const used = (await GalleryPhoto.findAll({ attributes: ['imageId'] })).map((p) => p.imageId);
  await Media.destroy({
    where: { id: { [Op.notIn]: used.length ? used : [''] }, createdAt: { [Op.lt]: new Date(Date.now() - 60 * 60 * 1000) } },
  });
}
