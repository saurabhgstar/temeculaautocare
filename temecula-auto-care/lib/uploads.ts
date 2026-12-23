import { randomBytes } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR, db } from './db';

export const IMAGE_TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml', ico: 'image/x-icon',
};
export const MAX_UPLOAD = 5 * 1024 * 1024;

/** Saves an image under a new unique name and returns its address on the site. */
export async function saveImage(bytes: Uint8Array, originalName: string) {
  const ext = path.extname(originalName).slice(1).toLowerCase();
  if (!IMAGE_TYPES[ext]) throw new Error('Use a PNG, JPG, WebP, GIF, AVIF, SVG or ICO image.');
  if (bytes.length > MAX_UPLOAD) throw new Error('That image is larger than 5 MB. Make it smaller and try again.');
  db(); // makes sure the folder exists
  const base = path.basename(originalName, path.extname(originalName)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'image';
  const name = `${base}-${randomBytes(4).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}
