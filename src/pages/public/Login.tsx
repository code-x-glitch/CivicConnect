import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const { signIn, configured } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setLoading(true)
    try { await signIn(email, password); nav('/dashboard') }
    catch (e: any) { setErr(e.message || 'Could not sign in.') }
    finally { setLoading(false) }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="label">Sign in</p>
        <h1 style={{fontSize:28, margin:'0 0 8px', lineHeight:1.3}}>Welcome back</h1>
        <p className="muted" style={{marginTop:0}}>Sign in to report issues and track your reports.</p>
        {!configured && (
          <div className="notice" style={{marginBottom:16}}>
            Demo mode (Supabase not configured). Use <strong>asha@example.com</strong> / any password, or <strong>admin@civicconnect.local</strong> / any password.
          </div>
        )}
        {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
        <form onSubmit={onSubmit}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div className="field"><label htmlFor="pw">Password</label><input id="pw" className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></div>
          <button className="btn" type="submit" disabled={loading} style={{width:'100%'}}>{loading?'Signing in...':'Sign in'}</button>
        </form>
        <div className="between" style={{marginTop:16}}>
          <Link to="/forgot-password" className="small">Forgot password?</Link>
          <Link to="/signup" className="small">Create account</Link>
        </div>
      </div>
    </div>
  )
}
