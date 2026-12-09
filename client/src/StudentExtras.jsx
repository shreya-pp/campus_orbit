import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle, ArrowDownToLine, ArrowUpRight, Bell, CalendarDays, CheckCircle2,
  CircleDollarSign, Clock3, FileText, LifeBuoy, Search, Send, Sparkles, X
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import api from './services/api'

const tooltipStyle = {
  backgroundColor: '#111b2d',
  border: '1px solid rgba(148,163,184,.16)',
  borderRadius: 12,
  color: '#e2e8f0'
}

function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-heading">
    <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p className="page-description">{description}</p></div>
    {action}
  </div>
}

function Empty({ title, detail }) {
  return <div className="empty-state"><span className="empty-icon"><FileText size={20}/></span><p className="empty-title">{title}</p><p className="empty-detail">{detail}</p></div>
}

function PreviewLabel() {
  return <div className="sample-notice" role="note"><span className="sample-dot"/><span><strong>Development preview</strong> · this information is fictional sample data, not a real student record.</span></div>
}

function Card({ children, className = '' }) {
  return <section className={`panel ${className}`}>{children}</section>
}

function dateValue(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function NotificationsPage({ data, sampleData, search = '' }) {
  const notifications = (data?.notifications || []).filter((item) =>
    `${item.title} ${item.detail} ${item.type}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="page-stack">
    <PageTitle eyebrow="NOTIFICATION CENTRE" title="Your updates" description="Attendance alerts, published marks, academic dates and campus notices."/>
    {sampleData && <PreviewLabel/>}
    <Card>
      <div className="panel-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h3>{notifications.length} updates</h3><p className="panel-subtitle">Alerts are generated from your academic records and published notices.</p></div><Bell className="panel-icon" size={19}/></div>
      {notifications.length ? <div className="feature-list">{notifications.map((item) => <article className="feature-list-item" key={item.id}>
        <span className={`feature-icon feature-${item.type}`}><Bell size={16}/></span>
        <div className="feature-copy"><strong>{item.title}</strong><p>{item.detail}</p><small>{item.date}</small></div>
        {item.type === 'attendance' && <AlertTriangle className="feature-warning" size={16}/>}
      </article>)}</div> : <Empty title="You're all caught up" detail="New attendance alerts, marks and academic updates will appear here."/>}
    </Card>
  </div>
}

export function AssignmentsPage({ data, sampleData, search = '' }) {
  const items = (data?.assignments || []).filter((item) =>
    `${item.title} ${item.subjectName} ${item.subjectCode} ${item.status}`.toLowerCase().includes(search.toLowerCase()))
  const pending = items.filter((item) => !['Submitted', 'Resolved'].includes(item.status))

  return <div className="page-stack">
    <PageTitle eyebrow="COURSEWORK" title="Assignments" description="Track instructions, submission status and deadlines across your subjects." action={<span className="quiet-badge">{pending.length} pending</span>}/>
    {sampleData && <PreviewLabel/>}
    <Card>
      <div className="panel-heading"><div><p className="eyebrow">YOUR WORK</p><h3>Assignment tracker</h3><p className="panel-subtitle">Submission changes are managed by your course faculty.</p></div><FileText className="panel-icon" size={19}/></div>
      {items.length ? <div className="feature-list">{items.map((item) => {
        const dueDate = dateValue(item.dueAt || item.due)
        const overdue = dueDate && dueDate < new Date() && item.status === 'Assigned'
        return <article className="assignment-card" key={item.id || `${item.subjectCode}-${item.title}`}>
          <div className="assignment-top"><span className="course-code-text">{item.subjectCode} · {item.subjectName}</span><span className={`assignment-status ${overdue ? 'assignment-overdue' : `assignment-${String(item.status).toLowerCase().replaceAll(' ', '-')}`}`}>{overdue ? 'Overdue' : item.status}</span></div>
          <h3>{item.title}</h3><p>{item.instructions || 'No additional instructions provided.'}</p>
          <div className="assignment-foot"><span><CalendarDays size={14}/>Due {item.due || (dueDate ? dueDate.toLocaleDateString() : '—')}</span>{item.submittedAt && <span><CheckCircle2 size={14}/>Submitted {new Date(item.submittedAt).toLocaleDateString()}</span>}</div>
        </article>
      })}</div> : <Empty title={search ? 'No matching assignments' : 'No assignments available'} detail="Published coursework and due dates will appear here."/>}
    </Card>
  </div>
}

export function AcademicCalendarPage({ data, sampleData, search = '' }) {
  const entries = useMemo(() => {
    const calendar = (data?.academicCalendar || []).map((item) => ({ ...item, date: item.startsAt || item.date }))
    const exams = (data?.upcomingExams || []).map((item, index) => ({
      id: `exam-${index}-${item.code}`,
      title: item.subject,
      category: item.type || 'Examination',
      detail: `${item.time || ''} ${item.room ? `· ${item.room}` : ''}`.trim(),
      date: item.date
    }))
    const assignments = (data?.assignments || []).map((item) => ({
      id: `assignment-${item.id}`,
      title: item.title,
      category: 'Assignment deadline',
      detail: item.subjectName,
      date: item.dueAt || item.due
    }))
    const unique = new Map([...calendar, ...exams, ...assignments].map((item) => [item.id || `${item.title}-${item.date}`, item]))
    return [...unique.values()]
      .filter((item) => `${item.title} ${item.category} ${item.detail}`.toLowerCase().includes(search.toLowerCase()))
      .sort((left, right) => (dateValue(left.date)?.getTime() || 0) - (dateValue(right.date)?.getTime() || 0))
  }, [data, search])

  return <div className="page-stack">
    <PageTitle eyebrow="ACADEMIC CALENDAR" title="Dates to know" description="Semester milestones, assessment dates, examinations and deadlines."/>
    {sampleData && <PreviewLabel/>}
    <Card>
      <div className="panel-heading"><div><p className="eyebrow">SEMESTER SCHEDULE</p><h3>Upcoming events</h3><p className="panel-subtitle">Confirm examination details with your department.</p></div><CalendarDays className="panel-icon" size={19}/></div>
      {entries.length ? <div className="calendar-list">{entries.map((item) => {
        const date = dateValue(item.date)
        return <article className="calendar-event" key={item.id}>
          <div className="calendar-date"><span>{date ? date.toLocaleDateString('en-US', { month: 'short' }) : 'TBA'}</span><strong>{date ? date.getDate() : '—'}</strong></div>
          <div className="feature-copy"><strong>{item.title}</strong><p>{item.detail || item.category}</p><small>{item.category}</small></div>
          <span className="quiet-badge">{date ? date.toLocaleDateString('en-US', { weekday: 'short' }) : 'Scheduled'}</span>
        </article>
      })}</div> : <Empty title="Calendar not published" detail="Academic dates will appear once your college publishes the semester calendar."/>}
    </Card>
  </div>
}

export function AnalyticsPage({ data, sampleData }) {
  const attendance = data?.attendance || []
  const marks = data?.internalAssessments || []
  const results = (data?.semesterResults || []).filter((item) => item.status === 'Published' && item.sgpa !== null)
  const assessmentTrend = [1, 2, 3].map((number) => {
    const available = marks.filter((item) => item[`ia${number}`] !== null && item[`ia${number}`] !== undefined)
    const max = available[0]?.maxIa || 20
    return { name: `IA ${number}`, score: available.length ? Math.round((available.reduce((sum, item) => sum + item[`ia${number}`], 0) / (available.length * max)) * 100) : 0 }
  })

  return <div className="page-stack">
    <PageTitle eyebrow="ACADEMIC PERFORMANCE" title="Your analytics" description="Explore attendance, internal assessment and semester performance trends."/>
    {sampleData && <PreviewLabel/>}
    <div className="dashboard-grid dashboard-grid-main">
      <Card><div className="panel-heading"><div><p className="eyebrow">ATTENDANCE</p><h3>Subject comparison</h3></div></div>
        {attendance.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={attendance.map((item) => ({ ...item, percent: item.total ? Math.round(item.attended / item.total * 100) : 0 }))}><CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/><XAxis dataKey="code" tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis domain={[0, 100]} tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, 'Attendance']}/><Bar dataKey="percent" fill="#52e0ca" radius={[6, 6, 0, 0]}/></BarChart></ResponsiveContainer></div> : <Empty title="Attendance analytics unavailable" detail="Published attendance records will appear here."/>}
      </Card>
      <Card><div className="panel-heading"><div><p className="eyebrow">INTERNAL ASSESSMENTS</p><h3>Assessment trend</h3></div></div>
        {marks.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={assessmentTrend}><CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/><XAxis dataKey="name" tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis domain={[0, 100]} tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value}%`, 'Average']}/><Area type="monotone" dataKey="score" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.14}/></AreaChart></ResponsiveContainer></div> : <Empty title="Assessment analytics unavailable" detail="Published internal marks will appear here."/>}
      </Card>
    </div>
    <Card><div className="panel-heading"><div><p className="eyebrow">SEMESTER HISTORY</p><h3>SGPA progression</h3><p className="panel-subtitle">Only published results are included.</p></div><ArrowUpRight className="panel-icon" size={19}/></div>
      {results.length ? <div className="chart-area chart-area-short"><ResponsiveContainer width="100%" height="100%"><AreaChart data={results}><CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false}/><XAxis dataKey="semester" tickFormatter={(value) => `Sem ${value}`} tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis domain={[0, 10]} tick={{ fill: '#77869d', fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltipStyle} formatter={(value) => [Number(value).toFixed(2), 'SGPA']}/><Area type="monotone" dataKey="sgpa" stroke="#76a8ff" fill="#76a8ff" fillOpacity={0.12}/></AreaChart></ResponsiveContainer></div> : <Empty title="No published semester results" detail="Your performance trend will appear when semester results are released."/>}
    </Card>
  </div>
}

