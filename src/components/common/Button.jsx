import { LoaderCircle } from 'lucide-react'
import clsx from 'clsx'

const variants = {
  primary: 'ui-button--primary',
  secondary: 'ui-button--secondary',
  ghost: 'ui-button--ghost',
}

export default function Button({
  children,
  className,
  disabled = false,
  loading = false,
  variant = 'primary',
  ...props
}) {
  return (
    <button
      className={clsx(
        'ui-button',
        variants[variant],
        className
      )}
      {...props}
      disabled={loading || disabled}
    >
      {loading && <LoaderCircle aria-hidden="true" className="button-spinner" />}
      {children}
    </button>
  )
}
