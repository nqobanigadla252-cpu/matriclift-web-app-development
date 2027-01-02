'use client'

import { upload } from '@/lib/blob-upload'
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CalendarClock,
  ClipboardList,
  FileText,
  Ellipsis,
  FolderOpen,
  GraduationCap,
  ImagePlus,
  KeyRound,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { useRouter } from 'next/navigation'
import useSWR, { mutate } from 'swr'
import { authClient } from '@/lib/auth-client'
import { AdminManagementSections } from '@/components/admin-management-sections'
import { AdminPasswordForm } from '@/components/admin-password-form'
import { AdminChatsSection } from '@/components/admin-chats-section'
import { AdminQuizzesSection } from '@/components/admin-quizzes-section'
import { AdminUsersSection } from '@/components/admin-users-section'
import { type EducatorRecord, type MaterialRecord, useMatricLiftStore } from '@/lib/store'
import { formatSouthAfricanNumber, normalizeSouthAfricanNumber } from '@/lib/educator-validation'

type Material = {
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
  status: 'published' | 'draft'
  views: number
  downloads: number
  educatorName: string | null
  isSample?: boolean
}

type Educator = {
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
  photo: string | null
  feeNotes: string
  visible: boolean
  isSample?: boolean
}

type UploadJob = { id: string; name: string; progress: number; state: 'uploading' | 'saved' | 'error'; message?: string }
type EducatorForm = Omit<Educator, 'id' | 'initials' | 'color' | 'subject'> & { id?: string; subjects: string[]; languageList: string[] }

const subjects = ['Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences', 'Economics', 'Life Sciences', 'Geography', 'Business Studies']
const folders = [
  { id: 'recordings', name: 'Class Recordings' },
  { id: 'study', name: 'Study Material' },
  { id: 'papers', name: 'Previous Question Papers' },
  { id: 'memos', name: 'Memos' },
]
const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load this section.')
  return response.json()
}
const inputClass = 'min-h-11 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-2 text-base text-[#0f2748] outline-none transition focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20'
const buttonPrimary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1e4fa3] px-4 py-2 text-base font-bold text-[#f4f9fd] shadow-sm transition hover:bg-[#173f87] disabled:cursor-not-allowed disabled:opacity-55'
const buttonSecondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-4 py-2 text-base font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7]'

