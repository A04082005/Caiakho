import { Card, EmptyState } from '../components/common'

function WorkspacePage({ title, description, icon }) {
  return (
    <div>
      <header className="workspace-page__header">
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <Card className="common-card--empty">
        <EmptyState
          description="This space is ready. Features and your financial data will appear here as they are added."
          icon={icon}
          title={`Your ${title.toLowerCase()} will appear here`}
        />
      </Card>
    </div>
  )
}

export default WorkspacePage
