import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { ContentService } from './content.service.js';

const publicationQuery = z.object({
  q: z.string().trim().max(120).optional(),
  kind: z
    .enum(['journal', 'chapter', 'conference', 'report', 'poster'])
    .optional(),
  topic: z
    .enum([
      'Managed aquifer recharge',
      'Groundwater',
      'Irrigation',
      'Water management',
      'Machine learning',
      'Remote sensing',
      'Water quality',
      'Materials',
    ])
    .optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

const CACHE = 'public, max-age=300, stale-while-revalidate=86400';

@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('health')
  health() {
    return { ok: true, time: new Date().toISOString() };
  }

  @Get('profile')
  @Header('Cache-Control', CACHE)
  profile() {
    return this.content.getProfile();
  }

  @Get('publications')
  @Header('Cache-Control', CACHE)
  publications(
    @Query({ schema: publicationQuery })
    query: z.infer<typeof publicationQuery>,
  ) {
    const items = this.content.findPublications(query);
    return { count: items.length, items };
  }

  @Get('publications/stats')
  @Header('Cache-Control', CACHE)
  stats() {
    return this.content.getPublicationStats();
  }

  @Get('publications/:id')
  @Header('Cache-Control', CACHE)
  publication(@Param('id') id: string) {
    return this.content.findPublication(id);
  }

  @Get('career')
  @Header('Cache-Control', CACHE)
  career() {
    return this.content.getCareer();
  }

  @Get('gallery')
  @Header('Cache-Control', CACHE)
  gallery() {
    return this.content.getGallery();
  }
}
