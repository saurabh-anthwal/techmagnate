import { parse } from 'csv-parse/sync';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import type { CsvRowSchema } from '../validators/task.validator';
import { csvRowSchema } from '../validators/task.validator';
import { AppError } from '../utils/app-error.util';

export type InvalidCsvRow = {
  row: number;
  data: Record<string, unknown>;
  errors: Record<string, string[] | undefined>;
};

const normalizeKeyword = (keyword: string): string =>
  keyword.trim().toLowerCase();

export const parseTasksCsv = (
  buffer: Buffer,
): { records: Record<string, string>[] } => {
  try {
    const records = parse(buffer, {
      columns: (header) =>
        header.map((column) => String(column).trim().toLowerCase()),
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    }) as Record<string, string>[];

    return { records };
  } catch {
    throw new AppError(MESSAGES.CSV_EMPTY, HTTP_STATUS.BAD_REQUEST);
  }
};

export const validateCsvRows = (
  records: Record<string, string>[],
  existingKeywords: Set<string> = new Set(),
): { validRows: CsvRowSchema[]; invalidRows: InvalidCsvRow[] } => {
  const validRows: CsvRowSchema[] = [];
  const invalidRows: InvalidCsvRow[] = [];
  const seenInCsv = new Set<string>();

  records.forEach((record, index) => {
    const parsed = csvRowSchema.safeParse(record);
    const rowNumber = index + 2;

    if (!parsed.success) {
      invalidRows.push({
        row: rowNumber,
        data: record,
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const normalized = normalizeKeyword(parsed.data.keyword);

    if (seenInCsv.has(normalized)) {
      invalidRows.push({
        row: rowNumber,
        data: record,
        errors: { keyword: [MESSAGES.KEYWORD_DUPLICATE_IN_CSV] },
      });
      return;
    }

    if (existingKeywords.has(normalized)) {
      invalidRows.push({
        row: rowNumber,
        data: record,
        errors: { keyword: [MESSAGES.KEYWORD_DUPLICATE] },
      });
      return;
    }

    seenInCsv.add(normalized);
    validRows.push(parsed.data);
  });

  return { validRows, invalidRows };
};

export const chunkRows = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }

  return chunks;
};
