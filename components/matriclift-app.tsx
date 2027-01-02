'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { type AnnouncementRecord, type EducatorRecord, type MaterialRecord, type SessionRequestRecord, useMatricLiftStore } from '@/lib/store'
import { formatSouthAfricanNumber } from '@/lib/educator-validation'
import { LearnerAuthForm } from '@/components/learner-auth-form'
import { LearnerQuizzes } from '@/components/learner-quizzes'
import { LearnerChats } from '@/components/learner-chats'
import { SubjectBot } from '@/components/subject-bot'
import { AuthShell } from '@/components/auth-shell'
import { upload } from '@/lib/blob-upload'
import { authClient } from '@/lib/auth-client'
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, AudioLines, BookOpen, Bookmark, BriefcaseBusiness,
  Calculator, CalendarClock, Check, CheckCircle2, ChevronDown, Clock3, Download, Eye, FileText, FlaskConical,
  ClipboardList, Ellipsis, GraduationCap, Headphones, Home, Languages, Leaf, Map, Menu, MessageCircle, Moon, Play, Search, Send,
  Sun, Users, Video, X, ChartNoAxesColumnIncreasing, LogOut, Megaphone, type LucideIcon,
} from 'lucide-react'

type Subject = { name: string; icon: LucideIcon; color: string; tint: string; short: string }
type Folder = { name: string; icon: LucideIcon; key: string; count: number }
type Educator = { id?: string; name: string; subject: string; initials: string; color: string; bio: string; rating: string; fee: number; languages: string; availability: string; phone: string; email: string; whatsapp?: string | null; photoUrl?: string | null; feeNotes?: string; visible?: boolean }
type LibraryMaterial = { id: string; title: string; description: string; type: string; subject: string; term: number; fileName: string; contentType: string; sizeBytes: number; year: number; createdAt: string; educatorName: string | null; url: string }
type PublicList<T> = { initialized: boolean; items: T[] }
type LibraryAnnouncement = Pick<AnnouncementRecord, 'id' | 'title' | 'body' | 'status' | 'createdAt'>
type LearnerFile = { title: string; type: string; size: string; date: string; year: string; educator: string; id?: string; url?: string; contentType?: string }
const libraryFetcher = async (url: string) => { const response = await fetch(url); if (!response.ok) throw new Error('Could not load the MatricLift library.'); return response.json() }
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
const titleCase = (value: string) => value.split(' ').map((part) => part ? part.charAt(0).toUpperCase() + part.slice(1) : '').join(' ')

