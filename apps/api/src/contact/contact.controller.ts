import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { z } from 'zod';
import { ContactService } from './contact.service.js';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(120),
  email: z.email('Enter an email address like name@example.com.').max(200),
  organisation: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  subject: z.enum(['research', 'teaching', 'consulting', 'media', 'other']),
  message: z
    .string()
    .trim()
    .min(20, 'Write at least 20 characters so he knows what you need.')
    .max(5000),
  /** Honeypot: people never see this field, bots fill it in. */
  website: z.string().max(0).optional().or(z.literal('')),
});

@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(201)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async create(
    @Body({ schema: contactSchema }) body: z.infer<typeof contactSchema>,
    @Req() req: Request,
  ) {
    const { website, ...message } = body;
    if (website) throw new BadRequestException('Message rejected.');
    const saved = await this.contact.receive(message, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    return { ok: true, ...saved };
  }
}
