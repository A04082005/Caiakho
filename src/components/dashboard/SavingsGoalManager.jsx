import { useEffect, useState } from 'react'
import {
  addSavingsGoal,
  getSavingsGoals,
  updateSavingsGoal,
  addSavingsContribution,
  deleteSavingsGoal,
} from '../../services/savingsGoalService'
import './SavingsGoalManager.css'

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)

const initialForm = {
  name: '',
  description: '',
  target_amount: '',
  target_date: '',
}

export default function SavingsGoalManager() {
  const [goals, setGoals] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)
  const [contributionId, setContributionId] = useState(null)
  const [contribution, setContribution] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadGoals() {
    try {
      setError('')
      const data = await getSavingsGoals()
      setGoals(data)
    } catch (err) {
      setError(err.message || 'Could not load savings goals.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGoals()
  }, [])

  function handleFormChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function resetForm() {
    setForm(initialForm)
    setEditingId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload = {
        ...form,
        target_amount: Number(form.target_amount),
      }

      if (editingId !== null) {
        await updateSavingsGoal(editingId, payload)
        setSuccess('Savings goal updated successfully.')
      } else {
        await addSavingsGoal(payload)
        setSuccess('Savings goal created successfully.')
      }

      resetForm()
      await loadGoals()
    } catch (err) {
      setError(err.message || 'Could not save savings goal.')
    } finally {
      setSaving(false)
    }
  }

  function startEditing(goal) {
    setEditingId(goal.id)
    setForm({
      name: goal.name,
      description: goal.description || '',
      target_amount: String(goal.target_amount),
      target_date: goal.target_date || '',
    })
    setError('')
    setSuccess('')
  }

  async function handleContribution(event, goal) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await addSavingsContribution(goal.id, contribution)

      setContribution('')
      setContributionId(null)
      setSuccess('Savings contribution added successfully.')
      await loadGoals()
    } catch (err) {
      setError(err.message || 'Could not add contribution.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this savings goal?')) return

    try {
      setError('')
      setSuccess('')
      await deleteSavingsGoal(id)
      setSuccess('Savings goal deleted successfully.')
      await loadGoals()
    } catch (err) {
      setError(err.message || 'Could not delete savings goal.')
    }
  }

  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.target_amount),
    0
  )

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.current_amount),
    0
  )

  const completedGoals = goals.filter(
    (goal) => Number(goal.current_amount) >= Number(goal.target_amount)
  ).length

  return (
    <section className="savings-manager">
      <header className="savings-heading">
        <div>
          <span className="savings-eyebrow">PERSONAL FINANCE</span>
          <h2>Savings Goals</h2>
          <p>Turn your financial dreams into achievable goals.</p>
        </div>
      </header>

      <div className="savings-summary-grid">
        <article className="savings-summary-card">
          <span>Total target</span>
          <strong>{money(totalTarget)}</strong>
        </article>

        <article className="savings-summary-card">
          <span>Total saved</span>
          <strong>{money(totalSaved)}</strong>
        </article>

        <article className="savings-summary-card">
          <span>Goals completed</span>
          <strong>{completedGoals} / {goals.length}</strong>
        </article>
      </div>

      <form className="savings-form" onSubmit={handleSubmit}>
        <h3>{editingId !== null ? 'Edit savings goal' : 'Create a savings goal'}</h3>

        <label>
          Goal name
          <input
            name="name"
            value={form.name}
            onChange={handleFormChange}
            placeholder="Example: Buy a laptop"
            maxLength={100}
            required
          />
        </label>

        <label>
          Target amount (₹)
          <input
            name="target_amount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.target_amount}
            onChange={handleFormChange}
            placeholder="Example: 50000"
            required
          />
        </label>

        <label>
          Description
          <input
            name="description"
            value={form.description}
            onChange={handleFormChange}
            placeholder="What are you saving for?"
            maxLength={500}
          />
        </label>

        <label>
          Target date (optional)
          <input
            name="target_date"
            type="date"
            min={new Date().toLocaleDateString('en-CA')}
            value={form.target_date}
            onChange={handleFormChange}
          />
        </label>

        <div className="savings-form-actions">
          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId !== null
                ? 'Update goal'
                : 'Create goal'}
          </button>

          {editingId !== null && (
            <button type="button" onClick={resetForm} className="savings-cancel">
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="savings-message error">{error}</p>}
      {success && <p className="savings-message success">{success}</p>}

      <div className="savings-list-heading">
        <h3>Your savings goals</h3>
        <span>{goals.length} goals</span>
      </div>

      {loading ? (
        <p>Loading savings goals...</p>
      ) : goals.length === 0 ? (
        <div className="savings-empty">
          <h3>Start your first savings goal</h3>
          <p>Create a goal and track your progress here.</p>
        </div>
      ) : (
        <div className="savings-list">
          {goals.map((goal) => {
            const target = Number(goal.target_amount)
            const saved = Number(goal.current_amount)
            const percentage = target > 0
              ? Math.round((saved / target) * 100)
              : 0
            const completed = saved >= target

            return (
              <article className="savings-item" key={goal.id}>
                <div className="savings-item-top">
                  <div>
                    <h4>{goal.name}</h4>
                    {goal.description && <p>{goal.description}</p>}
                  </div>
                  <strong>{Math.min(percentage, 100)}%</strong>
                </div>

                <div className="savings-progress-track">
                  <div
                    className="savings-progress-fill"
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>

                <div className="savings-amounts">
                  <span>Saved: {money(saved)}</span>
                  <span>Target: {money(target)}</span>
                </div>

                <p className="savings-remaining">
                  {completed
                    ? 'Congratulations! Goal completed.'
                    : `${money(target - saved)} remaining`}
                </p>

                {goal.target_date && (
                  <p className="savings-date">Target date: {goal.target_date}</p>
                )}

                {!completed && (
                  contributionId === goal.id ? (
                    <form
                      className="contribution-form"
                      onSubmit={(event) => handleContribution(event, goal)}
                    >
                      <input
                        type="number"
                        min="0.01"
                        max={target - saved}
                        step="0.01"
                        value={contribution}
                        onChange={(event) => setContribution(event.target.value)}
                        placeholder="Contribution amount (₹)"
                        required
                      />
                      <button type="submit" disabled={saving}>Add</button>
                      <button
                        type="button"
                        onClick={() => {
                          setContributionId(null)
                          setContribution('')
                        }}
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      className="contribution-button"
                      onClick={() => {
                        setContributionId(goal.id)
                        setError('')
                        setSuccess('')
                      }}
                    >
                      + Add savings
                    </button>
                  )
                )}

                <div className="savings-item-actions">
                  <button type="button" onClick={() => startEditing(goal)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="savings-delete"
                    onClick={() => handleDelete(goal.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
