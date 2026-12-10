import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'

export default function SettingsPage() {
  const { resetPassword, user } = useAuth()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [theme, setTheme] = useState<'light'|'dark'>(() => (localStorage.getItem('cc_theme') as 'light'|'dark') || 'light')
  const [emailNotifs, setEmailNotifs] = useState(localStorage.getItem('cc_email_notifs') !== 'off')

  const onTheme = (v: 'light'|'dark') => { setTheme(v); localStorage.setItem('cc_theme', v); document.documentElement.dataset.theme = v }
  const onNotifs = (v: boolean) => { setEmailNotifs(v); localStorage.setItem('cc_email_notifs', v ? 'on':'off') }

  const sendReset = async () => {
    setErr(''); setMsg('')
    try { await resetPassword(user?.email || ''); setMsg('Password reset email requested (if supported by current auth mode).') }
    catch (e:any) { setErr(e.message || 'Could not request reset.') }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Settings</h1>
        <p>Account preferences and security.</p>
      </div>
      <div className="stack" style={{maxWidth:720}}>
        {err && <div className="notice bad">{err}</div>}
        {msg && <div className="notice good">{msg}</div>}
        <div className="panel">
          <p className="label">Appearance</p>
          <div className="row">
            <label className="row"><input type="radio" name="theme" checked={theme==='light'} onChange={()=>onTheme('light')} /> Light</label>
            <label className="row"><input type="radio" name="theme" checked={theme==='dark'} onChange={()=>onTheme('dark')} /> Dark</label>
          </div>
          <p className="help" style={{marginBottom:0}}>Theme preference is saved on this device. (Dark theme uses the same system tokens with inverted surfaces where applied.)</p>
        </div>
        <div className="panel">
          <p className="label">Notifications</p>
          <label className="row"><input type="checkbox" checked={emailNotifs} onChange={e=>onNotifs(e.target.checked)} /> Email notifications for report updates</label>
          <p className="help" style={{marginBottom:0}}>In-app notifications are always available. Email delivery depends on Supabase configuration.</p>
        </div>
        <div className="panel">
          <p className="label">Security</p>
          <p className="muted">Need to change your password?</p>
          <button className="btn secondary" onClick={sendReset}>Send password reset email</button>
        </div>
      </div>
    </div>
  )
}
