import type { Complaint, ComplaintImage, ComplaintUpdate, Department, Notification, Profile } from '../types'
import { uid } from './format'

const now = Date.now()
const iso = (minsAgo: number) => new Date(now - minsAgo * 60000).toISOString()

export const seedProfiles: Profile[] = [
  { id: 'demo-citizen', full_name: 'Asha Patel', email: 'asha@example.com', role: 'citizen', account_status: 'active', preferred_location: 'Ward 12, Riverside', phone: '555-0101', created_at: iso(60*24*30), updated_at: iso(60*24*2) },
  { id: 'demo-admin', full_name: 'Morgan Lee', email: 'admin@civicconnect.local', role: 'admin', account_status: 'active', preferred_location: 'City Hall', phone: '555-0100', created_at: iso(60*24*90), updated_at: iso(60*24*1) },
  { id: 'demo-citizen-2', full_name: 'Ravi Kumar', email: 'ravi@example.com', role: 'citizen', account_status: 'active', preferred_location: 'North Market', created_at: iso(60*24*20), updated_at: iso(60*24*3) },
]

export const seedDepartments: Department[] = [
  { id: 'dep-roads', name: 'Roads & Transport', description: 'Road repair, potholes, footpaths.', created_at: iso(60*24*90) },
  { id: 'dep-san', name: 'Sanitation', description: 'Garbage collection and public cleanliness.', created_at: iso(60*24*90) },
  { id: 'dep-water', name: 'Water Works', description: 'Leakage, supply, drainage.', created_at: iso(60*24*90) },
  { id: 'dep-elec', name: 'Electrical', description: 'Streetlights and public electrical issues.', created_at: iso(60*24*90) },
]

