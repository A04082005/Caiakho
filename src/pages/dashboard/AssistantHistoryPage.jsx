import { Link } from 'react-router-dom'
import { Clock3, Home } from 'lucide-react'
import AssistantHistory from '../../components/dashboard/AssistantHistory'
import './dashboard.css'

export default function AssistantHistoryPage() {
  return (
    <div className="caiakho-dashboard assistant-history-shell">
      <nav className="dashboard-side-rail" aria-label="Dashboard navigation">
        <Link to="/dashboard" className="dashboard-side-link" aria-label="Dashboard" title="Dashboard"><Home size={18} /></Link>
        <span className="dashboard-side-link active" aria-label="Assistant history" title="Assistant history"><Clock3 size={18} /></span>
        <span className="dashboard-rail-spacer" />
      </nav>
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <Link to="/dashboard" className="dashboard-brand" aria-label="Caiakho dashboard">
            <img src="/logo.jpeg" alt="" />
            <span>Caiakho</span>
          </Link>
          <Link className="assistant-history-back" to="/dashboard">Back to dashboard</Link>
        </header>
        <section className="dashboard-content assistant-history-content">
          <div className="dashboard-hero">
            <div className="dashboard-welcome">
              <small>CORA ACTIVITY</small>
              <h1>Assistant history</h1>
              <p>Your saved financial assistant chats, voice entries, and receipt activity.</p>
            </div>
          </div>
          <AssistantHistory />
        </section>
      </main>
    </div>
  )
}