const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0)

export function FeesPage({ data, sampleData }) {
  const fees = data?.fees || []
  const totals = fees.reduce((result, item) => ({
    total: result.total + item.total,
    paid: result.paid + item.paid,
    balance: result.balance + item.balance
  }), { total: 0, paid: 0, balance: 0 })

  return <div className="page-stack">
    <PageTitle eyebrow="STUDENT SERVICES" title="Fee details" description="Review fee items, paid amounts and outstanding balances. No payment gateway is connected."/>
    {sampleData && <PreviewLabel/>}
    <div className="metric-grid attendance-metrics">
      <div className="metric-card tone-blue"><CircleDollarSign size={19}/><p className="metric-label">Total fees</p><p className="metric-value">{fees.length ? money(totals.total) : '—'}</p><p className="metric-detail">{fees.length ? 'Across listed academic years' : 'No fee statement available'}</p></div>
      <div className="metric-card tone-teal"><CheckCircle2 size={19}/><p className="metric-label">Paid</p><p className="metric-value">{fees.length ? money(totals.paid) : '—'}</p><p className="metric-detail">Payments recorded by the college</p></div>
      <div className="metric-card tone-amber"><Clock3 size={19}/><p className="metric-label">Balance</p><p className="metric-value">{fees.length ? money(totals.balance) : '—'}</p><p className="metric-detail">Contact the finance office to confirm</p></div>
    </div>
    {fees.length ? fees.map((fee) => <Card key={fee.id || fee.academicYear}>
      <div className="panel-heading"><div><p className="eyebrow">{fee.academicYear}</p><h3>Fee statement</h3></div><span className={`assignment-status ${fee.balance ? 'assignment-assigned' : 'assignment-submitted'}`}>{fee.balance ? `${money(fee.balance)} due` : 'Paid in full'}</span></div>
      <div className="fee-table">{fee.items.map((item) => <div className="fee-row" key={item.description}><span>{item.description}</span><strong>{money(item.amount)}</strong></div>)}</div>
      {fee.payments?.length > 0 && <div className="fee-payment-history"><strong>Payment history</strong>{fee.payments.map((payment, index) => <div className="fee-row" key={`${payment.paidAt}-${index}`}><span>{new Date(payment.paidAt).toLocaleDateString()} {payment.reference && `· ${payment.reference}`}</span><strong>{money(payment.amount)}</strong></div>)}</div>}
    </Card>) : <Card><Empty title="Fee statement unavailable" detail="Your finance office has not published fee details to the portal." /></Card>}
  </div>
}

