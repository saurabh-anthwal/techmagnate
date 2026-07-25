import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, tasksApi } from '../api'
import { Alert, Button, Card, Input, Select } from '../components'
import {
  ALL_COLUMNS,
  COLUMN_LABELS,
  DEFAULT_COLUMNS,
  type ListTasksResult,
  type SortOrder,
  type Task,
  type TaskColumn,
  type TaskPriority,
} from '../types'

function formatDate(value?: string) {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('en-IN')
}

function cellValue(column: TaskColumn, row: Partial<Task>) {
  const value = row[column]
  if (column === 'priority') return value === 2 ? 'High' : 'Normal'
  if (column === 'created_at' || column === 'updated_at') {
    return formatDate(typeof value === 'string' ? value : undefined)
  }
  if (value === undefined || value === null || value === '') return '—'
  return String(value)
}

export function DashboardPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [priority, setPriority] = useState<'' | TaskPriority>('')
  const [language, setLanguage] = useState('')
  const [location, setLocation] = useState('')
  const [sortBy, setSortBy] = useState<TaskColumn>('created_at')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [columns, setColumns] = useState<TaskColumn[]>(DEFAULT_COLUMNS)
  const [reload, setReload] = useState(0)
  const [data, setData] = useState<ListTasksResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search.trim()), 350)
    return () => window.clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, priority, language, location, limit, columns])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const result = await tasksApi.list({
          page,
          limit,
          sortBy,
          sortOrder,
          columns,
          search: debouncedSearch || undefined,
          priority: priority || undefined,
          language_code: language.trim() || undefined,
          location_code: location ? Number(location) : undefined,
        })
        if (!cancelled) setData(result)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Failed to load tasks')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [
    page,
    limit,
    debouncedSearch,
    priority,
    language,
    location,
    sortBy,
    sortOrder,
    columns,
    reload,
  ])

  const onSort = (column: TaskColumn) => {
    if (sortBy === column) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(column)
      setSortOrder('asc')
    }
    setPage(1)
  }

  const toggleColumn = (column: TaskColumn) => {
    setColumns((prev) => {
      if (prev.includes(column)) {
        return prev.length === 1 ? prev : prev.filter((c) => c !== column)
      }
      return [...prev, column]
    })
  }

  const p = data?.pagination

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Task Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setReload((n) => n + 1)}>
            Refresh
          </Button>
          <Link to="/create">
            <Button>New task</Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <Input
            label="Search"
            value={search}
            placeholder="Keyword / task id"
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            label="Priority"
            value={priority}
            options={[
              { value: '', label: 'All' },
              { value: 1, label: 'Normal' },
              { value: 2, label: 'High' },
            ]}
            onChange={(e) => {
              const v = e.target.value
              setPriority(v === '' ? '' : (Number(v) as TaskPriority))
            }}
          />
          <Input
            label="Language"
            value={language}
            placeholder="en"
            onChange={(e) => setLanguage(e.target.value)}
          />
          <Input
            label="Location"
            value={location}
            placeholder="2840"
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {ALL_COLUMNS.map((column) => (
            <label
              key={column}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-2.5 py-1 text-xs"
            >
              <input
                type="checkbox"
                checked={columns.includes(column)}
                onChange={() => toggleColumn(column)}
              />
              {COLUMN_LABELS[column]}
            </label>
          ))}
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
        {loading && !data ? (
          <p className="py-10 text-center text-sm text-black/50">Loading…</p>
        ) : null}

        {!loading && data && data.items.length === 0 ? (
          <p className="py-10 text-center text-sm text-black/50">No tasks found.</p>
        ) : null}

        {data && data.items.length > 0 ? (
          <>
            <div className="overflow-auto rounded-lg border border-black/10">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-surface text-xs uppercase text-black/55">
                  <tr>
                    {columns.map((column) => (
                      <th key={column} className="px-3 py-2.5 font-semibold">
                        <button type="button" className="hover:text-brand" onClick={() => onSort(column)}>
                          {COLUMN_LABELS[column]}
                          {sortBy === column ? (sortOrder === 'asc' ? ' ↑' : ' ↓') : ''}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((row, i) => (
                    <tr key={row.task_id ?? i} className="border-t border-black/5 hover:bg-brand/5">
                      {columns.map((column) => (
                        <td key={column} className="whitespace-nowrap px-3 py-2.5">
                          {cellValue(column, row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {p ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-black/55">
                  Page {p.page} of {Math.max(p.totalPages, 1)} · {p.total} total
                </p>
                <div className="flex items-center gap-2">
                  <select
                    className="h-9 rounded-lg border border-black/10 px-2"
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                  >
                    {[10, 20, 50, 100].map((n) => (
                      <option key={n} value={n}>
                        {n} / page
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="secondary"
                    disabled={!p.hasPrevPage}
                    onClick={() => setPage((x) => x - 1)}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={!p.hasNextPage}
                    onClick={() => setPage((x) => x + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </Card>
    </div>
  )
}
