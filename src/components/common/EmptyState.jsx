import { Inbox } from 'lucide-react'

export default function EmptyState({
  description = 'There is nothing to show here yet.',
  icon: Icon = Inbox,
  title = 'Nothing here yet',
}) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon">
        <Icon aria-hidden="true" />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}
