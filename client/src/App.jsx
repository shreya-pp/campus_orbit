import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity, ArrowDownRight, ArrowUpRight, Award, Bell, BookOpen, CalendarCheck,
  CalendarDays, Check, ChevronDown, ClipboardList, Clock3, FileText, GraduationCap,
  CircleDollarSign, LayoutDashboard, LifeBuoy, LockKeyhole, LogOut, Mail, MapPin,
  Landmark, Menu, Moon, Search, ShieldCheck, Sparkles, Sun, UserRound, Users, X
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts'
import api from './services/api'
import {
  AcademicCalendarPage, AnalyticsPage, AssignmentsPage, FeesPage, GlobalSearchDialog,
  HelpdeskPage, NotificationsPage, ReportDownloadButton
} from './StudentExtras'
import {
  academicCalendar, assignments, attendanceHistory, attendanceRecords, demoStudent,
  fees, internalAssessments, notices, notifications, semesterResults, subjects,
  timetable, upcomingExams
} from './data/demoAcademicData'

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'My Profile', icon: UserRound },
  { label: 'Attendance', icon: CalendarDays },
  { label: 'Internal Assessment Marks', icon: ClipboardList },
  { label: 'Subjects', icon: BookOpen },
  { label: 'Timetable', icon: CalendarCheck },
  { label: 'Semester Results', icon: GraduationCap },
  { label: 'Notices', icon: Bell },
  { label: 'Notifications', icon: Bell },
  { label: 'Assignments', icon: ClipboardList },
  { label: 'Academic Calendar', icon: CalendarDays },
  { label: 'Analytics', icon: Activity },
  { label: 'Fees', icon: CircleDollarSign },
  { label: 'Helpdesk', icon: LifeBuoy }
]

const demoPortalData = {
  profile: demoStudent,
  attendance: attendanceRecords,
  attendanceHistory,
  internalAssessments,
  subjects,
  timetable,
  semesterResults,
  notices,
  upcomingExams,
  academicCalendar,
  assignments,
  fees,
  notifications
}

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const noticeFilters = ['All', 'Examinations', 'College', 'Assignments', 'Academic']
const chartTooltipStyle = {
  backgroundColor: '#111b2d',
  border: '1px solid rgba(148,163,184,.16)',
  borderRadius: 12,
  color: '#e2e8f0'
}

function percentage(value, total) {
  return total ? Math.round((value / total) * 1000) / 10 : 0
}

function initials(name = 'Campus Student') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function attendancePercent(record) {
  return percentage(record.attended, record.total)
}

function studentPreview(role) {
  if (role === 'Student') return demoStudent
  const isFaculty = role === 'Faculty'
  return {
    id: `demo-${role.toLowerCase()}`,
    name: isFaculty ? 'Dr. Ananya Rao' : 'Campus Administrator',
    email: isFaculty ? 'faculty@example.test' : 'admin@example.test',
    role,
    isDemo: true
  }
}

function Panel({ children, className = '', ...props }) {
  return <section className={`panel ${className}`} {...props}>{children}</section>
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="page-description">{description}</p>}
    </div>
    {action}
  </div>
}

function MetricCard({ label, value, detail, icon: Icon, tone = 'teal', trend }) {
  return <motion.div
    className={`metric-card tone-${tone}`}
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
  >
    <div className="metric-top">
      <span className="metric-icon"><Icon size={18}/></span>
      {trend && <span className="metric-trend"><ArrowUpRight size={13}/>{trend}</span>}
    </div>
    <p className="metric-label">{label}</p>
    <p className="metric-value">{value}</p>
    <p className="metric-detail">{detail}</p>
  </motion.div>
}

function SampleNotice() {
  return <div className="sample-notice" role="note">
    <span className="sample-dot"/>
    <span><strong>Development preview</strong> · academic records below are illustrative sample data, not real student records.</span>
  </div>
}

function EmptyState({ title, detail }) {
  return <div className="empty-state">
    <span className="empty-icon"><FileText size={20}/></span>
    <p className="empty-title">{title}</p>
    <p className="empty-detail">{detail}</p>
  </div>
}

