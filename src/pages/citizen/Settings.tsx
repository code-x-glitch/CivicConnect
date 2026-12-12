import { useEffect, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { readTheme, setThemeFor, type Theme } from '../../lib/theme'

export default function SettingsPage() {
  const { resetPassword, user } = useAuth()
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [theme, setTheme] = useState<Theme>(() => readTheme(user?.id))
  const [emailNotifs, setEmailNotifs] = useState(localStorage.getItem('cc_email_notifs') !== 'off')

  useEffect(() => { setTheme(readTheme(user?.id)) }, [user?.id])

  const onTheme = (v: Theme) => { setTheme(v); setThemeFor(user?.id, v) }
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
          <p className="help" style={{marginBottom:0}}>Theme preference is saved for this account on this device. New accounts start in Light mode.</p>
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
