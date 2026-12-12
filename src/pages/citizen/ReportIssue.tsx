import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { useData } from '../../contexts/DataContext'
import { LocationPicker } from '../../components/maps/IssuesMap'
import type { Category } from '../../types'
import { slide } from '../../components/ui/motion'

const categories: Category[] = ['Roads','Garbage','Water','Drainage','Streetlight','Footpath','Other']

export default function ReportIssue() {
  const { createComplaint } = useData()
  const nav = useNavigate()
  const [step, setStep] = useState(1)
  const [dir, setDir] = useState(1)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<Category>('Roads')
  const [address, setAddress] = useState('')
  const [coords, setCoords] = useState({ lat: 20.5937, lng: 78.9629 })
  const [locationSelected, setLocationSelected] = useState(false)
  const [photos, setPhotos] = useState<{id:string; file:File; src:string}[]>([])
  const [isPublic, setIsPublic] = useState(true)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)
  const [doneRef, setDoneRef] = useState('')
  const [undoPhoto, setUndoPhoto] = useState<{item:{id:string; file:File; src:string}; index:number} | null>(null)
  const go = (n:number) => { setDir(n > step ? 1 : -1); setStep(n) }
  const handleLocationChange = (location: { lat: number; lng: number }) => {
  setCoords(location)
  setLocationSelected(true)
  }

  const onFiles = (list: FileList | null) => {
    const arr = Array.from(list || []).filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024).slice(0, 5)
    setPhotos(arr.map(f => ({ id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2)}`, file:f, src: URL.createObjectURL(f) })))
    if ((list?.length || 0) > arr.length) setErr('Some files were skipped (images only, max 5 files, 5MB each).')
    else setErr('')
  }
  const removePhoto = (id:string) => {
    setPhotos(prev => { const i = prev.findIndex(p=>p.id===id); if(i<0) return prev; setUndoPhoto({item: prev[i], index:i}); return prev.filter(p=>p.id!==id) })
  }
  const undoRemove = () => {
    if (!undoPhoto) return
    setPhotos(prev => { const next=[...prev]; next.splice(Math.min(undoPhoto.index, next.length), 0, undoPhoto.item); return next })
    setUndoPhoto(null)
  }

  const next1 = () => {
    if (!title.trim() || !description.trim()) { setErr('Title and description are required.'); return }
    setErr(''); go(2)
  }
  const next2 = () => {
    if (!address.trim()) { setErr('Please enter an address or landmark.'); return }
    setErr(''); go(3)
  }

  const submit = async () => {
    if (!locationSelected) {
  setErr('Please allow location access or select the problem location on the map.')
  return
  }
    setErr(''); setSaving(true)
    try {
      const c = await createComplaint({ title, description, category, address, latitude: coords.lat, longitude: coords.lng, is_public: isPublic, files: photos.map(p=>p.file) })
      setDoneRef((c as any).reference_number || c.id)
      go(4)
    } catch (e: any) { setErr(e.message || 'Could not submit complaint.') }
    finally { setSaving(false) }
  }

  return (
    <div>
      <div className="page-head">
        <h1>Report an issue</h1>
        <p>Share the details, pin the location, and submit. You’ll get a reference number and status updates.</p>
      </div>

      <div className="row" style={{marginBottom:20, gap:10}}>
        {['Issue info','Location & evidence','Review'].map((label, i) => {
          const active = step===i+1; const done = step>i+1;
          return (
            <div key={label} style={{display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:999, background: active?'var(--primary-soft)':'var(--surface-status)', border:`1px solid ${active?'var(--border-subtle)':'var(--line)'}`, color: active?'var(--primary)':'var(--mute)', fontWeight:700, fontSize:13}}>
              <span style={{width:22,height:22,borderRadius:999,display:'inline-flex',alignItems:'center',justifyContent:'center',background: done||active?'var(--primary)':'var(--line)', color: done||active?'var(--on-primary)':'var(--mute)', fontSize:12}}>{done?'✓':i+1}</span>
              {label}
            </div>
          )
        })}
      </div>
      {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}

      <div style={{overflow:'hidden'}}>
      <AnimatePresence mode="wait" custom={dir}>
      {step===1 && (
        <motion.div key="s1" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{type:'spring', stiffness:380, damping:32}} className="panel">
          <p className="label">Step 1 — Issue information</p>
          <div className="field"><label htmlFor="title">Issue title *</label><input id="title" className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Large pothole near Riverside School" maxLength={120} /></div>
          <div className="field"><label htmlFor="cat">Category *</label><select id="cat" className="select" value={category} onChange={e=>setCategory(e.target.value as Category)}>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
          <div className="field"><label htmlFor="desc">Description *</label><textarea id="desc" className="textarea" value={description} onChange={e=>setDescription(e.target.value)} placeholder="What happened? How serious is it? Any helpful details." maxLength={1200} /></div>
          <div className="row"><button className="btn" onClick={next1}>Continue</button></div>
        </motion.div>
      )}

      {step===2 && (
        <motion.div key="s2" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{type:'spring', stiffness:380, damping:32}} className="panel">
          <p className="label">Step 2 — Location and evidence</p>
          <div className="field"><label>Pin location on map *</label>
            <LocationPicker value={coords} onChange={handleLocationChange} />
            <div className="help">Click the map to place the marker. Lat {coords.lat.toFixed(5)}, Lng {coords.lng.toFixed(5)}</div>
          </div>
          <div className="field"><label htmlFor="addr">Address / landmark *</label><input id="addr" className="input" value={address} onChange={e=>setAddress(e.target.value)} placeholder="Street, area, landmark" /></div>
          <div className="field"><label htmlFor="photos">Photos (optional, up to 5)</label><input id="photos" className="input" type="file" accept="image/*" multiple onChange={e=>onFiles(e.target.files)} />
            <div className="help">Images only, max 5MB each. Drag thumbnails to reorder.</div>
          </div>
          {photos.length>0 && (
            <Reorder.Group axis="x" values={photos} onReorder={setPhotos} className="photo-grid" style={{marginBottom:8, listStyle:'none', padding:0}}>
              {photos.map((p)=>(
                <Reorder.Item key={p.id} value={p} style={{cursor:'grab', position:'relative'}} whileDrag={{scale:1.04, zIndex:2}} transition={{type:'spring', stiffness:500, damping:35}}>
                  <img src={p.src} alt="Preview" className="photo" />
                  <button type="button" className="btn secondary" onClick={()=>removePhoto(p.id)} aria-label="Remove photo" style={{position:'absolute', top:8, right:8, padding:'0 10px', height:32, minWidth:32}}>×</button>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          )}
          <AnimatePresence>
          {undoPhoto && (
            <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} className="notice" style={{marginBottom:16, display:'flex', justifyContent:'space-between', gap:12, alignItems:'center'}}>
              <span>Photo removed.</span>
              <button type="button" className="btn secondary" onClick={undoRemove} style={{padding:'2px 10px'}}>Undo</button>
            </motion.div>
          )}
          </AnimatePresence>
          <div className="row">
            <button className="btn secondary" onClick={()=>go(1)}>Back</button>
            <button className="btn" onClick={next2}>Continue</button>
          </div>
        </motion.div>
      )}

      {step===3 && (
        <motion.div key="s3" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{type:'spring', stiffness:380, damping:32}} className="panel">
          <p className="label">Step 3 — Review and submit</p>
          <div className="list-row"><strong>Title:</strong> {title}</div>
          <div className="list-row"><strong>Category:</strong> {category}</div>
          <div className="list-row"><strong>Description:</strong> {description}</div>
          <div className="list-row"><strong>Address:</strong> {address}</div>
          <div className="list-row"><strong>Coordinates:</strong> {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</div>
          <div className="list-row"><strong>Photos:</strong> {photos.length} attached</div>
          <div className="field" style={{marginTop:16}}>
            <label style={{display:'flex', gap:8, alignItems:'center'}}>
              <input type="checkbox" checked={isPublic} onChange={e=>setIsPublic(e.target.checked)} />
              Make this report public on the community map/feed
            </label>
          </div>
          {photos.length>0 && <div className="photo-grid" style={{margin:'12px 0 16px'}}>{photos.map((p)=><img key={p.id} src={p.src} alt="Preview" className="photo" />)}</div>}
          <div className="row">
            <button className="btn secondary" onClick={()=>go(2)}>Back</button>
            <button className="btn" onClick={submit} disabled={saving}>{saving?'Submitting...':'Submit report'}</button>
          </div>
        </motion.div>
      )}

      {step===4 && (
        <motion.div key="s4" custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{type:'spring', stiffness:380, damping:32}} className="panel">
          <p className="label">Report submitted</p>
          <div className="notice good" style={{marginBottom:16}}>Your complaint was submitted successfully.</div>
          <div className="list-row"><strong>Reference number:</strong> {doneRef}</div>
          <p className="muted">You can track status updates and resolution photos in My Reports.</p>
          <div className="row">
            <button className="btn" onClick={()=>nav('/my-reports')}>Go to My Reports</button>
            <button className="btn secondary" onClick={()=>{ setDir(-1); setStep(1); setTitle(''); setDescription(''); setAddress(''); setPhotos([]); setUndoPhoto(null); setDoneRef('') }}>Report another issue</button>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
      </div>
    </div>
  )
}
