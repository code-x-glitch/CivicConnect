import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type {
  Complaint,
  ComplaintInput,
  ComplaintStatus,
  ComplaintUpdate,
  Department,
  Notification,
  Profile,
} from '../types'
import { useAuth } from './AuthContext'
import { store } from '../services/store'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { refNo, uid } from '../utils/format'

type AdminPatch = {
  status?: ComplaintStatus
  assigned_department_id?: string | null
  remarks?: string
  resolutionFiles?: File[]
}

type DataCtx = {
  complaints: Complaint[]
  departments: Department[]
  notifications: Notification[]
  profiles: Profile[]
  loading: boolean
  refresh: () => Promise<void>
  createComplaint: (input: ComplaintInput) => Promise<Complaint>
  toggleVote: (complaintId: string) => Promise<void>
  adminUpdateComplaint: (complaintId: string, patch: AdminPatch) => Promise<void>
  setUserStatus: (userId: string, status: 'active' | 'suspended') => Promise<void>
  listUpdates: (complaintId: string) => Promise<ComplaintUpdate[]>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
}

const Ctx = createContext<DataCtx>(null as unknown as DataCtx)

function checkError(error: any) {
  if (error) throw new Error(error.message || 'Database operation failed.')
}

function mapImage(image: any): any {
  const bucket =
    image.image_type === 'resolution'
      ? 'complaint-resolutions'
      : 'complaint-evidence'

  const imageUrl = supabase!.storage
    .from(bucket)
    .getPublicUrl(image.storage_path).data.publicUrl

  return {
    id: image.id,
    complaint_id: image.complaint_id,
    image_url: imageUrl,
    image_type: image.image_type,
    uploaded_by: image.uploaded_by || '',
    created_at: image.created_at,
  }
}

