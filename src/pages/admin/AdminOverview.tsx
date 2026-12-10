import { Link } from 'react-router-dom'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { shortDate } from '../../utils/format'
import { CountUp } from '../../components/ui/motion'

export default function AdminOverview() {
  const { complaints } = useData()
  const total = complaints.length
  const submitted = complaints.filter(c=>c.status==='Submitted').length
  const review = complaints.filter(c=>c.status==='Under Review').length
  const progress = complaints.filter(c=>c.status==='In Progress').length
  const resolved = complaints.filter(c=>c.status==='Resolved').length
  const rejected = complaints.filter(c=>c.status==='Rejected').length
  const recent = [...complaints].sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,6)
  return (
    <div>
      <div className="page-head">
        <h1>Admin overview</h1>
        <p>Monitor complaints, resolution progress, and community activity.</p>
      </div>
      <div className="grid-3" style={{marginBottom:24}}>
        {[['Total reports',total],['Submitted',submitted],['Under review',review],['In progress',progress],['Resolved',resolved],['Rejected',rejected]].map(([label,val])=>(
          <div key={String(label)} className="stat-card"><div className="cap">{label as string}</div><div className="num"><CountUp value={val as number} /></div></div>
        ))}
      </div>
      <div className="panel">
        <div className="between" style={{marginBottom:12}}>
          <p className="label" style={{margin:0}}>Recent submissions</p>
          <Link to="/admin/complaints" className="small">Manage complaints</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ref</th><th>Title</th><th>Category</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {recent.map(c=>(
                <tr key={c.id}>
                  <td><Link to={`/admin/complaints/${c.id}`}>{c.reference_number}</Link></td>
                  <td>{c.title}</td><td>{c.category}</td><td><StatusPill status={c.status} /></td><td>{shortDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
