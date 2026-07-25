import { useState, type FormEvent } from 'react'
import { ApiError, tasksApi } from '../api'
import { Alert, Button, Card, Input } from '../components'
import type { CreateTaskPayload, Task, TaskPriority } from '../types'

const empty = {
  keyword: '',
  language: 'en',
  location: '2840',
  priority: 1 as TaskPriority,
  created_by: 'admin',
}

export function CreateTaskPage() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof typeof empty, string>>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState<Task | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setCreated(null)

    const next: typeof errors = {}
    if (!form.keyword.trim()) next.keyword = 'Required'
    if (!form.language.trim()) next.language = 'Required'
    if (!form.location || Number(form.location) <= 0) next.location = 'Required'
    if (form.priority !== 1 && form.priority !== 2) next.priority = 'Must be 1 or 2'
    if (!form.created_by.trim()) next.created_by = 'Required'
    setErrors(next)
    if (Object.keys(next).length) return

    const payload: CreateTaskPayload = {
      keyword: form.keyword.trim(),
      language: form.language.trim(),
      location: Number(form.location),
      priority: form.priority,
      created_by: form.created_by.trim(),
    }

    setLoading(true)
    try {
      setCreated(await tasksApi.create(payload))
      setForm({ ...empty, created_by: form.created_by })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <h1 className="mb-1 text-2xl font-semibold">Create Task</h1>
        <p className="mb-4 text-sm text-black/55">Single task.</p>

        <Card>
          <form className="grid gap-3" onSubmit={onSubmit} noValidate>
            <Input
              label="Keyword"
              value={form.keyword}
              error={errors.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Language"
                value={form.language}
                error={errors.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
              />
              <Input
                label="Location"
                type="number"
                value={form.location}
                error={errors.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-black/60">Priority</span>
                <select
                  className="h-10 rounded-lg border border-black/10 bg-white px-3"
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: Number(e.target.value) as TaskPriority })
                  }
                >
                  <option value={1}>Normal (1)</option>
                  <option value={2}>High (2)</option>
                </select>
                {errors.priority ? (
                  <span className="text-xs text-red-600">{errors.priority}</span>
                ) : null}
              </label>
              <Input
                label="Created by"
                value={form.created_by}
                error={errors.created_by}
                onChange={(e) => setForm({ ...form, created_by: e.target.value })}
              />
            </div>
            {error ? <Alert tone="error">{error}</Alert> : null}
            <Button type="submit" loading={loading}>
              Create task
            </Button>
          </form>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Last response</h2>
        <Card>
          {created ? (
            <dl className="grid gap-2 text-sm">
              {Object.entries(created).map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-[140px_1fr] gap-2 border-b border-black/5 py-1.5"
                >
                  <dt className="text-black/50">{key}</dt>
                  <dd className="break-all">{String(value)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <Alert>Submit the form to see the stored task.</Alert>
          )}
        </Card>
      </div>
    </div>
  )
}