function mapComplaint(row: any, images: any[], voteCount: number, voted: boolean): Complaint {
  return {
    id: row.id,
    reference_number: row.reference_no,
    user_id: row.user_id || '',
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status,
    address: row.address,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    is_public: row.is_public,
    assigned_department_id: row.department_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    resolved_at: null,
    reporter_name: row.reporter_name || 'Resident',
    vote_count: voteCount,
    user_voted: voted,
    images,
  }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()

  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    setLoading(true)

    try {
      if (!supabaseConfigured || !supabase) {
        setComplaints(store.listComplaints(user?.id))
        setDepartments(store.listDepartments())
        setProfiles(store.listProfiles())
        setNotifications(user ? store.listNotifications(user.id) : [])
        return
      }

      const isAdmin = user?.role === 'admin'
      let rows: any[] = []
      let departmentRows: any[] = []

      if (isAdmin) {
        const [cRes, dRes] = await Promise.all([
          supabase.from('admin_complaints').select('*').order('created_at', { ascending: false }),
          supabase.from('departments').select('*').order('name'),
        ])

        checkError(cRes.error)
        checkError(dRes.error)
        rows = cRes.data || []
        departmentRows = dRes.data || []
      } else if (user) {
        // The public view excludes private reports. Fetch it alongside the
        // signed-in citizen's own rows, then merge by ID without duplicates.
        const [publicRes, ownRes, dRes] = await Promise.all([
          supabase.from('public_complaints').select('*').order('created_at', { ascending: false }),
          supabase.from('complaints').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('departments').select('*').order('name'),
        ])

        checkError(publicRes.error)
        checkError(ownRes.error)
        checkError(dRes.error)

        const merged = new Map<string, any>()
        for (const complaint of publicRes.data || []) merged.set(complaint.id, complaint)
        for (const complaint of ownRes.data || []) merged.set(complaint.id, complaint)
        rows = Array.from(merged.values()).sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        departmentRows = dRes.data || []
      } else {
        const [publicRes, dRes] = await Promise.all([
          supabase.from('public_complaints').select('*').order('created_at', { ascending: false }),
          supabase.from('departments').select('*').order('name'),
        ])

        checkError(publicRes.error)
        checkError(dRes.error)
        rows = publicRes.data || []
        departmentRows = dRes.data || []
      }

      const ids = rows.map((c: any) => c.id)

      let imageRows: any[] = []
      let ownVotes: any[] = []

      if (ids.length) {
        const imageRes = await supabase
          .from('complaint_images')
          .select('id, complaint_id, storage_path, image_type, created_at')
          .in('complaint_id', ids)

        checkError(imageRes.error)
        imageRows = imageRes.data || []

        if (user) {
          const voteRes = await supabase
            .from('complaint_votes')
            .select('complaint_id')
            .eq('user_id', user.id)

          checkError(voteRes.error)
          ownVotes = voteRes.data || []
        }
      }

      const mapped = await Promise.all(
        rows.map(async (c: any) => {
          const countRes = await supabase!.rpc(
            'get_complaint_vote_count',
            { p_complaint_id: c.id }
          )

          checkError(countRes.error)

          const images = imageRows
            .filter((image) => image.complaint_id === c.id)
            .map(mapImage)

          const voted = ownVotes.some((v) => v.complaint_id === c.id)

          return mapComplaint(
            c,
            images,
            Number(countRes.data || 0),
            voted
          )
        })
      )

      setComplaints(mapped)
      setDepartments(departmentRows as Department[])

      // Only admins need the complete profile directory.
      // Citizens can only read their own profile.
      
      // Only admins need the complete profile directory.
      // Email addresses are retrieved through a secure admin-only RPC.
      if (isAdmin) {
        const [pRes, emailRes] = await Promise.all([
          supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false }),

          supabase.rpc('admin_list_user_emails'),
        ])

        checkError(pRes.error)
        checkError(emailRes.error)

        const emailByUserId = new Map<string, string>(
          (emailRes.data || []).map((entry: any) => [
            entry.user_id,
            entry.email || '',
          ])
        )

        setProfiles((pRes.data || []).map((p: any) => ({
          ...p,
          email: emailByUserId.get(p.id) || '',
          account_status: p.account_status || 'active',
        })) as Profile[])

      } else if (user) {
        const pRes = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()

        checkError(pRes.error)

        setProfiles(pRes.data ? [{
          ...pRes.data,
          email: user.email || '',
          account_status: pRes.data.account_status || 'active',
        } as Profile] : [])

      } else {
        setProfiles([])
      }


      if (user) {
        const nRes = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        checkError(nRes.error)
        setNotifications((nRes.data || []) as Notification[])
      } else {
        setNotifications([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh().catch((error) => console.error('Data refresh failed:', error))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role, supabaseConfigured])

  const createComplaint = async (input: ComplaintInput): Promise<Complaint> => {
    if (!user) throw new Error('Please sign in first.')

    if (!supabaseConfigured || !supabase) {
      const c = await store.createComplaint(user.id, input)
      await refresh()
      return c
    }

    const id = uid()
    const reference = refNo()

    const payload = {
      id,
      reference_no: reference,
      user_id: user.id,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      address: input.address.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      is_public: input.is_public,
    }

    const insertRes = await supabase
      .from('complaints')
      .insert(payload)
      .select('id')
      .single()

    checkError(insertRes.error)

    for (const file of input.files.slice(0, 5)) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const path = `${user.id}/${id}/${Date.now()}-${safeName}`

      const uploadRes = await supabase.storage
        .from('complaint-evidence')
        .upload(path, file)

      checkError(uploadRes.error)

      const imageRes = await supabase
        .from('complaint_images')
        .insert({
          complaint_id: id,
          uploaded_by: user.id,
          storage_path: path,
          image_type: 'evidence',
        })

      checkError(imageRes.error)
    }

    // Official updates and notifications are created by admin workflows,
    // not directly by citizen submissions.

    await refresh()

    const created = complaints.find((c) => c.id === id)
    if (created) return created

    const result = await supabase
      .from('public_complaints')
      .select('*')
      .eq('id', id)
      .single()

    checkError(result.error)

    return mapComplaint(result.data, [], 0, false)
  }

  const toggleVote = async (complaintId: string) => {
    if (!user) throw new Error('Please sign in to upvote.')

    if (!supabaseConfigured || !supabase) {
      store.toggleVote(complaintId, user.id)
      await refresh()
      return
    }

    const existing = complaints.find((c) => c.id === complaintId)?.user_voted

    if (existing) {
      const result = await supabase
        .from('complaint_votes')
        .delete()
        .eq('complaint_id', complaintId)
        .eq('user_id', user.id)

      checkError(result.error)
    } else {
      const result = await supabase
        .from('complaint_votes')
        .insert({
          complaint_id: complaintId,
          user_id: user.id,
        })

      checkError(result.error)
    }

    await refresh()
  }

  const adminUpdateComplaint = async (
    complaintId: string,
    patch: AdminPatch
  ) => {
    if (!user) throw new Error('Not signed in')

    if (!supabaseConfigured || !supabase) {
      await store.adminUpdateComplaint(user.id, complaintId, patch)
      await refresh()
      return
    }

    if (user.role !== 'admin') {
      throw new Error('Only administrators can update complaints.')
    }

    const current = complaints.find((c) => c.id === complaintId)
    if (!current) throw new Error('Complaint not found.')

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    }

    if (patch.assigned_department_id !== undefined) {
      updates.department_id = patch.assigned_department_id
    }

    if (patch.status) {
      updates.status = patch.status
    }

    if (patch.status || patch.assigned_department_id !== undefined) {
      const updateRes = await supabase
        .from('complaints')
        .update(updates)
        .eq('id', complaintId)

      checkError(updateRes.error)
    }

    if (patch.status && patch.status !== current.status) {
      const historyRes = await supabase
        .from('complaint_updates')
        .insert({
          complaint_id: complaintId,
          updated_by: user.id,
          old_status: current.status,
          new_status: patch.status,
          remarks: patch.remarks?.trim() ||
            `Status changed to ${patch.status}.`,
        })

      checkError(historyRes.error)

      const notificationRes = await supabase
        .from('notifications')
        .insert({
          user_id: current.user_id,
          complaint_id: complaintId,
          title: 'Complaint updated',
          message: `${current.reference_number} moved to ${patch.status}.`,
          notification_type: 'complaint_update',
          is_read: false,
        })

      checkError(notificationRes.error)
    }

    for (const file of (patch.resolutionFiles || []).slice(0, 5)) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const path =
        `${user.id}/${complaintId}/resolution-${Date.now()}-${safeName}`

      const uploadRes = await supabase.storage
        .from('complaint-resolutions')
        .upload(path, file)

      checkError(uploadRes.error)

      const imageRes = await supabase
        .from('complaint_images')
        .insert({
          complaint_id: complaintId,
          uploaded_by: user.id,
          storage_path: path,
          image_type: 'resolution',
        })

      checkError(imageRes.error)
    }

    await refresh()
  }

  const setUserStatus = async (
  userId: string,
  status: 'active' | 'suspended'
) => {
  if (!user) {
    throw new Error('Please sign in first.')
  }

  if (user.role !== 'admin') {
    throw new Error('Only administrators can change user status.')
  }

  if (userId === user.id) {
    throw new Error('You cannot change your own account status.')
  }

  if (!supabaseConfigured || !supabase) {
    store.setUserStatus(user.id, userId, status)
    await refresh()
    return
  }

  const result = await supabase
    .from('profiles')
    .update({ account_status: status })
    .eq('id', userId)
    .eq('role', 'citizen')
    .select('id')
    .maybeSingle()

  checkError(result.error)

  if (!result.data) {
    throw new Error('User not found, or this account cannot be modified.')
  }

  await refresh()
}

  const listUpdates = async (complaintId: string): Promise<ComplaintUpdate[]> => {
    if (!supabaseConfigured || !supabase) {
      return store.listUpdates(complaintId)
    }

    const result = await supabase
      .from('complaint_updates')
      .select('id, complaint_id, old_status, new_status, remarks, created_at')
      .eq('complaint_id', complaintId)
      .order('created_at')

    checkError(result.error)

    return (result.data || []).map((u: any) => ({
      ...u,
      updated_by: '',
      updater_name: 'Admin',
    })) as ComplaintUpdate[]
  }

  const markRead = async (id: string) => {
    if (!supabaseConfigured || !supabase) {
      store.markRead(id)
      await refresh()
      return
    }

    const result = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)

    checkError(result.error)
    await refresh()
  }

  const markAllRead = async () => {
    if (!user) return

    if (!supabaseConfigured || !supabase) {
      store.markAllRead(user.id)
      await refresh()
      return
    }

    const result = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)

    checkError(result.error)
    await refresh()
  }

  const value = useMemo(() => ({
    complaints,
    departments,
    notifications,
    profiles,
    loading,
    refresh,
    createComplaint,
    toggleVote,
    adminUpdateComplaint,
    setUserStatus,
    listUpdates,
    markRead,
    markAllRead,
  }), [
    complaints,
    departments,
    notifications,
    profiles,
    loading,
    user?.id,
    user?.role,
  ])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useData = () => useContext(Ctx)