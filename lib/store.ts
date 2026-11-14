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

const sampleEducators: EducatorRecord[] = [
  { id: 'sample-educator-1', name: 'Nomsa Dlamini', subject: 'Mathematics', initials: 'ND', color: '#e9c7b2', bio: 'Making maths make sense, one step at a time.', rating: '4.9', fee: 180, languages: 'isiZulu, English', availability: 'Weekdays, 3–7pm', phone: '+27 82 555 0142', whatsapp: '+27 82 555 0142', email: 'nomsa@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
  { id: 'sample-educator-2', name: 'Thabo Mokoena', subject: 'Physical Sciences', initials: 'TM', color: '#bfd5e8', bio: 'Patient science tutor. Exam technique is my superpower.', rating: '4.8', fee: 200, languages: 'Sesotho, English', availability: 'Weekends', phone: '+27 83 555 0186', whatsapp: '+27 83 555 0186', email: 'thabo@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
  { id: 'sample-educator-3', name: 'Ayesha Khan', subject: 'Accounting', initials: 'AK', color: '#e8d5ab', bio: 'Turning debits and credits into confidence.', rating: '5.0', fee: 170, languages: 'English, Afrikaans', availability: 'Weekdays, evenings', phone: '+27 72 555 0121', whatsapp: '+27 72 555 0121', email: 'ayesha@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
  { id: 'sample-educator-4', name: 'Lerato Nkosi', subject: 'Life Sciences', initials: 'LN', color: '#c6ddb8', bio: 'Let’s make biology easier to remember.', rating: '4.9', fee: 160, languages: 'isiZulu, English', availability: 'Tuesday to Saturday', phone: '+27 81 555 0197', whatsapp: '+27 81 555 0197', email: 'lerato@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
  { id: 'sample-educator-5', name: 'Pieter Botha', subject: 'Mathematical Literacy', initials: 'PB', color: '#d2c8e6', bio: 'Real-life maths, explained in plain language.', rating: '4.7', fee: 150, languages: 'Afrikaans, English', availability: 'Weekdays', phone: '+27 76 555 0108', whatsapp: '+27 76 555 0108', email: 'pieter@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
  { id: 'sample-educator-6', name: 'Zanele Khumalo', subject: 'Economics', initials: 'ZK', color: '#edc5c8', bio: 'Helping you connect the dots in economics.', rating: '4.8', fee: 180, languages: 'isiXhosa, English', availability: 'Weekends, evenings', phone: '+27 79 555 0163', whatsapp: '+27 79 555 0163', email: 'zanele@example.co.za', photo: null, feeNotes: 'Confirm the final rate and availability directly before booking.', visible: true, isSample: true },
]

const sampleFiles: MaterialRecord[] = [
  { id: 'sample-file-1', title: 'Quadratic equations: worked examples', description: 'A step-by-step guide to solving quadratic equations.', type: 'study', subject: 'Mathematics', term: 2, fileName: 'quadratic-equations.pdf', pathname: '', url: '', contentType: 'application/pdf', sizeBytes: 2457600, year: 2026, createdAt: '2026-06-12T09:00:00.000Z', status: 'published', views: 842, downloads: 218, educatorName: 'Nomsa Dlamini', isSample: true },
  { id: 'sample-file-2', title: 'June revision: balance sheets', description: 'Key concepts and practice examples for balance sheets.', type: 'papers', subject: 'Accounting', term: 2, fileName: 'balance-sheets.pdf', pathname: '', url: '', contentType: 'application/pdf', sizeBytes: 1900000, year: 2026, createdAt: '2026-06-08T09:00:00.000Z', status: 'published', views: 617, downloads: 154, educatorName: 'Ayesha Khan', isSample: true },
  { id: 'sample-file-3', title: 'Mechanics: motion and forces', description: 'A concise recap of motion and forces.', type: 'study', subject: 'Physical Sciences', term: 1, fileName: 'mechanics-notes.pdf', pathname: '', url: '', contentType: 'application/pdf', sizeBytes: 3120000, year: 2026, createdAt: '2026-03-18T09:00:00.000Z', status: 'published', views: 456, downloads: 97, educatorName: 'Thabo Mokoena', isSample: true },
  { id: 'sample-file-4', title: 'Ecosystems: exam preparation', description: 'Study notes and practice questions on ecosystems.', type: 'memos', subject: 'Life Sciences', term: 3, fileName: 'ecosystems-revision.pdf', pathname: '', url: '', contentType: 'application/pdf', sizeBytes: 1740000, year: 2026, createdAt: '2026-08-02T09:00:00.000Z', status: 'published', views: 328, downloads: 72, educatorName: 'Lerato Nkosi', isSample: true },
]

const sampleRequests: SessionRequestRecord[] = [
  { id: 'sample-request-1', userId: 'sample-admin', learnerId: 'sample-learner-1', learnerName: 'Amahle Dube', learnerEmail: 'amahle@example.co.za', learnerPhone: '+27 71 555 0112', subject: 'Mathematics', preferredTime: 'Weekdays after 16:00', notes: 'Would like help with trigonometry before the next test.', status: 'new', createdAt: '2026-11-12T10:30:00.000Z', isSample: true },
  { id: 'sample-request-2', userId: 'sample-admin', learnerId: 'sample-learner-2', learnerName: 'Kabelo Maseko', learnerEmail: 'kabelo@example.co.za', learnerPhone: '+27 72 555 0194', subject: 'Accounting', preferredTime: 'Saturday morning', notes: 'Working through cash-flow statements.', status: 'contacted', createdAt: '2026-11-10T13:15:00.000Z', isSample: true },
  { id: 'sample-request-3', userId: 'sample-admin', learnerId: 'sample-learner-3', learnerName: 'Mia Jacobs', learnerEmail: 'mia@example.co.za', learnerPhone: null, subject: 'Physical Sciences', preferredTime: 'Online, flexible', notes: 'Please focus on electric circuits.', status: 'new', createdAt: '2026-11-08T08:45:00.000Z', isSample: true },
]

const sampleLearners: LearnerRecord[] = [
  { id: 'sample-learner-1', name: 'Amahle Dube', email: 'amahle@example.co.za', createdAt: '2026-11-12T10:30:00.000Z', isSample: true },
  { id: 'sample-learner-2', name: 'Kabelo Maseko', email: 'kabelo@example.co.za', createdAt: '2026-11-10T13:15:00.000Z', isSample: true },
  { id: 'sample-learner-3', name: 'Mia Jacobs', email: 'mia@example.co.za', createdAt: '2026-11-08T08:45:00.000Z', isSample: true },
  { id: 'sample-learner-4', name: 'Lethabo Khumalo', email: 'lethabo@example.co.za', createdAt: '2026-11-04T09:20:00.000Z', isSample: true },
]

const sampleAnnouncements: AnnouncementRecord[] = [
  { id: 'sample-announcement-1', title: 'Welcome to the new term', body: 'Your next term is a fresh opportunity. Choose one topic to practise this week and keep building momentum.', status: 'published', createdAt: '2026-11-01T08:00:00.000Z', isSample: true },
  { id: 'sample-announcement-2', title: 'Exam preparation resources', body: 'New revision notes and practice papers are being added to the learning library. Check your subject folders for updates.', status: 'published', createdAt: '2026-10-24T08:00:00.000Z', isSample: true },
  { id: 'sample-announcement-3', title: 'Educator sessions', body: 'One-on-one support is available. Contact an educator to request a session and agree on fees before booking.', status: 'published', createdAt: '2026-10-18T08:00:00.000Z', isSample: true },
]

const demoState = {
  files: sampleFiles,
  educators: sampleEducators,
  sessionRequests: sampleRequests,
  learners: sampleLearners,
  announcements: sampleAnnouncements,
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
