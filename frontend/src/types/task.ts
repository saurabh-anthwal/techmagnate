export type TaskPriority = 1 | 2

export type SortOrder = 'asc' | 'desc'

export type TaskColumn =
  | 'task_id'
  | 'status_code'
  | 'status_message'
  | 'cost'
  | 'time'
  | 'keyword'
  | 'location_code'
  | 'language_code'
  | 'priority'
  | 'created_by'
  | 'created_at'
  | 'updated_at'

export type Task = {
  task_id: string
  status_code: number
  status_message: string
  cost: number
  time: string
  keyword: string
  location_code: number
  language_code: string
  priority: TaskPriority
  created_by: string
  created_at: string
  updated_at?: string
}

export type CreateTaskPayload = {
  keyword: string
  language: string
  location: number
  priority: TaskPriority
  created_by: string
}

export type ListTasksParams = {
  page?: number
  limit?: number
  search?: string
  sortBy?: TaskColumn
  sortOrder?: SortOrder
  priority?: TaskPriority
  language_code?: string
  location_code?: number
  columns?: TaskColumn[]
}

export type ListTasksResult = {
  items: Partial<Task>[]
  columns: TaskColumn[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
