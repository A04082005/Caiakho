
import { createClient } from '@supabase/supabase-js'
import { auth } from './firebase'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey
)

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      accessToken: async () => {
        const currentUser = auth?.currentUser

        return currentUser
          ? await currentUser.getIdToken()
          : null
      },
    })
  : null
