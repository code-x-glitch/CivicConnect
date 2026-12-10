import type { Category, Complaint, ComplaintImage, ComplaintInput, ComplaintStatus, ComplaintUpdate, Department, Notification, Profile } from '../types'
import { refNo, uid } from '../utils/format'
import { seedComplaints, seedDepartments, seedImages, seedNotifications, seedProfiles, seedUpdates, seedVotes } from '../utils/seed'

const KEY = 'civicconnect_v1'
type DB = {
  profiles: Profile[]
  complaints: Complaint[]
  images: ComplaintImage[]
  updates: ComplaintUpdate[]
  departments: Department[]
  notifications: Notification[]
  votes: { complaint_id: string; user_id: string }[]
  sessionUserId: string | null
}
const load = (): DB => {
  const raw = localStorage.getItem(KEY)
  if (raw) try { return JSON.parse(raw) as DB } catch { /* reset */ }
  const db: DB = { profiles: seedProfiles, complaints: seedComplaints, images: seedImages, updates: seedUpdates, departments: seedDepartments, notifications: seedNotifications, votes: seedVotes, sessionUserId: null }
  localStorage.setItem(KEY, JSON.stringify(db))
  return db
}
const save = (db: DB) => localStorage.setItem(KEY, JSON.stringify(db))
const now = () => new Date().toISOString()

const attach = (db: DB, userId?: string | null) => {
  const users = Object.fromEntries(db.profiles.map(p => [p.id, p]))
  return db.complaints.map(c => {
    const images = db.images.filter(i => i.complaint_id === c.id)
    const vote_count = db.votes.filter(v => v.complaint_id === c.id).length
    const user_voted = userId ? db.votes.some(v => v.complaint_id === c.id && v.user_id === userId) : false
    return { ...c, reporter_name: users[c.user_id]?.full_name || 'Resident', vote_count, user_voted, images }
  })
}