export function HelpdeskPage({ sampleData }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(!sampleData)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (sampleData) {
      setLoading(false)
      return
    }
    let active = true
    api.get('/academics/me/helpdesk')
      .then(({ data }) => { if (active) setTickets(data.data) })
      .catch(() => { if (active) setError('Helpdesk requests could not be loaded. Please try again later.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sampleData])

  async function submit(event) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const ticket = { category: form.get('category'), title: form.get('title'), message: form.get('message') }
    setSubmitting(true)
    setError('')
    setNotice('')
    try {
      if (sampleData) {
        setTickets((current) => [{ ...ticket, _id: `preview-${Date.now()}`, status: 'Open', createdAt: new Date().toISOString(), replies: [] }, ...current])
      } else {
        const { data } = await api.post('/academics/me/helpdesk', ticket)
        setTickets((current) => [data.data, ...current])
      }
      formElement.reset()
      setNotice(sampleData ? 'Preview request added locally; it was not sent to the college.' : 'Your request was submitted.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Your request could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="page-stack">
    <PageTitle eyebrow="STUDENT SUPPORT" title="Helpdesk" description="Submit an academic or portal query and follow its status."/>
    {sampleData && <PreviewLabel/>}
    <div className="dashboard-grid dashboard-grid-secondary">
      <Card><div className="panel-heading"><div><p className="eyebrow">NEW REQUEST</p><h3>How can we help?</h3></div><LifeBuoy className="panel-icon" size={19}/></div>
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        {notice && <p className="form-message info-message" role="status">{notice}</p>}
        <form className="helpdesk-form" onSubmit={submit}>
          <label>Category<select name="category"><option>Academic</option><option>Fees</option><option>Technical</option><option>Other</option></select></label>
          <label>Subject<input name="title" minLength="4" maxLength="120" required placeholder="Briefly describe your query"/></label>
          <label>Message<textarea name="message" minLength="10" maxLength="4000" required rows="5" placeholder="Include the details the support team needs"/></label>
          <button className="button-primary" type="submit" disabled={submitting}><Send size={14}/>{submitting ? 'Submitting…' : 'Submit request'}</button>
        </form>
      </Card>
      <Card><div className="panel-heading"><div><p className="eyebrow">REQUEST HISTORY</p><h3>Your tickets</h3></div><LifeBuoy className="panel-icon" size={19}/></div>
        {loading ? <div className="loading-inline"><span className="boot-spinner"/>Loading requests…</div> : tickets.length ? <div className="feature-list">{tickets.map((ticket) => <article className="feature-list-item" key={ticket._id}>
          <span className="feature-icon feature-upcoming"><LifeBuoy size={16}/></span><div className="feature-copy"><strong>{ticket.title}</strong><p>{ticket.category} · {ticket.status}</p><small>{dateValue(ticket.createdAt)?.toLocaleDateString() || 'Just now'}</small></div>
        </article>)}</div> : <Empty title="No support requests yet" detail="Your submitted queries and their status will appear here."/>}
      </Card>
    </div>
  </div>
}

export function GlobalSearchDialog({ data, onClose, onNavigate }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const nav = ['Dashboard', 'My Profile', 'Attendance', 'Internal Assessment Marks', 'Subjects', 'Timetable', 'Semester Results', 'Notices', 'Notifications', 'Assignments', 'Academic Calendar', 'Analytics', 'Fees', 'Helpdesk']
  const entries = useMemo(() => [
    ...nav.map((label) => ({ title: label, detail: 'Open portal section', route: label, kind: 'Section' })),
    ...(data?.subjects || []).map((item) => ({ title: item.name, detail: `${item.code} · ${item.credits} credits`, route: 'Subjects', kind: 'Subject' })),
    ...(data?.notices || []).map((item) => ({ title: item.title, detail: item.category, route: 'Notices', kind: 'Notice' })),
    ...(data?.assignments || []).map((item) => ({ title: item.title, detail: `${item.subjectName} · ${item.status}`, route: 'Assignments', kind: 'Assignment' })),
    ...(data?.academicCalendar || []).map((item) => ({ title: item.title, detail: item.category, route: 'Academic Calendar', kind: 'Calendar' }))
  ], [data])
  const matches = entries.filter((item) => `${item.title} ${item.detail} ${item.kind}`.toLowerCase().includes(query.toLowerCase())).slice(0, 9)

  useEffect(() => { setActiveIndex(0) }, [query])
  function keyDown(event) {
    if (event.key === 'Escape') onClose()
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex((value) => Math.min(value + 1, matches.length - 1)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex((value) => Math.max(value - 1, 0)) }
    if (event.key === 'Enter' && matches[activeIndex]) { onNavigate(matches[activeIndex].route); onClose() }
  }

  return <AnimatePresence>
    <motion.div className="global-search-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <motion.section className="global-search-dialog" role="dialog" aria-modal="true" aria-label="Global search" initial={{ opacity: 0, y: -12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}>
        <div className="global-search-input"><Search size={18}/><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={keyDown} placeholder="Search pages, subjects, notices…" aria-label="Search all portal content"/><kbd>ESC</kbd><button aria-label="Close global search" onClick={onClose}><X size={17}/></button></div>
        <div className="global-search-results">{matches.length ? matches.map((item, index) => <button className={`global-search-result ${activeIndex === index ? 'global-search-result-active' : ''}`} key={`${item.kind}-${item.title}`} onMouseEnter={() => setActiveIndex(index)} onClick={() => { onNavigate(item.route); onClose() }}>
          <span className="global-result-icon"><Sparkles size={15}/></span><span><strong>{item.title}</strong><small>{item.detail}</small></span><i>{item.kind}</i>
        </button>) : <div className="global-search-empty">No matches found. Try a subject code or section name.</div>}</div>
        <div className="global-search-footer"><span>↑↓ to navigate</span><span>Enter to open</span><span>Esc to close</span></div>
      </motion.section>
    </motion.div>
  </AnimatePresence>
}

export function ReportDownloadButton({ onClick, children = 'Download CSV' }) {
  return <button className="button-secondary report-download" onClick={onClick}><ArrowDownToLine size={14}/>{children}</button>
}
