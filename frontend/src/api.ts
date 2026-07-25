import type {
  BulkUploadResult,
  CreateTaskPayload,
  ListTasksParams,
  ListTasksResult,
  Task,
} from './types'

const API_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function buildQuery(params: Record<string, unknown>): string {
  const query = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    query.set(key, Array.isArray(value) ? value.join(',') : String(value))
  }

  const text = query.toString()
  return text ? `?${text}` : ''
}

async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const isFormData = options?.body instanceof FormData

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: isFormData
      ? options?.headers
      : { 'Content-Type': 'application/json', ...options?.headers },
  })

  const result = await response.json().catch(() => null)

  if (!response.ok || !result?.success) {
    throw new ApiError(result?.message ?? 'Request failed', response.status)
  }

  return result.data as T
}


export const tasksApi = {

  create(payload: CreateTaskPayload) {
    return apiRequest<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  list(params: ListTasksParams = {}) {
    return apiRequest<ListTasksResult>(`/tasks${buildQuery(params)}`)
  },

  bulkUpload(file: File, createdBy: string) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('created_by', createdBy)

    return apiRequest<BulkUploadResult>('/tasks/bulk', {
      method: 'POST',
      body: formData,
    })
  },
}
