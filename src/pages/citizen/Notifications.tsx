import { Link } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { fmtDate } from '../../utils/format'

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead } = useData()
  const unread = notifications.filter(n=>!n.is_read).length
  return (
    <div>
      <div className="page-head between">
        <div>
          <h1>Notifications</h1>
          <p>Updates about your reports and community activity.</p>
        </div>
        <button className="btn secondary" onClick={()=>markAllRead()} disabled={unread===0}>Mark all as read</button>
      </div>
      {notifications.length===0 ? <div className="notice">No notifications yet.</div> : (
        <div className="stack">
          {notifications.map(n=>(
            <div key={n.id} className="panel" style={{background: n.is_read ? 'var(--canvas)' : 'var(--soft)'}}>
              <div className="between">
                <div>
                  <div style={{fontWeight:500}}>{!n.is_read ? '[*] ' : ''}{n.title}</div>
                  <div className="muted" style={{fontSize:14, margin:'4px 0'}}>{n.message}</div>
                  <div className="small">{fmtDate(n.created_at)}</div>
                  {n.complaint_id && <div style={{marginTop:8}}><Link className="small" to={`/complaints/${n.complaint_id}`}>Open complaint</Link></div>}
                </div>
                {!n.is_read && <button className="btn secondary" onClick={()=>markRead(n.id)}>Mark read</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
