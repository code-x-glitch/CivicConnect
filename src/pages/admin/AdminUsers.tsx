import { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { shortDate } from '../../utils/format'

export default function AdminUsers() {
  const { profiles, complaints, setUserStatus } = useData()
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const list = profiles.filter(p => { const s=q.toLowerCase(); return !s || p.full_name.toLowerCase().includes(s) || p.email.toLowerCase().includes(s) })

  const toggle = async (id: string, status: 'active'|'suspended') => {
    setErr(''); setMsg('')
    try { await setUserStatus(id, status); setMsg('User status updated.') } catch(e:any){ setErr(e.message) }
  }

  return (
    <div>
      <div className="page-head">
        <h1>User management</h1>
        <p>View registered users and manage account access. Roles are assigned securely (not from this UI).</p>
      </div>
      {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
      {msg && <div className="notice good" style={{marginBottom:16}}>{msg}</div>}
      <div className="panel" style={{marginBottom:16}}>
        <div className="field" style={{margin:0, maxWidth:420}}><label>Search users</label><input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="Name or email" /></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Reports</th><th>Joined</th><th>Action</th></tr></thead>
          <tbody>
            {list.map(p => {
              const count = complaints.filter(c=>c.user_id===p.id).length
              const isSelf = p.id === user?.id
              return (
                <tr key={p.id}>
                  <td>{p.full_name}{isSelf?' (you)':''}</td>
                  <td>{p.email}</td>
                  <td>{p.role}</td>
                  <td>{p.account_status}</td>
                  <td>{count}</td>
                  <td>{shortDate(p.created_at)}</td>
                  <td>
                    {p.role !== 'admin' && !isSelf ? (
                      p.account_status === 'active'
                        ? <button className="btn secondary" onClick={()=>toggle(p.id,'suspended')}>Suspend</button>
                        : <button className="btn secondary" onClick={()=>toggle(p.id,'active')}>Reactivate</button>
                    ) : <span className="small">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="help" style={{marginTop:12}}>Admin role assignment must be done via secure server-side SQL/Supabase dashboard, not from the client.</p>
    </div>
  )
}
