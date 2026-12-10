import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { fmtDate } from '../../utils/format'
import { IssuesMap } from '../../components/maps/IssuesMap'
import type { ComplaintStatus, ComplaintUpdate } from '../../types'

const statuses: ComplaintStatus[] = ['Submitted','Under Review','In Progress','Resolved','Rejected']

export default function AdminComplaint() {
  const { id } = useParams()
  const { complaints, departments, adminUpdateComplaint, listUpdates } = useData()
  const c = complaints.find(x=>x.id===id)
  const [status, setStatus] = useState<ComplaintStatus>('Submitted')
  const [dept, setDept] = useState('')
  const [remarks, setRemarks] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [updates, setUpdates] = useState<ComplaintUpdate[]>([])

  useEffect(()=>{ if(c){ setStatus(c.status); setDept(c.assigned_department_id||'') } }, [c?.id, c?.status, c?.assigned_department_id])
  useEffect(()=>{ if(id) listUpdates(id).then(setUpdates).catch(()=>{}) }, [id, complaints, listUpdates])

  if (!c) return <div><p className="label">Complaint not found</p></div>
  const evidence = c.images?.filter(i=>i.image_type==='evidence') || []
  const resolution = c.images?.filter(i=>i.image_type==='resolution') || []

  const save = async () => {
    setErr(''); setMsg(''); setSaving(true)
    try {
      await adminUpdateComplaint(c.id, { status, assigned_department_id: dept || null, remarks, resolutionFiles: files })
      setRemarks(''); setFiles([]); setMsg('Complaint updated. Citizen notified when status/remarks changed.')
    } catch (e:any) { setErr(e.message || 'Update failed') }
    finally { setSaving(false) }
  }

  return (
    <div>
      <div className="page-head">
        <div className="small">{c.reference_number} · {c.category}</div>
        <h1 style={{fontSize:28, marginTop:8}}>{c.title}</h1>
        <p>{c.address}</p>
      </div>
      {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
      {msg && <div className="notice good" style={{marginBottom:16}}>{msg}</div>}
      <div className="grid-2" style={{alignItems:'start'}}>
        <div className="stack">
          <div className="panel">
            <div className="between" style={{marginBottom:12}}><p className="label" style={{margin:0}}>Complaint</p><StatusPill status={c.status} /></div>
            <div className="list-row"><strong>Reporter:</strong> {c.reporter_name}</div>
            <div className="list-row"><strong>Submitted:</strong> {fmtDate(c.created_at)}</div>
            <div className="list-row"><strong>Updated:</strong> {fmtDate(c.updated_at)}</div>
            <div className="list-row"><strong>Description:</strong> {c.description}</div>
          </div>
          <div className="panel">
            <p className="label">Evidence photos</p>
            {evidence.length ? <div className="photo-grid">{evidence.map(i=><img key={i.id} src={i.image_url} alt="Evidence" className="photo" />)}</div> : <p className="muted" style={{margin:0}}>No evidence photos.</p>}
          </div>
          <div className="panel">
            <p className="label">Resolution photos</p>
            {resolution.length ? <div className="photo-grid">{resolution.map(i=><img key={i.id} src={i.image_url} alt="Resolution" className="photo" />)}</div> : <p className="muted" style={{margin:0}}>No resolution photos.</p>}
          </div>
          <div className="panel">
            <p className="label">Status history</p>
            {updates.map(u => (
              <div key={u.id} style={{padding:'10px 0', borderBottom:'1px solid var(--hairline)'}}>
                <div style={{fontWeight:500}}>{u.old_status ? `${u.old_status} → ${u.new_status}` : u.new_status}</div>
                <div className="small">{u.remarks}</div>
                <div className="small">{fmtDate(u.created_at)} · {u.updater_name}</div>
              </div>
            ))}
            {updates.length===0 && <p className="muted" style={{margin:0}}>No updates.</p>}
          </div>
        </div>
        <div className="stack">
          <div className="panel">
            <p className="label">Admin actions</p>
            <div className="field"><label>Status</label><select className="select" value={status} onChange={e=>setStatus(e.target.value as ComplaintStatus)}>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
            <div className="field"><label>Assign department</label><select className="select" value={dept} onChange={e=>setDept(e.target.value)}><option value="">Unassigned</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="field"><label>Remarks / progress update</label><textarea className="textarea" value={remarks} onChange={e=>setRemarks(e.target.value)} placeholder="Add a note for the citizen/admin record" /></div>
            <div className="field"><label>Upload resolution photos</label><input className="input" type="file" accept="image/*" multiple onChange={e=>setFiles(Array.from(e.target.files||[]).slice(0,5))} /></div>
            <button className="btn" onClick={save} disabled={saving}>{saving?'Saving...':'Save update'}</button>
          </div>
          <div className="panel">
            <p className="label">Location</p>
            <p className="muted" style={{marginTop:0}}>{c.address}</p>
            <IssuesMap complaints={[c]} height={280} />
          </div>
        </div>
      </div>
    </div>
  )
}
