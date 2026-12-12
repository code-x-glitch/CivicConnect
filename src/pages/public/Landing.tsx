import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Camera, MapPin, CheckCircle2, ArrowRight, TrendingUp, Users, Clock, ThumbsUp, Shield, Eye, BarChart3 } from 'lucide-react'
import { useData } from '../../contexts/DataContext'
import { StatusPill } from '../../components/layout/StatusPill'
import { shortDate } from '../../utils/format'
import { CountUp, Magnetic } from '../../components/ui/motion'
import { IssuesMap } from '../../components/maps/IssuesMap'

const fade = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] } } }
const stagger = { show: { transition: { staggerChildren: 0.1 } } }

export default function Landing() {
  const { complaints } = useData()
  const publicC = complaints.filter(c => c.is_public)
  const resolved = publicC.filter(c => c.status === 'Resolved').length
  const inProgress = publicC.filter(c => c.status === 'In Progress' || c.status === 'Under Review').length
  const total = publicC.length
  const votes = Math.max(0, publicC.reduce((a, c) => a + (c.vote_count || 0), 0))
  const recent = publicC.slice(0, 3)

  return (
    <div>
      {/* HERO */}
      <section className="page hero">
        <div className="hero-grid">
          <motion.div className="hero-copy" initial="hidden" animate="show" variants={stagger}>
            <motion.div variants={fade} className="eyebrow"><span className="eyebrow-dot" />Making communities better</motion.div>
            <motion.h1 variants={fade}>
              Your Community.<br />
              <span className="accent">Your Voice.</span><br />
              Your Impact.
            </motion.h1>
            <motion.p variants={fade}>
              See a problem in your neighbourhood? Report it, connect with your community, and help make the places around you better.
            </motion.p>
            <motion.div variants={fade} className="hero-actions">
              <Magnetic><Link to="/report" className="btn">Report an Issue <ArrowRight size={16} /></Link></Magnetic>
              <Magnetic><Link to="/explore" className="btn secondary">Explore Community</Link></Magnetic>
            </motion.div>
            <motion.div variants={fade} className="hero-trust">
              <Shield size={16} />
              <span>Built for citizens. Driven by communities.</span>
            </motion.div>
          </motion.div>

          <motion.div className="hero-visual" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}>
            <div className="hero-photo-wrap">
              <img src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80" alt="A bright, welcoming city neighbourhood" />
            </div>

            <motion.div className="float-card fc-report" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
              <div className="fc-label">New community report</div>
              <div className="fc-title">Pothole near Riverside School</div>
              <div className="fc-sub"><span className="dot review" /> Under Review · Ward 12</div>
            </motion.div>

            <motion.div className="float-card fc-impact" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }}>
              <div className="fc-label">Community impact</div>
              <div className="fc-title" style={{ fontSize: 28, fontWeight: 800, color: 'var(--primary)' }}><CountUp value={resolved} /> <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--mute)' }}>resolved</span></div>
              <div className="fc-sub">issues fixed this season</div>
            </motion.div>

            <motion.div className="float-card fc-map" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }}>
              <div className="mini-map">
                <svg viewBox="0 0 180 110" xmlns="http://www.w3.org/2000/svg">
                  <defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--crystal)"/><stop offset="100%" stopColor="var(--bg-alt)"/></linearGradient></defs>
                  <rect width="180" height="110" fill="url(#mg)"/>
                  <path d="M0 70 L40 65 L70 75 L110 55 L150 60 L180 50" fill="none" stroke="var(--mini-map-road)" strokeWidth="5"/>
                  <path d="M60 0 L55 40 L70 75 L80 110" fill="none" stroke="var(--mini-map-road)" strokeWidth="4"/>
                  <path d="M120 0 L115 35 L110 55 L100 110" fill="none" stroke="var(--mini-map-road)" strokeWidth="4"/>
                  <path d="M0 35 L55 40 L115 35 L180 30" fill="none" stroke="var(--mini-map-road)" strokeWidth="4"/>
                  <rect x="10" y="12" width="28" height="18" rx="3" fill="var(--mini-map-bldg)"/>
                  <rect x="75" y="15" width="24" height="14" rx="3" fill="var(--mini-map-bldg)"/>
                  <rect x="130" y="65" width="30" height="20" rx="3" fill="var(--mini-map-bldg)"/>
                  <rect x="15" y="82" width="35" height="18" rx="3" fill="var(--mini-map-bldg)"/>
                </svg>
                <span className="map-pin blue" style={{ left: '35%', top: '42%' }} />
                <span className="map-pin amber" style={{ left: '62%', top: '35%' }} />
                <span className="map-pin green" style={{ left: '72%', top: '62%' }} />
                <span className="map-pin red" style={{ left: '25%', top: '68%' }} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="page section">
        <div className="section-head center">
          <p className="label">How it works</p>
          <h2>Report. Locate. Resolve.</h2>
          <p>Three simple steps to make a real difference in your neighbourhood.</p>
        </div>
        <motion.div className="grid-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}>
          {[
            { icon: <Camera size={24} />, step: 'STEP 1', title: 'Report an Issue', desc: 'Capture a local problem and share the details with your community. Add photos and a clear description in minutes.' },
            { icon: <MapPin size={24} />, step: 'STEP 2', title: 'Locate the Problem', desc: 'Pinpoint the exact location using our interactive community map so the right team knows where to go.' },
            { icon: <CheckCircle2 size={24} />, step: 'STEP 3', title: 'Track the Progress', desc: 'Follow status updates, see admin remarks, and get notified when the issue is resolved.' },
          ].map((f) => (
            <motion.div key={f.step} className="feature-card" variants={fade}>
              <div className="icon-box">{f.icon}</div>
              <span className="step-num">{f.step}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* STATS */}
      <section className="page section">
        <div className="section-head">
          <p className="label">Community impact</p>
          <h2>Real change, measured together.</h2>
          <p>Live numbers from the CivicConnect community.</p>
        </div>
        <motion.div className="grid-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} variants={stagger}>
          {[
            { icon: <BarChart3 size={20} />, color: 'blue', num: total, cap: 'Total reports' },
            { icon: <CheckCircle2 size={20} />, color: 'green', num: resolved, cap: 'Issues resolved' },
            { icon: <Clock size={20} />, color: 'amber', num: inProgress, cap: 'In progress' },
            { icon: <ThumbsUp size={20} />, color: 'lav', num: votes, cap: 'Community upvotes' },
          ].map((s) => (
            <motion.div key={s.cap} className="stat-card" variants={fade}>
              <div className={`stat-icon ${s.color}`}>{s.icon}</div>
              <div className="num"><CountUp value={s.num} /></div>
              <div className="cap">{s.cap}</div>
            </motion.div>
          ))}
        </motion.div>
        <p className="small" style={{ marginTop: 18 }}>All statistics are calculated from live community data.</p>
      </section>

      {/* RECENT ISSUES */}
      <section className="page section">
        <div className="between" style={{ alignItems: 'end', marginBottom: 32 }}>
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="label">Community activity</p>
            <h2>Making a difference, together.</h2>
            <p>See the latest issues reported by people in your community.</p>
          </div>
          <Link to="/explore" className="btn secondary">View All Issues <ArrowRight size={16} /></Link>
        </div>
        <motion.div className="grid-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} variants={stagger}>
          {recent.map(c => {
            const img = c.images?.find(i => i.image_type === 'evidence')?.image_url
            return (
              <motion.div key={c.id} className="issue-card" variants={fade}>
                {img ? (
                  <img src={img} alt="Issue evidence" className="issue-card-media" />
                ) : (
                  <div className="issue-card-media placeholder">
                    <div style={{ textAlign: 'center' }}><MapPin size={28} style={{ marginBottom: 8, opacity: 0.5 }} /><div>No photo yet</div></div>
                  </div>
                )}
                <div className="issue-card-body">
                  <div className="issue-card-top">
                    <span className="cat-pill">{c.category}</span>
                    <StatusPill status={c.status} />
                  </div>
                  <h3><Link to={`/complaints/${c.id}`}>{c.title}</Link></h3>
                  <div className="issue-meta"><MapPin size={14} /> {c.address}</div>
                  <div className="issue-meta"><Clock size={14} /> {shortDate(c.created_at)}</div>
                  <div className="issue-card-footer">
                    <span className="small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ThumbsUp size={14} /> {c.vote_count || 0} upvotes</span>
                    <Link to={`/complaints/${c.id}`} style={{ fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>View details <ArrowRight size={14} /></Link>
                  </div>
                </div>
              </motion.div>
            )
          })}
          {recent.length === 0 && <div className="notice">No public reports yet. Be the first to report an issue.</div>}
        </motion.div>
      </section>

      {/* MAP PREVIEW */}
      <section className="page section">
        <div className="grid-2" style={{ alignItems: 'center', gap: 40 }}>
          <div>
            <p className="label">Community map</p>
            <h2 style={{ fontSize: 'clamp(30px,4vw,44px)', lineHeight: 1.15, margin: '0 0 16px', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--heading)' }}>See what's happening around you.</h2>
            <p style={{ color: 'var(--body)', fontSize: 18, lineHeight: 1.75, margin: '0 0 24px', maxWidth: 520 }}>Explore reported problems across your neighbourhood and discover where your community needs attention.</p>
            <div className="map-legend" style={{ marginBottom: 24 }}>
              <span className="legend-item"><span className="dot submitted" /> Submitted</span>
              <span className="legend-item"><span className="dot review" /> Review</span>
              <span className="legend-item"><span className="dot progress" /> In Progress</span>
              <span className="legend-item"><span className="dot resolved" /> Resolved</span>
            </div>
            <Link to="/map" className="btn">Explore Community Map <ArrowRight size={16} /></Link>
          </div>
          <div className="panel" style={{ padding: 12 }}>
            <IssuesMap complaints={publicC.slice(0, 30)} height={380} />
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="page section" style={{ paddingBottom: 100 }}>
        <div className="section-head center">
          <p className="label">Why CivicConnect</p>
          <h2>Built for trust. Designed for action.</h2>
          <p>Everything you need to report issues and see real community progress.</p>
        </div>
        <motion.div className="grid-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} variants={stagger}>
          {[
            { icon: <Camera size={22} />, title: 'Simple Reporting', desc: 'Submit an issue with photos and a map pin in minutes.' },
            { icon: <Eye size={22} />, title: 'Community Visibility', desc: 'See what neighbours report and support what matters most.' },
            { icon: <TrendingUp size={22} />, title: 'Transparent Tracking', desc: 'Follow every status update from submission to resolution.' },
            { icon: <Users size={22} />, title: 'Real Impact', desc: 'Turn everyday reports into measurable community improvements.' },
          ].map((f, i) => (
            <motion.div key={f.title} className="feature-card" variants={fade}>
              <div className={`icon-box ${['','green','amber','lavender'][i]}`}>{f.icon}</div>
              <h3 style={{ fontSize: 20 }}>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  )
}
