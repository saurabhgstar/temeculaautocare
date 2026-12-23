import fs from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '@/lib/db';
import { IMAGE_TYPES } from '@/lib/uploads';

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const type = IMAGE_TYPES[path.extname(file).slice(1).toLowerCase()];
  if (!type || !/^[\w-]+\.\w+$/.test(file)) return new Response('Not found', { status: 404 });
  try {
    const body = await fs.readFile(path.join(UPLOAD_DIR, file));
    return new Response(new Uint8Array(body), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        // Stops scripts inside an uploaded SVG from running if someone opens it directly.
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
