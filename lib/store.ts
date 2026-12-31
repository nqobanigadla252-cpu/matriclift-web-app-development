import { create } from 'zustand'

export const subjectNames = [
  'Mathematics',
  'Accounting',
  'Mathematical Literacy',
  'Physical Sciences',
  'Economics',
  'Life Sciences',
  'Geography',
  'Business Studies',
] as const

export const termNumbers = [1, 2, 3, 4] as const

export const folderOptions = [
  { id: 'recordings', name: 'Class Recordings' },
  { id: 'study', name: 'Study Material' },
  { id: 'papers', name: 'Previous Question Papers' },
  { id: 'memos', name: 'Memos' },
]

export type MaterialRecord = {
  id: string
  title: string
  description: string
  type: string
  subject: string
  term: number
  fileName: string
  pathname: string
  url: string
  contentType: string
  sizeBytes: number
  year: number
  createdAt: string
  userId?: string
  status: 'published' | 'draft'
  views: number
  downloads: number
  educatorName: string | null
  isSample?: boolean
}

export type EducatorRecord = {
  id: string
  name: string
  subject: string
  initials: string
  color: string
  bio: string
  rating: string
  fee: number
  languages: string
  availability: string
  phone: string
  whatsapp: string | null
  email: string
  userId?: string
  createdAt?: string
  updatedAt?: string
  photo: string | null
  photoUrl?: string | null
  feeNotes: string
  visible: boolean
  isSample?: boolean
}

export type SessionRequestRecord = {
  id: string
  userId?: string
  learnerId: string
  learnerName: string
  learnerEmail: string
  learnerPhone: string | null
  subject: string
  preferredTime: string
  notes: string
  status: 'new' | 'contacted' | 'scheduled' | 'closed'
  meetingLink?: string | null
  educatorReply?: string | null
  createdAt: string
  updatedAt?: string
  isSample?: boolean
}

export type LearnerRecord = {
  id: string
  name: string
  email: string
  createdAt: string
  isSample?: boolean
}

export type AnnouncementRecord = {
  id: string
  userId?: string
  title: string
  body: string
  status: 'published' | 'draft'
  createdAt: string
  updatedAt?: string
  isSample?: boolean
}

const demoState = {
  files: [] as MaterialRecord[],
  educators: [] as EducatorRecord[],
  sessionRequests: [] as SessionRequestRecord[],
  learners: [] as LearnerRecord[],
  announcements: [] as AnnouncementRecord[],
}

interface MatricLiftStore {
  subjects: typeof subjectNames[number][]
  terms: typeof termNumbers[number][]
  folders: typeof folderOptions
  files: MaterialRecord[]
  educators: EducatorRecord[]
  sessionRequests: SessionRequestRecord[]
  learners: LearnerRecord[]
  announcements: AnnouncementRecord[]
  setFiles: (files: MaterialRecord[]) => void
  setEducators: (educators: EducatorRecord[]) => void
  setSessionRequests: (requests: SessionRequestRecord[]) => void
  setLearners: (learners: LearnerRecord[]) => void
  setAnnouncements: (announcements: AnnouncementRecord[]) => void
  resetDemoData: () => void
}

export const useMatricLiftStore = create<MatricLiftStore>((set) => ({
  subjects: [...subjectNames],
  terms: [...termNumbers],
  folders: folderOptions,
  ...demoState,
  setFiles: (files) => set({ files }),
  setEducators: (educators) => set({ educators }),
  setSessionRequests: (sessionRequests) => set({ sessionRequests }),
  setLearners: (learners) => set({ learners }),
  setAnnouncements: (announcements) => set({ announcements }),
  resetDemoData: () => set({ ...demoState }),
}))
