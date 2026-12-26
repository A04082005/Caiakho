
import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  addPersonalTransaction,
  getPersonalTransactions,
  deletePersonalTransaction,
} from '../../services/transactionService'
import './TransactionManager.css'

const initialForm = {
  type: 'expense',
  amount: '',
  category: 'Food',
  description: '',
  transaction_date: new Date().toLocaleDateString('en-CA'),
  payment_method: 'UPI',
}

const expenseCategories = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Entertainment',
  'Health',
  'Other',
]

const incomeCategories = [
  'Salary',
  'Freelance',
  'Business',
  'Allowance',
  'Gift',
  'Other',
]

function formatRupees(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0)
}

export default function TransactionManager() {
  const { user } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadTransactions() {
    try {
      setError('')
      const data = await getPersonalTransactions()
      setTransactions(data || [])
    } catch (err) {
      console.error('Unable to load transactions:', err)
      setError(err.message || 'Unable to load transactions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.uid) {
      loadTransactions()
    } else {
      setTransactions([])
      setLoading(false)
    }
  }, [user?.uid])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'type'
        ? {
            category: value === 'income' ? 'Salary' : 'Food',
          }
        : {}),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Enter an amount greater than zero.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      await addPersonalTransaction(form)

      setForm({
        ...initialForm,
        transaction_date: new Date().toLocaleDateString('en-CA'),
      })

      await loadTransactions()
      setSuccess('Transaction saved successfully!')
    } catch (err) {
      console.error('Unable to save transaction:', err)
      setError(err.message || 'Unable to save transaction.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (!confirmed) return

    try {
      setError('')
      await deletePersonalTransaction(id)
      await loadTransactions()
      setSuccess('Transaction deleted successfully!')
    } catch (err) {
      console.error('Unable to delete transaction:', err)
      setError(err.message || 'Unable to delete transaction.')
    }
  }

  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)

  const balance = totalIncome - totalExpenses

  return (
    <section className="transaction-manager">
      <div className="transaction-heading">
        <div>
          <span className="transaction-eyebrow">PERSONAL MONEY</span>
          <h2>Expense Management</h2>
          <p>Track your income and expenses in one place.</p>
        </div>
      </div>

      <div className="transaction-summary">
        <article>
          <span>Total Income</span>
          <strong className="income-text">
            {formatRupees(totalIncome)}
          </strong>
        </article>

        <article>
          <span>Total Expenses</span>
          <strong className="expense-text">
            {formatRupees(totalExpenses)}
          </strong>
        </article>

        <article>
          <span>Available Balance</span>
          <strong>{formatRupees(balance)}</strong>
        </article>
      </div>

      <div className="transaction-panel">
        <h3>Add a transaction</h3>

        <form onSubmit={handleSubmit}>
          <div className="transaction-field">
            <label>Transaction type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="transaction-field">
            <label>Amount (₹)</label>
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </div>

          <div className="transaction-field">
            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {(form.type === 'income'
                ? incomeCategories
                : expenseCategories
              ).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="transaction-field">
            <label>Date</label>
            <input
              type="date"
              name="transaction_date"
              value={form.transaction_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="transaction-field">
            <label>Payment method</label>
            <select
              name="payment_method"
              value={form.payment_method}
              onChange={handleChange}
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="transaction-field">
            <label>Description</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Optional note"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="transaction-submit"
          >
            {saving ? 'Saving...' : 'Save transaction'}
          </button>
        </form>

        {error && <p className="transaction-error">{error}</p>}
        {success && <p className="transaction-success">{success}</p>}
      </div>

      <div className="transaction-panel">
        <h3>Transaction history</h3>

        {loading ? (
          <p>Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p>No transactions yet. Add your first transaction above.</p>
        ) : (
          <div className="transaction-list">
            {transactions.map((item) => (
              <article className="transaction-item" key={item.id}>
                <div>
                  <strong>{item.category}</strong>
                  <p>
                    {item.description || 'No description'} ·{' '}
                    {item.transaction_date}
                  </p>
                  <small>{item.payment_method || 'Not specified'}</small>
                </div>

                <div className="transaction-item-actions">
                  <strong
                    className={
                      item.type === 'income'
                        ? 'income-text'
                        : 'expense-text'
                    }
                  >
                    {item.type === 'income' ? '+' : '-'}
                    {formatRupees(item.amount)}
                  </strong>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="transaction-delete"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
