import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { appendFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

export interface ContactMessage {
  name: string;
  email: string;
  organisation?: string;
  subject: 'research' | 'teaching' | 'consulting' | 'media' | 'other';
  message: string;
}

/**
 * Stores each message as one JSON line. Forwarding by email is left to an
 * optional webhook (CONTACT_WEBHOOK_URL) so no mail credentials live here.
 */
@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private readonly file: string;
  private readonly webhook?: string;

  constructor(config: ConfigService) {
    this.file = resolve(
      config.get<string>('CONTACT_STORE') ??
        resolve(import.meta.dirname, '../../data/messages.jsonl'),
    );
    this.webhook = config.get<string>('CONTACT_WEBHOOK_URL') || undefined;
  }

  async receive(
    message: ContactMessage,
    meta: { ip?: string; userAgent?: string },
  ) {
    const record = {
      id: randomUUID(),
      receivedAt: new Date().toISOString(),
      ...message,
      meta,
    };
    await mkdir(dirname(this.file), { recursive: true });
    await appendFile(this.file, JSON.stringify(record) + '\n', 'utf8');
    this.logger.log(`Message ${record.id} received (${message.subject})`);

    if (this.webhook) {
      try {
        const res = await fetch(this.webhook, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(record),
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok)
          this.logger.warn(
            `Webhook answered ${res.status} for message ${record.id}`,
          );
      } catch (error) {
        // The message is already stored; a failed forward must not fail the request.
        this.logger.warn(
          `Webhook failed for message ${record.id}: ${(error as Error).message}`,
        );
      }
    }
    return { id: record.id, receivedAt: record.receivedAt };
  }
}
