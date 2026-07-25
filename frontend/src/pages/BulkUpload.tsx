import { useState, type FormEvent } from 'react'
import { ApiError, tasksApi } from '../api'
import { Alert, Button, Card, FileUpload, Input } from '../components'
import type { BulkUploadResult } from '../types'

export function BulkUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [createdBy, setCreatedBy] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<BulkUploadResult | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setResult(null)

    if (!file) {
      setError('CSV file is required')
      return
    }

    setLoading(true)
    try {
      setResult(await tasksApi.bulkUpload(file, createdBy.trim() || 'system'))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="mb-1 text-2xl font-semibold">Bulk Upload</h1>
        <p className="mb-4 text-sm text-black/55">
          CSV headers: keyword, language, location, priority. Valid rows are queued in batches of
          100.
        </p>
      </div>

      <Card title="Upload CSV">
        <form className="grid gap-3" onSubmit={onSubmit}>
          <FileUpload
            file={file}
            onChange={(next) => {
              setFile(next)
              setError('')
            }}
          />
          <Input
            label="Created by"
            value={createdBy}
            onChange={(e) => setCreatedBy(e.target.value)}
          />
          {error ? <Alert tone="error">{error}</Alert> : null}
          <Button type="submit" loading={loading}>
            Submit
          </Button>
        </form>
      </Card>

      {result ? (
        <Card title="Result">
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Total', result.total_rows],
              ['Valid', result.valid_count],
              ['Invalid', result.invalid_count],
              ['Batches', result.batch_count],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-black/10 p-3">
                <p className="text-xs text-black/50">{label}</p>
                <p className="text-xl font-semibold">{value}</p>
              </div>
            ))}
          </div>

          {result.batches.length > 0 ? (
            <ul className="mb-4 space-y-1 text-sm text-black/60">
              {result.batches.map((b) => (
                <li key={b.job_id}>
                  Batch {b.batch_number}: {b.size} tasks (job {b.job_id})
                </li>
              ))}
            </ul>
          ) : null}

          {result.invalid_rows.length > 0 ? (
            <div className="overflow-auto rounded-lg border border-black/10">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-black/55">
                  <tr>
                    <th className="px-3 py-2">Row</th>
                    <th className="px-3 py-2">Data</th>
                    <th className="px-3 py-2">Errors</th>
                  </tr>
                </thead>
                <tbody>
                  {result.invalid_rows.map((row) => (
                    <tr key={row.row} className="border-t border-black/5">
                      <td className="px-3 py-2 align-top">{row.row}</td>
                      <td className="px-3 py-2 align-top font-mono text-xs">
                        {JSON.stringify(row.data)}
                      </td>
                      <td className="px-3 py-2 align-top text-red-600">
                        {Object.entries(row.errors)
                          .map(([k, v]) => `${k}: ${(v ?? []).join(', ')}`)
                          .join(' · ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Alert tone="success">All rows validated successfully.</Alert>
          )}
        </Card>
      ) : null}
    </div>
  )
}
