import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
  children: ReactNode
}

const variants = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  secondary: 'border border-black/15 bg-white hover:border-brand hover:text-brand',
  ghost: 'text-black/60 hover:bg-black/5',
}

export function Button({
  variant = 'primary',
  className = '',
  loading,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
}
