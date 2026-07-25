import type { SelectHTMLAttributes } from 'react'
import { Field, controlClass } from './Field'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  error?: string
  options: Array<{ value: string | number; label: string }>
}

export function Select({
  label,
  error,
  options,
  className = '',
  ...props
}: SelectProps) {
  return (
    <Field label={label} error={error}>
      <select {...props} className={`${controlClass} ${className}`}>
        {options.map((opt) => (
          <option key={String(opt.value)} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </Field>
  )
}