export const store = {
  getDB: load,
  reset() { localStorage.removeItem(KEY); return load() },
  currentUser() { const db = load(); return db.profiles.find(p => p.id === db.sessionUserId) || null },
  login(email: string, _password: string) {
    const db = load()
    const p = db.profiles.find(x => x.email.toLowerCase() === email.toLowerCase())
    if (!p) throw new Error('No account found for this email. Use a demo account or sign up.')
    if (p.account_status !== 'active') throw new Error('This account is suspended.')
    db.sessionUserId = p.id; save(db); return p
  },
  logout() { const db = load(); db.sessionUserId = null; save(db) },
  signup(data: { full_name: string; email: string; password: string }) {
    const db = load()
    if (db.profiles.some(p => p.email.toLowerCase() === data.email.toLowerCase())) throw new Error('An account with this email already exists.')
    const p: Profile = { id: uid(), full_name: data.full_name, email: data.email, role: 'citizen', account_status: 'active', created_at: now(), updated_at: now() }
    db.profiles.push(p); db.sessionUserId = p.id; save(db); return p
  },
  updateProfile(id: string, patch: Partial<Pick<Profile,'full_name'|'phone'|'preferred_location'|'avatar_url'>>) {
    const db = load(); const p = db.profiles.find(x => x.id === id); if (!p) throw new Error('Profile not found')
    Object.assign(p, patch, { updated_at: now() }); save(db); return p
  },
  listComplaints(userId?: string | null) { const db = load(); return attach(db, userId) },
  getComplaint(id: string, userId?: string | null) { return this.listComplaints(userId).find(c => c.id === id) || null },
  listMyComplaints(userId: string) { return this.listComplaints(userId).filter(c => c.user_id === userId) },
  listUpdates(complaintId: string) { const db = load(); const users = Object.fromEntries(db.profiles.map(p=>[p.id,p]))
    return db.updates.filter(u => u.complaint_id === complaintId).map(u=>({ ...u, updater_name: users[u.updated_by]?.full_name || 'Admin' })).sort((a,b)=>a.created_at.localeCompare(b.created_at)) },
  listDepartments() { return load().departments },
  listProfiles() { return load().profiles },
  listNotifications(userId: string) { return load().notifications.filter(n=>n.user_id===userId).sort((a,b)=>b.created_at.localeCompare(a.created_at)) },
  markRead(id: string) { const db=load(); const n=db.notifications.find(x=>x.id===id); if(n){n.is_read=true; save(db)} },
  markAllRead(userId: string) { const db=load(); db.notifications.forEach(n=>{ if(n.user_id===userId) n.is_read=true }); save(db) },
  async createComplaint(userId: string, input: ComplaintInput) {
    const db = load(); const complaint: Complaint = { id: uid(), reference_number: refNo(), user_id: userId, title: input.title.trim(), description: input.description.trim(), category: input.category, status:'Submitted', address: input.address.trim(), latitude: input.latitude, longitude: input.longitude, is_public: input.is_public, assigned_department_id: null, created_at: now(), updated_at: now(), resolved_at: null }
    db.complaints.unshift(complaint)
    for (const f of input.files.slice(0,5)) {
      const data = await fileToDataUrl(f)
      db.images.push({ id: uid(), complaint_id: complaint.id, image_url: data, image_type:'evidence', uploaded_by: userId, created_at: now() })
    }
    db.updates.push({ id: uid(), complaint_id: complaint.id, updated_by: userId, old_status: null, new_status:'Submitted', remarks:'Complaint submitted.', created_at: now() })
    db.notifications.push({ id: uid(), user_id: userId, complaint_id: complaint.id, title:'Complaint submitted', message:`${complaint.reference_number} was submitted successfully.`, is_read:false, created_at: now() })
    // notify admins (demo)
    db.profiles.filter(p=>p.role==='admin').forEach(a=>db.notifications.push({ id:uid(), user_id:a.id, complaint_id:complaint.id, title:'New complaint', message:`${complaint.reference_number} needs review.`, is_read:false, created_at: now() }))
    save(db); return complaint
  },
  toggleVote(complaintId: string, userId: string) {
    const db = load(); const i = db.votes.findIndex(v=>v.complaint_id===complaintId && v.user_id===userId)
    if (i>=0) db.votes.splice(i,1); else db.votes.push({ complaint_id: complaintId, user_id: userId })
    save(db)
  },
  adminUpdateComplaint(adminId: string, complaintId: string, patch: { status?: ComplaintStatus; assigned_department_id?: string | null; remarks?: string; resolutionFiles?: File[] }) {
    return (async () => {
      const db = load(); const c = db.complaints.find(x=>x.id===complaintId); if(!c) throw new Error('Complaint not found')
      const old = c.status
      if (patch.assigned_department_id !== undefined) c.assigned_department_id = patch.assigned_department_id
      if (patch.status && patch.status !== c.status) {
        c.status = patch.status
        c.updated_at = now()
        if (patch.status === 'Resolved') c.resolved_at = now()
        db.updates.push({ id: uid(), complaint_id: c.id, updated_by: adminId, old_status: old, new_status: patch.status, remarks: patch.remarks?.trim() || `Status changed to ${patch.status}.`, created_at: now() })
        db.notifications.push({ id: uid(), user_id: c.user_id, complaint_id: c.id, title:'Complaint updated', message:`${c.reference_number} moved to ${patch.status}.`, is_read:false, created_at: now() })
      } else if (patch.remarks?.trim()) {
        c.updated_at = now()
        db.updates.push({ id: uid(), complaint_id: c.id, updated_by: adminId, old_status: old, new_status: old, remarks: patch.remarks.trim(), created_at: now() })
        db.notifications.push({ id: uid(), user_id: c.user_id, complaint_id: c.id, title:'Update on your report', message:`${c.reference_number}: ${patch.remarks.trim().slice(0,80)}`, is_read:false, created_at: now() })
      }
      for (const f of (patch.resolutionFiles||[]).slice(0,5)) {
        const data = await fileToDataUrl(f)
        db.images.push({ id: uid(), complaint_id: c.id, image_url: data, image_type:'resolution', uploaded_by: adminId, created_at: now() })
      }
      save(db); return c
    })()
  },
  setUserStatus(_adminId: string, userId: string, status: 'active'|'suspended') {
    const db = load(); const p = db.profiles.find(x=>x.id===userId); if(!p) throw new Error('User not found')
    if (p.role === 'admin') throw new Error('Admin accounts cannot be suspended here.')
    p.account_status = status; p.updated_at = now(); save(db)
  },
  stats() {
    const db = load(); const complaints = attach(db)
    const total = complaints.length
    const byStatus = (s: ComplaintStatus) => complaints.filter(c=>c.status===s).length
    const byCategory = (cat: Category) => complaints.filter(c=>c.category===cat).length
    const resolved = complaints.filter(c=>c.status==='Resolved')
    const avgResolutionHours = resolved.length ? Math.round(resolved.reduce((a,c)=>a + ((new Date(c.resolved_at||c.updated_at).getTime()-new Date(c.created_at).getTime())/3600000),0)/resolved.length) : 0
    return { total, submitted: byStatus('Submitted'), review: byStatus('Under Review'), progress: byStatus('In Progress'), resolved: byStatus('Resolved'), rejected: byStatus('Rejected'),
      byCategory, avgResolutionHours, complaints }
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}
