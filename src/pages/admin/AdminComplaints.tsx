import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { shortDate } from '../../utils/format'

export default function AdminComplaints() {
  const { complaints } = useData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('All')
  const [cat, setCat] = useState('All')
  const items = useMemo(()=>complaints.filter(c=>status==='All'||c.status===status).filter(c=>cat==='All'||c.category===cat).filter(c=>{
    const s=q.toLowerCase().trim(); return !s || c.title.toLowerCase().includes(s) || c.reference_number.toLowerCase().includes(s) || (c.reporter_name||'').toLowerCase().includes(s)
  }), [complaints,q,status,cat])
  return (
    <div>
      <div className="page-head">
        <h1>Complaint management</h1>
        <p>Review, assign, and update reported issues.</p>
      </div>
      <div className="panel" style={{marginBottom:16}}>
        <div className="grid-3">
          <div className="field" style={{margin:0}}><label>Search</label><input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="Ref, title, reporter" /></div>
          <div className="field" style={{margin:0}}><label>Status</label><select className="select" value={status} onChange={e=>setStatus(e.target.value)}>{['All','Submitted','Under Review','In Progress','Resolved','Rejected'].map(v=><option key={v}>{v}</option>)}</select></div>
          <div className="field" style={{margin:0}}><label>Category</label><select className="select" value={cat} onChange={e=>setCat(e.target.value)}>{['All','Roads','Garbage','Water','Drainage','Streetlight','Footpath','Other'].map(v=><option key={v}>{v}</option>)}</select></div>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Ref</th><th>Title</th><th>Reporter</th><th>Category</th><th>Status</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {items.map(c=>(
              <tr key={c.id}>
                <td>{c.reference_number}</td>
                <td>{c.title}<div className="small">{c.address}</div></td>
                <td>{c.reporter_name}</td>
                <td>{c.category}</td>
                <td><StatusPill status={c.status} /></td>
                <td>{shortDate(c.created_at)}</td>
                <td><Link to={`/admin/complaints/${c.id}`}>Open</Link></td>
              </tr>
            ))}
            {items.length===0 && <tr><td colSpan={7} className="muted">No complaints match filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
