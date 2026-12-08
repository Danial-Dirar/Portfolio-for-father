import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  ServiceUnavailableException,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { pagePhotoSlots, type Photo } from '@iqh/content';
import { z } from 'zod';
import { contentPatchSchema } from '../content/content.schema.js';
import { ContentStore } from '../content/content.store.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AdminGuard } from './admin.guard.js';
import { PhotosService, type ProcessedPhoto } from './photos.service.js';

const loginSchema = z.object({ password: z.string().min(1, 'Enter the password.').max(200) });

const MAX_UPLOAD = 25 * 1024 * 1024;

/** Where an uploaded photo goes: a photo group, a portrait, or a fixed spot on the home page. */
const target = z.union([
  z.string().regex(/^story:[a-z0-9-]{1,40}$/),
  z.enum(['portrait:formal', 'portrait:field']),
  z.enum(pagePhotoSlots.map((s) => `page:${s}`) as [string, ...string[]]),
]);

const uploadSchema = z.object({
  baseVersion: z.coerce.number().int().min(0),
  target,
  alt: z.string().trim().min(1, 'Describe what the photo shows.').max(400),
  caption: z.string().trim().min(1, 'Write a caption.').max(400),
  place: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((v) => v || undefined),
});

interface UploadedImage {
  buffer: Buffer;
  size: number;
  mimetype: string;
  originalname: string;
}

@Controller('admin')
export class AdminController {
  constructor(
    private readonly auth: AdminAuthService,
    private readonly store: ContentStore,
    private readonly photos: PhotosService,
  ) {}

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body({ schema: loginSchema }) body: z.infer<typeof loginSchema>) {
    if (!this.auth.configured)
      throw new ServiceUnavailableException('Sign-in is not set up yet. Run “pnpm --filter api admin:password” on the server.');
    if (!(await this.auth.checkPassword(body.password))) throw new UnauthorizedException('That password is not right.');
    return this.auth.issue();
  }

  @Get('session')
  @UseGuards(AdminGuard)
  session() {
    return { ok: true };
  }

  @Get('content')
  @UseGuards(AdminGuard)
  content() {
    return this.store.snapshot;
  }

  @Patch('content')
  @UseGuards(AdminGuard)
  async save(@Body({ schema: contentPatchSchema }) body: z.infer<typeof contentPatchSchema>) {
    const { version, updatedAt } = await this.store.update(body.baseVersion, (draft) => {
      for (const [key, value] of Object.entries(body.changes)) if (value !== undefined) Object.assign(draft, { [key]: value });
    });
    return { version, updatedAt };
  }

  @Post('photos')
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD, files: 1 } }))
  async upload(@UploadedFile() file: UploadedImage | undefined, @Body({ schema: uploadSchema }) body: z.infer<typeof uploadSchema>) {
    if (!file?.buffer?.length) throw new BadRequestException('Choose a photo to upload.');
    let processed: ProcessedPhoto | undefined;
    const { version, result } = await this.store.update(
      body.baseVersion,
      async (draft) => {
        const [kind, key] = body.target.split(':') as [string, string];
        const story = kind === 'story' ? draft.stories.find((s) => s.id === key) : undefined;
        if (kind === 'story' && !story) throw new BadRequestException('That photo group no longer exists. Reload the page.');

        processed = await this.photos.process(file.buffer, body.caption);
        const photo: Photo = {
          src: processed.src,
          width: processed.width,
          height: processed.height,
          alt: body.alt,
          caption: body.caption,
          place: body.place,
        };
        if (story) story.photos.push(photo);
        else if (kind === 'portrait') draft.portraits[key as 'formal' | 'field'] = photo;
        else draft.pagePhotos[key as (typeof pagePhotoSlots)[number]] = photo;
        return photo;
      },
      () => this.photos.discard(processed),
    );
    return { version, photo: result };
  }
}
