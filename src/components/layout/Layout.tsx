import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Menu, Bell, LogOut, MapPin, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../contexts/DataContext'
import { BrandMark } from './Brand'
import { Magnetic } from '../ui/motion'

export function PublicLayout() {
  const { user, signOut } = useAuth()
  const { notifications } = useData()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const unread = notifications.filter(n => !n.is_read).length
  const links = (
    <>
      <NavLink to="/explore" onClick={() => setOpen(false)}>Explore</NavLink>
      <NavLink to="/map" onClick={() => setOpen(false)}>Community Map</NavLink>
      <NavLink to="/about" onClick={() => setOpen(false)}>How It Works</NavLink>
      {user && <NavLink to={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={() => setOpen(false)}>{user.role === 'admin' ? 'Admin' : 'Dashboard'}</NavLink>}
      {user && <NavLink to="/notifications" onClick={() => setOpen(false)}>Notifications{unread > 0 ? <span style={{ marginLeft: 6, color: 'var(--primary)' }}>({unread})</span> : null}</NavLink>}
    </>
  )
  return (
    <div className="shell">
      <div className="ambient" aria-hidden="true">
        <div className="orb a" />
        <div className="orb b" />
        <div className="orb c" />
      </div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="CivicConnect home"><BrandMark /></Link>
          <nav className="nav-links desktop" aria-label="Primary">{links}</nav>
          <div className="row">
            {user ? (
              <motion.button whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="btn secondary" onClick={async () => { await signOut(); nav('/') }}>Sign out</motion.button>
            ) : (
              <Link className="btn secondary" to="/login" style={{ height: 42, padding: '0 18px' }}>Sign in</Link>
            )}
            <Magnetic><Link className="btn" to="/report" style={{ height: 42, padding: '0 20px' }}>Report an Issue <ArrowRight size={16} /></Link></Magnetic>
            <motion.button whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="mobile-toggle btn secondary" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(v => !v)} style={{ padding: '0 12px', width: 44 }}>
              <span style={{ position: 'relative', width: 18, height: 18, display: 'inline-block' }}>
                <motion.span animate={{ opacity: open ? 0 : 1, rotate: open ? 90 : 0 }} style={{ position: 'absolute', inset: 0 }}><Menu size={18} /></motion.span>
                <motion.span animate={{ opacity: open ? 1 : 0, rotate: open ? 0 : -90 }} style={{ position: 'absolute', inset: 0, fontSize: 18, lineHeight: '18px', fontWeight: 600 }}>×</motion.span>
              </span>
            </motion.button>
          </div>
          <AnimatePresence>
            {open && <motion.nav className="nav-links mobile" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>{links}</motion.nav>}
          </AnimatePresence>
        </div>
      </header>
      <main style={{ position: 'relative', zIndex: 1 }}><Outlet /></main>
      <footer className="footer">
        <div className="footer-shell">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="brand" style={{ marginBottom: 4 }}><BrandMark /></div>
              <p>A community-powered platform for reporting local issues, tracking progress, and making neighbourhoods better together.</p>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <Link to="/explore">Explore Issues</Link>
              <Link to="/map">Community Map</Link>
              <Link to="/report">Report an Issue</Link>
              <Link to="/about">How It Works</Link>
            </div>
            <div className="footer-col">
              <h4>Account</h4>
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Create account</Link>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/notifications">Notifications</Link>
            </div>
            <div className="footer-col">
              <h4>Community</h4>
              <span style={{ display: 'block', color: 'var(--mute)', fontSize: 14, padding: '6px 0' }}>Built for citizens</span>
              <span style={{ display: 'block', color: 'var(--mute)', fontSize: 14, padding: '6px 0' }}>Driven by trust</span>
              <span style={{ display: 'block', color: 'var(--mute)', fontSize: 14, padding: '6px 0' }}>Made for impact</span>
            </div>
          </div>
          <div className="footer-meta">
            <span>© 2026 CivicConnect. Making communities better together.</span>
            <div className="footer-meta-links">
              <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
              <a href="#" onClick={(e) => e.preventDefault()}>Terms</a>
              <span className="row" style={{ gap: 6 }}><MapPin size={14} /> Built for communities</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

const citizenLinks = [
  ['Dashboard', '/dashboard'],
  ['Explore Issues', '/explore'],
  ['Report an Issue', '/report'],
  ['Community Map', '/map'],
  ['My Reports', '/my-reports'],
  ['Notifications', '/notifications'],
  ['Profile', '/profile'],
  ['Settings', '/settings'],
] as const
const adminLinks = [
  ['Overview', '/admin'],
  ['Complaints', '/admin/complaints'],
  ['Users', '/admin/users'],
  ['Analytics', '/admin/analytics'],
  ['Notifications', '/notifications'],
  ['Profile', '/profile'],
] as const

export function AppLayout({ mode }: { mode: 'citizen' | 'admin' }) {
  const { user, signOut } = useAuth()
  const { notifications } = useData()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const unread = notifications.filter(n => !n.is_read).length
  const links = mode === 'admin' ? adminLinks : citizenLinks
  return (
    <div className="shell">
      <div className="ambient" aria-hidden="true"><div className="orb a" /><div className="orb b" /></div>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand"><BrandMark /></Link>
          <div className="row">
            <Link to="/notifications" className="btn secondary" aria-label="Notifications" style={{ padding: '0 14px', position: 'relative', height: 42 }}>
              <Bell size={16} /> {unread > 0 && <span style={{ fontSize: 13, marginLeft: 4, color: 'var(--primary)', fontWeight: 700 }}>{unread}</span>}
            </Link>
            <span className="small" style={{ fontWeight: 600, color: 'var(--ink)' }}>{user?.full_name}</span>
            <motion.button whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="btn secondary" onClick={async () => { await signOut(); nav('/') }} style={{ height: 42 }}><LogOut size={15} /> Logout</motion.button>
            <motion.button whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }} className="mobile-toggle btn secondary" aria-label="Menu" onClick={() => setOpen(v => !v)} style={{ padding: '0 12px', width: 44, height: 42 }}>
              <span style={{ position: 'relative', width: 18, height: 18, display: 'inline-block' }}>
                <motion.span animate={{ opacity: open ? 0 : 1, rotate: open ? 90 : 0 }} style={{ position: 'absolute', inset: 0 }}><Menu size={18} /></motion.span>
                <motion.span animate={{ opacity: open ? 1 : 0, rotate: open ? 0 : -90 }} style={{ position: 'absolute', inset: 0, fontSize: 18, lineHeight: '18px', fontWeight: 600 }}>×</motion.span>
              </span>
            </motion.button>
          </div>
        </div>
      </header>
      <div className="app-layout">
        <aside className="sidebar" style={{ display: open ? 'block' : undefined }}>
          <div className="side-group">{mode === 'admin' ? 'Administration' : 'Workspace'}</div>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} end={to === '/admin' || to === '/dashboard'} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}>
              <span>{label}</span>
              {label === 'Notifications' && unread > 0 && <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 700, color: 'var(--primary)', background: 'rgba(22,133,248,0.1)', padding: '2px 8px', borderRadius: 999 }}>{unread}</span>}
            </NavLink>
          ))}
          <div className="side-group" style={{ marginTop: 16 }}>Signed in</div>
          <div className="small" style={{ padding: '8px 14px', lineHeight: 1.8 }}>
            <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{user?.full_name}</div>
            <div>{user?.email}</div>
            <div style={{ textTransform: 'capitalize' }}>{user?.role} account</div>
          </div>
        </aside>
        <div className="content"><Outlet /></div>
      </div>
    </div>
  )
}
