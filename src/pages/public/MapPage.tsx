import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { IssuesMap } from '../../components/maps/IssuesMap'
import { StatusPill } from '../../components/layout/StatusPill'

export default function MapPage() {
  const { complaints } = useData()
  const [cat, setCat] = useState('All')
  const [status, setStatus] = useState('All')
  const items = useMemo(()=>complaints.filter(c=>c.is_public).filter(c=>cat==='All'||c.category===cat).filter(c=>status==='All'||c.status===status), [complaints,cat,status])
  return (
    <div className="page section" style={{borderBottom:0}}>
      <div className="page-head">
        <p className="label">Community map</p>
        <h1>See what's happening around you.</h1>
        <p>Explore reported problems across your neighbourhood. Filter by category and status, then open an issue for details.</p>
      </div>
      <div className="panel" style={{marginBottom:20}}>
        <div className="grid-3">
          <div className="field" style={{margin:0}}><label>Category</label><select className="select" value={cat} onChange={e=>setCat(e.target.value)}>{['All','Roads','Garbage','Water','Drainage','Streetlight','Footpath','Other'].map(v=><option key={v}>{v}</option>)}</select></div>
          <div className="field" style={{margin:0}}><label>Status</label><select className="select" value={status} onChange={e=>setStatus(e.target.value)}>{['All','Submitted','Under Review','In Progress','Resolved','Rejected'].map(v=><option key={v}>{v}</option>)}</select></div>
          <div className="field" style={{margin:0}}><label>Visible issues</label><div className="input" style={{display:'flex',alignItems:'center', fontWeight:700, fontSize:18}}>{items.length}</div></div>
        </div>
        <div className="map-legend" style={{marginTop:16}}>
          <span className="legend-item"><span className="dot submitted" /> Submitted</span>
          <span className="legend-item"><span className="dot review" /> Review</span>
          <span className="legend-item"><span className="dot progress" /> In Progress</span>
          <span className="legend-item"><span className="dot resolved" /> Resolved</span>
          <span className="legend-item"><span className="dot rejected" /> Rejected</span>
        </div>
      </div>
      <div className="panel" style={{padding:12}}><IssuesMap complaints={items} height={480} /></div>
      <div style={{marginTop:28}}>
        <p className="label">Issues on map</p>
        <div className="stack">
          {items.map(c=>(
            <div key={c.id} className="panel" style={{padding:'16px 20px'}}>
              <div className="between" style={{alignItems:'center'}}>
                <div><Link to={`/complaints/${c.id}`} style={{textDecoration:'none', fontWeight:700, color:'var(--ink)'}}>{c.title}</Link><div className="small" style={{marginTop:4}}>{c.address}</div></div>
                <StatusPill status={c.status} />
              </div>
            </div>
          ))}
          {items.length===0 && <div className="notice">No issues for the selected filters.</div>}
        </div>
      </div>
    </div>
  )
}
