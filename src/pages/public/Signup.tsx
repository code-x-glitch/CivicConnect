import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Signup() {
  const { signUp, configured } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg(''); setLoading(true)
    try {
      if (password.length < 8) throw new Error('Password must be at least 8 characters.')
      const r = await signUp(name.trim(), email.trim(), password)
      setMsg(r.needsVerify ? 'Account created. Check your email to verify your account before signing in.' : 'Account created. You can now use the app.')
    } catch (e: any) { setErr(e.message || 'Could not create account.') }
    finally { setLoading(false) }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <p className="label">Create account</p>
        <h1 style={{fontSize:28, margin:'0 0 8px', lineHeight:1.3}}>Join your community</h1>
        <p className="muted" style={{marginTop:0}}>Create a CivicConnect account to report and track local issues.</p>
        {!configured && <div className="notice" style={{marginBottom:16}}>Demo mode: account is stored locally in this browser.</div>}
        {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
        {msg && <div className="notice good" style={{marginBottom:16}}>{msg}</div>}
        <form onSubmit={onSubmit}>
          <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" value={name} onChange={e=>setName(e.target.value)} required /></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div className="field"><label htmlFor="pw">Password</label><input id="pw" className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required /><div className="help">At least 8 characters.</div></div>
          <button className="btn" type="submit" disabled={loading} style={{width:'100%'}}>{loading?'Creating account...':'Create account'}</button>
        </form>
        <p className="small" style={{marginTop:16}}>Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}
