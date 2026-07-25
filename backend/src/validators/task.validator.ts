import { z } from 'zod';
import { ALLOWED_PRIORITIES } from '../constants/priority.constant';
import { MESSAGES } from '../constants/messages.constant';

export const TASK_COLUMNS = [
  'task_id',
  'status_code',
  'status_message',
  'cost',
  'time',
  'keyword',
  'location_code',
  'language_code',
  'priority',
  'created_by',
  'created_at',
  'updated_at',
] as const;

export const TASK_SORTABLE_COLUMNS = [
  'task_id',
  'status_code',
  'cost',
  'time',
  'keyword',
  'location_code',
  'language_code',
  'priority',
  'created_by',
  'created_at',
  'updated_at',
] as const;

const SEARCHABLE_COLUMNS = [
  'task_id',
  'keyword',
  'status_message',
  'created_by',
  'language_code',
] as const;

export { SEARCHABLE_COLUMNS };

export const createTaskSchema = z.object({
  keyword: z
    .string({ required_error: MESSAGES.KEYWORD_REQUIRED })
    .trim()
    .min(1, MESSAGES.KEYWORD_REQUIRED),
  language: z
    .string({ required_error: MESSAGES.LANGUAGE_REQUIRED })
    .trim()
    .min(1, MESSAGES.LANGUAGE_REQUIRED),
  location: z.coerce
    .number({
      required_error: MESSAGES.LOCATION_REQUIRED,
      invalid_type_error: MESSAGES.LOCATION_REQUIRED,
    })
    .int(MESSAGES.LOCATION_REQUIRED)
    .positive(MESSAGES.LOCATION_REQUIRED),
  priority: z.coerce
    .number({
      required_error: MESSAGES.PRIORITY_INVALID,
      invalid_type_error: MESSAGES.PRIORITY_INVALID,
    })
    .refine(
      (value): value is (typeof ALLOWED_PRIORITIES)[number] =>
        (ALLOWED_PRIORITIES as readonly number[]).includes(value),
      { message: MESSAGES.PRIORITY_INVALID },
    ),
  created_by: z
    .string({ required_error: MESSAGES.CREATED_BY_REQUIRED })
    .trim()
    .min(1, MESSAGES.CREATED_BY_REQUIRED),
});

/** CSV row schema (created_by comes from form field, not CSV) */
export const csvRowSchema = createTaskSchema.omit({ created_by: true });

export const bulkUploadBodySchema = z.object({
  created_by: z.preprocess(
    (value) => {
      if (typeof value !== 'string' || value.trim() === '') {
        return 'system';
      }
      return value.trim();
    },
    z.string().min(1),
  ),
});

export const listTasksSchema = z.object({
  page: z.coerce
    .number({ invalid_type_error: MESSAGES.PAGE_INVALID })
    .int(MESSAGES.PAGE_INVALID)
    .min(1, MESSAGES.PAGE_INVALID)
    .default(1),
  limit: z.coerce
    .number({ invalid_type_error: MESSAGES.LIMIT_INVALID })
    .int(MESSAGES.LIMIT_INVALID)
    .min(1, MESSAGES.LIMIT_INVALID)
    .max(100, MESSAGES.LIMIT_INVALID)
    .default(10),
  search: z.string().trim().optional(),
  sortBy: z
    .enum(TASK_SORTABLE_COLUMNS, {
      errorMap: () => ({ message: MESSAGES.SORT_BY_INVALID }),
    })
    .default('created_at'),
  sortOrder: z
    .enum(['asc', 'desc'], {
      errorMap: () => ({ message: MESSAGES.SORT_ORDER_INVALID }),
    })
    .default('desc'),
  priority: z.coerce
    .number({ invalid_type_error: MESSAGES.PRIORITY_INVALID })
    .refine(
      (value): value is (typeof ALLOWED_PRIORITIES)[number] =>
        (ALLOWED_PRIORITIES as readonly number[]).includes(value),
      { message: MESSAGES.PRIORITY_INVALID },
    )
    .optional(),
  status_code: z.coerce
    .number({ invalid_type_error: MESSAGES.STATUS_CODE_INVALID })
    .int(MESSAGES.STATUS_CODE_INVALID)
    .optional(),
  language_code: z.string().trim().min(1).optional(),
  location_code: z.coerce
    .number({ invalid_type_error: MESSAGES.LOCATION_REQUIRED })
    .int(MESSAGES.LOCATION_REQUIRED)
    .positive(MESSAGES.LOCATION_REQUIRED)
    .optional(),
  created_by: z.string().trim().min(1).optional(),
  columns: z
    .string()
    .trim()
    .optional()
    .transform((value) => {
      if (!value) {
        return [...TASK_COLUMNS];
      }

      return value
        .split(',')
        .map((column) => column.trim())
        .filter(Boolean);
    })
    .pipe(
      z
        .array(z.enum(TASK_COLUMNS))
        .nonempty(MESSAGES.COLUMNS_INVALID)
        .refine((columns) => new Set(columns).size === columns.length, {
          message: MESSAGES.COLUMNS_INVALID,
        }),
    ),
});

export type CreateTaskSchema = z.infer<typeof createTaskSchema>;
export type CsvRowSchema = z.infer<typeof csvRowSchema>;
export type BulkUploadBodySchema = z.infer<typeof bulkUploadBodySchema>;
export type ListTasksSchema = z.infer<typeof listTasksSchema>;
