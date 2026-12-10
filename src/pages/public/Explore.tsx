import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { shortDate } from '../../utils/format'
import { Spotlight, Magnetic } from '../../components/ui/motion'

const categories = ['All','Roads','Garbage','Water','Drainage','Streetlight','Footpath','Other']
const statuses = ['All','Submitted','Under Review','In Progress','Resolved','Rejected']

export default function Explore() {
  const { complaints, toggleVote } = useData()
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [status, setStatus] = useState('All')
  const [sort, setSort] = useState<'new'|'votes'>('new')
  const [view, setView] = useState<'list'|'grid'>('list')
  const [err, setErr] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const items = useMemo(() => {
    let list = complaints.filter(c=>c.is_public)
    if (q.trim()) { const s=q.toLowerCase(); list = list.filter(c=>c.title.toLowerCase().includes(s) || c.description.toLowerCase().includes(s) || c.address.toLowerCase().includes(s)) }
    if (cat !== 'All') list = list.filter(c=>c.category===cat)
    if (status !== 'All') list = list.filter(c=>c.status===status)
    list = [...list].sort((a,b)=> sort==='votes' ? (b.vote_count||0)-(a.vote_count||0) : b.created_at.localeCompare(a.created_at))
    return list
  }, [complaints,q,cat,status,sort])

  const onVote = async (id: string) => {
    setErr('')
    try { await toggleVote(id) } catch (e:any) { setErr(e.message || 'Could not vote') }
  }

  return (
    <div className="page section" style={{borderBottom:0}}>
      <div className="page-head">
        <h1>Explore issues</h1>
        <p>See what neighbours have reported, support important issues, and track community progress.</p>
      </div>
      {err && <div className="notice bad" style={{marginBottom:16}}>{err}</div>}
      <div className="panel" style={{marginBottom:24}}>
        <div className="grid-4">
          <div className="field" style={{margin:0}}>
            <label htmlFor="q">Search</label>
            <input id="q" className="input" placeholder="Search title, description, address" value={q} onChange={e=>setQ(e.target.value)} />
          </div>
          <div className="field" style={{margin:0}}>
            <label htmlFor="cat">Category</label>
            <select id="cat" className="select" value={cat} onChange={e=>setCat(e.target.value)}>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
          </div>
          <div className="field" style={{margin:0}}>
            <label htmlFor="st">Status</label>
            <select id="st" className="select" value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(s=><option key={s} value={s}>{s}</option>)}</select>
          </div>
          <div className="field" style={{margin:0}}>
            <label htmlFor="sort">Sort</label>
            <select id="sort" className="select" value={sort} onChange={e=>setSort(e.target.value as any)}>
              <option value="new">Newest</option>
              <option value="votes">Most upvoted</option>
            </select>
          </div>
        </div>
        <div className="row" style={{marginTop:16, position:'relative'}}>
          {['list','grid'].map(v => (
            <button key={v} className="btn ghost" onClick={()=>setView(v as any)} style={{position:'relative', color: view===v?'var(--ink)':'var(--mute)'}}>
              {view===v && <motion.span layoutId="viewtab" style={{position:'absolute', left:0,right:0,bottom:0,height:2,background:'var(--ash)'}} transition={{type:'spring', stiffness:500, damping:35}} />}
              <span style={{position:'relative'}}>{v[0].toUpperCase()+v.slice(1)}</span>
            </button>
          ))}
          <span className="small" style={{marginLeft:'auto'}}>{items.length} issue(s)</span>
        </div>
      </div>

      {items.length===0 && <div className="notice">No issues match your filters.</div>}

      <LayoutGroup>
      {view==='list' ? (
        <motion.div className="stack" layout>
          <AnimatePresence>
          {items.map(c => (
            <motion.div layout key={c.id} initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-8}} transition={{type:'spring', stiffness:420, damping:32}}>
              <Spotlight className="panel" style={{padding:0}}>
              <div className="between" style={{padding:24}}>
                <div style={{maxWidth:720}}>
                  <div className="small">{c.reference_number} · {c.category} · {shortDate(c.created_at)}</div>
                  <button onClick={()=>setOpenId(openId===c.id?null:c.id)} style={{all:'unset', cursor:'pointer', display:'block', width:'100%'}} aria-expanded={openId===c.id}>
                    <div style={{fontWeight:700, margin:'6px 0', fontSize:20, color:'var(--ink)', letterSpacing:'-0.01em'}}>{c.title}</div>
                    <div className="small" style={{color:'var(--primary)', fontWeight:600}}>{openId===c.id?'Hide details':'Quick preview'}</div>
                  </button>
                  <AnimatePresence initial={false}>
                    {openId===c.id && (
                      <motion.div initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} style={{overflow:'hidden'}}>
                        <div className="muted" style={{fontSize:14}}>{c.description}</div>
                        <div className="small" style={{marginTop:8}}>{c.address} · <Link to={`/complaints/${c.id}`}>Open full details</Link></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {openId!==c.id && <div className="muted" style={{fontSize:14}}>{c.description.slice(0,120)}{c.description.length>120?'…':''}</div>}
                </div>
                <div style={{minWidth:180, textAlign:'right'}}>
                  <StatusPill status={c.status} />
                  <div style={{marginTop:12}}>
                    <Magnetic><motion.button whileTap={{scale:0.94}} transition={{type:'spring', stiffness:500, damping:25}} className="btn secondary" onClick={()=>onVote(c.id)} aria-label="Upvote" style={{minWidth:110}}>{c.user_voted?'Upvoted':'Upvote'} · {c.vote_count||0}</motion.button></Magnetic>
                  </div>
                  {!user && <div className="small" style={{marginTop:6}}>Sign in to upvote</div>}
                </div>
              </div>
              </Spotlight>
            </motion.div>
          ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div className="grid-3" layout>
          <AnimatePresence>
          {items.map(c => {
            const img = c.images?.find(i=>i.image_type==='evidence')?.image_url
            return (
              <motion.div layout key={c.id} initial={{opacity:0, scale:0.98}} animate={{opacity:1, scale:1}} exit={{opacity:0}} transition={{type:'spring', stiffness:420, damping:32}}>
              <Spotlight className="panel" style={{padding:0, overflow:'hidden'}}>
                {img ? <img src={img} alt="Issue evidence" className="thumb" /> : <div className="thumb" style={{display:'flex',alignItems:'center',justifyContent:'center',color:'var(--mute)',fontSize:14}}>[ no photo ]</div>}
                <div style={{padding:16}}>
                  <div className="small">{c.category} · {shortDate(c.created_at)}</div>
                  <Link to={`/complaints/${c.id}`} style={{textDecoration:'none', color:'inherit'}}><div style={{fontWeight:500, margin:'6px 0'}}>{c.title}</div></Link>
                  <div className="small">{c.address}</div>
                  <div className="between" style={{marginTop:12, alignItems:'center'}}>
                    <StatusPill status={c.status} />
                    <motion.button whileTap={{scale:0.94}} transition={{type:'spring', stiffness:500, damping:25}} className="btn secondary" onClick={()=>onVote(c.id)} style={{padding:'0 14px', height:40}}>{c.user_voted?'Upvoted':'Upvote'} · {c.vote_count||0}</motion.button>
                  </div>
                </div>
              </Spotlight>
              </motion.div>
            )
          })}
          </AnimatePresence>
        </motion.div>
      )}
      </LayoutGroup>
    </div>
  )
}
