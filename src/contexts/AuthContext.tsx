import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Profile } from '../types'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { store } from '../services/store'

type AuthCtx = {
  user: Profile | null
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (name: string, email: string, password: string) => Promise<{ needsVerify: boolean }>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  refresh: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (client: NonNullable<typeof supabase>, id: string, email = ''): Promise<Profile | null> => {
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error

    if (data) {
      return {
        ...data,
        email,
        account_status: 'active',
      } as Profile
    }

    const now = new Date().toISOString()

    return {
      id,
      full_name: email ? email.split('@')[0] : 'Citizen',
      email,
      role: 'citizen',
      account_status: 'active',
      created_at: now,
      updated_at: now,
    }
  }

  const refresh = async () => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      setUser(store.currentUser())
      setLoading(false)
      return
    }

    const { data, error } = await client.auth.getSession()
    if (error) throw error

    if (data.session?.user) {
      const profile = await loadProfile(
        client,
        data.session.user.id,
        data.session.user.email || ''
      )
      setUser(profile)
    } else {
      setUser(null)
    }

    setLoading(false)
  }

  useEffect(() => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      setUser(store.currentUser())
      setLoading(false)
      return
    }

    let active = true

    const loadCurrentUser = async () => {
      try {
        const { data, error } = await client.auth.getSession()
        if (error) throw error

        if (data.session?.user) {
          const profile = await loadProfile(
            client,
            data.session.user.id,
            data.session.user.email || ''
          )
          if (active) setUser(profile)
        } else if (active) {
          setUser(null)
        }
      } catch (error) {
        console.error('Could not load user session:', error)
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadCurrentUser()

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (!active) return

      if (!session?.user) {
        setUser(null)
        setLoading(false)
        return
      }

      Promise.resolve().then(async () => {
        try {
          const profile = await loadProfile(
            client,
            session.user.id,
            session.user.email || ''
          )
          if (active) setUser(profile)
        } catch (error) {
          console.error('Could not load profile:', error)
        } finally {
          if (active) setLoading(false)
        }
      })
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      await store.login(email, password)
      setUser(store.currentUser())
      return
    }

    const { error } = await client.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    await refresh()
  }

  const signUp = async (name: string, email: string, password: string) => {
    const client = supabase
    if (!supabaseConfigured || !client) {
      throw new Error('Registration requires Supabase configuration.')
    }

    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })

    if (error) throw error
    return { needsVerify: !data.session }
  }

  const signOut = async () => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      store.logout()
      setUser(null)
      return
    }

    const { error } = await client.auth.signOut()
    if (error) throw error
    setUser(null)
  }

  const resetPassword = async (email: string) => {
    const client = supabase
    if (!supabaseConfigured || !client) {
      throw new Error('Password reset requires Supabase configuration.')
    }

    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) throw error
  }

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        configured: supabaseConfigured,
        signIn,
        signUp,
        signOut,
        resetPassword,
        refresh,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}