const allSubjects: Subject[] = [
  { name: 'Mathematics', icon: Calculator, color: '#1e4fa3', tint: '#e5eefb', short: 'MATH' },
  { name: 'Accounting', icon: ChartNoAxesColumnIncreasing, color: '#148f88', tint: '#e4f6f2', short: 'ACC' },
  { name: 'Mathematical Literacy', icon: BookOpen, color: '#6675c7', tint: '#eceeff', short: 'MATH LIT' },
  { name: 'Physical Sciences', icon: FlaskConical, color: '#4388b5', tint: '#e7f2f8', short: 'SCIENCE' },
  { name: 'Economics', icon: BriefcaseBusiness, color: '#628da3', tint: '#e8f2f5', short: 'ECON' },
  { name: 'Life Sciences', icon: Leaf, color: '#5b9c82', tint: '#e7f3ee', short: 'LIFE SCI' },
  { name: 'Geography', icon: Map, color: '#7b9b76', tint: '#edf4e9', short: 'GEO' },
  { name: 'Business Studies', icon: Users, color: '#6087b8', tint: '#e9f0f8', short: 'BUSINESS' },
]
const folderTypes: Omit<Folder, 'count'>[] = [
  { name: 'Class Recordings', icon: Video, key: 'recordings' },
  { name: 'Study Material', icon: FileText, key: 'study' },
  { name: 'Previous Question Papers', icon: BookOpen, key: 'papers' },
  { name: 'Memos', icon: CheckCircle2, key: 'memos' },
]
export function MatricLiftApp({ initialUser }: { initialUser: { id: string; name: string; email: string; subjects?: string[] } | null }) {
  const router = useRouter()
  const [section, setSection] = useState('Home')
  const [subject, setSubject] = useState<Subject | null>(null)
  const [term, setTerm] = useState<number | null>(null)
  const [folder, setFolder] = useState<Folder | null>(null)
  const [query, setQuery] = useState('')
  const [educatorFilter, setEducatorFilter] = useState('All subjects')
  const [selectedEducator, setSelectedEducator] = useState<Educator | null>(null)
  const [selectedSessionSubject, setSelectedSessionSubject] = useState('')
  const [whatsAppSubjects, setWhatsAppSubjects] = useState<Record<string, string>>({})
  const [sessionOpen, setSessionOpen] = useState(false)
  const [sessionSent, setSessionSent] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [requestBusy, setRequestBusy] = useState(false)
  const [savedFiles, setSavedFiles] = useState<string[]>([])
  const [viewer, setViewer] = useState<LearnerFile | null>(null)
  const [completed, setCompleted] = useState<string[]>([])
  const [dark, setDark] = useState(false)
  const [textSize, setTextSize] = useState<'A-' | 'A' | 'A+'>('A')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [navSheet, setNavSheet] = useState(false)
  const [navCollapsed, setNavCollapsed] = useState(false)
  const [sort, setSort] = useState('Newest first')
  const [year, setYear] = useState('All years')
  const [role, setRole] = useState('Grade 12 learner')
  const [signedIn, setSignedIn] = useState(Boolean(initialUser))
  const [learnerName, setLearnerName] = useState(initialUser?.name ?? 'Thandi Nkosi')
  const [learnerEmail, setLearnerEmail] = useState(initialUser?.email ?? '')
  const learnerSubjects = useMemo(() => new Set(initialUser?.subjects ?? []), [initialUser])
  const subjects = learnerSubjects.size ? allSubjects.filter((item) => learnerSubjects.has(item.name)) : allSubjects
  const { data: libraryMaterials } = useSWR<PublicList<LibraryMaterial>>(signedIn ? '/api/library/materials' : null, libraryFetcher)
  const { data: libraryEducators } = useSWR<PublicList<Educator>>(signedIn ? '/api/library/educators' : null, libraryFetcher)
  const { data: libraryAnnouncements } = useSWR<PublicList<LibraryAnnouncement>>(signedIn ? '/api/library/announcements' : null, libraryFetcher)
  const { data: mySessionRequests } = useSWR<{ id: string; subject: string; preferredTime: string; status: string; meetingLink?: string | null; educatorReply?: string | null; createdAt: string }[]>(signedIn ? '/api/session-requests' : null, libraryFetcher, { refreshInterval: 15000 })
  const sharedFiles = useMatricLiftStore((state) => state.files)
  const sharedEducators = useMatricLiftStore((state) => state.educators)
  const sharedAnnouncements = useMatricLiftStore((state) => state.announcements)
  const sharedSessionRequests = useMatricLiftStore((state) => state.sessionRequests)
  const setSharedFiles = useMatricLiftStore((state) => state.setFiles)
  const setSharedEducators = useMatricLiftStore((state) => state.setEducators)
  const setSharedAnnouncements = useMatricLiftStore((state) => state.setAnnouncements)
  const setSharedSessionRequests = useMatricLiftStore((state) => state.setSessionRequests)

  useEffect(() => {
    if (libraryMaterials?.initialized) setSharedFiles(libraryMaterials.items as MaterialRecord[])
  }, [libraryMaterials, setSharedFiles])
  useEffect(() => {
    if (libraryEducators?.initialized) setSharedEducators(libraryEducators.items as EducatorRecord[])
  }, [libraryEducators, setSharedEducators])
  useEffect(() => {
    if (libraryAnnouncements?.initialized) setSharedAnnouncements(libraryAnnouncements.items as AnnouncementRecord[])
  }, [libraryAnnouncements, setSharedAnnouncements])

  const seededEducators = sharedEducators.filter((educator) => educator.isSample)
  const liveEducators = libraryEducators?.initialized
    ? libraryEducators.items
    : sharedEducators.filter((educator) => !educator.isSample).map((educator) => ({ ...educator, photoUrl: educator.photoUrl ?? (educator.photo ? `/api/educators/${encodeURIComponent(educator.id)}/photo` : null) }))
  const directoryEducators = [...seededEducators, ...liveEducators].filter((educator) => educator.visible !== false && (!learnerSubjects.size || educator.subject.split(',').map((value) => value.trim()).some((name) => learnerSubjects.has(name))))
  const filteredEducators = directoryEducators.filter((educator) => educatorFilter === 'All subjects' || educator.subject.split(',').map((value) => value.trim()).includes(educatorFilter))
  const announcementSource = libraryAnnouncements?.initialized && !sharedAnnouncements.some((announcement) => !announcement.isSample)
    ? libraryAnnouncements.items as AnnouncementRecord[]
    : sharedAnnouncements
  const visibleAnnouncements = announcementSource.filter((announcement) => announcement.status === 'published').slice(0, 3)
  const [tab, setTab] = useState('Overview')

  const goSection = (next: string) => { setSection(next); setSubject(null); setTerm(null); setFolder(null); setSelectedEducator(null); setMobileMenu(false); setNavSheet(false); setTab('Overview') }
  const submitSessionRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRequestError('')
    setRequestBusy(true)
    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/session-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: formData.get('subject'),
          topic: formData.get('topic'),
          date: formData.get('date'),
          time: formData.get('time'),
          mode: formData.get('mode'),
          phone: formData.get('phone'),
          notes: formData.get('notes'),
          educatorName: selectedEducator?.name,
        }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) {
        setRequestError(result?.error || 'Your request could not be sent. Please try again.')
        return
      }
      setSharedSessionRequests([result as SessionRequestRecord, ...sharedSessionRequests.filter((item) => !item.isSample)])
      setSessionSent(true)
    } catch {
      setRequestError('Your request could not be sent. Check your connection and try again.')
    } finally {
      setRequestBusy(false)
    }
  }
  const openSubject = (item: Subject) => { setSubject(item); setSection('Subjects'); setTerm(null); setFolder(null) }
  const handleSignOut = async () => {
    await authClient.signOut()
    useMatricLiftStore.getState().resetDemoData()
    setSignedIn(false)
    router.refresh()
  }
  const files = useMemo<LearnerFile[]>(() => {
    const hasRealSharedFiles = sharedFiles.some((item) => !item.isSample)
    const source = libraryMaterials?.initialized && !hasRealSharedFiles
      ? libraryMaterials.items as MaterialRecord[]
      : sharedFiles
    const hasSampleEntry = Boolean(subject && folder && sharedFiles.some((item) => item.isSample && item.subject === subject.name && item.term === term && item.type === folder.key))
    const liveItems = subject && folder && (libraryMaterials?.initialized || hasRealSharedFiles || hasSampleEntry)
      ? source.filter((item) => item.status === 'published' && item.subject === subject.name && item.term === term && item.type === folder.key).map((item) => ({
          id: item.id,
          title: item.title,
          type: item.contentType.startsWith('video/') ? 'Video lesson' : item.contentType.startsWith('audio/') ? 'Audio lesson' : item.contentType === 'application/pdf' ? 'PDF document' : item.contentType.startsWith('image/') ? 'Image' : item.contentType.includes('word') ? 'Word document' : item.contentType.includes('presentation') ? 'Slides' : 'Document',
          size: item.sizeBytes >= 1024 * 1024 ? `${(item.sizeBytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(item.sizeBytes / 1024))} KB`,
          date: new Date(item.createdAt).toLocaleDateString('en-ZA'),
          year: String(item.year),
          educator: item.educatorName || 'MatricLift team',
          url: item.isSample ? undefined : `/api/materials/${encodeURIComponent(item.id)}/file`,
          contentType: item.contentType,
        }))
      : null
    const list = liveItems ?? []
    return [...list].filter((file) => year === 'All years' || file.year === year).sort((a, b) => sort === 'Newest first' ? b.year.localeCompare(a.year) : a.year.localeCompare(b.year))
  }, [subject, term, folder, year, sort, libraryMaterials, sharedFiles])
  const learnerMaterials = (libraryMaterials?.items ?? []).filter((item) => !learnerSubjects.size || learnerSubjects.has(item.subject))
  const progressFor = (name: string) => { const items = (libraryMaterials?.items ?? []).filter((m) => m.subject === name); return items.length ? Math.round((items.filter((m) => completed.includes(m.title)).length / items.length) * 100) : 0 }
  const latestMaterial = learnerMaterials[0]
  const recentMaterials = learnerMaterials.slice(0, 3)
  const [resourceMsg, setResourceMsg] = useState('')
  const viewKind = (contentType?: string) => {
    const type = contentType ?? ''
    return type.startsWith('video/') ? 'video' : type.startsWith('audio/') ? 'audio' : type === 'application/pdf' ? 'pdf' : type.startsWith('image/') ? 'image' : 'doc'
  }
  const downloadForOffline = async (file: LearnerFile) => {
    if (!file.url) return
    setSavedFiles((current) => current.includes(file.title) ? current : [...current, file.title])
    try {
      const cache = await caches.open('matriclift-offline')
      await cache.add(file.url)
    } catch { /* file stays bookmarked even if caching fails */ }
  }
  useEffect(() => {
    if (!viewer) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setViewer(null); setNavSheet(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [viewer])
  useEffect(() => {
    const clearShot = (event: KeyboardEvent) => { if (event.key === 'PrintScreen' && navigator.clipboard) navigator.clipboard.writeText('').catch(() => {}) }
    const blockMenu = (event: MouseEvent) => { if ((event.target as HTMLElement).closest('.viewer-panel, .file-list')) event.preventDefault() }
    window.addEventListener('keyup', clearShot)
    document.addEventListener('contextmenu', blockMenu)
    return () => { window.removeEventListener('keyup', clearShot); document.removeEventListener('contextmenu', blockMenu) }
  }, [])
  const openMaterial = (item: (typeof learnerMaterials)[number]) => { const match = subjects.find((entry) => entry.name === item.subject); if (!match) return; setSubject(match); setTerm(item.term); setFolder((folderTypes.find((folder) => folder.key === item.type) ?? folderTypes[1]) as Folder) }
  const submitEducatorResource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('file')
    setResourceMsg('')
    try {
      if (!(file instanceof File) || !file.size) { setResourceMsg('Choose a file to upload.'); return }
      const pathname = `matriclift/${initialUser?.id ?? 'me'}/materials/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]+/g, '-')}`
      const blob = await upload(pathname, file, { access: 'private', handleUploadUrl: '/api/admin/blob-upload', clientPayload: JSON.stringify({ purpose: 'material' }) })
      const response = await fetch('/api/admin/materials', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: form.get('resourceTitle'), subject: form.get('subject'), term: Number(form.get('term')), type: form.get('folder'), year: new Date().getFullYear(), description: form.get('description'), fileName: file.name, contentType: file.type || 'application/octet-stream', sizeBytes: file.size, pathname: blob.pathname, url: blob.url }) })
      const body = await response.json().catch(() => null)
      setResourceMsg(response.ok ? 'Saved. Learners can see it in the library now.' : (body?.error || 'Only the educator account can publish files. Use Educator sign in.'))
    } catch { setResourceMsg('Only the educator account can publish files. Use Educator sign in.') }
  }
  const filteredSubjects = subjects.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
  const prettyName = titleCase(learnerName)
  const watermarkText = `${prettyName} · ${learnerEmail || 'MatricLift learner'}`
  const Watermark = () => <div className="wm-layer" aria-hidden="true">{Array.from({ length: 48 }).map((_, index) => <span key={index} className="wm-item">{watermarkText}</span>)}</div>
  const materialCountFor = (name: string) => libraryMaterials?.initialized ? libraryMaterials.items.filter((material) => material.subject === name).length : 0
  const sortedSubjects = [...filteredSubjects].sort((a, b) => materialCountFor(b.name) - materialCountFor(a.name))
  const navItems = [
    { name: 'Home', icon: Home }, { name: 'Subjects', icon: BookOpen }, { name: 'Tests', icon: ClipboardList }, { name: 'Chats', icon: MessageCircle }, { name: 'Educators', icon: Users }, { name: 'Downloads', icon: Download }, { name: 'Profile', icon: GraduationCap },
  ]
  const primaryNav = navItems.slice(0, 4)
  const moreNav = navItems.slice(4)
  const moreActive = moreNav.some((item) => item.name === section)
  const breadcrumb = <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#8490a3]"><button onClick={() => goSection('Home')} className="hover:text-[#15356a]">Home</button>{subject && <><span>/</span><button onClick={() => { setTerm(null); setFolder(null) }} className="hover:text-[#15356a]">{subject.name}</button></>}{term && <><span>/</span><button onClick={() => setFolder(null)} className="hover:text-[#15356a]">Term {term}</button></>}{folder && <><span>/</span><span className="font-semibold text-[#25324a]">{folder.name}</span></>}</div>

  if (!signedIn) return <AuthShell><LearnerAuthForm role={role} onRoleChange={setRole} onAuthenticated={(name, email) => { setLearnerName(name); setLearnerEmail(email); setSignedIn(true); router.refresh() }} /></AuthShell>

  return <main className={`app-shell ${dark ? 'app-dark' : ''} ${navCollapsed ? 'sidebar-collapsed' : ''}`} data-text-size={textSize}>
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}><div className="brand side-brand"><div className="brand-mark"><GraduationCap /></div><span>Matric<span className="brand-lift">Lift</span></span><button className="close-menu" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X /></button></div><div className="side-label">LEARN</div><nav className="side-nav">{navItems.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${section === name ? 'nav-active' : ''}`} onClick={() => goSection(name)}><Icon size={19} /><span>{name}</span>{name === 'Downloads' && savedFiles.length > 0 && <span className="nav-count">{savedFiles.length}</span>}</button>)}</nav><div className="side-bottom"><div className="help-card"><div className="help-icon"><Languages size={18} /></div><strong>Need a little help?</strong><p>Our educators are here for you.</p><button onClick={() => goSection('Educators')}>Meet the educators <ArrowRight size={14} /></button></div><button className="profile-mini" onClick={() => goSection('Profile')}><div className="avatar avatar-blue">{learnerName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><span><strong>{prettyName.split(' ')[0]}</strong><small>{role}</small></span><ChevronDown size={16} /></button><button className="side-logout" onClick={() => void handleSignOut()}><LogOut size={17} /> Sign out</button></div></aside>
    {mobileMenu && <button className="mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation" />}
    <section className="main-area">{signedIn && <Watermark />}<header className="topbar"><button className="mobile-menu-btn" onClick={() => { if (window.matchMedia('(min-width: 761px)').matches) { setNavCollapsed((c) => !c) } else { setMobileMenu(true) } }} aria-label="Toggle navigation"><Menu /></button><div className="top-crumb">Learning space <span>/</span> <strong>{section}</strong></div><div className="top-actions"><button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><button className="avatar avatar-blue top-avatar" onClick={() => goSection('Profile')} aria-label="Open profile">{learnerName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</button></div></header>
    <div className="content-area">
      {!subject && section === 'Home' && visibleAnnouncements.length > 0 && <section className="mb-6 rounded-2xl border border-[#cce2e6] bg-[#f4f9fd] p-5 shadow-sm sm:p-6" aria-labelledby="learner-announcements-heading"><div className="mb-4 flex items-start gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#e4f6f2] text-[#148f88]"><Megaphone size={20} /></span><div><h2 id="learner-announcements-heading" className="text-xl font-extrabold text-[#0f2748]">From your MatricLift team</h2><p className="mt-1 text-base text-[#536a84]">Updates to help you keep moving forward.</p></div></div><div className="grid gap-3 sm:grid-cols-2">{visibleAnnouncements.map((announcement) => <article key={announcement.id} className="rounded-xl bg-[#e8f1fa] p-4"><h3 className="font-extrabold text-[#0f2748]">{announcement.title} {announcement.isSample && <span className="rounded-full bg-[#fff4df] px-2 py-1 text-xs font-bold text-[#765213]">Sample</span>}</h3><p className="mt-2 whitespace-pre-wrap text-base leading-relaxed text-[#536a84]">{announcement.body}</p></article>)}</div></section>}
      {subject && !term && <>{breadcrumb}<section className="subject-hero" style={{ '--subject': subject.color, '--tint': subject.tint } as React.CSSProperties}><div><span className="eyebrow">YOUR SUBJECT</span><h1>{subject.name}</h1><p>Everything you need to feel ready, one term at a time.</p></div><div className="subject-hero-icon"><subject.icon size={34} /></div></section><div className="section-heading term-heading"><div><h2>Choose a term</h2><p>Pick up where you left off or start fresh.</p></div><span className="count-chip">4 terms</span></div><div className="term-grid">{[1, 2, 3, 4].map((number) => <button key={number} className="term-card" onClick={() => setTerm(number)}><span className="term-index">0{number}</span><span className="term-text"><strong>Term {number}</strong><small>{libraryMaterials?.initialized ? `${plural(libraryMaterials.items.filter((material) => material.subject === subject.name && material.term === number).length, 'learning resource')}` : '…'}</small><span className="term-progress"><i style={{ width: '0%' }} /></span></span><ArrowRight size={18} /></button>)}</div><div className="tip-card"><div className="tip-mark"><BookOpen size={18} /></div><div><strong>Small steps, big results.</strong><p>A quick 20-minute study session today can make a real difference.</p></div><span className="tip-spark">✦</span></div></>}
      {subject && term && !folder && <>{breadcrumb}<div className="section-heading"><div><span className="eyebrow">{subject.name.toUpperCase()}</span><h1 className="page-title">Term {term}</h1><p>Choose what you’d like to study today.</p></div><button className="back-button" onClick={() => setTerm(null)}><ArrowLeft size={16} /> Back</button></div><div className="folder-grid">{folderTypes.map((item, index) => { const Icon = item.icon; return <button key={item.key} className="folder-card" onClick={() => setFolder({ ...item, count: 0 })}><div className={`folder-icon folder-tone-${index}`}><Icon size={22} /></div><div className="folder-info"><strong>{item.name}</strong><small>{index < 2 ? 'Learn at your own pace' : 'Practice and check your answers'}</small></div><span className="file-count">{libraryMaterials?.initialized ? libraryMaterials.items.filter((material) => material.subject === subject.name && material.term === term && material.type === item.key).length : '…'} files</span><ArrowRight size={17} className="folder-arrow" /></button> })}</div><div className="term-note"><CheckCircle2 size={18} /><span>All resources are free to access. Download them to study offline.</span></div></>}
      {subject && term && folder && <>{breadcrumb}<div className="section-heading"><div><span className="eyebrow">TERM {term} · {subject.name.toUpperCase()}</span><h1 className="page-title">{folder.name}</h1><p>Clear explanations and resources, ready when you are.</p></div><button className="back-button" onClick={() => setFolder(null)}><ArrowLeft size={16} /> Back</button></div><div className="file-controls"><label className="filter-select"><span className="sr-only">Filter by year</span><select value={year} onChange={(e) => setYear(e.target.value)}><option>All years</option><option>2025</option><option>2024</option></select><ChevronDown size={15} /></label><label className="filter-select"><span className="sr-only">Sort files</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option>Newest first</option><option>Oldest first</option></select><ChevronDown size={15} /></label><span className="results-count">{plural(files.length, 'resource')}</span></div><div className="file-list">{files.length ? files.map((file) => <article className="file-row" key={file.id ?? file.title}><div className="file-type-icon">{file.type.includes('Video') || file.type.includes('Audio') ? <Play size={20} /> : <FileText size={20} />}</div><div className="file-details"><strong>{file.title}</strong><div><span>{file.type}</span><i /> <span>{file.size}</span><i /> <span>{file.date}</span><i /> <span>{file.educator}</span></div></div><button className="icon-action" title="Mark as completed" aria-label={`Mark ${file.title} as completed`} onClick={() => setCompleted(completed.includes(file.title) ? completed.filter((f) => f !== file.title) : [...completed, file.title])}>{completed.includes(file.title) ? <CheckCircle2 className="done-icon" size={19} /> : <CheckCircle2 size={19} />}</button>{file.url && <button className="icon-action view-action" title={file.type === 'Video lesson' || file.type === 'Audio lesson' ? 'Watch in the app' : 'Open in the app'} aria-label={file.type === 'Video lesson' || file.type === 'Audio lesson' ? `Watch ${file.title} in the app` : `Open ${file.title} in the app`} onClick={() => setViewer(file)}>{file.type === 'Video lesson' || file.type === 'Audio lesson' ? <Play size={19} /> : <Eye size={19} />}</button>}{file.url && <button className={`icon-action ${savedFiles.includes(file.title) ? 'saved-action' : ''}`} title="Save for offline" aria-label={`Save ${file.title} for offline`} onClick={() => void downloadForOffline(file)}>{savedFiles.includes(file.title) ? <Check size={19} /> : <ArrowDownToLine size={19} />}</button>}</article>) : <div className="empty-state"><div><FileText size={25} /></div><h3>No resources here yet</h3><p>Check back soon or choose another term or folder.</p></div>}</div><div className="download-note"><Download size={17} /><span>Save resources for offline study and help keep data costs down.</span></div></>}
      {!subject && section === 'Home' && <><div className="welcome-row"><div><span className="eyebrow">{new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</span><h1>Hi, {prettyName.split(' ')[0]} <span className="wave">✦</span></h1><p>You’re doing great. Ready to learn something new?</p></div><div className="week-progress"><div className="week-icon"><ChartNoAxesColumnIncreasing size={21} /></div><span><strong>Every day counts</strong><small>Keep showing up!</small></span></div></div><label className="search-box"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subjects, topics, papers..." /><kbd>⌘ K</kbd></label><section className="hero-banner"><div className="hero-banner-copy"><span>YOUR GOAL, YOUR PACE</span><h2>Every day is a<br />fresh start.</h2><p>Your next great result begins with one small step.</p><button onClick={() => openSubject(subjects[0])}>Keep learning <ArrowRight size={16} /></button></div><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Matric%20Success%20Study%20Session-NNU6UHNhsGpC6RTXxG7H1yZJtVzDn5.png" alt="Matric learner studying alongside an educator" /><div className="banner-shade" /></section><section className="dashboard-section"><div className="section-heading"><div><h2>Your subjects</h2><p>{learnerSubjects.size ? `Your ${subjects.length} subject${subjects.length === 1 ? '' : 's'}.` : 'Eight subjects.'} One big future.</p></div><button className="text-link" onClick={() => goSection('Subjects')}>See all <ArrowRight size={15} /></button></div><div className="subjects-grid">{sortedSubjects.map((item) => { const Icon = item.icon; const count = materialCountFor(item.name); return <button className="subject-card" key={item.name} onClick={() => openSubject(item)} style={{ '--subject': item.color, '--tint': item.tint } as React.CSSProperties}><span className="subject-icon"><Icon size={21} /></span><strong>{item.name}</strong><small className={libraryMaterials?.initialized && !count ? 'subject-soon' : undefined}>{libraryMaterials?.initialized ? (count ? plural(count, 'resource') : 'Coming soon') : '…'}</small><ArrowRight className="subject-arrow" size={16} /></button> })}{filteredSubjects.length === 0 && <div className="empty-search">No subjects found. Try another search.</div>}</div></section><div className="home-bottom-grid"><section className="dashboard-section continue-card"><div className="section-heading"><div><h2>Continue where you left off</h2><p>Pick up right where you paused.</p></div><button className="text-link" onClick={() => openSubject(subjects[0])}>View all <ArrowRight size={15} /></button></div>{latestMaterial ? <button className="continue-row" onClick={() => openMaterial(latestMaterial)}><div className="continue-thumbnail"><Play size={20} fill="currentColor" /></div><div className="continue-info"><span>{latestMaterial.subject.toUpperCase()} · TERM {latestMaterial.term}</span><strong>{latestMaterial.title}</strong><small>{folderTypes.find((folder) => folder.key === latestMaterial.type)?.name ?? 'Resource'} · {latestMaterial.year}</small></div><ArrowRight size={18} /></button> : <button className="continue-row" onClick={() => openSubject(subjects[0])}><div className="continue-thumbnail"><Play size={20} fill="currentColor" /></div><div className="continue-info"><span>GET STARTED</span><strong>Open {subjects[0]?.name ?? 'your first subject'}</strong><small>New materials will appear here.</small></div><ArrowRight size={18} /></button>}</section><section className="dashboard-section recent-card"><div className="section-heading"><div><h2>Recently added</h2><p>Fresh resources for your studies.</p></div><button className="text-link" onClick={() => goSection('Subjects')}>Browse <ArrowRight size={15} /></button></div>{recentMaterials.length ? recentMaterials.map((item, i) => <button className="recent-row" key={item.id} onClick={() => openMaterial(item)}><span className={`recent-file recent-file-${i}`}><FileText size={17} /></span><span><strong>{item.title}</strong><small>{item.fileName} · {item.sizeBytes >= 1048576 ? `${(item.sizeBytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(item.sizeBytes / 1024))} KB`}</small></span><ArrowRight size={16} /></button>) : <p className="empty-inline">Nothing here yet — new materials appear after your educator publishes them.</p>}</section></div></>}
      {!subject && section === 'Subjects' && <><div className="section-heading page-heading"><div><span className="eyebrow">YOUR LEARNING LIBRARY</span><h1 className="page-title">Your subjects</h1><p>Pick a subject to find lessons, notes and exam practice.</p></div></div><label className="search-box subject-search"><Search size={19} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your subjects..." /></label><div className="subjects-grid subjects-page-grid">{sortedSubjects.map((item) => { const Icon = item.icon; const count = materialCountFor(item.name); return <button className="subject-card" key={item.name} onClick={() => openSubject(item)} style={{ '--subject': item.color, '--tint': item.tint } as React.CSSProperties}><span className="subject-icon"><Icon size={21} /></span><strong>{item.name}</strong><small className={libraryMaterials?.initialized && !count ? 'subject-soon' : undefined}>{libraryMaterials?.initialized ? (count ? '4 terms · ' + plural(count, 'resource') : 'Coming soon') : '…'}</small><ArrowRight className="subject-arrow" size={16} /></button> })}</div></>}
      {!subject && section === 'Educators' && <><div className="section-heading page-heading"><div><span className="eyebrow">YOU DON’T HAVE TO DO IT ALONE</span><h1 className="page-title">Meet your educators</h1><p>Find a friendly face who can help you move forward.</p></div><span className="count-chip">{directoryEducators.length} educator{directoryEducators.length === 1 ? '' : 's'}</span></div>{(mySessionRequests?.length ?? 0) > 0 && <div className="file-list my-requests">{mySessionRequests!.map((request) => <article className="file-row request-row" key={request.id}><div className="file-type-icon"><CalendarClock size={20} /></div><div className="file-details"><strong>{request.subject} <span className={`request-status request-${request.status}`}>{request.status === 'scheduled' ? 'Scheduled' : request.status === 'contacted' ? 'Contacted' : request.status === 'closed' ? 'Closed' : 'Waiting'}</span></strong><div><span>{request.preferredTime}</span></div>{request.educatorReply && <div><span className="request-reply">“{request.educatorReply}”</span></div>}</div>{request.meetingLink && <a className="primary-button request-join" href={request.meetingLink} target="_blank" rel="noreferrer">Join <ArrowRight size={15} /></a>}</article>)}</div>}<label className="filter-select educator-filter"><span className="sr-only">Filter educators by subject</span><select value={educatorFilter} onChange={(e) => setEducatorFilter(e.target.value)}><option>All subjects</option>{subjects.map((s) => <option key={s.name}>{s.name}</option>)}</select><ChevronDown size={15} /></label><div className="educator-table-wrap"><table className="educator-table"><thead><tr><th>Educator</th><th>Subjects</th><th>Contact</th><th>Session fee</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filteredEducators.map((educator) => <tr key={educator.id ?? educator.name}>
<td><div className="ed-cell"><div className="educator-avatar" style={{ background: educator.color }}>{educator.photoUrl ? <img src={educator.photoUrl} alt={`${educator.name} portrait`} className="h-full w-full rounded-full object-cover" /> : educator.initials}</div><div className="ed-name"><strong>{educator.name}</strong>{educator.rating && <small>★ {educator.rating}</small>}</div></div>{educator.bio && <p className="ed-bio">{educator.bio}</p>}</td>
<td><span className="ed-subjects">{educator.subject}</span></td>
<td><div className="ed-contact">{educator.phone ? <span>{formatSouthAfricanNumber(educator.phone)}</span> : <span>—</span>}{(educator.availability || educator.languages) && <small>{[educator.availability, educator.languages].filter(Boolean).join(' · ')}</small>}</div></td>
<td><strong className="ed-fee">{educator.fee > 0 ? `From R${educator.fee}/hour` : 'Ask educator'}</strong></td>
<td><div className="ed-actions">{educator.subject.split(',').length > 1 && <label className="sr-only" htmlFor={`wa-subject-${educator.id}`}>Choose a subject for WhatsApp</label>}{educator.subject.split(',').length > 1 && <select id={`wa-subject-${educator.id}`} aria-label={`Choose a subject to message ${educator.name} about`} value={whatsAppSubjects[educator.id ?? educator.name] ?? educator.subject.split(',')[0].trim()} onChange={(event) => setWhatsAppSubjects((current) => ({ ...current, [educator.id ?? educator.name]: event.target.value }))}>{educator.subject.split(',').map((item) => <option key={item.trim()}>{item.trim()}</option>)}</select>}<a href={`tel:+${(educator.phone || '').replaceAll(/\\D/g, '').replace(/^0/, '27')}`} aria-label={`Call ${educator.name}`}><Users size={15} /> Call</a><a target="_blank" rel="noreferrer" href={`https://wa.me/${(educator.whatsapp || educator.phone).replaceAll(/\\D/g, '')}?text=${encodeURIComponent(`Hi, I'm a MatricLift learner and I would like to request a one-on-one session for ${whatsAppSubjects[educator.id ?? educator.name] ?? educator.subject.split(',')[0].trim()}.`)}`}><span className="wa-icon">W</span> WhatsApp</a><button onClick={() => { const firstSubject = educator.subject.split(',')[0].trim(); setSelectedEducator(educator); setSelectedSessionSubject(firstSubject); setRequestError(''); setSessionSent(false); setSessionOpen(true) }}><Send size={15} /> Request session</button></div></td>
</tr>)}</tbody></table></div>{filteredEducators.length === 0 && <div className="empty-state"><div><Users size={25} /></div><h3>No educators found</h3><p>Try another subject or check back soon for new support.</p></div>}</>}
      {!subject && section === 'Tests' && <LearnerQuizzes />}
      {!subject && section === 'Chats' && <LearnerChats subjects={subjects.map((item) => item.name)} />}
      {!subject && section === 'Downloads' && <><div className="section-heading page-heading"><div><span className="eyebrow">READY WHEN YOU ARE</span><h1 className="page-title">Offline downloads</h1><p>Your saved resources, ready even without data.</p></div><span className="count-chip">{savedFiles.length} saved</span></div>{savedFiles.length ? <div className="file-list">{savedFiles.map((saved) => <article className="file-row" key={saved}><div className="file-type-icon"><FileText size={20} /></div><div className="file-details"><strong>{saved}</strong><div><span>Saved for offline</span></div></div><button className="icon-action saved-action" aria-label={`Remove ${saved} from downloads`} onClick={() => setSavedFiles(savedFiles.filter((f) => f !== saved))}><X size={18} /></button></article>)}</div> : <div className="empty-state"><div><Download size={25} /></div><h3>No downloads yet</h3><p>Save a resource from any subject and it will show up here.</p><button className="primary-button" onClick={() => goSection('Subjects')}>Browse subjects <ArrowRight size={16} /></button></div>}</>}
      {!subject && section === 'Profile' && tab === 'Overview' && <><div className="section-heading page-heading"><div><span className="eyebrow">YOUR LEARNING SPACE</span><h1 className="page-title">My profile</h1><p>Your progress is something to be proud of.</p></div></div><div className="profile-card"><div className="profile-avatar-large">{learnerName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div><h2>{prettyName}</h2><p>{role} · {learnerEmail || 'South Africa'}</p><button className="text-link" onClick={() => setTab('Edit profile')}>Edit profile <ArrowRight size={15} /></button></div><span className="profile-badge"><GraduationCap size={16} /> Matric {new Date().getFullYear()}</span></div><div className="profile-columns"><section className="dashboard-section"><div className="section-heading"><div><h2>My progress</h2><p>Every bit of progress counts.</p></div></div>{subjects.map((s) => <div className="progress-subject" key={s.name}><div><strong>{s.name}</strong><span>{progressFor(s.name)}%</span></div><div className="progress-line"><i style={{ width: `${progressFor(s.name)}%`, background: s.color }} /></div></div>)}</section><section className="dashboard-section settings-card"><div className="section-heading"><div><h2>Settings</h2><p>Make MatricLift feel like yours.</p></div></div><label className="setting-row"><span><Languages size={17} /> Language</span><select><option>English</option><option>isiZulu</option><option>isiXhosa</option><option>Afrikaans</option></select></label><div className="setting-row"><span>Text size</span><div className="flex items-center gap-2" role="group" aria-label="Text size">{(['A-', 'A', 'A+'] as const).map((size) => <button key={size} type="button" aria-pressed={textSize === size} aria-label={`Text size ${size}`} className={`min-h-12 min-w-12 rounded-lg border px-3 font-bold ${textSize === size ? 'border-[#1e4fa3] bg-[#1e4fa3] text-white' : 'border-[#cbdced] bg-[#e8f1fa] text-[#1e4fa3]'}`} onClick={() => setTextSize(size)}>{size}</button>)}</div></div><button className="setting-row" onClick={() => setDark(!dark)}><span>{dark ? <Sun size={17} /> : <Moon size={17} />} Appearance</span><span className="setting-value">{dark ? 'Dark mode' : 'Light mode'} <ChevronDown size={15} /></span></button><button className="setting-row" onClick={() => router.push('/admin')}><span><BriefcaseBusiness size={17} /> Educator dashboard</span><ArrowRight size={16} /></button><button className="setting-row" onClick={() => void handleSignOut()}><span><LogOut size={17} /> Sign out</span><ArrowRight size={16} /></button></section></div></>}
      {!subject && section === 'Profile' && tab === 'Educator dashboard' && <><div className="section-heading page-heading"><div><span className="eyebrow">EDUCATOR SPACE</span><h1 className="page-title">Educator dashboard</h1><p>Share a resource with learners and keep your uploads organised.</p></div><button className="back-button" onClick={() => setTab('Overview')}><ArrowLeft size={16} /> Profile</button></div><div className="stats-grid"><div><span>Resources uploaded</span><strong>{sharedFiles.length}</strong><small>Published resources</small></div><div><span>Total views</span><strong>{sharedFiles.reduce((sum, item) => sum + (item.views ?? 0), 0).toLocaleString()}</strong><small>Across all your resources</small></div><div><span>Downloads</span><strong>{sharedFiles.reduce((sum, item) => sum + (item.downloads ?? 0), 0).toLocaleString()}</strong><small>Learners studying offline</small></div></div><div className="upload-panel"><div className="section-heading"><div><h2>Upload a learning resource</h2><p>Add a lesson or study resource for learners.</p></div></div><form className="upload-form" onSubmit={submitEducatorResource}><label>Resource title<input name="resourceTitle" required placeholder="e.g. Introduction to functions" /></label><label>Subject<select name="subject">{allSubjects.map((s) => <option key={s.name}>{s.name}</option>)}</select></label><label>Term<select name="term">{[1, 2, 3, 4].map((n) => <option key={n} value={n}>Term {n}</option>)}</select></label><label>Folder<select name="folder">{folderTypes.map((f) => <option key={f.key} value={f.key}>{f.name}</option>)}</select></label><label className="upload-full">Description<textarea name="description" placeholder="What will learners learn from this resource?" rows={3} /></label><label className="upload-full upload-drop"><input type="file" name="file" accept="video/*,audio/*,.pdf,.ppt,.pptx" /><span><ArrowDownToLine size={19} /> Choose a file to upload</span><small>PDF, slides, audio or video</small></label>{resourceMsg && <p className="upload-full" style={{ margin: 0, color: resourceMsg.startsWith('Saved') ? '#17654f' : '#933b4b' }}>{resourceMsg}</p>}<button className="primary-button" type="submit">Add resource <ArrowRight size={16} /></button></form></div></>}
    </div>{navSheet && <><button className="mobile-scrim" onClick={() => setNavSheet(false)} aria-label="Close menu" /><nav className="nav-sheet" aria-label="More pages">{moreNav.map(({ name, icon: Icon }) => <button key={name} className={section === name ? 'sheet-active' : ''} onClick={() => goSection(name)}><Icon size={20} /><span>{name}</span>{name === 'Downloads' && savedFiles.length > 0 && <span className="nav-count">{savedFiles.length}</span>}</button>)}<div className="nav-sheet-div" /><button className="nav-sheet-logout" onClick={() => { setNavSheet(false); void handleSignOut() }}><LogOut size={18} /><span>Sign out</span></button></nav></>}<nav className="bottom-nav" aria-label="Main navigation">{primaryNav.map(({ name, icon: Icon }) => <button key={name} className={section === name ? 'bottom-active' : ''} aria-current={section === name ? 'page' : undefined} onClick={() => goSection(name)}>{section === name && <span className="bottom-tick" />}<Icon size={20} /><span>{name}</span></button>)}<button className={moreActive || navSheet ? 'bottom-active' : ''} aria-expanded={navSheet} onClick={() => setNavSheet(true)}>{(moreActive || navSheet) && <span className="bottom-tick" />}<Ellipsis size={20} /><span>More</span></button></nav></section>
    {signedIn && <SubjectBot subjectName={subject?.name} subjects={subjects.map((item) => item.name)} materials={libraryMaterials?.items ?? []} />}
    {viewer && <div className="bot-backdrop" onClick={() => setViewer(null)}>
      <section className="bot-panel viewer-panel" role="dialog" aria-modal="true" aria-label={`Preview of ${viewer.title}`} onClick={(event) => event.stopPropagation()} onContextMenu={(event) => event.preventDefault()}>
        <div className="bot-head"><div><strong>{viewer.title}</strong><small>{viewer.type} · {viewer.size} · {viewer.educator}</small></div><button className="bot-close" onClick={() => setViewer(null)} aria-label="Close preview"><X size={18} /></button></div>
        <div className="viewer-body">
          {viewKind(viewer.contentType) === 'video' && <video className="viewer-media" src={viewer.url} controls autoPlay playsInline controlsList="nodownload noplaybackrate" disablePictureInPicture />}
          {viewKind(viewer.contentType) === 'audio' && <div className="viewer-audio"><Headphones size={40} /><p>{viewer.title}</p><audio src={viewer.url} controls autoPlay controlsList="nodownload noplaybackrate" /></div>}
          {viewKind(viewer.contentType) === 'pdf' && <iframe className="viewer-frame" src={`${viewer.url}#toolbar=0&navpanes=0`} title={viewer.title} />}
          {viewKind(viewer.contentType) === 'image' && <img className="viewer-media" src={viewer.url} alt={viewer.title} draggable={false} />}
          {viewKind(viewer.contentType) === 'doc' && <div className="viewer-fallback"><FileText size={40} /><strong>No in-app preview for this file type</strong><p>This file can only be viewed inside MatricLift.</p></div>}
        </div>
        <div className="viewer-foot"><button className="primary-button" onClick={() => void downloadForOffline(viewer)}>Save for offline <ArrowDownToLine size={16} /></button></div>
      </section>
    </div>}
    {sessionOpen && <div className="modal-backdrop" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setSessionOpen(false) }}><section className="session-modal" role="dialog" aria-modal="true" aria-labelledby="session-title"><button className="modal-close" onClick={() => setSessionOpen(false)} aria-label="Close"><X size={19} /></button>{sessionSent ? <div className="success-state"><div><Check size={26} /></div><span className="eyebrow">REQUEST SENT</span><h2>You’ve taken a great step.</h2><p>{selectedEducator?.name} will be in touch to confirm a time and discuss the session fee.</p><button className="primary-button" onClick={() => setSessionOpen(false)}>Done <Check size={16} /></button></div> : <><span className="eyebrow">PERSONAL LEARNING SUPPORT</span><h2 id="session-title">Request a one-on-one</h2><p className="modal-copy">Tell {selectedEducator?.name} what you need a hand with.</p><form className="session-form" onSubmit={(event) => void submitSessionRequest(event)}><label>Subject<select name="subject" value={selectedSessionSubject} onChange={(event) => setSelectedSessionSubject(event.target.value)}>{(selectedEducator?.subject.split(',').map((value) => value.trim()) ?? subjects.map((item) => item.name)).map((subjectName) => <option key={subjectName}>{subjectName}</option>)}</select></label><label>Topic you need help with<input name="topic" required maxLength={160} placeholder="e.g. Trigonometry" /></label><div className="form-split"><label>Preferred date<input name="date" required type="date" min={new Date().toISOString().slice(0, 10)} /></label><label>Time<input name="time" required type="time" /></label></div><label>Session type<select name="mode"><option>Online</option><option>In person</option></select></label><label>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="e.g. +27 82 000 0000" /></label><label>Anything else? <textarea name="notes" maxLength={1200} rows={3} placeholder="Share a little more about what you need..." /></label><label className="fee-ack"><input type="checkbox" required /> <span>I understand additional fees apply and I’ll confirm the price directly with the educator.</span></label>{requestError && <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 text-lg font-semibold text-[#933b4b]">{requestError}</p>}<button className="primary-button full-button min-h-14 text-lg" type="submit" disabled={requestBusy}>{requestBusy ? 'Sending request…' : 'Send request'} <Send size={16} /></button></form></>}</section></div>}
    <footer className="footer-note">Made with care for every learner finding their way. <span>South Africa</span></footer>
  </main>
}
