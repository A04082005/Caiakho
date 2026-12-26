import { useEffect, useState } from 'react'
import {
  addPersonalBudget,
  getPersonalBudgets,
  updatePersonalBudget,
  deletePersonalBudget,
} from '../../services/budgetService'
import './BudgetManager.css'

const CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Entertainment',
  'Health',
  'Other',
]

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0)

export default function BudgetManager() {
  const [budgets, setBudgets] = useState([])
  const [category, setCategory] = useState('Food')
  const [amount, setAmount] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const availableCategories = CATEGORIES.filter(
    (item) =>
      !budgets.some((budget) => budget.category === item) ||
      budgets.some(
        (budget) => budget.id === editingId && budget.category === item
      )
  )

  async function loadBudgets() {
    try {
      setError('')

      const data = await getPersonalBudgets()
      setBudgets(data)

      // Automatically select the first category without a budget.
      const firstAvailable = CATEGORIES.find(
        (item) => !data.some((budget) => budget.category === item)
      )

      setCategory((current) => {
        const currentIsAvailable = !data.some(
          (budget) => budget.category === current
        )

        return currentIsAvailable
          ? current
          : firstAvailable || CATEGORIES[0]
      })
    } catch (err) {
      setError(err.message || 'Could not load budgets.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBudgets()
  }, [])

  function resetForm() {
    setCategory('Food')
    setAmount('')
    setEditingId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid budget amount.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingId !== null) {
        await updatePersonalBudget(editingId, {
          amount: numericAmount,
        })
        setSuccess('Budget updated successfully.')
      } else {
        await addPersonalBudget({
          category,
          amount: numericAmount,
        })
        setSuccess('Budget created successfully.')
      }

      resetForm()
      await loadBudgets()
    } catch (err) {
      if (err.code === '23505') {
        setError(
          'A budget already exists for this category this month. Edit the existing budget instead.'
        )
      } else {
        setError(err.message || 'Could not save budget.')
      }
    } finally {
      setSaving(false)
    }
  }

  function startEditing(budget) {
    setEditingId(budget.id)
    setCategory(budget.category)
    setAmount(String(budget.amount))
    setError('')
    setSuccess('')
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this budget?')) return

    try {
      setError('')
      setSuccess('')
      await deletePersonalBudget(id)
      setSuccess('Budget deleted successfully.')
      await loadBudgets()
    } catch (err) {
      setError(err.message || 'Could not delete budget.')
    }
  }

  const totalBudget = budgets.reduce(
    (sum, budget) => sum + budget.amount,
    0
  )

  const totalSpent = budgets.reduce(
    (sum, budget) => sum + budget.spent,
    0
  )

  return (
    <section className="budget-manager">
      <div className="budget-manager-heading">
        <div>
          <span className="budget-eyebrow">PERSONAL FINANCE</span>
          <h2>Monthly Budgets</h2>
          <p>Plan your spending and keep track of every rupee.</p>
        </div>
      </div>

      <div className="budget-summary-grid">
        <article className="budget-summary-card">
          <span>Total budget</span>
          <strong>{money(totalBudget)}</strong>
        </article>

        <article className="budget-summary-card">
          <span>Total spent</span>
          <strong>{money(totalSpent)}</strong>
        </article>

        <article className="budget-summary-card">
          <span>Remaining</span>
          <strong>{money(totalBudget - totalSpent)}</strong>
        </article>
      </div>

      <form className="budget-form" onSubmit={handleSubmit}>
        <h3>{editingId !== null ? 'Edit budget' : 'Create a budget'}</h3>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            disabled={editingId !== null || availableCategories.length === 0}
          >
            {editingId !== null ? (
              <option value={category}>{category}</option>
            ) : (
              availableCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))
            )}
          </select>
        </label>

        {editingId === null && availableCategories.length === 0 && (
          <p className="budget-message">
            All available categories already have budgets this month.
          </p>
        )}

        <label>
          Monthly limit (₹)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Example: 5000"
            required
          />
        </label>

        <div className="budget-form-actions">
          <button
            type="submit"
            disabled={
              saving ||
              (editingId === null && availableCategories.length === 0)
            }
          >
            {saving
              ? 'Saving...'
              : editingId !== null
                ? 'Update budget'
                : 'Create budget'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              className="budget-cancel-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="budget-message error">{error}</p>}
      {success && <p className="budget-message success">{success}</p>}

      <div className="budget-list-heading">
        <h3>Your budgets</h3>
        <span>{budgets.length} categories</span>
      </div>

      {loading ? (
        <p>Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <div className="budget-empty">
          <h3>No budgets created yet</h3>
          <p>Create your first monthly category budget above.</p>
        </div>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => {
            const progress = Math.min(budget.percentage, 100)

            return (
              <article className="budget-item" key={budget.id}>
                <div className="budget-item-top">
                  <div>
                    <h4>{budget.category}</h4>
                    <span>
                      {money(budget.spent)} spent of {money(budget.amount)}
                    </span>
                  </div>

                  <strong className={budget.isOverBudget ? 'over-budget' : ''}>
                    {budget.percentage}%
                  </strong>
                </div>

                <div
                  className="budget-progress-track"
                  role="progressbar"
                  aria-valuenow={budget.percentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label={`${budget.category} budget used`}
                >
                  <div
                    className={`budget-progress-fill ${
                      budget.isOverBudget ? 'over-budget-fill' : ''
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="budget-item-bottom">
                  <span className={budget.isOverBudget ? 'over-budget' : ''}>
                    {budget.isOverBudget
                      ? `Over budget by ${money(budget.spent - budget.amount)}`
                      : `${money(budget.remaining)} remaining`}
                  </span>

                  <div className="budget-item-actions">
                    <button
                      type="button"
                      onClick={() => startEditing(budget)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="budget-delete"
                      onClick={() => handleDelete(budget.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
