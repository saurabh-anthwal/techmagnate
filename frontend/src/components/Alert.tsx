import type { ReactNode } from 'react'

export function Alert({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'error' | 'success'
  children: ReactNode
}) {
  const styles = {
    info: 'border-brand/30 bg-brand-soft text-[#3d2fb8]',
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }[tone]

  return <div className={`rounded-lg border px-3 py-2.5 text-sm ${styles}`}>{children}</div>
}
