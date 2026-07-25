export type InvalidCsvRow = {
  row: number
  data: Record<string, unknown>
  errors: Record<string, string[] | undefined>
}

export type BulkBatch = {
  batch_number: number
  job_id: string
  size: number
}

export type BulkUploadResult = {
  total_rows: number
  valid_count: number
  invalid_count: number
  invalid_rows: InvalidCsvRow[]
  batch_size: number
  batch_count: number
  batches: BulkBatch[]
  created_by: string
}
