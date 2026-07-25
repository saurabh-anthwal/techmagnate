import type { InputHTMLAttributes } from 'react'
import { Field, controlClass } from './Field'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <Field label={label} error={error}>
      <input {...props} className={`${controlClass} ${className}`} />
    </Field>
  )
}
