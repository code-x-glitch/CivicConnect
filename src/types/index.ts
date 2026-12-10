export type Role = 'citizen' | 'admin'
export type ComplaintStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved' | 'Rejected'
export type Category = 'Roads' | 'Garbage' | 'Water' | 'Drainage' | 'Streetlight' | 'Footpath' | 'Other'

export interface Profile {
  id: string
  full_name: string
  email: string
  avatar_url?: string
  phone?: string
  preferred_location?: string
  role: Role
  account_status: 'active' | 'suspended'
  created_at: string
  updated_at: string
}

export interface Complaint {
  id: string
  reference_number: string
  user_id: string
  title: string
  description: string
  category: Category
  status: ComplaintStatus
  address: string
  latitude: number
  longitude: number
  is_public: boolean
  assigned_department_id?: string | null
  created_at: string
  updated_at: string
  resolved_at?: string | null
  reporter_name?: string
  vote_count?: number
  user_voted?: boolean
  images?: ComplaintImage[]
}

export interface ComplaintImage {
  id: string
  complaint_id: string
  image_url: string
  image_type: 'evidence' | 'resolution'
  uploaded_by: string
  created_at: string
}

export interface ComplaintUpdate {
  id: string
  complaint_id: string
  updated_by: string
  old_status: ComplaintStatus | null
  new_status: ComplaintStatus
  remarks: string
  created_at: string
  updater_name?: string
}

export interface Department { id: string; name: string; description: string; created_at: string }
export interface Notification {
  id: string
  user_id: string
  complaint_id?: string | null
  title: string
  message: string
  is_read: boolean
  created_at: string
}

export interface ComplaintInput {
  title: string
  description: string
  category: Category
  address: string
  latitude: number
  longitude: number
  is_public: boolean
  files: File[]
}
