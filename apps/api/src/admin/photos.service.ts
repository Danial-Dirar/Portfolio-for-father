import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { SiteContent } from '@iqh/content';
import sharp, { type OutputInfo } from 'sharp';
import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { ContentStore } from '../content/content.store.js';

/** Where uploaded photos live; served at /api/uploads/<name>. */
export const uploadDir = () =>
  resolve(process.env.UPLOAD_DIR ?? resolve(import.meta.dirname, '../../data/uploads'));

export const UPLOAD_PREFIX = '/api/uploads/';
const LONG_EDGE = 2400;

export interface ProcessedPhoto {
  src: string;
  width: number;
  height: number;
  file: string;
}

const slug = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '');

/**
 * Turns an upload into a web photo: rotated upright, at most 2400 px on the
 * long edge, saved as JPEG with every bit of metadata (GPS, camera, dates)
 * removed. Files no longer used by the content are deleted after each save.
 */
@Injectable()
export class PhotosService {
  private readonly logger = new Logger(PhotosService.name);

  constructor(store: ContentStore) {
    store.onSaved((content) => this.removeUnused(content));
  }

  async process(buffer: Buffer, nameHint: string): Promise<ProcessedPhoto> {
    let output: { data: Buffer; info: OutputInfo };
    try {
      output = await sharp(buffer, { failOn: 'error', limitInputPixels: 120_000_000 })
        .rotate()
        .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException('That file could not be read as a photo. Use a JPG, PNG or WebP image.');
    }
    const name = `${slug(nameHint) || 'photo'}-${createHash('sha256').update(output.data).digest('hex').slice(0, 10)}.jpg`;
    const dir = uploadDir();
    await mkdir(dir, { recursive: true });
    const file = join(dir, name);
    await writeFile(file, output.data);
    return { src: UPLOAD_PREFIX + name, width: output.info.width, height: output.info.height, file };
  }

  async discard(photo: ProcessedPhoto | undefined) {
    if (photo) await rm(photo.file, { force: true });
  }

  /** Deletes uploaded files that no photo in the content points to. */
  async removeUnused(content: SiteContent) {
    const used = new Set(
      [
        ...content.stories.flatMap((s) => s.photos),
        ...Object.values(content.portraits),
        ...Object.values(content.pagePhotos),
      ]
        .map((p) => p.src)
        .filter((src) => src.startsWith(UPLOAD_PREFIX))
        .map((src) => src.slice(UPLOAD_PREFIX.length)),
    );
    let names: string[];
    try {
      names = await readdir(uploadDir());
    } catch {
      return;
    }
    for (const name of names) {
      if (name.endsWith('.jpg') && !used.has(name)) {
        await rm(join(uploadDir(), name), { force: true });
        this.logger.log(`Deleted unused photo ${name}`);
      }
    }
  }
}