function formatSize(bytes: number) {
  if (!bytes) return '—'
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function safeFileName(fileName: string) {
  return fileName.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'upload'
}

function mimeTypeForFile(file: File) {
  if (file.type) return file.type
  const extension = file.name.split('.').pop()?.toLowerCase()
  const types: Record<string, string> = {
    mp4: 'video/mp4', mp3: 'audio/mpeg', pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
  }
  return types[extension ?? ''] ?? 'application/octet-stream'
}

function normalizeFile(file: File) {
  const type = mimeTypeForFile(file)
  return file.type === type ? file : new File([file], file.name, { type, lastModified: file.lastModified })
}

function blankEducator(): EducatorForm {
  return {
    name: '', subjects: [], bio: 'Experienced Matric educator', rating: '', fee: 0, languages: '', languageList: [],
    availability: '', phone: '', whatsapp: '', email: '', photo: null, feeNotes: 'Ask educator', visible: true,
  }
}

export function AdminPortal({ adminName, adminId, canManageUsers, allowedSubjects }: { adminName: string; adminId: string; canManageUsers: boolean; allowedSubjects?: string[] }) {
  const scopeSet = allowedSubjects === undefined ? null : new Set(allowedSubjects)
  const scopedSubjects = scopeSet ? allowedSubjects! : subjects
  const isEducator = scopeSet !== null
  const router = useRouter()
  const { data: materialRows, error: materialsError, isLoading: materialsLoading } = useSWR<Material[]>('/api/admin/materials', fetcher)
  const { data: educatorRows, error: educatorsError, isLoading: educatorsLoading } = useSWR<Educator[]>('/api/admin/educators', fetcher)
  const { data: summary } = useSWR<{ totalLearners: number; totalFiles: number; totalDownloads: number; newSessionRequests: number }>('/api/admin/summary', fetcher)
  const materials = useMatricLiftStore((state) => state.files) as Material[]
  const educators = useMatricLiftStore((state) => state.educators) as Educator[]
  const learners = useMatricLiftStore((state) => state.learners)
  const sessionRequests = useMatricLiftStore((state) => state.sessionRequests)
  const setStoreMaterials = useMatricLiftStore((state) => state.setFiles)
  const setStoreEducators = useMatricLiftStore((state) => state.setEducators)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'content' | 'educators' | 'quizzes' | 'chats' | 'sessions' | 'users' | 'announcements' | 'settings'>('dashboard')
  const [sheet, setSheet] = useState<'all' | 'more' | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [uploadForm, setUploadForm] = useState({ title: '', description: '', subject: scopedSubjects[0] ?? '', term: '1', folder: 'study', year: String(new Date().getFullYear()), educatorName: '', status: 'published' as 'published' | 'draft' })
  const [jobs, setJobs] = useState<UploadJob[]>([])
  const [uploadError, setUploadError] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [success, setSuccess] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('All subjects')
  const [termFilter, setTermFilter] = useState('All terms')
  const [folderFilter, setFolderFilter] = useState('All folders')
  const [typeFilter, setTypeFilter] = useState('All types')
  const [statusFilter, setStatusFilter] = useState('All files')
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)
  const [editForm, setEditForm] = useState<Partial<Material>>({})
  const [educatorForm, setEducatorForm] = useState<EducatorForm>(blankEducator())
  const [editingEducator, setEditingEducator] = useState(false)
  const [educatorError, setEducatorError] = useState('')
  const [educatorPhotoBusy, setEducatorPhotoBusy] = useState(false)
  const [resetTarget, setResetTarget] = useState<Educator | null>(null)
  const [resetPasswordValue, setResetPasswordValue] = useState('')
  const [resetBusy, setResetBusy] = useState(false)
  const [resetError, setResetError] = useState('')
  const [textScale, setTextScale] = useState<'A-' | 'A' | 'A+'>('A')
  const photoInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!materialRows) return
    const next = (materialRows.length > 0 || !materials.some((material) => material.isSample) ? materialRows : materials) as MaterialRecord[]
    if (JSON.stringify(materials) !== JSON.stringify(next)) setStoreMaterials(next)
  }, [materialRows, materials, setStoreMaterials])

  useEffect(() => {
    if (!educatorRows) return
    const mergedEducators = [...educators.filter((educator) => educator.isSample), ...educatorRows] as EducatorRecord[]
    if (JSON.stringify(educators) !== JSON.stringify(mergedEducators)) setStoreEducators(mergedEducators)
  }, [educatorRows, educators, setStoreEducators])

  const visibleMaterials = useMemo(() => (materials ?? []).filter((material) => {
    const textMatches = `${material.title} ${material.description} ${material.fileName} ${material.educatorName ?? ''}`.toLowerCase().includes(search.toLowerCase())
    return textMatches
      && (!scopeSet || scopeSet.has(material.subject))
      && (subjectFilter === 'All subjects' || material.subject === subjectFilter)
      && (termFilter === 'All terms' || material.term === Number(termFilter))
      && (folderFilter === 'All folders' || material.type === folderFilter)
      && (typeFilter === 'All types' || material.contentType.startsWith(typeFilter))
      && (statusFilter === 'All files' || material.status === statusFilter)
  }), [materials, search, subjectFilter, termFilter, folderFilter, typeFilter, statusFilter])

  const filtersActive = search.trim() !== '' || subjectFilter !== 'All subjects' || termFilter !== 'All terms' || folderFilter !== 'All folders' || typeFilter !== 'All types' || statusFilter !== 'All files'

  useEffect(() => {
    if (scopedSubjects.length === 1) {
      setSubjectFilter((current) => current === 'All subjects' ? scopedSubjects[0] : current)
      setUploadForm((current) => ({ ...current, subject: scopedSubjects[0] }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedSubjects.join('|')])

  const updateJob = (id: string, update: Partial<UploadJob>) => {
    setJobs((current) => current.map((job) => job.id === id ? { ...job, ...update } : job))
  }

  const uploadMaterialFiles = async (files: FileList | File[]) => {
    const selectedFiles = Array.from(files)
    if (!selectedFiles.length) return
    setSuccess('')
    setUploadError('')

    let completedCount = 0
    for (const originalFile of selectedFiles) {
      const file = normalizeFile(originalFile)
      const jobId = crypto.randomUUID()
      setJobs((current) => [{ id: jobId, name: file.name, progress: 0, state: 'uploading' as const }, ...current].slice(0, 8))
      try {
        const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
        if (!['mp4', 'mp3', 'pdf', 'docx', 'pptx', 'jpg', 'jpeg', 'png'].includes(extension)) {
          throw new Error(`“${file.name}” isn't a supported file type — use MP4, MP3, PDF, DOCX, PPTX, JPG or PNG.`)
        }
        if (file.size > 50 * 1024 * 1024) throw new Error(`“${file.name}” is bigger than 50 MB.`)
        const pathname = `matriclift/${adminId}/materials/${Date.now()}-${safeFileName(file.name)}`
        const blob = await upload(pathname, file, {
          access: 'private',
          handleUploadUrl: '/api/admin/blob-upload',
          clientPayload: JSON.stringify({ purpose: 'material' }),
          onUploadProgress: ({ percentage }) => updateJob(jobId, { progress: Math.round(percentage) }),
        })
        const baseName = file.name.replace(/\.[^.]+$/, '')
        const title = selectedFiles.length === 1 && uploadForm.title.trim() ? uploadForm.title.trim() : baseName
        const response = await fetch('/api/admin/materials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            description: uploadForm.description,
            subject: uploadForm.subject,
            term: Number(uploadForm.term),
            type: uploadForm.folder,
            year: Number(uploadForm.year),
            educatorName: uploadForm.educatorName,
            status: uploadForm.status,
            fileName: file.name,
            contentType: file.type || 'application/octet-stream',
            sizeBytes: file.size,
            pathname: blob.pathname,
            url: blob.url,
          }),
        })
        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(body?.error || 'The file uploaded but could not be added to the library.')
        }
        completedCount += 1
        updateJob(jobId, { progress: 100, state: 'saved', message: 'Saved to the learning library.' })
      } catch (error) {
        updateJob(jobId, { state: 'error', message: error instanceof Error ? error.message : 'Upload failed.' })
        setUploadError('One or more files could not be saved. Check each file below and try again if needed.')
      }
    }

    await Promise.all([mutate('/api/admin/materials'), mutate('/api/library/materials'), mutate('/api/admin/summary')])
    if (completedCount) setSuccess(`${completedCount} file${completedCount === 1 ? '' : 's'} saved. Published files are ready for learners.`)
  }

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) void uploadMaterialFiles(event.target.files)
    event.target.value = ''
  }

  const onDropFiles = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    if (event.dataTransfer.files.length) void uploadMaterialFiles(event.dataTransfer.files)
  }

  const saveMaterial = async () => {
    if (!editingMaterial) return
    if (editingMaterial.isSample) {
      setStoreMaterials(materials.map((material) => material.id === editingMaterial.id ? { ...material, ...editForm } as MaterialRecord : material))
      setEditingMaterial(null)
      setSuccess('Sample file details updated in this workspace.')
      return
    }
    const response = await fetch(`/api/admin/materials/${editingMaterial.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editingMaterial, ...editForm }),
    })
    if (!response.ok) {
      setUploadError('This file could not be updated. Please check the details and try again.')
      return
    }
    setEditingMaterial(null)
    setSuccess('File details updated.')
    await Promise.all([mutate('/api/admin/materials'), mutate('/api/library/materials'), mutate('/api/admin/summary')])
  }

  const toggleMaterialStatus = async (material: Material) => {
    const status = material.status === 'published' ? 'draft' : 'published'
    if (material.isSample) {
      setStoreMaterials(materials.map((item) => item.id === material.id ? { ...item, status } : item))
      setSuccess(status === 'published' ? 'Sample file published in this workspace.' : 'Sample file saved as a draft.')
      return
    }
    const response = await fetch(`/api/admin/materials/${material.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...material, status }),
    })
    if (response.ok) {
      setSuccess(status === 'published' ? 'File published for learners.' : 'File saved as a draft.')
      await Promise.all([mutate('/api/admin/materials'), mutate('/api/library/materials'), mutate('/api/admin/summary')])
    } else setUploadError('The publish status could not be changed.')
  }

  const deleteMaterial = async (material: Material) => {
    if (!window.confirm(`Delete “${material.title}” and its uploaded file? This cannot be undone.`)) return
    if (material.isSample) {
      setStoreMaterials(materials.filter((item) => item.id !== material.id))
      setSuccess('Sample file removed from this workspace.')
      return
    }
    const response = await fetch(`/api/admin/materials/${material.id}`, { method: 'DELETE' })
    if (!response.ok) {
      setUploadError('This file could not be deleted. Please try again.')
      return
    }
    setSuccess('File deleted.')
    await Promise.all([mutate('/api/admin/materials'), mutate('/api/library/materials'), mutate('/api/admin/summary')])
  }

  const replaceMaterial = async (material: Material, originalFile: File) => {
    try {
      const file = normalizeFile(originalFile)
      if (file.size > 50 * 1024 * 1024) throw new Error('Each file must be smaller than 50 MB.')
      const blob = await upload(`matriclift/${adminId}/materials/${Date.now()}-${safeFileName(file.name)}`, file, {
        access: 'private',
        handleUploadUrl: '/api/admin/blob-upload',
        clientPayload: JSON.stringify({ purpose: 'material' }),
      })
      const response = await fetch(`/api/admin/materials/${material.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...material, pathname: blob.pathname, url: blob.url, fileName: file.name, contentType: file.type, sizeBytes: file.size }),
      })
      if (!response.ok) throw new Error('The replacement could not be linked to this material.')
      setSuccess(`File replaced: ${material.title}.`)
      await Promise.all([mutate('/api/admin/materials'), mutate('/api/library/materials'), mutate('/api/admin/summary')])
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The replacement could not be uploaded.')
    }
  }

  const openEducator = (educator?: Educator) => {
    if (!educator) {
      setEducatorForm(blankEducator())
    } else {
      setEducatorForm({
        ...educator,
        phone: formatSouthAfricanNumber(educator.phone),
        whatsapp: formatSouthAfricanNumber(educator.whatsapp || educator.phone),
        subjects: educator.subject.split(',').map((value) => value.trim()).filter(Boolean),
        languages: educator.languages,
        languageList: educator.languages.split(',').map((value) => value.trim()).filter(Boolean),
      })
    }
    setEditingEducator(true)
    setEducatorError('')
    setActiveTab('educators')
  }

  const saveEducator = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEducatorError('')
    const normalizedPhone = normalizeSouthAfricanNumber(educatorForm.phone)
    const normalizedWhatsApp = normalizeSouthAfricanNumber(educatorForm.whatsapp || educatorForm.phone)
    if (!normalizedPhone || !normalizedWhatsApp) {
      setEducatorError('Enter a South African number with 10 digits starting with 0 or in +27 format.')
      return
    }
    const normalizedForm = { ...educatorForm, phone: normalizedPhone, whatsapp: normalizedWhatsApp, languageList: educatorForm.languages.split(',').map((value) => value.trim()).filter(Boolean) }
    const sampleEducator = educators.find((educator) => educator.id === educatorForm.id && educator.isSample)
    if (sampleEducator) {
      const updated: EducatorRecord = {
        ...sampleEducator,
        name: educatorForm.name,
        subject: educatorForm.subjects.join(', '),
        bio: educatorForm.bio,
        rating: String(educatorForm.rating),
        fee: educatorForm.fee,
        languages: normalizedForm.languageList.join(', '),
        availability: educatorForm.availability,
        phone: normalizedForm.phone,
        whatsapp: normalizedForm.whatsapp,
        email: educatorForm.email,
        photo: educatorForm.photo,
        feeNotes: educatorForm.feeNotes,
        visible: educatorForm.visible,
      }
      setStoreEducators(educators.map((educator) => educator.id === updated.id ? updated : educator))
      setEditingEducator(false)
      setEducatorForm(blankEducator())
      setSuccess('Sample educator details updated in this workspace.')
      return
    }
    const response = await fetch(educatorForm.id ? `/api/admin/educators/${educatorForm.id}` : '/api/admin/educators', {
      method: educatorForm.id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...normalizedForm, subjects: normalizedForm.subjects, languages: normalizedForm.languageList }),
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      setEducatorError(body?.error || 'The educator could not be saved. Check the required details.')
      return
    }
    setEditingEducator(false)
    setEducatorForm(blankEducator())
    setSuccess(educatorForm.id ? 'Educator details updated.' : 'Educator added to the directory.')
    await Promise.all([mutate('/api/admin/educators'), mutate('/api/library/educators')])
  }

  const toggleEducator = async (educator: Educator) => {
    if (educator.isSample) {
      setStoreEducators(educators.map((item) => item.id === educator.id ? { ...item, visible: !item.visible } : item))
      setSuccess(educator.visible ? 'Sample educator hidden in this workspace.' : 'Sample educator shown in this workspace.')
      return
    }
    const response = await fetch(`/api/admin/educators/${educator.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...educator, subjects: educator.subject.split(',').map((value) => value.trim()), languages: educator.languages.split(',').map((value) => value.trim()), visible: !educator.visible }),
    })
    if (!response.ok) {
      setEducatorError('The educator visibility could not be changed.')
      return
    }
    await Promise.all([mutate('/api/admin/educators'), mutate('/api/library/educators')])
    setSuccess(educator.visible ? 'Educator hidden from learners.' : 'Educator is visible to learners.')
  }

  const deleteEducator = async (educator: Educator) => {
    if (!window.confirm(`Remove ${educator.name} from the educator directory?`)) return
    if (educator.isSample) {
      setStoreEducators(educators.filter((item) => item.id !== educator.id))
      setSuccess('Sample educator removed from this workspace.')
      return
    }
    const response = await fetch(`/api/admin/educators/${educator.id}`, { method: 'DELETE' })
    if (!response.ok) {
      setEducatorError('This educator could not be removed. Please try again.')
      return
    }
    setSuccess(`${educator.name} was removed.`)
    await Promise.all([mutate('/api/admin/educators'), mutate('/api/library/educators')])
  }

  const uploadEducatorPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setEducatorError('Choose a JPG or PNG photo smaller than 5 MB.')
      return
    }
    setEducatorPhotoBusy(true)
    try {
      const blob = await upload(`matriclift/${adminId}/educators/${Date.now()}-${safeFileName(file.name)}`, file, {
        access: 'private',
        handleUploadUrl: '/api/admin/blob-upload',
        clientPayload: JSON.stringify({ purpose: 'educator-photo' }),
      })
      setEducatorForm((current) => ({ ...current, photo: blob.pathname }))
    } catch {
      setEducatorError('The photo could not be uploaded. Please try again.')
    } finally {
      setEducatorPhotoBusy(false)
    }
  }

  const setEducatorField = <K extends keyof EducatorForm>(key: K, value: EducatorForm[K]) => {
    setEducatorForm((current) => ({ ...current, [key]: value }))
  }

  const openEducatorReset = (educator: Educator) => {
    if (!educator.email) return
    setResetTarget(educator)
    setResetPasswordValue('')
    setResetError('')
  }

  const submitEducatorReset = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!resetTarget?.email) return
    const password = resetPasswordValue.trim()
    if (password.length < 8) { setResetError('Password must be at least 8 characters.'); return }
    setResetBusy(true)
    setResetError('')
    try {
      const response = await fetch('/api/admin/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetTarget.email, password }),
      })
      if (response.ok) {
        setSuccess(`Password reset for ${resetTarget.name}. They will need to sign in again.`)
        setResetTarget(null)
        setResetPasswordValue('')
      } else {
        const result = await response.json().catch(() => null)
        setResetError(result?.error || `No sign-in account found for ${resetTarget.email}. Create one in the Users tab first.`)
      }
    } finally {
      setResetBusy(false)
    }
  }

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'content' as const, label: isEducator ? 'My Subjects' : 'Content', icon: FolderOpen },
    ...(isEducator ? [] : [{ id: 'educators' as const, label: 'Educators', icon: Users }]),
    { id: 'quizzes' as const, label: 'Tests & Quizzes', icon: ClipboardList },
    { id: 'chats' as const, label: 'Chats', icon: MessageCircle },
    { id: 'sessions' as const, label: 'Session Requests', icon: CalendarClock },
    ...(canManageUsers ? [{ id: 'users' as const, label: 'Users', icon: ShieldCheck }] : []),
    { id: 'announcements' as const, label: 'Announcements', icon: Megaphone },
    { id: 'settings' as const, label: 'Settings', icon: GraduationCap },
  ]
  const primaryIds = isEducator ? ['dashboard', 'content', 'quizzes', 'chats'] : ['dashboard', 'content', 'chats', 'users']
  const shortLabels: Record<string, string> = { dashboard: 'Dashboard', content: isEducator ? 'My Subjects' : 'Content', quizzes: 'Tests', chats: 'Chats', users: 'Users' }
  const primaryTabs = primaryIds.map((id) => navItems.find((item) => item.id === id)).filter((item): item is (typeof navItems)[number] => Boolean(item))
  const moreTabs = navItems.filter((item) => !primaryIds.includes(item.id))
  const moreActive = moreTabs.some((item) => item.id === activeTab)

  useEffect(() => {
    if (!sheet) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setSheet(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet])
  const sampleLearners = learners.filter((learner) => learner.isSample).length
  const sampleRequests = sessionRequests.filter((item) => item.isSample && item.status === 'new').length
  const localDownloads = materials.reduce((sum, material) => sum + material.downloads, 0)
  const totalDownloads = summary?.totalDownloads || localDownloads
  const totalViews = materials.reduce((sum, material) => sum + material.views, 0)
  const totalLearners = summary?.totalLearners || sampleLearners
  const totalFiles = summary?.totalFiles || materials.length
  const newSessionRequests = summary?.newSessionRequests || sampleRequests
  const topMaterials = [...materials].sort((left, right) => right.views - left.views).slice(0, 4)
  const handleLogout = async () => {
    await authClient.signOut()
    useMatricLiftStore.getState().resetDemoData()
    router.push('/admin/login')
    router.refresh()
  }
  const scaleClass = textScale === 'A+' ? 'text-xl' : 'text-lg'

  return (
    <main className={`min-h-[100dvh] bg-[#e8f1fa] text-[#0f2748] ${scaleClass}`}>
      <div className="min-h-[100dvh] lg:flex">
        <aside className={`hidden w-72 shrink-0 flex-col border-r border-[#cfdeec] bg-[#dff0f7] px-5 py-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto ${sidebarCollapsed ? 'lg:hidden' : 'lg:flex'}`}>
          <Link href="/" className="mb-5 flex items-center gap-3 rounded-2xl p-2 text-[#0f2748] no-underline">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#1e4fa3] text-[#f4f9fd]"><GraduationCap size={26} /></span>
            <span className="text-2xl font-extrabold">Matric<span className="text-[#14a3a3]">Lift</span></span>
          </Link>
          <p className="mb-2 px-3 text-base font-bold uppercase tracking-[0.16em] text-[#667b95]">{isEducator ? 'Educator portal' : 'Admin portal'}</p>
          <nav className="flex flex-col gap-1" aria-label="Admin navigation">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => { setActiveTab(id); setSheet(null) }} className={`flex min-h-11 items-center gap-3 rounded-xl px-4 text-left font-semibold transition ${activeTab === id ? 'bg-[#1e4fa3] text-[#f4f9fd] shadow-sm' : 'text-[#35516f] hover:bg-[#f4f9fd]'}`}>
                <Icon size={20} />{label}
              </button>
            ))}
          </nav>
          <div className="mt-auto rounded-2xl bg-[#f4f9fd] p-3 shadow-sm">
            <p className="font-bold">{adminName}</p>
            <p className="mt-0.5 text-base text-[#536a84]">{isEducator ? 'Educator' : 'Administrator'}</p>
            <Link href="/" className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-[#1e4fa3] no-underline">Back to learner app <ArrowRight size={16} /></Link>
            <button className="mt-1 inline-flex min-h-11 w-full items-center gap-2 rounded-xl px-2 font-bold text-[#9a3345] transition hover:bg-[#fff0f2]" onClick={() => void handleLogout()}><LogOut size={17} /> Log out</button>
          </div>
        </aside>

        <section className="min-w-0 flex-1 pb-24 md:pb-8">
          <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-4 border-b border-[#cfdeec] bg-gradient-to-r from-[#dceafb] to-[#d8f1ee] px-4 py-3 sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button className="flex size-12 items-center justify-center rounded-xl bg-[#f4f9fd] text-[#1e4fa3]" onClick={() => { if (window.matchMedia('(min-width: 1024px)').matches) { setSidebarCollapsed((c) => !c) } else { setSheet((current) => current ? null : 'all') } }} aria-label={sheet ? 'Close navigation' : 'Open navigation'}>
                {sheet ? <X /> : <Menu />}
              </button>
              <div>
                <p className="text-lg font-semibold text-[#60758e]">MatricLift / {isEducator ? 'Educator' : 'Admin'}</p>
              </div>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="text-base text-[#536a84]">Signed in as <strong className="text-[#0f2748]">{adminName}</strong></span>
            </div>
          </header>

          {sheet && <div className="fixed inset-0 z-30 bg-[#0f274866] lg:hidden" onClick={() => setSheet(null)}>
            <nav className="absolute inset-x-0 bottom-0 flex max-h-[72dvh] flex-col gap-1 overflow-y-auto rounded-t-2xl border-t border-[#cfdeec] bg-[#f4f9fd] px-3 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-2 shadow-xl" aria-label={sheet === 'more' ? 'More pages' : 'Admin navigation'} onClick={(event) => event.stopPropagation()}>
              <div className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-[#cbdced]" />
              {(sheet === 'more' ? moreTabs : navItems).map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setActiveTab(id); setSheet(null) }} className={`flex min-h-11 items-center gap-3 rounded-xl px-4 text-left font-semibold ${activeTab === id ? 'bg-[#1e4fa3] text-[#f4f9fd]' : 'text-[#35516f] hover:bg-[#dff0f7]'}`}><Icon size={20} />{label}</button>)}
              <div className="my-1 border-t border-[#d4e1ed]" />
              <Link className="flex min-h-11 items-center gap-3 rounded-xl px-4 font-semibold text-[#35516f] no-underline" href="/" onClick={() => setSheet(null)}>Back to learner app <ArrowRight size={18} /></Link>
              <button className="flex min-h-11 items-center gap-3 rounded-xl px-4 font-semibold text-[#9a3345]" onClick={() => void handleLogout()}><LogOut size={20} /> Log out</button>
            </nav>
          </div>}

          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-7 lg:px-10 lg:py-8">
            {success && <div role="status" className="flex items-start gap-3 rounded-2xl border border-[#a6dacf] bg-[#e5f6f1] px-4 py-4 text-[#145e58]"><CheckCircle2 className="mt-0.5 shrink-0" size={20} /><p className="font-semibold">{success}</p><button className="ml-auto rounded-lg p-1" aria-label="Dismiss message" onClick={() => setSuccess('')}><X size={18} /></button></div>}
            {activeTab === 'dashboard' && <section className="space-y-6" aria-labelledby="overview-heading">
              <div className="rounded-3xl bg-gradient-to-br from-[#1e4fa3] via-[#225eaa] to-[#14a3a3] p-6 text-[#f4f9fd] shadow-md sm:p-8">
                <p className="font-bold uppercase tracking-[0.16em] text-[#d9eff6]">Good to see you</p>
                <h2 id="overview-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">Welcome back, {adminName.split(' ')[0]}.</h2>
                <p className="mt-2 max-w-2xl text-lg text-[#e0f1f6] sm:text-lg">Keep the learning library clear, current and easy to use for every MatricLift learner.</p>
                <div className="mt-5 flex flex-wrap gap-3"><button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#f5b83d] px-5 py-3 font-bold text-[#0f2748]" onClick={() => setActiveTab('content')}><Upload size={18} /> Upload material</button>{!isEducator && <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#d9eff6]/50 bg-[#f4f9fd]/10 px-5 py-3 font-bold text-[#f4f9fd]" onClick={() => openEducator()}><Plus size={18} /> Add educator</button>}</div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total learners', value: totalLearners.toLocaleString(), detail: 'Learner accounts', icon: UserRound, tint: 'bg-[#e6efff]' },
                  { label: 'Total files', value: totalFiles.toLocaleString(), detail: 'Learning library resources', icon: FileText, tint: 'bg-[#e4f6f2]' },
                  { label: 'Total downloads', value: totalDownloads.toLocaleString(), detail: 'Learners studying offline', icon: ArrowDownToLine, tint: 'bg-[#fff4df]' },
                  { label: 'New session requests', value: newSessionRequests.toLocaleString(), detail: 'Awaiting a response', icon: CalendarClock, tint: 'bg-[#efebff]' },
                ].map(({ label, value, detail, icon: Icon, tint }) => <article key={label} className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm"><div className={`flex size-12 items-center justify-center rounded-xl ${tint} text-[#1e4fa3]`}><Icon size={22} /></div><p className="mt-4 text-lg font-semibold text-[#536a84]">{label}</p><strong className="mt-1 block text-3xl font-extrabold">{value}</strong><p className="mt-1 text-lg text-[#6b7d92]">{detail}</p></article>)}
              </div>
              <p className="text-lg text-[#60758e]">Sample rows are labelled in the management lists. Live Neon data replaces the sample counts when it is available.</p>
              <section className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-xl font-extrabold">Most viewed files</h3><p className="mt-1 text-lg text-[#60758e]">Resources learners are opening most.</p></div><button className={buttonSecondary} onClick={() => setActiveTab('content')}>Manage files <ArrowRight size={16} /></button></div>
                {topMaterials.length ? <div className="divide-y divide-[#d4e1ed]">{topMaterials.map((material) => <div key={material.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span className="font-bold">{material.title}<small className="mt-1 block text-lg font-normal text-[#60758e]">{material.subject} · Term {material.term} · {folders.find((folder) => folder.id === material.type)?.name ?? material.type}</small></span><span className="rounded-full bg-[#dff0f7] px-3 py-1 text-lg font-bold text-[#1e4fa3]">{material.views} views</span></div>)}</div> : <div className="rounded-xl bg-[#e8f1fa] px-4 py-5 text-lg text-[#536a84]">No file views yet. Once resources are in the library, their activity will appear here.</div>}
              </section>
            </section>}

            {activeTab === 'content' && <section className="space-y-5" aria-labelledby="content-heading">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="content-heading" className="text-2xl font-extrabold">{isEducator ? 'My subjects' : 'Learning materials'}</h2>
                  <p className="mt-1 text-base text-[#536a84]">{isEducator ? 'Your allocated subjects — pick one to see its resources.' : 'Upload directly to the folder learners will use.'}</p>
                </div>
                <button className={buttonPrimary} onClick={() => setUploadOpen(true)}><Upload size={17} /> Upload files</button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {scopedSubjects.map((name) => {
                  const count = (materials ?? []).filter((item) => item.subject === name).length
                  const active = subjectFilter === name
                  return <button key={name} onClick={() => { setSubjectFilter(active ? 'All subjects' : name); if (!active) setUploadForm((current) => ({ ...current, subject: name })) }} className={`rounded-xl border px-4 py-3 text-left transition ${active ? 'border-[#1e4fa3] bg-[#dff0f7] ring-2 ring-[#1e4fa3]/30' : 'border-[#d4e1ed] bg-[#f4f9fd] hover:bg-[#dff0f7]'}`}>
                    <strong className="flex items-center justify-between gap-2 text-base text-[#0f2748]">{name}{active && <Check size={16} className="shrink-0 text-[#1e4fa3]" />}</strong>
                    <span className="mt-0.5 block text-sm text-[#60758e]">{count} resource{count === 1 ? '' : 's'}</span>
                  </button>
                })}
              </div>

              <section className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm" aria-labelledby="files-heading">
                <div className="mb-4"><h3 id="files-heading" className="text-xl font-extrabold">Manage files <span className="text-base font-normal text-[#60758e]">· {materials?.length ?? 0} files</span></h3></div>
                <label className="relative block"><span className="sr-only">Search learning files</span><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6b7d92]" size={18} /><input className={`${inputClass} pl-11`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, educator or file name" /></label>
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="block min-w-32 flex-1 font-semibold">Subject<select className={`${inputClass} mt-1.5`} value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}><option>All subjects</option>{scopedSubjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
                  <label className="block min-w-28 flex-1 font-semibold">Term<select className={`${inputClass} mt-1.5`} value={termFilter} onChange={(event) => setTermFilter(event.target.value)}><option>All terms</option>{[1, 2, 3, 4].map((term) => <option key={term} value={term}>{`Term ${term}`}</option>)}</select></label>
                  <label className="block min-w-32 flex-1 font-semibold">Folder<select className={`${inputClass} mt-1.5`} value={folderFilter} onChange={(event) => setFolderFilter(event.target.value)}><option>All folders</option>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label>
                  <label className="block min-w-28 flex-1 font-semibold">Type<select className={`${inputClass} mt-1.5`} value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}><option>All types</option><option value="video/">Video</option><option value="audio/">Audio</option><option value="application/pdf">PDF</option><option value="application/vnd.openxmlformats-officedocument.wordprocessingml.document">Word</option><option value="application/vnd.openxmlformats-officedocument.presentationml.presentation">PowerPoint</option><option value="image/">Image</option></select></label>
                  <label className="block min-w-28 flex-1 font-semibold">Status<select className={`${inputClass} mt-1.5`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All files</option><option value="published">Published</option><option value="draft">Drafts</option></select></label>
                  {filtersActive && <button className={buttonSecondary} onClick={() => { setSearch(''); setSubjectFilter('All subjects'); setTermFilter('All terms'); setFolderFilter('All folders'); setTypeFilter('All types'); setStatusFilter('All files') }}>Clear filters</button>}
                </div>
                {materialsError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">The materials list could not be loaded. Refresh and try again.</p>}
                {materialsLoading ? <div className="mt-5 space-y-3" aria-label="Loading files">{[1, 2, 3].map((item) => <div key={item} className="h-24 animate-pulse rounded-xl bg-[#e8f1fa]" />)}</div> : visibleMaterials.length ? <div className="mt-5 space-y-3">{visibleMaterials.map((material) => <article key={material.id} className="rounded-xl border border-[#d4e1ed] bg-[#e8f1fa] p-4">
                  <div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#dff0f7] text-[#1e4fa3]"><FileText size={21} /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="break-words font-bold">{material.title}</h4><span className={`rounded-full px-2.5 py-1 text-base font-bold ${material.status === 'published' ? 'bg-[#dff2e8] text-[#17654f]' : 'bg-[#fff4df] text-[#8a6010]'}`}>{material.status}</span>{material.isSample && <span className="rounded-full bg-[#fff4df] px-2.5 py-1 text-base font-bold text-[#765213]">Sample</span>}</div><p className="mt-1 text-base text-[#536a84]">{material.subject} · Term {material.term} · {folders.find((folder) => folder.id === material.type)?.name ?? material.type}</p><p className="mt-1 break-all text-base text-[#6b7d92]">{material.fileName} · {formatSize(material.sizeBytes)} · {new Date(material.createdAt).toLocaleDateString()}</p></div></div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button className={buttonSecondary} onClick={() => { setEditingMaterial(material); setEditForm({ title: material.title, description: material.description, subject: material.subject, term: material.term, type: material.type, year: material.year, educatorName: material.educatorName ?? '', status: material.status }) }}><Pencil size={16} /> Edit details / move</button>
                    <button className={buttonSecondary} onClick={() => void toggleMaterialStatus(material)}>{material.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                    {!material.isSample && <label className={`${buttonSecondary} cursor-pointer`}><Upload size={16} /> Replace file<input className="sr-only" type="file" accept=".mp4,.mp3,.pdf,.docx,.pptx,.jpg,.jpeg,.png" onChange={(event) => { const file = event.target.files?.[0]; if (file) void replaceMaterial(material, file); event.target.value = '' }} /></label>}
                    <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#e3b9bf] bg-[#fff0f2] px-4 py-2 font-semibold text-[#933b4b]" onClick={() => void deleteMaterial(material)}><Trash2 size={16} /> Delete</button>
                  </div>
                  {editingMaterial?.id === material.id && <div className="mt-4 grid gap-3 rounded-xl border border-[#cbdced] bg-[#f4f9fd] p-4 sm:grid-cols-2">
                    <label className="block font-semibold sm:col-span-2">Title<input className={`${inputClass} mt-1.5`} value={String(editForm.title ?? '')} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} /></label>
                    <label className="block font-semibold">Subject<select className={`${inputClass} mt-1.5`} value={String(editForm.subject ?? material.subject)} onChange={(event) => setEditForm({ ...editForm, subject: event.target.value })}>{scopedSubjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
                    <label className="block font-semibold">Term<select className={`${inputClass} mt-1.5`} value={String(editForm.term ?? material.term)} onChange={(event) => setEditForm({ ...editForm, term: Number(event.target.value) })}>{[1, 2, 3, 4].map((term) => <option key={term} value={term}>{`Term ${term}`}</option>)}</select></label>
                    <label className="block font-semibold">Folder<select className={`${inputClass} mt-1.5`} value={String(editForm.type ?? material.type)} onChange={(event) => setEditForm({ ...editForm, type: event.target.value })}>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label>
                    <label className="block font-semibold">Year<input className={`${inputClass} mt-1.5`} type="number" min="2000" max="2200" value={String(editForm.year ?? material.year)} onChange={(event) => setEditForm({ ...editForm, year: Number(event.target.value) })} /></label>
                    <label className="block font-semibold sm:col-span-2">Description<textarea className={`${inputClass} mt-1.5 min-h-20`} value={String(editForm.description ?? '')} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} /></label>
                    <label className="block font-semibold">Educator name<input className={`${inputClass} mt-1.5`} value={String(editForm.educatorName ?? '')} onChange={(event) => setEditForm({ ...editForm, educatorName: event.target.value })} /></label>
                    <label className="block font-semibold">Status<select className={`${inputClass} mt-1.5`} value={String(editForm.status ?? material.status)} onChange={(event) => setEditForm({ ...editForm, status: event.target.value as 'published' | 'draft' })}><option value="published">Published</option><option value="draft">Draft</option></select></label>
                    <div className="flex flex-wrap gap-2 sm:col-span-2"><button className={buttonPrimary} onClick={() => void saveMaterial()}>Save changes <Check size={17} /></button><button className={buttonSecondary} onClick={() => setEditingMaterial(null)}>Cancel</button></div>
                  </div>}
                </article>)}</div> : filtersActive ? <div className="mt-5 rounded-2xl bg-[#e8f1fa] px-5 py-8 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#dff0f7] text-[#1e4fa3]"><FolderOpen size={24} /></div><h4 className="mt-3 text-lg font-bold">No files match those filters</h4><p className="mt-1 text-base text-[#60758e]">Try another subject or folder.</p></div> : <div className="mt-5 rounded-2xl bg-[#e8f1fa] px-5 py-8 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#dff0f7] text-[#1e4fa3]"><FolderOpen size={24} /></div><h4 className="mt-3 text-lg font-bold">No files yet. Upload your first {subjectFilter === 'All subjects' ? scopedSubjects[0] ?? '' : subjectFilter} resource.</h4><button className={`${buttonPrimary} mt-4`} onClick={() => setUploadOpen(true)}><Upload size={16} /> Upload files</button></div>}
              </section>

              {uploadOpen && <div className="fixed inset-0 z-30 flex justify-end bg-[#0f274866]" onClick={() => setUploadOpen(false)}>
                <section className="h-full w-full max-w-lg overflow-y-auto border-l border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-xl sm:p-6" role="dialog" aria-modal="true" aria-labelledby="upload-heading" onClick={(event) => event.stopPropagation()}>
                  <div className="mb-5 flex items-start justify-between gap-3"><div><h3 id="upload-heading" className="text-xl font-extrabold">Upload files</h3><p className="mt-1 text-base text-[#60758e]">MP4, MP3, PDF, DOCX, PPTX, JPG or PNG. Up to 50 MB per file.</p></div><button className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fa] text-[#536a84] hover:bg-[#dff0f7]" aria-label="Close upload panel" onClick={() => setUploadOpen(false)}><X size={19} /></button></div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block font-semibold">Subject<select className={`${inputClass} mt-1.5`} value={uploadForm.subject} onChange={(event) => setUploadForm({ ...uploadForm, subject: event.target.value })}>{scopedSubjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
                    <label className="block font-semibold">Term<select className={`${inputClass} mt-1.5`} value={uploadForm.term} onChange={(event) => setUploadForm({ ...uploadForm, term: event.target.value })}>{[1, 2, 3, 4].map((term) => <option key={term} value={term}>Term {term}</option>)}</select></label>
                    <label className="block font-semibold sm:col-span-2">Folder<select className={`${inputClass} mt-1.5`} value={uploadForm.folder} onChange={(event) => setUploadForm({ ...uploadForm, folder: event.target.value })}>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select></label>
                    <label className="block font-semibold sm:col-span-2">Title <span className="font-normal text-[#60758e]">(optional for multiple files)</span><input className={`${inputClass} mt-1.5`} value={uploadForm.title} onChange={(event) => setUploadForm({ ...uploadForm, title: event.target.value })} placeholder="e.g. Quadratic equations: worked examples" /></label>
                    <label className="block font-semibold sm:col-span-2">Description<textarea className={`${inputClass} mt-1.5 min-h-24 resize-y`} value={uploadForm.description} onChange={(event) => setUploadForm({ ...uploadForm, description: event.target.value })} placeholder="What will learners learn from this resource?" /></label>
                    <label className="block font-semibold">Year<input className={`${inputClass} mt-1.5`} type="number" min="2000" max="2200" value={uploadForm.year} onChange={(event) => setUploadForm({ ...uploadForm, year: event.target.value })} /></label>
                    <label className="block font-semibold">Educator name<input className={`${inputClass} mt-1.5`} value={uploadForm.educatorName} onChange={(event) => setUploadForm({ ...uploadForm, educatorName: event.target.value })} placeholder="Optional" /></label>
                    <label className="block font-semibold sm:col-span-2">Publish<select className={`${inputClass} mt-1.5`} value={uploadForm.status} onChange={(event) => setUploadForm({ ...uploadForm, status: event.target.value as 'published' | 'draft' })}><option value="published">Publish now</option><option value="draft">Save as draft</option></select></label>
                  </div>
                  <div className={`mt-5 rounded-2xl border-2 border-dashed p-5 text-center transition ${dragActive ? 'border-[#14a3a3] bg-[#e4f6f2]' : 'border-[#b9cde0] bg-[#e8f1fa]'}`} onDragOver={(event) => { event.preventDefault(); setDragActive(true) }} onDragLeave={() => setDragActive(false)} onDrop={onDropFiles}>
                    <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-[#dff0f7] text-[#1e4fa3]"><Upload size={23} /></div>
                    <p className="mt-3 font-bold">Drag files here, or choose from your device</p>
                    <p className="mt-1 text-base text-[#60758e]">You can select more than one file at a time.</p>
                    <label className={`${buttonPrimary} mt-4 cursor-pointer`}><Upload size={18} /> Choose files<input className="sr-only" type="file" multiple accept=".mp4,.mp3,.pdf,.docx,.pptx,.jpg,.jpeg,.png" onChange={onFileChange} /></label>
                  </div>
                  {uploadError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">{uploadError}</p>}
                  {jobs.length > 0 && <div className="mt-5 space-y-3" aria-live="polite"><h4 className="font-bold">Upload progress</h4>{jobs.map((job) => <div key={job.id} className="rounded-xl border border-[#d4e1ed] bg-[#e8f1fa] p-4"><div className="flex items-start justify-between gap-3"><span className="min-w-0 break-all font-semibold">{job.name}<small className={`mt-1 block text-base font-normal ${job.state === 'error' ? 'text-[#9a3345]' : 'text-[#60758e]'}`}>{job.message || (job.state === 'uploading' ? `Uploading ${job.progress}%` : 'Saved')}</small></span>{job.state === 'saved' ? <CheckCircle2 className="shrink-0 text-[#148575]" /> : job.state === 'error' ? <X className="shrink-0 text-[#a44354]" /> : <LoaderCircle className="shrink-0 animate-spin text-[#1e4fa3]" />}</div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#d4e1ed]"><div className={`h-full rounded-full transition-all ${job.state === 'error' ? 'bg-[#c05667]' : 'bg-[#14a3a3]'}`} style={{ width: `${job.progress}%` }} /></div></div>)}</div>}
                </section>
              </div>}
            </section>}

            {activeTab === 'educators' && !isEducator && <section className="space-y-6" aria-labelledby="educators-heading">
              <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">People who help learners grow</p><h2 id="educators-heading" className="mt-1 text-3xl font-extrabold">Educator management</h2><p className="mt-2 text-lg text-[#536a84]">Contact details, rates and visibility update in the learner directory.</p></div><button className={buttonPrimary} onClick={() => openEducator()}><Plus size={18} /> Add educator</button></div>
              {educatorsError && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">The educator list could not be loaded. Refresh and try again.</p>}
              {editingEducator && <form onSubmit={saveEducator} className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-start justify-between gap-3"><div><h3 className="text-xl font-extrabold">{educatorForm.id ? 'Edit educator' : 'Add an educator'}</h3><p className="mt-1 text-lg text-[#60758e]">Fields marked required are shown to learners.</p></div><button type="button" className="flex size-11 items-center justify-center rounded-xl bg-[#e8f1fa]" aria-label="Close educator form" onClick={() => setEditingEducator(false)}><X /></button></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block font-semibold">Full name<input required className={`${inputClass} mt-2`} value={educatorForm.name} onChange={(event) => setEducatorField('name', event.target.value)} /></label>
                  <label className="block font-semibold">Email (optional)<input type="email" className={`${inputClass} mt-2`} value={educatorForm.email} onChange={(event) => setEducatorField('email', event.target.value)} /></label>
                  <label className="block font-semibold">Phone number<input required type="tel" autoComplete="tel" placeholder="082 264 8067 or +27 82 264 8067" className={`${inputClass} mt-2`} value={educatorForm.phone} onChange={(event) => setEducatorField('phone', event.target.value)} /></label>
                  <label className="block font-semibold">WhatsApp number<input required type="tel" autoComplete="tel" placeholder="082 264 8067 or +27 82 264 8067" className={`${inputClass} mt-2`} value={educatorForm.whatsapp ?? ''} onChange={(event) => setEducatorField('whatsapp', event.target.value)} /><span className="mt-1 block text-base font-normal text-[#60758e]">Use a 10-digit South African number or +27 format. Saved in wa.me format automatically.</span></label>
                  <label className="block font-semibold">Rate per hour (R)<input type="number" min="0" max="10000" className={`${inputClass} mt-2`} value={educatorForm.fee || ''} onChange={(event) => setEducatorField('fee', Number(event.target.value))} placeholder="Ask educator" /></label>
                  <label className="block font-semibold">Rating (optional)<input type="number" min="0" max="5" step="0.1" className={`${inputClass} mt-2`} value={educatorForm.rating} onChange={(event) => setEducatorField('rating', event.target.value)} placeholder="Set when available" /></label>
                  <label className="block font-semibold">Availability (optional)<input className={`${inputClass} mt-2`} value={educatorForm.availability} onChange={(event) => setEducatorField('availability', event.target.value)} placeholder="Weekdays, 3–7pm" /></label>
                  <label className="block font-semibold">Languages (optional)<input className={`${inputClass} mt-2`} value={educatorForm.languages} onChange={(event) => setEducatorField('languages', event.target.value)} placeholder="English, isiZulu" /></label>
                  <label className="block font-semibold sm:col-span-2">Short bio<textarea className={`${inputClass} mt-2 min-h-24`} value={educatorForm.bio} onChange={(event) => setEducatorField('bio', event.target.value)} placeholder="Experienced Matric educator" /></label>
                  <label className="block font-semibold sm:col-span-2">Session fee notes<textarea className={`${inputClass} mt-2 min-h-20`} value={educatorForm.feeNotes} onChange={(event) => setEducatorField('feeNotes', event.target.value)} /></label>
                  <fieldset className="sm:col-span-2"><legend className="font-semibold">Subjects taught</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{scopedSubjects.map((subject) => <label key={subject} className="flex min-h-11 items-center gap-3 rounded-xl bg-[#e8f1fa] px-4"><input type="checkbox" className="size-5 accent-[#1e4fa3]" checked={educatorForm.subjects.includes(subject)} onChange={(event) => setEducatorField('subjects', event.target.checked ? [...educatorForm.subjects, subject] : educatorForm.subjects.filter((item) => item !== subject))} /><span>{subject}</span></label>)}</div></fieldset>
                  <div className="sm:col-span-2"><span className="font-semibold">Educator photo</span><div className="mt-2 flex flex-wrap items-center gap-3"><button type="button" className={buttonSecondary} onClick={() => photoInput.current?.click()} disabled={educatorPhotoBusy}>{educatorPhotoBusy ? <LoaderCircle className="animate-spin" size={18} /> : <ImagePlus size={18} />}{educatorPhotoBusy ? 'Uploading photo' : educatorForm.photo ? 'Change photo' : 'Upload JPG or PNG'}</button><input ref={photoInput} className="sr-only" type="file" accept="image/jpeg,image/png" onChange={(event) => void uploadEducatorPhoto(event)} /><span className="text-lg text-[#60758e]">Private photo storage · up to 5 MB</span></div></div>
                  <label className="flex min-h-11 items-center gap-3 rounded-xl bg-[#e8f1fa] px-4 sm:col-span-2"><input type="checkbox" className="size-5 accent-[#1e4fa3]" checked={educatorForm.visible} onChange={(event) => setEducatorField('visible', event.target.checked)} /><span className="font-semibold">Show educator in the learner directory</span></label>
                </div>
                {educatorError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">{educatorError}</p>}
                <div className="mt-5 flex flex-wrap gap-3"><button type="submit" className={buttonPrimary}><Check size={18} /> Save educator</button><button type="button" className={buttonSecondary} onClick={() => setEditingEducator(false)}>Cancel</button></div>
              </form>}
              {educatorsLoading && !educators.length ? <div className="h-64 animate-pulse rounded-2xl bg-[#dff0f7]" aria-label="Loading educators" /> : educators.length ? <div className="overflow-x-auto rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] shadow-sm"><table className="w-full min-w-[820px] border-collapse text-left">
                <thead><tr className="bg-[#e8f1fa] text-base font-bold text-[#536a84]"><th scope="col" className="px-5 py-4">Educator</th><th scope="col" className="px-5 py-4">Subjects</th><th scope="col" className="px-5 py-4">Contact</th><th scope="col" className="px-5 py-4">Rate</th><th scope="col" className="px-5 py-4">Status</th><th scope="col" className="px-5 py-4"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>{educators.map((educator) => <tr key={educator.id} className="border-t border-[#d4e1ed] align-middle">
                  <td className="px-5 py-4"><span className="flex items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-full font-bold text-[#1e4fa3]" style={{ backgroundColor: educator.color }}>{educator.photo ? <img src={`/api/educators/${encodeURIComponent(educator.id)}/photo`} alt="" className="size-full rounded-full object-cover" /> : educator.initials}</span><span><strong className="block text-lg">{educator.name}</strong>{educator.rating ? <small className="text-base text-[#60758e]">★ {educator.rating}</small> : null}</span></span></td>
                  <td className="px-5 py-4 text-lg text-[#35516f]">{educator.subject}</td>
                  <td className="px-5 py-4"><span className="block text-lg text-[#35516f]">{formatSouthAfricanNumber(educator.phone)}</span>{educator.email ? <small className="block text-base text-[#60758e]">{educator.email}</small> : null}</td>
                  <td className="px-5 py-4 text-lg font-semibold text-[#35516f]">{educator.fee > 0 ? `R${educator.fee}/hr` : 'Ask educator'}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-base font-bold ${educator.visible ? 'bg-[#dff2e8] text-[#17654f]' : 'bg-[#e8f1fa] text-[#60758e]'}`}>{educator.visible ? 'Visible' : 'Hidden'}</span></td>
                  <td className="px-5 py-4"><span className="flex justify-end gap-2"><button className="inline-flex min-h-11 items-center rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-3 font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7] disabled:opacity-40" onClick={() => openEducatorReset(educator)} disabled={!educator.email} title={educator.email ? `Reset sign-in password for ${educator.email}` : 'No sign-in account linked'} aria-label={`Reset password for ${educator.name}`}><KeyRound size={16} /></button><button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-3 font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7]" onClick={() => openEducator(educator)} aria-label={`Edit ${educator.name}`}><Pencil size={16} /> Edit</button><button className="inline-flex min-h-11 items-center rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-3 font-semibold text-[#35516f] transition hover:bg-[#dff0f7]" onClick={() => void toggleEducator(educator)}>{educator.visible ? 'Hide' : 'Show'}</button><button className="inline-flex min-h-11 items-center rounded-xl border border-[#e3b9bf] bg-[#fff0f2] px-3 font-semibold text-[#933b4b] transition hover:bg-[#ffe3e7]" onClick={() => void deleteEducator(educator)} aria-label={`Delete ${educator.name}`}><Trash2 size={16} /></button></span></td>
                </tr>)}</tbody>
              </table></div> : <div className="rounded-2xl bg-[#f4f9fd] px-6 py-8 text-center"><Users className="mx-auto text-[#1e4fa3]" size={26} /><h3 className="mt-3 text-lg font-bold">No educators yet</h3><p className="mt-1 text-lg text-[#60758e]">Add an educator to help learners find the support they need.</p><button className={`${buttonPrimary} mt-4`} onClick={() => openEducator()}><Plus size={17} /> Add educator</button></div>}
            </section>}

            {activeTab === 'users' && canManageUsers && <AdminUsersSection currentAdminId={adminId} onChange={setSuccess} />}

            {activeTab === 'quizzes' && <AdminQuizzesSection subjectScope={allowedSubjects ?? null} onChange={setSuccess} />}

            {activeTab === 'chats' && <AdminChatsSection />}

            {(activeTab === 'sessions' || activeTab === 'announcements') && <AdminManagementSections activeTab={activeTab} onChange={setSuccess} subjectScope={allowedSubjects ?? null} />}

            {activeTab === 'settings' && <section className="space-y-6" aria-labelledby="settings-heading">
              <div><p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Make MatricLift comfortable to use</p><h2 id="settings-heading" className="mt-1 text-3xl font-extrabold">App settings</h2><p className="mt-2 text-lg text-[#536a84]">Text size changes apply to this admin screen for the current visit.</p></div>
              <section className="max-w-2xl rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6"><h3 className="text-xl font-extrabold">Text size</h3><p className="mt-1 text-lg text-[#60758e]">Choose a comfortable reading size.</p><div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Admin text size">{(['A-', 'A', 'A+'] as const).map((value) => <button key={value} className={`min-h-11 min-w-16 rounded-xl border px-4 py-3 font-bold ${textScale === value ? 'border-[#1e4fa3] bg-[#1e4fa3] text-[#f4f9fd]' : 'border-[#cbdced] bg-[#e8f1fa] text-[#1e4fa3]'}`} aria-pressed={textScale === value} onClick={() => setTextScale(value)}>{value}</button>)}</div></section>
              <AdminPasswordForm />
              <section className="max-w-2xl rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6"><h3 className="text-xl font-extrabold">One-on-one fee notice</h3><p className="mt-2 text-lg text-[#536a84]">One-on-one sessions attract additional fees. Confirm fees directly with the educator.</p><p className="mt-2 text-lg text-[#60758e]">This notice is shown on educator profiles so learners know to agree on pricing before booking.</p></section>
            </section>}
          </div>
        </section>
      </div>
      {resetTarget && <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0f2748]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="reset-password-title" onClick={() => setResetTarget(null)}>
        <form className="w-full max-w-md rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-xl sm:p-6" onSubmit={submitEducatorReset} onClick={(event) => event.stopPropagation()}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Reset password</p>
              <h3 id="reset-password-title" className="mt-1 text-xl font-extrabold">{resetTarget.name}</h3>
              <p className="mt-1 text-lg text-[#60758e]">New sign-in password for {resetTarget.email}. They will be signed out everywhere.</p>
            </div>
            <button type="button" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fa]" aria-label="Close" onClick={() => setResetTarget(null)}><X /></button>
          </div>
          <label className="mt-4 block font-semibold">New password<input type="password" autoComplete="new-password" minLength={8} required className={`${inputClass} mt-2`} value={resetPasswordValue} onChange={(event) => setResetPasswordValue(event.target.value)} placeholder="Minimum 8 characters" /></label>
          {resetError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">{resetError}</p>}
          <div className="mt-5 flex flex-wrap gap-3"><button type="submit" className={buttonPrimary} disabled={resetBusy}>{resetBusy ? 'Saving…' : 'Reset password'}</button><button type="button" className={buttonSecondary} onClick={() => setResetTarget(null)}>Cancel</button></div>
        </form>
      </div>}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[#cfdeec] bg-[#f4f9fd]/95 px-1 pb-[calc(env(safe-area-inset-bottom)+4px)] pt-1 backdrop-blur md:hidden" aria-label="Primary tabs">
        {primaryTabs.map(({ id, icon: Icon }) => <button key={id} onClick={() => setActiveTab(id)} className={`relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg font-semibold ${activeTab === id ? 'text-[#1e4fa3]' : 'text-[#667b95]'}`} aria-current={activeTab === id ? 'page' : undefined}>{activeTab === id && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#1e4fa3]" />}<Icon size={20} /><span className="text-xs leading-tight">{shortLabels[id]}</span></button>)}
        <button onClick={() => setSheet('more')} aria-expanded={sheet === 'more'} className={`relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg font-semibold ${moreActive || sheet === 'more' ? 'text-[#1e4fa3]' : 'text-[#667b95]'}`}>{(moreActive || sheet === 'more') && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[#1e4fa3]" />}<Ellipsis size={20} /><span className="text-xs leading-tight">More</span></button>
      </nav>
    </main>
  )
}
