import type { TaskColumn } from './task'

export const COLUMN_LABELS: Record<TaskColumn, string> = {
  task_id: 'Task ID',
  keyword: 'Keyword',
  language_code: 'Language',
  location_code: 'Location',
  priority: 'Priority',
  status_code: 'Status',
  status_message: 'Status Message',
  cost: 'Cost',
  created_at: 'Created Date',
  created_by: 'Created By',
  time: 'Time',
  updated_at: 'Updated At',
}

export const DEFAULT_COLUMNS: TaskColumn[] = [
  'task_id',
  'keyword',
  'language_code',
  'location_code',
  'priority',
  'status_code',
  'cost',
  'created_at',
]

export const ALL_COLUMNS = Object.keys(COLUMN_LABELS) as TaskColumn[]