function LoginPage({ onDemoLogin, onSignIn, busy, error, notice }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function submit(event) {
    event.preventDefault()
    onSignIn({ email, password })
  }

  return <main className="login-screen">
    <div className="login-layout">
      <section className="login-card">
        <div className="login-brand"><Brand/></div>
        <div className="login-card-heading">
          <h2>Student Login</h2>
          <p>Sign in to continue.</p>
        </div>
        {notice && <div className="form-message info-message">{notice}</div>}
        {error && <div className="form-message error-message" role="alert">{error}</div>}
        <form className="login-form" onSubmit={submit}>
          <label htmlFor="login-email">Institution email</label>
          <div className="input-wrap"><Mail size={17}/><input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" required/></div>
          <div className="form-label-row"><label htmlFor="login-password">Password</label><span>Contact your administrator if you need access.</span></div>
          <div className="input-wrap"><LockKeyhole size={17}/><input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required minLength={1}/></div>
          <button className="button-primary login-submit" type="submit" disabled={busy}>
            {busy ? <span className="button-spinner"/> : null}{busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span>
          </button>
        </form>

        <div className="login-divider"><span/>Demo preview<span/></div>
        <div className="demo-access">
          <button className="demo-student-button" onClick={() => onDemoLogin('Student')}>
            <span className="demo-avatar">AK</span><span><strong>Explore student preview</strong><small>Fictional sample data · no account needed</small></span><span className="demo-arrow">→</span>
          </button>
          <div className="role-previews">
            <button onClick={() => onDemoLogin('Faculty')}><Users size={15}/> Faculty preview</button>
            <button onClick={() => onDemoLogin('Admin')}><ShieldCheck size={15}/> Admin preview</button>
          </div>
        </div>
      </section>
      <section className="login-story" aria-label="University campus"/>
    </div>
  </main>
}

function Brand() {
  return <div className="brand-lockup">
    <span className="brand-mark"><Landmark size={22}/></span>
    <span><strong>CampusOrbit</strong><small>ACADEMIC PORTAL</small></span>
  </div>
}

function Dashboard({ profile, data, sampleData, search, onNavigate }) {
  const records = data?.attendance || []
  const assessments = data?.internalAssessments || []
  const currentResults = data?.semesterResults || []
  const recentNotices = (data?.notices || []).slice(0, 3)
  const exams = data?.upcomingExams || []
  const averageAttendance = records.length
    ? percentage(records.reduce((sum, record) => sum + record.attended, 0), records.reduce((sum, record) => sum + record.total, 0))
    : null
  const ia3 = assessments.filter((item) => item.ia3 !== null)
  const latestIa = ia3.length ? percentage(ia3.reduce((sum, item) => sum + item.ia3, 0), ia3.length * ia3[0].maxIa) : null
  const currentTerm = currentResults.find((term) => term.semester === Number(profile.semester))
  const currentSgpa = currentTerm?.status === 'Published' ? currentTerm.sgpa.toFixed(2) : null
  const publishedTerms = currentResults.filter((item) => item.status === 'Published')
  const latestCgpa = publishedTerms.findLast((item) => item.cgpa !== null && item.cgpa !== undefined)
  const cgpa = latestCgpa?.cgpa === null || latestCgpa?.cgpa === undefined ? null : Number(latestCgpa.cgpa).toFixed(2)
  const attentionCount = records.filter((record) => attendancePercent(record) < 75).length
  const chartMarks = assessments.length ? [1, 2, 3].map((number) => {
    const key = `ia${number}`
    const completed = assessments.filter((item) => item[key] !== null)
    return { name: `IA ${number}`, score: completed.length ? percentage(completed.reduce((sum, item) => sum + item[key], 0), completed.length * completed[0].maxIa) : 0 }
  }) : []
  const matchingSubjects = records.filter((item) => `${item.code} ${item.subject}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="page-stack">
    <div className="dashboard-hero">
      <div className="hero-orb hero-orb-one"/><div className="hero-orb hero-orb-two"/>
      <div className="hero-copy">
        <span className="welcome-pill"><Sparkles size={13}/> SEMESTER {profile.semester ? String(profile.semester).padStart(2, '0') : '—'} · YOUR ACADEMIC SNAPSHOT</span>
        <h2>Good to see you, {profile.name?.split(' ')[0] || 'Student'}<span className="hero-spark"> ✦</span></h2>
        <p>Keep your momentum going. Here’s what’s happening across your semester.</p>
        <div className="hero-tags"><span><MapPin size={13}/>{profile.department || 'Department not linked'}</span><span><Users size={13}/>Section {profile.section || '—'}</span></div>
      </div>
      <div className="hero-semester"><span>Current semester</span><strong>{profile.semester ? `0${profile.semester}` : '—'}</strong><small>{profile.usn || 'USN not linked'}</small></div>
    </div>
    {sampleData && <SampleNotice/>}

    <div className="metric-grid">
      <MetricCard label="Overall attendance" value={averageAttendance === null ? '—' : `${averageAttendance}%`} detail={records.length ? `Across ${records.length} enrolled subjects` : 'No records published'} icon={CalendarDays} tone="teal" trend={sampleData ? '4.2%' : null}/>
      <MetricCard label="Latest IA performance" value={latestIa === null ? 'Pending' : `${latestIa}%`} detail={latestIa === null ? 'Marks will appear when published' : 'IA 3 average across completed subjects'} icon={ClipboardList} tone="violet"/>
      <MetricCard label="Current SGPA / CGPA" value={`${currentSgpa || 'Pending'} / ${cgpa || '—'}`} detail={currentSgpa ? 'Current semester / cumulative grade point' : 'Semester SGPA pending · cumulative CGPA'} icon={Award} tone="blue"/>
      <MetricCard label="Enrolled subjects" value={String(data?.subjects?.length || 0)} detail={data?.subjects?.length ? `Semester ${profile.semester || '—'} · ${data.subjects.reduce((sum, item) => sum + (item.credits || 0), 0)} credits` : 'No current enrollment data'} icon={BookOpen} tone="amber"/>
    </div>

    <div className="dashboard-grid dashboard-grid-main">
      <Panel className="chart-panel">
        <div className="panel-heading"><div><p className="eyebrow">PERFORMANCE</p><h3>Assessment trend</h3><p className="panel-subtitle">Average score across internal assessments</p></div><span className="quiet-badge">This semester</span></div>
        {chartMarks.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartMarks} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
          <defs><linearGradient id="iaGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#52e0ca" stopOpacity={0.28}/><stop offset="100%" stopColor="#52e0ca" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/>
          <XAxis dataKey="name" tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false}/>
          <YAxis domain={[0, 100]} tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`}/>
          <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [`${value}%`, 'Average']}/>
          <Area type="monotone" dataKey="score" stroke="#52e0ca" strokeWidth={2.5} fill="url(#iaGradient)" activeDot={{ r: 5, fill: '#52e0ca', stroke: '#0d1928', strokeWidth: 3 }}/>
        </AreaChart></ResponsiveContainer></div> : <EmptyState title="Assessment data is not available" detail="Published internal marks will appear here."/>}
      </Panel>

      <Panel className="chart-panel attendance-chart-panel">
        <div className="panel-heading"><div><p className="eyebrow">ATTENDANCE</p><h3>Subject snapshot</h3><p className="panel-subtitle">Classes attended of total held</p></div><button className="text-button" onClick={() => onNavigate('Attendance')}>Details <span>→</span></button></div>
        {records.length ? <>
          <div className="mini-bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={matchingSubjects} margin={{ top: 10, right: 0, left: -28, bottom: 0 }}>
            <CartesianGrid stroke="rgba(148,163,184,.08)" vertical={false}/>
            <XAxis dataKey="code" tick={{ fill: '#77869d', fontSize: 9 }} axisLine={false} tickLine={false}/>
            <YAxis domain={[0, 100]} tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`}/>
            <Tooltip contentStyle={chartTooltipStyle} formatter={(value, _name, item) => [`${value}%`, item.payload.subject]}/>
            <Bar dataKey={(record) => attendancePercent(record)} radius={[6, 6, 0, 0]} maxBarSize={28}>{matchingSubjects.map((record) => <Cell key={record.code} fill={attendancePercent(record) < 75 ? '#fb923c' : '#52e0ca'}/>)}</Bar>
          </BarChart></ResponsiveContainer></div>
          <div className="chart-footnote"><span><i className="legend-dot teal-dot"/>On track</span><span><i className="legend-dot orange-dot"/>Below 75% target ({attentionCount})</span></div>
        </> : <EmptyState title="Attendance not published" detail="Your subject-wise attendance will appear when available."/>}
      </Panel>
    </div>

    <div className="dashboard-grid dashboard-grid-secondary">
      <Panel>
        <div className="panel-heading"><div><p className="eyebrow">NEXT UP</p><h3>Upcoming examinations</h3><p className="panel-subtitle">A little preparation goes a long way</p></div><CalendarDays className="panel-icon" size={19}/></div>
        {exams.length ? <div className="event-list">{exams.slice(0, 2).map((exam) => <div className="event-item" key={`${exam.code}-${exam.date}`}>
          <div className="event-date"><span>{exam.date.split(' ')[0]}</span><strong>{exam.date.split(' ')[1].replace(',', '')}</strong></div>
          <div className="event-copy"><strong>{exam.subject}</strong><span>{exam.type} · {exam.time} · {exam.room}</span></div><span className="event-code">{exam.code}</span>
        </div>)}</div> : <EmptyState title="No upcoming examinations" detail="New schedules will be posted here."/>}
      </Panel>
      <Panel>
        <div className="panel-heading"><div><p className="eyebrow">CAMPUS PULSE</p><h3>Recent notices</h3><p className="panel-subtitle">Updates that may need your attention</p></div><button className="text-button" onClick={() => onNavigate('Notices')}>All notices <span>→</span></button></div>
        {recentNotices.length ? <div className="notice-preview-list">{recentNotices.map((notice) => <div className="notice-preview" key={notice.id}>
          <span className={`notice-mark ${notice.priority === 'Important' ? 'notice-mark-hot' : ''}`}/>
          <div><div className="notice-title-row"><strong>{notice.title}</strong><span>{notice.category}</span></div><p>{notice.detail}</p><small>{notice.date}</small></div>
        </div>)}</div> : <EmptyState title="No notices yet" detail="New college updates will appear here."/>}
      </Panel>
    </div>

    <Panel className="quick-subjects">
      <div className="panel-heading"><div><p className="eyebrow">YOUR LEARNING</p><h3>Current subjects</h3><p className="panel-subtitle">A quick look at this semester’s courses</p></div><button className="text-button" onClick={() => onNavigate('Subjects')}>View subjects <span>→</span></button></div>
      {data?.subjects?.length ? <div className="subject-chip-grid">{data.subjects.slice(0, 4).map((subject, index) => <div className="subject-chip" key={subject.code}><span className={`subject-symbol symbol-${index}`}><BookOpen size={17}/></span><span><strong>{subject.name}</strong><small>{subject.code} · {subject.credits} credits</small></span></div>)}</div> : <EmptyState title="No subjects linked" detail="Your registered courses will appear when published."/>}
    </Panel>
  </div>
}

function ProfilePage({ profile, sampleData, onProfileUpdate, onTokenChange }) {
  const [avatarSrc, setAvatarSrc] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoMessage, setPhotoMessage] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const photoInput = useRef(null)

  useEffect(() => {
    let active = true
    let objectUrl
    if (!profile.avatarUrl || sampleData) {
      setAvatarSrc('')
      return undefined
    }
    api.get(profile.avatarUrl, { responseType: 'blob' }).then(({ data }) => {
      objectUrl = URL.createObjectURL(data)
      if (active) setAvatarSrc(objectUrl)
    }).catch(() => {
      if (active) setAvatarSrc('')
    })
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [profile.avatarUrl, sampleData])

  async function uploadPhoto(event) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
      setPhotoMessage('Choose a JPEG, PNG or WebP image smaller than 1 MB.')
      input.value = ''
      return
    }

    setPhotoBusy(true)
    setPhotoMessage('')
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const data = String(reader.result).split(',')[1]
        const { data: response } = await api.put('/students/me/avatar', { contentType: file.type, data })
        const avatarUrl = `${response.data.avatarUrl}?updated=${Date.now()}`
        onProfileUpdate(avatarUrl)
        setPhotoMessage('Profile photo updated.')
      } catch (error) {
        setPhotoMessage(error.response?.data?.message || 'Profile photo could not be uploaded.')
      } finally {
        setPhotoBusy(false)
        input.value = ''
      }
    }
    reader.onerror = () => {
      setPhotoBusy(false)
      setPhotoMessage('The selected photo could not be read.')
    }
    reader.readAsDataURL(file)
  }

  async function changePassword(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    setPasswordBusy(true)
    setPasswordMessage('')
    setPasswordError('')
    try {
      const { data } = await api.post('/auth/change-password', {
        currentPassword: form.get('currentPassword'),
        newPassword: form.get('newPassword')
      })
      onTokenChange(data.data.token)
      formElement.reset()
      setPasswordMessage(data.message)
    } catch (error) {
      setPasswordError(error.response?.data?.message || 'Password could not be changed.')
    } finally {
      setPasswordBusy(false)
    }
  }

  const fields = [
    ['Full name', profile.name || 'Not provided'],
    ['University seat number', profile.usn || 'Not linked'],
    ['Institution email', profile.email || 'Not provided'],
    ['Phone', profile.phone || 'Not provided'],
    ['Department / branch', profile.department || 'Not provided'],
    ['Semester', profile.semester ? `Semester ${profile.semester}` : 'Not provided'],
    ['Section', profile.section || 'Not provided'],
    ['College', profile.collegeName || profile.college?.name || 'Not provided'],
    ['College location', profile.collegeAddress || profile.college?.address || 'Not provided'],
    ['Faculty mentor', sampleData ? demoStudent.mentor : 'Not assigned']
  ]

  return <div className="page-stack">
    <PageHeading eyebrow="ACCOUNT" title="My profile" description="Your student identity and academic information."/>
    {sampleData && <SampleNotice/>}
    <Panel className="profile-hero-panel">
      <div className="profile-avatar-large">{avatarSrc ? <img src={avatarSrc} alt={`${profile.name} profile`} /> : initials(profile.name)}</div>
      <div className="profile-main"><p className="eyebrow">STUDENT PROFILE</p><h3>{profile.name || 'Student account'}</h3><p>{profile.department || 'Department not linked'}{profile.usn ? ` · ${profile.usn}` : ''}</p></div>
      <div className="profile-actions">
        <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={uploadPhoto}/>
        <button className="button-secondary" disabled={sampleData || photoBusy} onClick={() => photoInput.current?.click()}>{photoBusy ? 'Uploading…' : 'Update photo'}</button>
        <span className="status-pill status-active"><span/>Active account</span>
      </div>
    </Panel>
    {photoMessage && <p className="form-message info-message" role="status">{photoMessage}</p>}
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">PERSONAL DETAILS</p><h3>Academic identity</h3></div><ShieldCheck className="panel-icon" size={19}/></div>
      <div className="profile-detail-grid">{fields.map(([label, value]) => <div className="profile-field" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
      {sampleData && <p className="profile-note"><ShieldCheck size={15}/> Preview details are fictional development data. Contact your college administrator to update a real profile.</p>}
    </Panel>
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">ACCOUNT SECURITY</p><h3>Change password</h3><p className="panel-subtitle">Use a unique password with at least 12 characters.</p></div><LockKeyhole className="panel-icon" size={19}/></div>
      {sampleData ? <p className="profile-note">Password updates are available after signing in to a real student account.</p> : <form className="password-change-form" onSubmit={changePassword}>
        {passwordError && <p className="form-message error-message" role="alert">{passwordError}</p>}
        {passwordMessage && <p className="form-message info-message" role="status">{passwordMessage}</p>}
        <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" minLength="1" required/></label>
        <label>New password<input name="newPassword" type="password" autoComplete="new-password" minLength="12" maxLength="256" required/></label>
        <button className="button-primary" disabled={passwordBusy}>{passwordBusy ? 'Updating…' : 'Update password'}</button>
      </form>}
    </Panel>
  </div>
}

function AttendancePage({ data, sampleData, search, onDownload }) {
  const records = (data?.attendance || []).filter((record) => `${record.code} ${record.subject} ${record.faculty}`.toLowerCase().includes(search.toLowerCase()))
  const history = data?.attendanceHistory || []
  const attended = records.reduce((sum, record) => sum + record.attended, 0)
  const total = records.reduce((sum, record) => sum + record.total, 0)
  const lowCount = records.filter((record) => attendancePercent(record) < 75).length

  return <div className="page-stack">
    <PageHeading eyebrow="ACADEMIC TRACKER" title="Attendance" description="Track class participation by subject and spot courses that need attention." action={<ReportDownloadButton onClick={() => onDownload('attendance')}/>}/>
    {sampleData && <SampleNotice/>}
    <div className="metric-grid attendance-metrics">
      <MetricCard label="Overall attendance" value={records.length ? `${percentage(attended, total)}%` : '—'} detail="Weighted across all listed classes" icon={Activity} tone="teal"/>
      <MetricCard label="Classes attended" value={records.length ? String(attended) : '—'} detail={records.length ? `Out of ${total} classes held` : 'No attendance record available'} icon={Check} tone="blue"/>
      <MetricCard label="Needs attention" value={records.length ? String(lowCount) : '—'} detail="Subjects below the 75% reference target" icon={ArrowDownRight} tone="amber"/>
    </div>
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">SUBJECT BREAKDOWN</p><h3>Attendance by subject</h3><p className="panel-subtitle">Percentages are calculated from classes attended and held.</p></div><span className="quiet-badge">Read only</span></div>
      {records.length ? <div className="attendance-list">{records.map((record) => {
        const value = attendancePercent(record)
        const low = value < 75
        return <div className="attendance-row" key={record.code}>
          <div className="attendance-subject"><span className={`course-code course-${low ? 'low' : 'default'}`}>{record.code}</span><span><strong>{record.subject}</strong><small>{record.faculty}</small></span></div>
          <div className="attendance-progress"><div className="attendance-progress-top"><span>{record.attended} attended <i>/</i> {record.total} classes</span><strong className={low ? 'text-orange' : ''}>{value}%</strong></div><div className="progress-track"><span className={low ? 'progress-low' : ''} style={{ width: `${value}%` }}/></div></div>
          <span className={`attendance-status ${low ? 'status-warning' : 'status-good'}`}>{low ? 'Below target' : 'On track'}</span>
        </div>
      })}</div> : <EmptyState title={search ? 'No matching subjects' : 'Attendance is not available'} detail={search ? 'Try another subject name or code.' : 'Published attendance records will show here.'}/>}
    </Panel>
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">HISTORY</p><h3>Weekly attendance trend</h3><p className="panel-subtitle">{sampleData ? 'Illustrative weekly snapshots for the current term.' : 'Weekly attendance calculated from published records.'}</p></div><Clock3 className="panel-icon" size={19}/></div>
      {history.length ? <div className="chart-area chart-area-short"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
        <defs><linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#76a8ff" stopOpacity={0.25}/><stop offset="100%" stopColor="#76a8ff" stopOpacity={0}/></linearGradient></defs>
        <CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/><XAxis dataKey="week" tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis domain={[50, 100]} tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`}/><Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [`${value}%`, 'Attendance']}/><Area type="monotone" dataKey="attendance" stroke="#76a8ff" strokeWidth={2.5} fill="url(#attendanceGradient)"/>
      </AreaChart></ResponsiveContainer></div> : <EmptyState title="No attendance history" detail="History will appear after records are published."/>}
    </Panel>
    <div className="read-only-note"><ShieldCheck size={16}/> Attendance is view-only for students. Contact your faculty if a record needs correction.</div>
  </div>
}

