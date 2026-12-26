import { supabase } from './supabase'
import { auth } from './firebase'

function getCurrentUser() {
  const user = auth?.currentUser

  if (!user) {
    throw new Error('Please log in to manage savings goals.')
  }

  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }

  return user
}

export async function getSavingsGoals() {
  const user = getCurrentUser()

  const { data, error } = await supabase
    .from('personal_savings_goals')
    .select('*')
    .eq('user_id', user.uid)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}

export async function addSavingsGoal(goal) {
  const user = getCurrentUser()

  const target = Number(goal.target_amount)

  if (!goal.name?.trim()) {
    throw new Error('Please enter a goal name.')
  }

  if (!Number.isFinite(target) || target <= 0) {
    throw new Error('Enter a valid target amount.')
  }

  const { data, error } = await supabase
    .from('personal_savings_goals')
    .insert({
      user_id: user.uid,
      name: goal.name.trim(),
      description: goal.description?.trim() || null,
      target_amount: target,
      current_amount: 0,
      target_date: goal.target_date || null,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

export async function updateSavingsGoal(id, updates) {
  const user = getCurrentUser()

  const allowedUpdates = {
    name: updates.name?.trim(),
    description: updates.description?.trim() || null,
    target_amount: Number(updates.target_amount),
    target_date: updates.target_date || null,
  }

  if (!allowedUpdates.name) {
    throw new Error('Please enter a goal name.')
  }

  if (
    !Number.isFinite(allowedUpdates.target_amount) ||
    allowedUpdates.target_amount <= 0
  ) {
    throw new Error('Enter a valid target amount.')
  }

  const { data, error } = await supabase
    .from('personal_savings_goals')
    .update({
      ...allowedUpdates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.uid)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function addSavingsContribution(id, amount) {
  const user = getCurrentUser()
  const contribution = Number(amount)

  if (!Number.isFinite(contribution) || contribution <= 0) {
    throw new Error('Enter a valid contribution amount.')
  }

  // Read the current goal first, then update it.
  const { data: goal, error: readError } = await supabase
    .from('personal_savings_goals')
    .select('current_amount, target_amount')
    .eq('id', id)
    .eq('user_id', user.uid)
    .single()

  if (readError) throw readError

  const newAmount = Number(goal.current_amount) + contribution

  if (newAmount > Number(goal.target_amount)) {
    throw new Error('This contribution exceeds your remaining goal amount.')
  }

  const { data, error } = await supabase
    .from('personal_savings_goals')
    .update({
      current_amount: newAmount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.uid)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteSavingsGoal(id) {
  const user = getCurrentUser()

  const { error } = await supabase
    .from('personal_savings_goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.uid)

  if (error) throw error

  return true
}
