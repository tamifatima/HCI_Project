// Image validation and compression for crop photos.

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_INPUT_MB = 15;
const MAX_DIMENSION = 1280;
const THUMB_DIMENSION = 240;

export type ImageError = 'invalidType' | 'tooLarge' | 'unreadable';

/** Pure validation, unit-tested without a browser. */
export function validateImageFile(file: { type: string; size: number; name?: string }): ImageError | null {
  const type = (file.type || '').toLowerCase();
  const byExt = /\.(jpe?g|png|webp)$/i.test(file.name || '');
  if (!ACCEPTED_TYPES.includes(type) && !(type === '' && byExt)) return 'invalidType';
  if (file.size > MAX_INPUT_MB * 1024 * 1024) return 'tooLarge';
  if (file.size === 0) return 'unreadable';
  return null;
}

/** Scale (w,h) so the longest side is at most max. */
export function fitWithin(w: number, h: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

async function decode(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(blob);
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      /* fall through to <img> decoding */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

async function render(source: CanvasImageSource, w: number, h: number, max: number, quality: number): Promise<Blob> {
  const size = fitWithin(w, h, max);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');
  ctx.drawImage(source, 0, 0, size.width, size.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/jpeg', quality),
  );
}

/** Compress to a JPEG no larger than 1280px plus a small thumbnail. */
export async function prepareImage(blob: Blob): Promise<{ image: Blob; thumbnail: Blob }> {
  const decoded = await decode(blob);
  try {
    const image = await render(decoded.source, decoded.width, decoded.height, MAX_DIMENSION, 0.82);
    const thumbnail = await render(decoded.source, decoded.width, decoded.height, THUMB_DIMENSION, 0.7);
    return { image, thumbnail };
  } finally {
    decoded.close();
  }
}
