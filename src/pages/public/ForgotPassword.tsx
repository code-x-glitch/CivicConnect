import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg(''); setLoading(true)
    try { await resetPassword(email); setMsg('If an account exists for this email, a password reset link has been sent.') }
    catch (e:any) { setErr(e.message || 'Could not send reset email.') }
    finally { setLoading(false) }
  }
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="label">Reset password</p>
        <h1 style={{fontSize:28, margin:'0 0 8px', lineHeight:1.3}}>Forgot your password?</h1>
        <p className="muted" style={{marginTop:0}}>Enter your email and we'll send a reset link.</p>
        {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
        {msg && <div className="notice good" style={{marginBottom:16}}>{msg}</div>}
        <form onSubmit={onSubmit}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <button className="btn" type="submit" disabled={loading} style={{width:'100%'}}>{loading?'Sending...':'Send reset link'}</button>
        </form>
        <p className="small" style={{marginTop:16}}><Link to="/login">Back to sign in</Link></p>
      </div>
    </div>
  )
}