function InternalMarksPage({ data, sampleData, search, onDownload }) {
  const records = (data?.internalAssessments || []).filter((record) => `${record.code} ${record.subject}`.toLowerCase().includes(search.toLowerCase()))
  const iaAverages = [1, 2, 3].map((number) => {
    const key = `ia${number}`
    const available = records.filter((record) => record[key] !== null && record[key] !== undefined)
    return { name: `IA ${number}`, average: available.length ? Math.round((available.reduce((sum, record) => sum + record[key], 0) / available.length) * 10) / 10 : 0 }
  })

  return <div className="page-stack">
    <PageHeading eyebrow="ASSESSMENTS" title="Internal assessment marks" description="Review subject-wise IA and assignment performance. Marks are read only." action={<ReportDownloadButton onClick={() => onDownload('marks')}>Download marksheet</ReportDownloadButton>}/>
    {sampleData && <SampleNotice/>}
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">ASSESSMENT TREND</p><h3>IA performance</h3><p className="panel-subtitle">Average marks per assessment, out of 20.</p></div><span className="quiet-badge">Student view · read only</span></div>
      {records.length ? <div className="chart-area chart-area-short"><ResponsiveContainer width="100%" height="100%"><BarChart data={iaAverages} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/><XAxis dataKey="name" tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis domain={[0, 20]} tick={{ fill: '#77869d', fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [`${value} / 20`, 'Average']}/><Bar dataKey="average" fill="#9a87ff" radius={[7, 7, 0, 0]} maxBarSize={56}/>
      </BarChart></ResponsiveContainer></div> : <EmptyState title="Assessment results not available" detail="Published marks will appear here."/>}
    </Panel>
    <Panel className="table-panel">
      <div className="panel-heading"><div><p className="eyebrow">SUBJECT RESULTS</p><h3>Assessment breakdown</h3><p className="panel-subtitle">Total is the sum of available IA and assignment marks.</p></div><ClipboardList className="panel-icon" size={19}/></div>
      {records.length ? <div className="table-scroll"><table className="data-table marks-table"><thead><tr><th>Subject</th><th>IA 1</th><th>IA 2</th><th>IA 3</th><th>Assignment</th><th>Total</th><th>Maximum</th></tr></thead><tbody>{records.map((record) => {
        const values = [record.ia1, record.ia2, record.ia3, record.assignment].filter((value) => value !== null)
        const total = values.reduce((sum, value) => sum + value, 0)
        const maxMarks = record.maxIa * 3 + record.maxAssignment
        return <tr key={record.code}>
          <td><span className="table-subject"><strong>{record.subject}</strong><small>{record.code}</small></span></td>
          <td>{record.ia1 ?? '—'}<small className="mark-max"> / {record.maxIa}</small></td>
          <td>{record.ia2 ?? '—'}<small className="mark-max"> / {record.maxIa}</small></td>
          <td>{record.ia3 ?? <span className="pending-text">Pending</span>}{record.ia3 !== null && <small className="mark-max"> / {record.maxIa}</small>}</td>
          <td>{record.assignment ?? '—'}<small className="mark-max"> / {record.maxAssignment}</small></td>
          <td><strong className="total-mark">{total}</strong></td><td>{maxMarks}<small className="mark-max"> marks</small></td>
        </tr>
      })}</tbody></table></div> : <EmptyState title={search ? 'No matching subjects' : 'Marks have not been published'} detail="Internal marks will appear once they are released by your faculty."/>}
    </Panel>
    <div className="read-only-note"><ShieldCheck size={16}/> Internal marks are read-only. For a correction, contact the course faculty during the review window.</div>
  </div>
}

function SubjectsPage({ data, sampleData, search }) {
  const allSubjects = data?.subjects || []
  const filtered = allSubjects.filter((subject) => `${subject.code} ${subject.name} ${subject.faculty}`.toLowerCase().includes(search.toLowerCase()))
  return <div className="page-stack">
    <PageHeading eyebrow="COURSE CATALOG" title="My subjects" description="Your current semester courses, faculty contacts and study resources." action={<span className="quiet-badge">{allSubjects.length ? `${allSubjects.length} courses` : 'Course list pending'}</span>}/>
    {sampleData && <SampleNotice/>}
    {filtered.length ? <div className="subject-catalog">{filtered.map((subject, index) => <motion.article className="subject-card" key={subject.code} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
      <div className="subject-card-top"><span className={`subject-symbol symbol-${index % 4}`}><BookOpen size={18}/></span><span className="credit-pill">{subject.credits} credits</span></div>
      <p className="course-code-text">{subject.code}</p><h3>{subject.name}</h3><p className="subject-detail">{subject.detail}</p>
      <div className="subject-meta"><span><UserRound size={14}/>{subject.faculty}</span><span><MapPin size={14}/>{subject.room}</span></div>
      <div className="material-row">{subject.material ? <a href={subject.material} target="_blank" rel="noreferrer">Open study material <span>↗</span></a> : <span className="material-unavailable"><FileText size={14}/> Study materials not published</span>}</div>
    </motion.article>)}</div> : <Panel><EmptyState title={search ? 'No matching subjects' : 'Subjects not available'} detail={search ? 'Try a different subject code, name or faculty.' : 'Your registered courses will appear here when available.'}/></Panel>}
  </div>
}

function TimetablePage({ data, sampleData, search, profile }) {
  const [selectedDay, setSelectedDay] = useState('All days')
  const days = ['All days', ...weekdays]
  const schedule = (data?.timetable || []).filter((item) => (selectedDay === 'All days' || item.day === selectedDay) && `${item.code} ${item.subject} ${item.faculty} ${item.room}`.toLowerCase().includes(search.toLowerCase()))
  return <div className="page-stack">
    <PageHeading eyebrow="WEEKLY PLAN" title="Timetable" description="A clear view of your lectures, labs and project hours." action={<label className="select-wrap"><span className="sr-only">Filter timetable by day</span><select value={selectedDay} onChange={(event) => setSelectedDay(event.target.value)}>{days.map((day) => <option key={day}>{day}</option>)}</select><ChevronDown size={15}/></label>}/>
    {sampleData && <SampleNotice/>}
    <Panel className="table-panel">
      <div className="panel-heading"><div><p className="eyebrow">SEMESTER {profile.semester || '—'} · SECTION {profile.section || '—'}</p><h3>{selectedDay === 'All days' ? 'This week' : selectedDay}</h3><p className="panel-subtitle">Check notices for schedule changes.</p></div><CalendarDays className="panel-icon" size={19}/></div>
      {schedule.length ? <div className="timetable-grid">{schedule.map((item, index) => <motion.article className="timetable-card" key={`${item.day}-${item.start}-${item.code}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.02, 0.2) }}>
        <div className="timetable-time"><Clock3 size={15}/><strong>{item.start}</strong><span>– {item.end}</span></div>
        <div className="timetable-course"><span className="course-code-text">{item.code}</span><strong>{item.subject}</strong><span>{item.faculty}</span></div>
        <div className="timetable-location"><span className="day-pill">{item.day}</span><span><MapPin size={13}/>{item.room}</span></div>
      </motion.article>)}</div> : <EmptyState title={search ? 'No matching classes' : 'Timetable not published'} detail={search ? 'Try a different subject, faculty or room.' : 'Your weekly schedule will appear here once it is available.'}/>}
    </Panel>
  </div>
}

function ResultsPage({ data, sampleData, onDownload }) {
  const [selectedSemester, setSelectedSemester] = useState(data?.profile?.semester || 1)
  const terms = data?.semesterResults || []
  const semesters = [...terms].sort((left, right) => right.semester - left.semester)
  useEffect(() => {
    if (data?.profile?.semester) setSelectedSemester(data.profile.semester)
  }, [data?.profile?.semester])
  const selected = terms.find((term) => term.semester === selectedSemester)
  const published = terms.filter((term) => term.status === 'Published')
  const latestCgpa = published.findLast((term) => term.cgpa !== null && term.cgpa !== undefined)
  const cgpa = latestCgpa ? Number(latestCgpa.cgpa).toFixed(2) : null
  return <div className="page-stack">
    <PageHeading eyebrow="EXAMINATION RECORDS" title="Semester results" description="Published grades and examination marks, with pending results clearly identified." action={<div className="heading-actions"><ReportDownloadButton onClick={() => onDownload('marksheet')}>Download marksheet</ReportDownloadButton><label className="select-wrap"><span className="sr-only">Select semester</span><select value={selectedSemester} onChange={(event) => setSelectedSemester(Number(event.target.value))}>{semesters.map((term) => <option key={term.semester} value={term.semester}>Semester {term.semester}</option>)}</select><ChevronDown size={15}/></label></div>}/>
    {sampleData && <SampleNotice/>}
    <div className="result-summary-grid">
      <div className="result-summary"><span className="summary-icon summary-violet"><GraduationCap size={18}/></span><span><small>Selected semester SGPA</small><strong>{selected?.status === 'Published' ? selected.sgpa.toFixed(2) : 'Pending'}</strong></span></div>
      <div className="result-summary"><span className="summary-icon summary-teal"><Award size={18}/></span><span><small>Cumulative CGPA</small><strong>{cgpa || 'Pending'}</strong></span></div>
      <div className="result-summary"><span className="summary-icon summary-blue"><BookOpen size={18}/></span><span><small>Result status</small><strong>{selected?.status || 'Not available'}</strong></span></div>
    </div>
    <Panel className="table-panel">
      <div className="panel-heading"><div><p className="eyebrow">SEMESTER {String(selectedSemester).padStart(2, '0')}</p><h3>Subject-wise result</h3><p className="panel-subtitle">Examination marks and grades are shown only after publication.</p></div><span className={`status-pill ${selected?.status === 'Published' ? 'status-active' : 'status-pending'}`}>{selected?.status || 'Unavailable'}</span></div>
      {selected?.subjects?.length ? <div className="table-scroll"><table className="data-table results-table"><thead><tr><th>Subject</th><th>Exam marks</th><th>Grade</th><th>Credits</th><th>Result</th></tr></thead><tbody>{selected.subjects.map((subject) => <tr key={subject.code}>
        <td><span className="table-subject"><strong>{subject.name}</strong><small>{subject.code}</small></span></td>
        <td>{selected.status === 'Published' && subject.examMarks !== null && subject.examMarks !== undefined ? `${subject.examMarks} / 100` : <span className="pending-text">Pending</span>}</td>
        <td>{subject.grade || <span className="pending-text">Pending</span>}</td>
        <td>{subject.credits}</td>
        <td><span className={`result-state ${selected.status === 'Published' && subject.examMarks !== null && subject.examMarks !== undefined ? 'result-published' : 'result-waiting'}`}>{selected.status === 'Published' && subject.examMarks !== null && subject.examMarks !== undefined ? 'Published' : 'Awaiting results'}</span></td>
      </tr>)}</tbody></table></div> : <EmptyState title="Results not available" detail="Choose a semester with published results, or check back after the examination board releases grades."/>}
    </Panel>
    <Panel>
      <div className="panel-heading"><div><p className="eyebrow">ACADEMIC HISTORY</p><h3>Semester overview</h3><p className="panel-subtitle">Select a term above to inspect its subject details.</p></div><TrendingIcon/></div>
      {terms.length ? <div className="semester-history">{terms.map((term) => <button className={`semester-history-card ${term.semester === selectedSemester ? 'selected' : ''}`} key={term.semester} onClick={() => setSelectedSemester(term.semester)}>
        <span>SEMESTER {String(term.semester).padStart(2, '0')}</span><strong>{term.status === 'Published' ? term.sgpa.toFixed(2) : '—'}</strong><small>{term.status === 'Published' ? 'SGPA' : 'Result pending'}</small><i className={term.status === 'Published' ? 'history-dot published-dot' : 'history-dot pending-dot'}/>
      </button>)}</div> : <EmptyState title="No result history" detail="Published semester records will appear here."/>}
    </Panel>
  </div>
}

function TrendingIcon() {
  return <ArrowUpRight className="panel-icon" size={19}/>
}

function NoticesPage({ data, sampleData, search }) {
  const [category, setCategory] = useState('All')
  const allNotices = data?.notices || []
  const visibleNotices = allNotices.filter((notice) => (category === 'All' || notice.category === category) && `${notice.title} ${notice.detail} ${notice.category}`.toLowerCase().includes(search.toLowerCase()))
  return <div className="page-stack">
    <PageHeading eyebrow="CAMPUS PULSE" title="Notices" description="Examination announcements, deadlines and academic updates in one place."/>
    {sampleData && <SampleNotice/>}
    <div className="notice-filter-row" role="tablist" aria-label="Filter notices">{noticeFilters.map((filter) => <button key={filter} className={`filter-chip ${category === filter ? 'filter-chip-active' : ''}`} onClick={() => setCategory(filter)} role="tab" aria-selected={category === filter}>{filter}{filter === 'All' && <span>{allNotices.length}</span>}</button>)}</div>
    <div className="notice-feed">{visibleNotices.map((notice, index) => <motion.article className="notice-card" key={notice.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }}>
      <span className={`notice-category-icon notice-category-${notice.category.toLowerCase()}`}><Bell size={17}/></span>
      <div className="notice-card-content"><div className="notice-card-top"><span className="category-label">{notice.category}</span><span className="notice-date">{notice.date}</span></div><h3>{notice.title}</h3><p>{notice.detail}</p>{notice.due && <div className="notice-due"><Clock3 size={13}/> Due {notice.due}</div>}</div>
      <span className={`priority-pill ${notice.priority === 'Important' || notice.priority === 'Due soon' ? 'priority-high' : ''}`}>{notice.priority}</span>
    </motion.article>)}</div>
    {!visibleNotices.length && <Panel><EmptyState title={search ? 'No matching notices' : 'No notices in this category'} detail={search ? 'Try another search phrase or change the category.' : 'New academic updates will appear here.'}/></Panel>}
  </div>
}

function RolePlaceholder({ user, onLogout }) {
  const faculty = user.role === 'Faculty'
  return <div className="role-placeholder-page">
    <Brand/>
    <Panel className="role-placeholder-card">
      <span className="role-placeholder-icon">{faculty ? <Users size={23}/> : <ShieldCheck size={23}/>}</span>
      <p className="eyebrow">{user.role.toUpperCase()} WORKSPACE</p>
      <h1>Welcome, {user.name || user.role}</h1>
      <p className="role-placeholder-copy">Your {user.role.toLowerCase()} portal is ready to take shape.</p>
      <div className="coming-soon"><Sparkles size={16}/><span><strong>Module coming soon</strong><small>We’re preparing tools for your {user.role.toLowerCase()} workflow.</small></span></div>
      {user.isDemo && <SampleNotice/>}
      <button className="button-secondary" onClick={onLogout}><LogOut size={16}/> Sign out</button>
    </Panel>
  </div>
}

function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [academicData, setAcademicData] = useState(null)
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')
  const [activePage, setActivePage] = useState('Dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false)
  const [theme, setTheme] = useState(() => window.localStorage.getItem('campusorbit.theme') || 'dark')
  const [reportError, setReportError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loginNotice, setLoginNotice] = useState('')
  const searchInput = useRef(null)

  useEffect(() => {
    function openGlobalSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setGlobalSearchOpen(true)
      }
    }

    window.addEventListener('keydown', openGlobalSearch)
    return () => window.removeEventListener('keydown', openGlobalSearch)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('campusorbit.theme', theme)
  }, [theme])

  useEffect(() => {
    let active = true
    if (!user || user.role !== 'Student') {
      setAcademicData(null)
      setDataLoading(false)
      setDataError('')
      return undefined
    }
    if (user.isDemo) {
      setAcademicData(demoPortalData)
      setDataLoading(false)
      setDataError('')
      return undefined
    }

    setAcademicData(null)
    setDataLoading(true)
    setDataError('')
    api.get('/academics/me')
      .then(({ data }) => { if (active) setAcademicData(data.data) })
      .catch((error) => {
        if (active) setDataError(error.response?.data?.message || 'Your academic records could not be loaded.')
      })
      .finally(() => { if (active) setDataLoading(false) })

    return () => { active = false }
  }, [user])

  useEffect(() => {
    let active = true
    async function restoreSession() {
      const demoRole = window.sessionStorage.getItem('campusorbit.demo-role')
      if (demoRole && ['Student', 'Faculty', 'Admin'].includes(demoRole)) {
        if (active) {
          setUser(studentPreview(demoRole))
          setAuthReady(true)
        }
        return
      }

      const token = window.sessionStorage.getItem('campusorbit.token')
      if (!token) {
        if (active) setAuthReady(true)
        return
      }

      try {
        const response = await api.get('/auth/me')
        if (active) setUser(response.data.data.user)
      } catch {
        window.sessionStorage.removeItem('campusorbit.token')
        if (active) setLoginNotice('Your session expired. Sign in again to continue.')
      } finally {
        if (active) setAuthReady(true)
      }
    }

    restoreSession()
    return () => { active = false }
  }, [])

  async function signIn(credentials) {
    setSubmitting(true)
    setLoginError('')
    setLoginNotice('')
    try {
      const response = await api.post('/auth/login', credentials)
      const { token, user: signedInUser } = response.data.data
      window.sessionStorage.removeItem('campusorbit.demo-role')
      window.sessionStorage.setItem('campusorbit.token', token)
      setUser(signedInUser)
      setActivePage('Dashboard')
    } catch (error) {
      setLoginError(error.response?.data?.message || 'Unable to reach the sign-in service. Check that the backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  function enterDemo(role) {
    window.sessionStorage.removeItem('campusorbit.token')
    window.sessionStorage.setItem('campusorbit.demo-role', role)
    setLoginError('')
    setLoginNotice('')
    setActivePage('Dashboard')
    setUser(studentPreview(role))
  }

  function signOut() {
    window.sessionStorage.removeItem('campusorbit.token')
    window.sessionStorage.removeItem('campusorbit.demo-role')
    setUser(null)
    setActivePage('Dashboard')
    setSearch('')
    setMobileMenuOpen(false)
    setGlobalSearchOpen(false)
  }

  function navigate(label) {
    if (label === 'Logout') {
      signOut()
      return
    }
    setActivePage(label)
    setSearch('')
    setMobileMenuOpen(false)
  }

  if (!authReady) return <div className="boot-screen"><span className="boot-spinner"/><p>Preparing your academic space…</p></div>
  if (!user) return <LoginPage onDemoLogin={enterDemo} onSignIn={signIn} busy={submitting} error={loginError} notice={loginNotice}/>
  if (user.role !== 'Student') return <RolePlaceholder user={user} onLogout={signOut}/>

  const profileRecord = academicData?.profile || user.student
  const profile = profileRecord
    ? { ...profileRecord, name: profileRecord.fullName || profileRecord.name || user.name, email: profileRecord.email || user.email }
    : user.isDemo
      ? user
      : { ...user, usn: null, department: null, semester: null, section: null }
  const sampleData = Boolean(user.isDemo)
  const data = user.isDemo ? demoPortalData : academicData

  async function downloadReport(type) {
    setReportError('')
    try {
      let blob
      const filename = type === 'attendance'
        ? 'campusorbit-attendance.csv'
        : type === 'marksheet'
          ? 'campusorbit-marksheet.csv'
          : 'campusorbit-internal-marks.csv'
      if (sampleData) {
        const rows = type === 'attendance'
          ? [['Subject code', 'Subject', 'Classes attended', 'Total classes', 'Attendance percent'], ...(data.attendance || []).map((item) => [item.code, item.subject, item.attended, item.total, percentage(item.attended, item.total)])]
          : type === 'marksheet'
            ? [['Semester', 'Result status', 'SGPA', 'CGPA', 'Subject code', 'Subject', 'Exam marks', 'Grade', 'Credits'], ...(data.semesterResults || []).flatMap((term) => (term.subjects || []).map((subject) => [term.semester, term.status, term.sgpa, term.cgpa, subject.code, subject.name, subject.examMarks, subject.grade, subject.credits]))]
            : [['Subject code', 'Subject', 'IA 1', 'IA 2', 'IA 3', 'Assignment', 'Maximum marks'], ...(data.internalAssessments || []).map((item) => [item.code, item.subject, item.ia1, item.ia2, item.ia3, item.assignment, item.maxIa * 3 + item.maxAssignment])]
        const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')
        blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
      } else {
        const report = type === 'attendance' ? 'attendance' : type === 'marksheet' ? 'marksheet' : 'marks'
        const response = await api.get(`/academics/me/reports/${report}.csv`, { responseType: 'blob' })
        blob = response.data
      }

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setReportError(error.response?.data?.message || 'The report could not be downloaded.')
    }
  }

  function updateProfileAvatar(avatarUrl) {
    setUser((current) => ({ ...current, student: { ...current.student, avatarUrl } }))
  }

  function updateToken(token) {
    window.sessionStorage.setItem('campusorbit.token', token)
  }

  return <>
    <div className="app-shell">
    <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
    {mobileMenuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}/>}
    <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand/><button className="mobile-close" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">STUDENT WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Student sections">
        {navigation.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activePage === label ? 'nav-item-active' : ''}`} onClick={() => navigate(label)} aria-current={activePage === label ? 'page' : undefined}>
          <Icon size={18}/><span>{label}</span>{label === 'Notifications' && data?.notifications?.length > 0 && <i className="nav-count">{data.notifications.length}</i>}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip"><span><Sparkles size={15}/></span><strong>A small reminder</strong><p>Consistent progress adds up. Check your attendance and plan the week ahead.</p></div>
        <button className="nav-item nav-logout" onClick={() => navigate('Logout')}><LogOut size={18}/><span>Logout</span></button>
        <div className="sidebar-user">
          <span className="user-avatar">{initials(profile.name)}</span><span className="sidebar-user-copy"><strong>{profile.name || 'Student'}</strong><small>{profile.usn || profile.email || 'Student account'}</small></span><span className="user-status"/>
        </div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="topbar-title-wrap">
          <button className="mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileMenuOpen(true)}><Menu size={20}/></button>
          <div><p className="topbar-date">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p><h1>{activePage}</h1></div>
        </div>
        <div className="topbar-actions">
          <label className="portal-search"><Search size={16}/><input ref={searchInput} value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${activePage.toLowerCase()}…`} aria-label={`Search ${activePage}`}/><kbd>Ctrl K</kbd></label>
          <button className="topbar-icon-button" aria-label="Open global search" title="Search all sections" onClick={() => setGlobalSearchOpen(true)}><Search size={17}/></button>
          <button className="topbar-icon-button notification-button" aria-label="Open notifications" onClick={() => navigate('Notifications')}><Bell size={18}/>{data?.notifications?.length > 0 && <i/>}</button>
          <button className="topbar-icon-button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={17}/> : <Moon size={17}/>}</button>
          <button className="topbar-profile" onClick={() => navigate('My Profile')} aria-label="Open my profile"><span className="user-avatar user-avatar-small">{initials(profile.name)}</span><ChevronDown size={14}/></button>
        </div>
      </header>

      <div className="content-wrap">
        {dataLoading && <div className="data-status-banner" role="status"><span className="boot-spinner"/>Loading your private academic records…</div>}
        {dataError && <div className="data-status-banner data-error-banner" role="alert">{dataError} Fictional preview records are not shown in a real account.</div>}
        {reportError && <div className="data-status-banner data-error-banner" role="alert">{reportError}</div>}
        <AnimatePresence mode="wait">
          <motion.div key={activePage} className="page-transition" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>
            {activePage === 'Dashboard' && <Dashboard profile={profile} data={data} sampleData={sampleData} search={search} onNavigate={navigate}/>}
            {activePage === 'My Profile' && <ProfilePage profile={profile} sampleData={sampleData} onProfileUpdate={updateProfileAvatar} onTokenChange={updateToken}/>}
            {activePage === 'Attendance' && <AttendancePage data={data} sampleData={sampleData} search={search} onDownload={downloadReport}/>}
            {activePage === 'Internal Assessment Marks' && <InternalMarksPage data={data} sampleData={sampleData} search={search} onDownload={downloadReport}/>}
            {activePage === 'Subjects' && <SubjectsPage data={data} sampleData={sampleData} search={search}/>}
            {activePage === 'Timetable' && <TimetablePage data={data} sampleData={sampleData} search={search} profile={profile}/>}
            {activePage === 'Semester Results' && <ResultsPage data={data} sampleData={sampleData} onDownload={downloadReport}/>}
            {activePage === 'Notices' && <NoticesPage data={data} sampleData={sampleData} search={search}/>}
            {activePage === 'Notifications' && <NotificationsPage data={data} sampleData={sampleData} search={search}/>}
            {activePage === 'Assignments' && <AssignmentsPage data={data} sampleData={sampleData} search={search}/>}
            {activePage === 'Academic Calendar' && <AcademicCalendarPage data={data} sampleData={sampleData} search={search}/>}
            {activePage === 'Analytics' && <AnalyticsPage data={data} sampleData={sampleData}/>}
            {activePage === 'Fees' && <FeesPage data={data} sampleData={sampleData}/>}
            {activePage === 'Helpdesk' && <HelpdeskPage sampleData={sampleData}/>}
          </motion.div>
        </AnimatePresence>
        <footer className="portal-footer"><span>© 2026 CampusOrbit</span><span><ShieldCheck size={13}/> Your academic space, thoughtfully organized.</span></footer>
      </div>
    </main>
    </div>
    {globalSearchOpen && <GlobalSearchDialog data={data} onClose={() => setGlobalSearchOpen(false)} onNavigate={navigate}/>}
  </>
}

export default App
