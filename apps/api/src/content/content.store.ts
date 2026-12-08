import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { bundledContent, type SiteContent } from '@iqh/content';
import {
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { siteContentSchema, toIssues } from './content.schema.js';

export interface StoredContent {
  version: number;
  updatedAt: string;
  content: SiteContent;
}

type SavedListener = (content: SiteContent) => Promise<void> | void;

/** Snapshots kept in data/history, newest first; older ones are removed. */
const HISTORY_LIMIT = 50;

/**
 * The site's editable content, kept in one JSON file (CONTENT_FILE, default
 * data/content.json). The first run seeds it from @iqh/content. Every save is
 * validated, checked against the version the editor started from, written
 * atomically, and the previous version is kept in data/history.
 */
@Injectable()
export class ContentStore implements OnModuleInit {
  private readonly logger = new Logger(ContentStore.name);
  private readonly file: string;
  private readonly historyDir: string;
  private current!: StoredContent;
  private queue: Promise<unknown> = Promise.resolve();
  private readonly listeners: SavedListener[] = [];

  constructor(config: ConfigService) {
    this.file = resolve(
      config.get<string>('CONTENT_FILE') ??
        resolve(import.meta.dirname, '../../data/content.json'),
    );
    this.historyDir = join(dirname(this.file), 'history');
  }

  async onModuleInit() {
    let raw: string | undefined;
    try {
      raw = await readFile(this.file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }

    if (raw === undefined) {
      const seed = siteContentSchema.safeParse(bundledContent());
      if (!seed.success) {
        const first = toIssues(seed.error)
          .slice(0, 5)
          .map((i) => `${i.path.join('.')}: ${i.message}`);
        throw new Error(
          `The bundled content does not pass validation:\n${first.join('\n')}`,
        );
      }
      this.current = {
        version: 1,
        updatedAt: new Date().toISOString(),
        content: seed.data,
      };
      await this.write(this.current);
      this.logger.log(`Seeded ${this.file} from the content package`);
      return;
    }

    const stored = JSON.parse(raw) as StoredContent;
    const parsed = siteContentSchema.safeParse(stored.content);
    if (!parsed.success) {
      const first = toIssues(parsed.error)
        .slice(0, 5)
        .map((i) => `${i.path.join('.')}: ${i.message}`);
      throw new Error(
        `${this.file} does not pass validation:\n${first.join('\n')}`,
      );
    }
    this.current = { ...stored, content: parsed.data };
  }

  get snapshot(): StoredContent {
    return this.current;
  }

  get content(): SiteContent {
    return this.current.content;
  }

  /** Runs after every successful save, inside the same queue. */
  onSaved(listener: SavedListener) {
    this.listeners.push(listener);
  }

  /**
   * Applies `change` to a copy of the content and saves it. Saves run one at
   * a time. Throws 409 if someone saved since `baseVersion`, 400 with the
   * failing fields if the result is not valid.
   */
  update<T>(
    baseVersion: number,
    change: (draft: SiteContent) => T | Promise<T>,
    onRejected?: () => Promise<void>,
  ): Promise<{ version: number; updatedAt: string; result: T }> {
    const run = async () => {
      if (baseVersion !== this.current.version) {
        await onRejected?.();
        throw new ConflictException(
          'The content changed since you opened this page (perhaps in another tab). Reload the page and make your change again.',
        );
      }
      const draft = structuredClone(this.current.content);
      let result: T;
      try {
        result = await change(draft);
      } catch (error) {
        await onRejected?.();
        throw error;
      }
      const parsed = siteContentSchema.safeParse(draft);
      if (!parsed.success) {
        await onRejected?.();
        throw new BadRequestException({
          message: 'Some fields need fixing before this can be saved.',
          issues: toIssues(parsed.error),
        });
      }

      const previous = this.current;
      const next: StoredContent = {
        version: previous.version + 1,
        updatedAt: new Date().toISOString(),
        content: parsed.data,
      };
      await this.keepHistory(previous);
      await this.write(next);
      this.current = next;
      for (const listener of this.listeners) {
        try {
          await listener(next.content);
        } catch (error) {
          this.logger.warn(
            `After-save step failed: ${(error as Error).message}`,
          );
        }
      }
      return { version: next.version, updatedAt: next.updatedAt, result };
    };
    const job = this.queue.then(run, run);
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async write(stored: StoredContent) {
    await mkdir(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(stored, null, 2) + '\n', 'utf8');
    await rename(tmp, this.file);
  }

  private async keepHistory(stored: StoredContent) {
    await mkdir(this.historyDir, { recursive: true });
    const stamp = stored.updatedAt.replace(/[:.]/g, '-');
    await writeFile(
      join(
        this.historyDir,
        `v${String(stored.version).padStart(5, '0')}-${stamp}.json`,
      ),
      JSON.stringify(stored) + '\n',
      'utf8',
    );
    const files = (await readdir(this.historyDir))
      .filter((f) => f.endsWith('.json'))
      .sort();
    for (const old of files.slice(
      0,
      Math.max(0, files.length - HISTORY_LIMIT),
    )) {
      await rm(join(this.historyDir, old), { force: true });
    }
  }
}