const img = (label: string, bg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='100%' height='100%' fill='${bg}'/><rect x='40' y='40' width='720' height='520' fill='none' stroke='#646262' stroke-width='2'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='28' fill='#201d1d'>${label}</text><text x='50%' y='58%' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='16' fill='#646262'>CivicConnect demo image</text></svg>`)}`

export const seedImages: ComplaintImage[] = [
  { id: uid(), complaint_id: 'c1', image_url: img('Pothole evidence', '#f1eeee'), image_type: 'evidence', uploaded_by: 'demo-citizen', created_at: iso(60*24*5) },
  { id: uid(), complaint_id: 'c2', image_url: img('Garbage pile', '#f8f7f7'), image_type: 'evidence', uploaded_by: 'demo-citizen-2', created_at: iso(60*24*4) },
  { id: uid(), complaint_id: 'c3', image_url: img('Water leakage', '#eef6ff'), image_type: 'evidence', uploaded_by: 'demo-citizen', created_at: iso(60*24*3) },
  { id: uid(), complaint_id: 'c4', image_url: img('Broken streetlight', '#f1eeee'), image_type: 'evidence', uploaded_by: 'demo-citizen-2', created_at: iso(60*24*2) },
  { id: uid(), complaint_id: 'c4', image_url: img('Streetlight repaired', '#eefaf0'), image_type: 'resolution', uploaded_by: 'demo-admin', created_at: iso(60*10) },
  { id: uid(), complaint_id: 'c6', image_url: img('Footpath damage', '#f8f7f7'), image_type: 'evidence', uploaded_by: 'demo-citizen', created_at: iso(60*24*8) },
]

export const seedComplaints: Complaint[] = [
  { id:'c1', reference_number:'CC-2026-100201', user_id:'demo-citizen', title:'Large pothole near Riverside School', description:'A deep pothole has formed on the main approach road. It collects water and is risky for two-wheelers.', category:'Roads', status:'In Progress', address:'12 Riverside Ave, Ward 12', latitude:40.7128, longitude:-74.006, is_public:true, assigned_department_id:'dep-roads', created_at:iso(60*24*5), updated_at:iso(60*5), reporter_name:'Asha Patel', vote_count:12 },
  { id:'c2', reference_number:'CC-2026-100202', user_id:'demo-citizen-2', title:'Garbage accumulation at North Market corner', description:'Garbage has not been collected for three days. The pile is blocking the pedestrian path and causing odor.', category:'Garbage', status:'Under Review', address:'North Market Rd, Ward 3', latitude:40.7162, longitude:-74.001, is_public:true, assigned_department_id:'dep-san', created_at:iso(60*24*4), updated_at:iso(60*20), reporter_name:'Ravi Kumar', vote_count:8 },
  { id:'c3', reference_number:'CC-2026-100203', user_id:'demo-citizen', title:'Water leakage beside community park', description:'Clean water is leaking from an underground pipe near the park gate. The footpath is slippery.', category:'Water', status:'Submitted', address:'Park Gate, Ward 12', latitude:40.7099, longitude:-74.0105, is_public:true, assigned_department_id:'dep-water', created_at:iso(60*24*3), updated_at:iso(60*24*3), reporter_name:'Asha Patel', vote_count:5 },
  { id:'c4', reference_number:'CC-2026-100204', user_id:'demo-citizen-2', title:'Broken streetlight on Elm Street', description:'Streetlight pole #E-19 is not working, making the lane dark after sunset.', category:'Streetlight', status:'Resolved', address:'Elm Street, Ward 5', latitude:40.7145, longitude:-74.012, is_public:true, assigned_department_id:'dep-elec', created_at:iso(60*24*6), updated_at:iso(60*2), resolved_at:iso(60*2), reporter_name:'Ravi Kumar', vote_count:15 },
  { id:'c5', reference_number:'CC-2026-100205', user_id:'demo-citizen', title:'Blocked drainage causing standing water', description:'Drain is clogged after rain and water stands for hours near the bus stop.', category:'Drainage', status:'Rejected', address:'Bus Stop 7, Ward 9', latitude:40.7115, longitude:-73.999, is_public:true, assigned_department_id:'dep-water', created_at:iso(60*24*7), updated_at:iso(60*24), reporter_name:'Asha Patel', vote_count:2 },
  { id:'c6', reference_number:'CC-2026-100206', user_id:'demo-citizen', title:'Damaged footpath tiles outside library', description:'Several footpath tiles are broken and uneven. This is unsafe for seniors and children.', category:'Footpath', status:'Under Review', address:'City Library, Ward 2', latitude:40.718, longitude:-74.008, is_public:true, assigned_department_id:'dep-roads', created_at:iso(60*24*8), updated_at:iso(60*30), reporter_name:'Asha Patel', vote_count:9 },
]

export const seedUpdates: ComplaintUpdate[] = [
  { id: uid(), complaint_id:'c1', updated_by:'demo-admin', old_status:'Submitted', new_status:'Under Review', remarks:'Issue verified by field team.', created_at: iso(60*24*4), updater_name:'Morgan Lee' },
  { id: uid(), complaint_id:'c1', updated_by:'demo-admin', old_status:'Under Review', new_status:'In Progress', remarks:'Repair crew assigned. Work scheduled.', created_at: iso(60*5), updater_name:'Morgan Lee' },
  { id: uid(), complaint_id:'c4', updated_by:'demo-admin', old_status:'In Progress', new_status:'Resolved', remarks:'Streetlight replaced and tested.', created_at: iso(60*2), updater_name:'Morgan Lee' },
  { id: uid(), complaint_id:'c5', updated_by:'demo-admin', old_status:'Under Review', new_status:'Rejected', remarks:'Location falls under private property maintenance.', created_at: iso(60*24), updater_name:'Morgan Lee' },
]

export const seedNotifications: Notification[] = [
  { id: uid(), user_id:'demo-citizen', complaint_id:'c1', title:'Complaint updated', message:'CC-2026-100201 moved to In Progress.', is_read:false, created_at: iso(60*5) },
  { id: uid(), user_id:'demo-citizen', complaint_id:'c4', title:'Complaint resolved', message:'A related community issue was resolved. Check the resolution photo.', is_read:true, created_at: iso(60*2) },
]

export const seedVotes = [{ complaint_id:'c4', user_id:'demo-citizen' }, { complaint_id:'c2', user_id:'demo-citizen' }]
