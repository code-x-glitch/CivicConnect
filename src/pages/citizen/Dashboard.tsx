import { Link, useNavigate } from 'react-router-dom'
import { FilePlus2 } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { shortDate } from '../../utils/format'
import { CountUp, Spotlight, ExpandBtn } from '../../components/ui/motion'

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const { complaints, notifications } = useData()
  const mine = complaints.filter(c=>c.user_id===user?.id)
  const pending = mine.filter(c=>c.status==='Submitted' || c.status==='Under Review').length
  const progress = mine.filter(c=>c.status==='In Progress').length
  const resolved = mine.filter(c=>c.status==='Resolved').length
  const recent = mine.slice(0,4)
  const nearby = complaints.filter(c=>c.is_public && c.user_id!==user?.id).slice(0,4)
  const unread = notifications.filter(n=>!n.is_read).slice(0,3)

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.full_name?.split(' ')[0] || 'citizen'}. Here’s what’s happening with your reports and community.</p>
      </div>

      <div className="grid-4" style={{marginBottom:24}}>
        {[['Total reports', mine.length],['Pending', pending],['In progress', progress],['Resolved', resolved]].map(([label,val])=>(
          <Spotlight key={String(label)} className="stat-card"><div className="cap">{label as string}</div><div className="num"><CountUp value={val as number} /></div></Spotlight>
        ))}
      </div>

      <div className="grid-2" style={{alignItems:'start'}}>
        <div className="panel">
          <div className="between" style={{marginBottom:12}}>
            <p className="label" style={{margin:0}}>My recent reports</p>
            <ExpandBtn icon={<FilePlus2 size={16}/>} label="Report an issue" className="btn" onClick={()=>nav('/report')} />
          </div>
          {recent.length===0 ? <div className="notice">You haven't reported an issue yet. <Link to="/report">Report one now</Link>.</div> : (
            <div className="stack" style={{gap:0}}>
              {recent.map(c=>(
                <div key={c.id} style={{padding:'14px 0', borderBottom:'1px solid var(--line)'}} className="between">
                  <div>
                    <div className="small">{c.reference_number} · {shortDate(c.created_at)}</div>
                    <Link to={`/complaints/${c.id}`} style={{textDecoration:'none', color:'var(--ink)'}}><div style={{fontWeight:700, marginTop:4}}>{c.title}</div></Link>
                  </div>
                  <StatusPill status={c.status} />
                </div>
              ))}
            </div>
          )}
          <div style={{marginTop:12}}><Link to="/my-reports" className="small">View all my reports</Link></div>
        </div>

        <div className="stack">
          <div className="panel">
            <p className="label">Notifications</p>
            {unread.length===0 ? <p className="muted" style={{margin:0}}>No unread notifications.</p> : unread.map(n=>(
              <div key={n.id} style={{padding:'10px 0', borderBottom:'1px solid var(--hairline)'}}>
                <div style={{fontWeight:500}}>{n.title}</div>
                <div className="small">{n.message}</div>
              </div>
            ))}
            <div style={{marginTop:12}}><Link to="/notifications" className="small">Open notifications</Link></div>
          </div>

          <div className="panel">
            <p className="label">Nearby/community issues</p>
            {nearby.map(c=>(
              <div key={c.id} className="between" style={{padding:'12px 0', borderBottom:'1px solid var(--line)'}}>
                <div>
                  <Link to={`/complaints/${c.id}`} style={{textDecoration:'none', color:'var(--ink)'}}><div style={{fontWeight:700}}>{c.title}</div></Link>
                  <div className="small" style={{marginTop:4}}>{c.address}</div>
                </div>
                <StatusPill status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
