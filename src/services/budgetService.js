import { supabase } from './supabase'
import { auth } from './firebase'

function getCurrentUser() {
  const user = auth?.currentUser

  if (!user) {
    throw new Error('Please log in before accessing budgets.')
  }

  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }

  return user
}

// Use local calendar dates rather than UTC dates.
function formatLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getCurrentMonthRange() {
  const now = new Date()

  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  const end = new Date(nextMonth)
  end.setDate(0)

  return {
    monthStart: formatLocalDate(start),
    monthEnd: formatLocalDate(end),
  }
}

// Fetch budgets and calculate spending from transactions.
export async function getPersonalBudgets() {
  const user = getCurrentUser()
  const { monthStart, monthEnd } = getCurrentMonthRange()

  const [budgetResult, expenseResult] = await Promise.all([
    supabase
      .from('personal_budgets')
      .select('*')
      .eq('user_id', user.uid)
      .eq('month_start', monthStart)
      .order('category'),

    supabase
      .from('personal_transactions')
      .select('category, amount')
      .eq('user_id', user.uid)
      .eq('type', 'expense')
      .gte('transaction_date', monthStart)
      .lte('transaction_date', monthEnd),
  ])

  if (budgetResult.error) throw budgetResult.error
  if (expenseResult.error) throw expenseResult.error

  const spendingByCategory = {}

  for (const transaction of expenseResult.data || []) {
    const category = transaction.category

    spendingByCategory[category] =
      (spendingByCategory[category] || 0) +
      Number(transaction.amount)
  }

  return (budgetResult.data || []).map((budget) => {
    const spent = spendingByCategory[budget.category] || 0
    const amount = Number(budget.amount)

    return {
      ...budget,
      amount,
      spent,
      remaining: Math.max(amount - spent, 0),
      percentage: amount > 0
        ? Math.round((spent / amount) * 100)
        : 0,
      isOverBudget: spent > amount,
    }
  })
}

// Create a budget for the current month.
export async function addPersonalBudget(budget) {
  const user = getCurrentUser()
  const { monthStart } = getCurrentMonthRange()

  const amount = Number(budget.amount)

  if (!budget.category?.trim()) {
    throw new Error('Please select a budget category.')
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Please enter a valid budget amount.')
  }

  const { data, error } = await supabase
    .from('personal_budgets')
    .insert({
      user_id: user.uid,
      category: budget.category.trim(),
      amount,
      month_start: monthStart,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// Update an existing budget.
export async function updatePersonalBudget(id, updates) {
  const user = getCurrentUser()

  const amount = Number(updates.amount)

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Please enter a valid budget amount.')
  }

  const { data, error } = await supabase
    .from('personal_budgets')
    .update({ amount })
    .eq('id', id)
    .eq('user_id', user.uid)
    .select()
    .single()

  if (error) throw error

  return data
}

// Delete an existing budget.
export async function deletePersonalBudget(id) {
  const user = getCurrentUser()

  const { error } = await supabase
    .from('personal_budgets')
    .delete()
    .eq('id', id)
    .eq('user_id', user.uid)

  if (error) throw error

  return true
}
