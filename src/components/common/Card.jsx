import clsx from 'clsx'

export default function Card({ children, className }) {
  return (
    <section
      className={clsx(
        'common-card',
        className
      )}
    >
      {children}
    </section>
  )
}
