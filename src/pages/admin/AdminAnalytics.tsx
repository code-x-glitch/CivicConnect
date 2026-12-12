import { useMemo, useState } from 'react'
import { useData } from '../../contexts/DataContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts'
import { useThemeValue } from '../../lib/theme'

export default function AdminAnalytics() {
  const { complaints } = useData()
  const [range, setRange] = useState('all')
  const [now] = useState(() => Date.now())
  const theme = useThemeValue()
  const dark = theme === 'dark'
  const COLORS = dark ? ['#93C5FD','#B0BED0','#60A5FA','#34D399','#FBBF24','#FB7185','#8495AC'] : ['#201d1d','#646262','#007aff','#30d158','#ff9f0a','#ff3b30','#9a9898']
  const grid = dark ? '#2A3A52' : '#e5e5e5'
  const axis = dark ? '#B0BED0' : '#66758A'
  const tipStyle = { background: dark ? '#17243A' : '#FFFFFF', border: `1px solid ${dark ? 'rgba(174,202,235,0.16)' : '#e5e5e5'}`, color: dark ? '#F1F5FB' : '#1D2939', borderRadius: 8 }

  const filtered = useMemo(()=>{
    if (range==='all') return complaints
    const days = Number(range)
    const cut = now - days*86400000
    return complaints.filter(c=>new Date(c.created_at).getTime() >= cut)
  }, [complaints, range, now])

  const byCategory = useMemo(()=>{
    const cats = ['Roads','Garbage','Water','Drainage','Streetlight','Footpath','Other']
    return cats.map(c=>({ name:c, count: filtered.filter(x=>x.category===c).length }))
  }, [filtered])
  const byStatus = useMemo(()=>{
    const s = ['Submitted','Under Review','In Progress','Resolved','Rejected']
    return s.map(n=>({ name:n, value: filtered.filter(x=>x.status===n).length }))
  }, [filtered])
  const byMonth = useMemo(()=>{
    const map = new Map<string, number>()
    filtered.forEach(c=>{ const d=new Date(c.created_at); const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; map.set(k,(map.get(k)||0)+1) })
    return Array.from(map.entries()).sort((a,b)=>a[0].localeCompare(b[0])).map(([month,count])=>({ month, count }))
  }, [filtered])
  const resolvedVs = useMemo(()=>{
    const resolved = filtered.filter(c=>c.status==='Resolved').length
    const unresolved = filtered.length - resolved
    return [{ name:'Resolved', value: resolved }, { name:'Unresolved', value: unresolved }]
  }, [filtered])
  const avgHours = useMemo(()=>{
    const r = filtered.filter(c=>c.status==='Resolved')
    if (!r.length) return 0
    return Math.round(r.reduce((a,c)=>a+((new Date(c.resolved_at||c.updated_at).getTime()-new Date(c.created_at).getTime())/3600000),0)/r.length)
  }, [filtered])

  return (
    <div>
      <div className="page-head between">
        <div>
          <h1>Analytics</h1>
          <p>Real metrics calculated from complaint records.</p>
        </div>
        <div className="field" style={{margin:0, minWidth:180}}>
          <label>Date range</label>
          <select className="select" value={range} onChange={e=>setRange(e.target.value)}>
            <option value="all">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      <div className="grid-4" style={{marginBottom:24}}>
        <div className="panel"><div className="small">Reports in range</div><div style={{fontSize:28,fontWeight:700,marginTop:8}}>{filtered.length}</div></div>
        <div className="panel"><div className="small">Resolved</div><div style={{fontSize:28,fontWeight:700,marginTop:8}}>{filtered.filter(c=>c.status==='Resolved').length}</div></div>
        <div className="panel"><div className="small">Unresolved</div><div style={{fontSize:28,fontWeight:700,marginTop:8}}>{filtered.filter(c=>c.status!=='Resolved').length}</div></div>
        <div className="panel"><div className="small">Avg resolution (hrs)</div><div style={{fontSize:28,fontWeight:700,marginTop:8}}>{avgHours}</div></div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <p className="label">Complaints by category</p>
          <div style={{width:'100%', height:280}}>
            <ResponsiveContainer><BarChart data={byCategory}><CartesianGrid stroke={grid} /><XAxis dataKey="name" tick={{fontSize:11, fill: axis}} interval={0} angle={-20} textAnchor="end" height={50}/><YAxis allowDecimals={false} tick={{fill: axis}} /><Tooltip contentStyle={tipStyle} /><Bar dataKey="count" fill={dark ? '#60A5FA' : '#201d1d'} /></BarChart></ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <p className="label">Complaints by status</p>
          <div style={{width:'100%', height:280}}>
            <ResponsiveContainer><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" outerRadius={90} label>{byStatus.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}</Pie><Tooltip contentStyle={tipStyle} /><Legend wrapperStyle={{color: axis}} /></PieChart></ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <p className="label">Monthly submissions</p>
          <div style={{width:'100%', height:280}}>
            <ResponsiveContainer><LineChart data={byMonth}><CartesianGrid stroke={grid} /><XAxis dataKey="month" tick={{fontSize:12, fill: axis}} /><YAxis allowDecimals={false} tick={{fill: axis}} /><Tooltip contentStyle={tipStyle} /><Line type="monotone" dataKey="count" stroke={dark ? '#60A5FA' : '#201d1d'} strokeWidth={2} /></LineChart></ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <p className="label">Resolved vs unresolved</p>
          <div style={{width:'100%', height:280}}>
            <ResponsiveContainer><PieChart><Pie data={resolvedVs} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} label>{resolvedVs.map((_,i)=><Cell key={i} fill={i===0? (dark?'#34D399':'#30d158') : (dark?'#8495AC':'#646262')} />)}</Pie><Tooltip contentStyle={tipStyle} /><Legend wrapperStyle={{color: axis}} /></PieChart></ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
