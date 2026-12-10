import clsx from 'clsx'
import { useId } from 'react'

export default function Input({
  className,
  error,
  id,
  label,
  ...props
}) {
  const generatedId = useId()
  const inputId = id || props.name || generatedId

  return (
    <div className="input-field">
      {label && (
        <label className="input-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        className={clsx(
          'input-field__control',
          error && 'input-field__control--error',
          className
        )}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {error && (
        <span className="input-field__error" id={`${inputId}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
