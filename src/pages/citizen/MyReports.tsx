import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { fmtDate, shortDate } from '../../utils/format'

export default function MyReports() {
  const { user } = useAuth()
  const { complaints } = useData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const mine = useMemo(()=>complaints.filter(c=>c.user_id===user?.id)
    .filter(c=>status==='All'||c.status===status)
    .filter(c=>{ const s=q.toLowerCase().trim(); return !s || c.title.toLowerCase().includes(s) || c.reference_number.toLowerCase().includes(s) })
    .sort((a,b)=>b.created_at.localeCompare(a.created_at)), [complaints,user?.id,q,status])

  return (
    <div>
      <div className="page-head">
        <h1>My reports</h1>
        <p>Track the progress of issues you reported.</p>
      </div>
      <div className="panel" style={{marginBottom:16}}>
        <div className="grid-2">
          <div className="field" style={{margin:0}}><label>Search</label><input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="Title or reference number" /></div>
          <div className="field" style={{margin:0}}><label>Status</label><select className="select" value={status} onChange={e=>setStatus(e.target.value)}>{['All','Submitted','Under Review','In Progress','Resolved','Rejected'].map(s=><option key={s}>{s}</option>)}</select></div>
        </div>
      </div>
      {mine.length===0 ? <div className="notice">No reports found. <Link to="/report">Report an issue</Link>.</div> : (
        <div className="stack">
          {mine.map(c=>(
            <div key={c.id} className="panel">
              <div className="between">
                <div>
                  <div className="small">{c.reference_number} · {c.category}</div>
                  <Link to={`/complaints/${c.id}`} style={{textDecoration:'none'}}><div style={{fontWeight:500, margin:'4px 0'}}>{c.title}</div></Link>
                  <div className="small">Submitted {shortDate(c.created_at)} · Last updated {fmtDate(c.updated_at)}</div>
                </div>
                <StatusPill status={c.status} />
              </div>
              <div style={{marginTop:14, display:'flex', gap:8, flexWrap:'wrap', alignItems:'center'}}>
                {[ 'Submitted','Under Review','In Progress','Resolved' ].map((s,i)=>{
                  const order=['Submitted','Under Review','In Progress','Resolved']
                  const cur = order.indexOf(c.status === 'Rejected' ? 'Submitted' : c.status)
                  const done = i <= cur
                  return <span key={s} style={{fontSize:12, fontWeight:700, padding:'6px 10px', borderRadius:999, background: done?'var(--primary-soft)':'var(--surface-panel-soft)', color: done?'var(--primary)':'var(--mute)', border:`1px solid ${done?'var(--border-subtle)':'var(--line)'}`}}>{s}</span>
                })}
                {c.status==='Rejected' && <span style={{fontSize:12, fontWeight:700, padding:'6px 10px', borderRadius:999, background:'rgba(251,113,133,0.10)', color:'var(--danger)', border:'1px solid rgba(251,113,133,0.18)'}}>Rejected</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
