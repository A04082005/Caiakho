import clsx from 'clsx'

const variants = {
  success: 'badge--success',
  warning: 'badge--warning',
  danger: 'badge--danger',
  neutral: 'badge--neutral',
}

export default function Badge({ children, className, variant = 'neutral' }) {
  return (
    <span
      className={clsx(
        'badge',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
