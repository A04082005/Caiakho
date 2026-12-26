
import { supabase } from './supabase'
import { auth } from './firebase'

// Get the currently logged-in Firebase user
function getCurrentUser() {
  const user = auth?.currentUser

  if (!user) {
    throw new Error('Please log in before accessing transactions.')
  }

  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }

  return user
}

// Fetch personal transactions
export async function getPersonalTransactions() {
  const user = getCurrentUser()

  const { data, error } = await supabase
    .from('personal_transactions')
    .select('*')
    .eq('user_id', user.uid)
    .order('transaction_date', { ascending: false })

  if (error) throw error

  return data
}

// Add a personal transaction
export async function addPersonalTransaction(transaction) {
  const user = getCurrentUser()

  const { data, error } = await supabase
    .from('personal_transactions')
    .insert({
      user_id: user.uid,
      type: transaction.type,
      amount: Number(transaction.amount),
      category: transaction.category,
      description: transaction.description || null,
      transaction_date:
        transaction.transaction_date ||
        new Date().toISOString().slice(0, 10),
      payment_method: transaction.payment_method || null,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

// Delete a personal transaction
export async function deletePersonalTransaction(id) {
  const user = getCurrentUser()

  const { error } = await supabase
    .from('personal_transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.uid)

  if (error) throw error

  return true
}
