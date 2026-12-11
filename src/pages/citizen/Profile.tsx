
import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { store } from '../../services/store'
import { supabase, supabaseConfigured } from '../../lib/supabase'

export default function ProfilePage() {
  const { user, refresh } = useAuth()
  const [name, setName] = useState(user?.full_name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return

    setErr('')
    setMsg('')
    setSaving(true)

    try {
      const profileData = {
        full_name: name.trim(),
        phone: phone.trim(),
      }

      if (!supabaseConfigured || !supabase) {
        store.updateProfile(user.id, profileData)
      } else {
        const { error } = await supabase
          .from('profiles')
          .update(profileData)
          .eq('id', user.id)

        if (error) throw error
      }

      await refresh()
      setMsg('Profile updated.')
    } catch (e: any) {
      setErr(e.message || 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Profile</h1>
        <p>Manage your personal information.</p>
      </div>

      <div className="panel" style={{ maxWidth: 720 }}>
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

        <form onSubmit={save}>
          <div className="field">
            <label>Full name</label>
            <input
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Email</label>
            <input
              className="input"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div className="field">
            <label>Phone (optional)</label>
            <input
              className="input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Role</label>
            <input
              className="input"
              value={user?.role || ''}
              disabled
            />
            <div className="help">
              Roles are managed by administrators.
            </div>
          </div>

          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
