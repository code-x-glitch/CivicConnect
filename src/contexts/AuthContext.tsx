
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
import { applyTheme, readTheme } from '../lib/theme'

const SUSPENDED_MESSAGE =
  'Your CivicConnect account has been suspended. Please contact an administrator.'

function applyThemeForUser(userId?: string | null) {
  applyTheme(readTheme(userId))
}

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

  const loadProfile = async (
    client: NonNullable<typeof supabase>,
    id: string,
    email = ''
  ): Promise<Profile> => {
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error

    if (!data) {
      throw new Error('Your account profile could not be found. Please contact support.')
    }

    return {
      ...data,
      email,
      account_status: data.account_status || 'active',
    } as Profile
  }

  const refresh = async () => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      const localUser = store.currentUser()
      setUser(localUser)
      applyThemeForUser(localUser?.id)
      setLoading(false)
      return
    }

    const { data, error } = await client.auth.getSession()
    if (error) throw error

    if (!data.session?.user) {
      setUser(null)
      applyThemeForUser(null)
      setLoading(false)
      return
    }

    const profile = await loadProfile(
      client,
      data.session.user.id,
      data.session.user.email || ''
    )

    if (profile.account_status === 'suspended') {
      await client.auth.signOut()
      setUser(null)
      applyThemeForUser(null)
      setLoading(false)
      throw new Error(SUSPENDED_MESSAGE)
    }

    setUser(profile)
    applyThemeForUser(profile.id)
    setLoading(false)
  }

  useEffect(() => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      const localUser = store.currentUser()
      setUser(localUser)
      applyThemeForUser(localUser?.id)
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

          if (profile.account_status === 'suspended') {
            await client.auth.signOut()
            if (active) { setUser(null); applyThemeForUser(null) }
          } else if (active) {
            setUser(profile)
            applyThemeForUser(profile.id)
          }
        } else if (active) {
          setUser(null)
          applyThemeForUser(null)
        }
      } catch (error) {
        console.error('Could not load user session:', error)
        if (active) { setUser(null); applyThemeForUser(null) }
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
        applyThemeForUser(null)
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

          if (profile.account_status === 'suspended') {
            await client.auth.signOut()
            if (active) { setUser(null); applyThemeForUser(null) }
          } else if (active) {
            setUser(profile)
            applyThemeForUser(profile.id)
          }
        } catch (error) {
          console.error('Could not load profile:', error)
          if (active) { setUser(null); applyThemeForUser(null) }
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
      const localUser = store.currentUser()
      setUser(localUser)
      applyThemeForUser(localUser?.id)
      return
    }

    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    if (!data.user) {
      throw new Error('Sign-in failed. Please try again.')
    }

    const profile = await loadProfile(
      client,
      data.user.id,
      data.user.email || ''
    )

    if (profile.account_status === 'suspended') {
      await client.auth.signOut()
      setUser(null)
      applyThemeForUser(null)
      throw new Error(SUSPENDED_MESSAGE)
    }

    setUser(profile)
    applyThemeForUser(profile.id)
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
      applyThemeForUser(null)
      return
    }

    const { error } = await client.auth.signOut()
    if (error) throw error
    setUser(null)
    applyThemeForUser(null)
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
