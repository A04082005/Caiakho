import clsx from 'clsx'

export default function ProgressBar({ className, value = 0, label }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0))
  const color =
    progress > 90
      ? 'progress__fill--danger'
      : progress >= 70
        ? 'progress__fill--warning'
        : 'progress__fill--success'

  return (
    <div className={clsx('progress', className)}>
      {label && (
        <div className="progress__label">
          <span className="progress__name">{label}</span>
          <span className="progress__value">{progress}%</span>
        </div>
      )}
      <div
        className="progress__track"
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div
          className={clsx('progress__fill', color)}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
