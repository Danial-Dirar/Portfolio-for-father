import { PHOTO_DIR, type NewFile } from '@/lib/github';

/*
  Turns a chosen photo into a web photo in the browser, before it is saved:
  turned upright, at most 2400 px on the long edge, saved as JPEG. Drawing it
  on a canvas leaves every bit of metadata behind (GPS, camera, dates).
*/

const LONG_EDGE = 2400;
const MAX_INPUT = 40 * 1024 * 1024;

const slug = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');

export class PhotoError extends Error {}

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new PhotoError('The photo could not be read. Try again.'));
    reader.readAsDataURL(blob);
  });

export interface PreparedPhoto {
  src: string;
  width: number;
  height: number;
  file: NewFile;
}

export async function preparePhoto(file: File, nameHint: string): Promise<PreparedPhoto> {
  if (file.size > MAX_INPUT) throw new PhotoError('That file is over 40 MB. Use a smaller photo.');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new PhotoError(
      'That file could not be read as a photo. Use a JPG, PNG or WebP image. (iPhone photos: share them as JPEG, or set Camera › Formats › Most Compatible.)',
    );
  }
  const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new PhotoError('This browser cannot prepare photos. Try another browser.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob) throw new PhotoError('The photo could not be prepared. Try again.');
  const bytes = await blob.arrayBuffer();
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
    .slice(0, 5)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const name = `u-${slug(nameHint) || 'photo'}-${hash}.jpg`;
  return { src: `/photos/${name}`, width, height, file: { path: `${PHOTO_DIR}/${name}`, base64: await toBase64(blob) } };
}
