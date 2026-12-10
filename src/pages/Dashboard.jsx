
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const navigate = useNavigate()

  return (
    <main className="dashboard-page">

      <header className="dashboard-header">
        <div>
          <h1>👋 Welcome to your Dashboard</h1>
          <p>Here's a quick look at your money.</p>
        </div>

        <button onClick={() => navigate('/')}>
          Home
        </button>
      </header>

      <section className="summary-section">
        <h2>Your Money Overview</h2>

        <div className="summary-grid">
          <div className="summary-card">
            <span>💵</span>
            <h3>Total Income</h3>
            <p>₹0</p>
          </div>

          <div className="summary-card">
            <span>💸</span>
            <h3>Total Expenses</h3>
            <p>₹0</p>
          </div>

          <div className="summary-card">
            <span>🏦</span>
            <h3>Available Balance</h3>
            <p>₹0</p>
          </div>

          <div className="summary-card">
            <span>🎯</span>
            <h3>Savings</h3>
            <p>₹0</p>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>What would you like to do?</h2>

        <div className="action-grid">
          <div className="action-card">
            <span>➕</span>
            <h3>Add Transaction</h3>
            <p>Record your income or expenses.</p>
          </div>

          <div className="action-card">
            <span>📊</span>
            <h3>Analyze Budget</h3>
            <p>Understand your spending habits.</p>
          </div>

          <div className="action-card">
            <span>🎯</span>
            <h3>Savings Goals</h3>
            <p>Plan for things you want to buy.</p>
          </div>

          <div className="action-card">
            <span>👨‍👩‍👧‍👦</span>
            <h3>Group Expenses</h3>
            <p>Manage shared expenses.</p>
          </div>

          <div className="action-card">
            <span>🌱</span>
            <h3>Carbon Tracker</h3>
            <p>Understand your spending impact.</p>
          </div>

          <div className="action-card">
            <span>🤖</span>
            <h3>Ask Caiakho</h3>
            <p>Get help from your AI assistant.</p>
          </div>
        </div>
      </section>

    </main>
  )
}

export default Dashboard
