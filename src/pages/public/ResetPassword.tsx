import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, supabaseConfigured } from '../../lib/supabase'

export default function ResetPassword() {
  const nav = useNavigate()
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [sessionReady, setSessionReady] = useState(false)

  useEffect(() => {
    const client = supabase

    if (!supabaseConfigured || !client) {
      setChecking(false)
      setErr('Password reset is unavailable. Please check your Supabase configuration.')
      return
    }

    let active = true

    const prepareRecovery = async () => {
      try {
        const url = new URL(window.location.href)
        const search = url.searchParams
        const hash = new URLSearchParams(url.hash.startsWith('#') ? url.hash.slice(1) : url.hash)

        const errorDescription = search.get('error_description') || hash.get('error_description')
        if (errorDescription) {
          throw new Error(errorDescription)
        }

        const code = search.get('code')
        const tokenHash = search.get('token_hash')
        const type = search.get('type') || hash.get('type')
        const accessToken = search.get('access_token') || hash.get('access_token')
        const refreshToken = search.get('refresh_token') || hash.get('refresh_token')

        if (code) {
          const { error } = await client.auth.exchangeCodeForSession(code)
          if (error) throw error
        } else if (tokenHash && type === 'recovery') {
          const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
          if (error) throw error
        } else if (accessToken && refreshToken) {
          const { error } = await client.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          if (error) throw error
        }

        if (code || tokenHash || (accessToken && refreshToken)) {
          window.history.replaceState({}, document.title, window.location.pathname)
        }

        const { data, error } = await client.auth.getSession()
        if (error) throw error

        if (active) {
          setSessionReady(!!data.session)
          if (!data.session) {
            setErr('This password reset link is invalid or expired. Please request a new reset link.')
          }
        }
      } catch (error: any) {
        if (active) {
          setErr(error.message || 'Could not verify your reset link. Please request a new one.')
          setSessionReady(false)
        }
      } finally {
        if (active) setChecking(false)
      }
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if ((event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') && session && active) {
        setSessionReady(true)
        setErr('')
        setChecking(false)
      }
    })

    void prepareRecovery()

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setMsg('')
    setLoading(true)

    try {
      const client = supabase

      if (!supabaseConfigured || !client) {
        throw new Error('Password reset is unavailable.')
      }

      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters.')
      }

      const { data, error: sessionError } = await client.auth.getSession()
      if (sessionError) throw sessionError

      if (!data.session) {
        setSessionReady(false)
        throw new Error('Your reset session has expired. Please request a new password reset link.')
      }

      const { error } = await client.auth.updateUser({ password })
      if (error) throw error

      setMsg('Password updated successfully. Redirecting you to sign in...')
      setTimeout(() => nav('/login'), 1500)
    } catch (error: any) {
      setErr(error.message || 'Could not update password.')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <p className="label">Password recovery</p>
          <h1 style={{ fontSize: 28, margin: '0 0 8px' }}>
            Verifying your reset link
          </h1>
          <p>Please wait while we securely verify your link...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="label">Set new password</p>
        <h1 style={{ fontSize: 28, margin: '0 0 8px', lineHeight: 1.3 }}>
          Choose a new password
        </h1>

        {err && (
          <div className="notice bad" style={{ marginBottom: 16 }}>
            {err}
          </div>
        )}

        {msg && (
          <div className="notice good" style={{ marginBottom: 16 }}>
            {msg}
          </div>
        )}

        {sessionReady ? (
          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="pw">New password</label>
              <input
                id="pw"
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />
            </div>

            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        ) : (
          <button
            className="btn"
            type="button"
            onClick={() => nav('/forgot-password')}
            style={{ width: '100%' }}
          >
            Request a new reset link
          </button>
        )}
      </div>
    </div>
  )
}