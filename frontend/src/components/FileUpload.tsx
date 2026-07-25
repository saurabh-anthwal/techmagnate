import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'

type FileUploadProps = {
  file: File | null
  onChange: (file: File | null) => void
  accept?: string
  hint?: string
}

function isCsv(file: File) {
  return (
    file.name.toLowerCase().endsWith('.csv') ||
    file.type === 'text/csv' ||
    file.type === 'application/vnd.ms-excel'
  )
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileUpload({
  file,
  onChange,
  accept = '.csv,text/csv',
  hint = 'CSV only · drag & drop or click to browse',
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const pick = (next?: File | null) => {
    if (!next) {
      onChange(null)
      return
    }
    if (!isCsv(next)) {
      onChange(null)
      return
    }
    onChange(next)
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer.files?.[0] ?? null)
  }

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    pick(e.target.files?.[0] ?? null)
  }

  const clear = () => {
    onChange(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="grid gap-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
          dragging
            ? 'border-brand bg-brand-soft'
            : file
              ? 'border-brand/40 bg-brand-soft/50'
              : 'border-black/15 bg-surface hover:border-brand hover:bg-brand-soft'
        }`}
      >
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="text-brand"
            aria-hidden="true"
          >
            <path d="M12 16V6" />
            <path d="M8 10l4-4 4 4" />
            <path d="M4 18h16" />
          </svg>
        </div>

        {file ? (
          <>
            <p className="font-semibold text-neutral-900">{file.name}</p>
            <p className="mt-1 text-sm text-black/50">{formatSize(file.size)}</p>
          </>
        ) : (
          <>
            <p className="font-semibold text-neutral-900">
              Drop your CSV here, or <span className="text-brand">browse</span>
            </p>
            <p className="mt-1 text-sm text-black/50">{hint}</p>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={onInput}
        />
      </div>

      {file ? (
        <button
          type="button"
          onClick={clear}
          className="justify-self-start text-sm text-black/50 hover:text-red-600"
        >
          Remove file
        </button>
      ) : null}
    </div>
  )
}
