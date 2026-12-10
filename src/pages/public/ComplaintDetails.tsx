import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { fmtDate } from '../../utils/format'
import { IssuesMap } from '../../components/maps/IssuesMap'
import type { ComplaintUpdate } from '../../types'

export default function ComplaintDetails() {
  const { id } = useParams()
  const { complaints, toggleVote, listUpdates } = useData()
  const { user } = useAuth()
  const c = complaints.find(x=>x.id===id)
  const [updates, setUpdates] = useState<ComplaintUpdate[]>([])
  const [err, setErr] = useState('')
  useEffect(() => { if (id) listUpdates(id).then(setUpdates).catch(()=>{}) }, [id, complaints, listUpdates])

  if (!c) return <div className="page section"><p className="label">Issue not found</p><p className="muted">This complaint does not exist or is not available.</p><Link to="/explore" className="btn secondary">Back to explore</Link></div>

  const evidence = c.images?.filter(i=>i.image_type==='evidence') || []
  const resolution = c.images?.filter(i=>i.image_type==='resolution') || []
  const canVote = !!user

  const onVote = async () => { setErr(''); try { await toggleVote(c.id) } catch(e:any){ setErr(e.message) } }

  return (
    <div className="page section" style={{borderBottom:0}}>
      <div className="page-head">
        <div className="small">{c.reference_number} · {c.category}</div>
        <h1 style={{fontSize:28, marginTop:8}}>{c.title}</h1>
        <p>{c.address}</p>
      </div>
      {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
      <div className="grid-2" style={{alignItems:'start'}}>
        <div className="stack">
          <div className="panel">
            <div className="between" style={{marginBottom:16}}>
              <StatusPill status={c.status} />
              <button className="btn secondary" onClick={onVote} disabled={!canVote}>{c.user_voted ? 'Remove upvote' : 'Upvote'} · {c.vote_count||0}</button>
            </div>
            {!canVote && <div className="small" style={{marginBottom:12}}>Sign in to upvote this issue.</div>}
            <p className="label">Description</p>
            <p style={{margin:0, color:'var(--body)'}}>{c.description}</p>
          </div>

          <div className="panel">
            <p className="label">Details</p>
            <div className="list-row"><strong>Reference:</strong> {c.reference_number}</div>
            <div className="list-row"><strong>Category:</strong> {c.category}</div>
            <div className="list-row"><strong>Reported:</strong> {fmtDate(c.created_at)}</div>
            <div className="list-row"><strong>Last updated:</strong> {fmtDate(c.updated_at)}</div>
            <div className="list-row"><strong>Resolved:</strong> {c.resolved_at ? fmtDate(c.resolved_at) : '—'}</div>
            <div className="list-row"><strong>Reporter:</strong> {c.reporter_name || 'Resident'}</div>
          </div>

          <div className="panel">
            <p className="label">Evidence photos</p>
            {evidence.length ? <div className="photo-grid">{evidence.map(img=><img key={img.id} src={img.image_url} alt="Evidence" className="photo" />)}</div> : <p className="muted" style={{margin:0}}>No evidence photos.</p>}
          </div>

          <div className="panel">
            <p className="label">Resolution photos</p>
            {resolution.length ? <div className="photo-grid">{resolution.map(img=><img key={img.id} src={img.image_url} alt="Resolution" className="photo" />)}</div> : <p className="muted" style={{margin:0}}>No resolution photos yet.</p>}
          </div>
        </div>

        <div className="stack">
          <div className="panel">
            <p className="label">Location</p>
            <p className="muted" style={{marginTop:0}}>{c.address}</p>
            <IssuesMap complaints={[c]} height={300} />
            <div className="small" style={{marginTop:8}}>Lat {c.latitude.toFixed(5)}, Lng {c.longitude.toFixed(5)}</div>
          </div>
          <div className="panel">
            <p className="label">Status history</p>
            {updates.length===0 && <p className="muted" style={{margin:0}}>No updates yet.</p>}
            <div className="stack" style={{gap:12}}>
              {updates.map(u => (
                <div key={u.id} style={{padding:'12px 0', borderBottom:'1px solid var(--line)'}}>
                  <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:6}}>
                    <StatusPill status={u.new_status} />
                    <span className="small">{u.old_status ? `${u.old_status} → ${u.new_status}` : 'Submitted'}</span>
                  </div>
                  <div style={{fontSize:14, color:'var(--body)', margin:'4px 0'}}>{u.remarks}</div>
                  <div className="small">{fmtDate(u.created_at)} · {u.updater_name || 'System'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
