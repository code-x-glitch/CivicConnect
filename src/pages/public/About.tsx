import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="page section" style={{borderBottom:0}}>
      <div className="page-head">
        <h1>How CivicConnect works</h1>
        <p>A simple civic reporting flow designed for real people and real neighbourhood issues.</p>
      </div>
      <div className="stack">
        <div className="panel">
          <p className="label">[1] Report</p>
          <p className="muted" style={{margin:0}}>Citizens submit an issue with a title, description, category, photos, and a map location. Each report gets a unique reference number.</p>
        </div>
        <div className="panel">
          <p className="label">[2] Locate</p>
          <p className="muted" style={{margin:0}}>The map pin captures coordinates so teams can find the exact location. Public issues appear on the community map for transparency.</p>
        </div>
        <div className="panel">
          <p className="label">[3] Track</p>
          <p className="muted" style={{margin:0}}>Admins review and update status. Citizens receive notifications and can see remarks, history, and resolution photos.</p>
        </div>
        <div className="panel">
          <p className="label">Trust and safety</p>
          <div className="list-row"><strong>[+] Role-based access</strong>  Citizens and admins see only what they should.</div>
          <div className="list-row"><strong>[+] Secure by default</strong>  Supabase Auth, Row Level Security, and private storage rules (when configured).</div>
          <div className="list-row"><strong>[+] Transparent updates</strong>  Every status change is recorded in complaint history.</div>
        </div>
        <div className="row">
          <Link to="/report" className="btn">Report an issue</Link>
          <Link to="/explore" className="btn secondary">Explore issues</Link>
        </div>
      </div>
    </div>
  )
}
