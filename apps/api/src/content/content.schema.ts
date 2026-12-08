import { z } from 'zod';
import { contentShape } from '@iqh/content';

export {
  contentShape,
  siteContentSchema,
  toIssues,
  type ContentIssue,
} from '@iqh/content';

/**
 * A save from the admin: any subset of the document's sections. Only the
 * section names are checked here; the store validates the merged document,
 * so errors come back with paths the editor can point to.
 */
export const contentPatchSchema = z
  .object({
    baseVersion: z.number().int().min(0),
    changes: z
      .object(
        Object.fromEntries(
          Object.keys(contentShape).map((k) => [k, z.unknown()]),
        ) as Record<keyof typeof contentShape, z.ZodUnknown>,
      )
      .partial()
      .strict(),
  })
  .strict();
