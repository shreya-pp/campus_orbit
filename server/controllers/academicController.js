import AcademicEvent from '../models/AcademicEvent.js'
import Assignment from '../models/Assignment.js'
import Attendance from '../models/Attendance.js'
import FeeRecord from '../models/FeeRecord.js'
import HelpdeskTicket from '../models/HelpdeskTicket.js'
import InternalAssessment from '../models/InternalAssessment.js'
import Notice from '../models/Notice.js'
import SemesterResult from '../models/SemesterResult.js'
import Student from '../models/Student.js'
import Subject from '../models/Subject.js'
import TimetableEntry from '../models/TimetableEntry.js'

const dateLabel = (value) => value ? new Date(value).toLocaleDateString('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric'
}) : null

const rate = (attended, total) => total ? Math.round((attended / total) * 1000) / 10 : 0

function audienceFilter(student) {
  return {
    $and: [
      { $or: [{ targetDepartments: { $exists: false } }, { targetDepartments: { $size: 0 } }, { targetDepartments: student.department }] },
      { $or: [{ targetSemesters: { $exists: false } }, { targetSemesters: { $size: 0 } }, { targetSemesters: student.semester }] }
    ]
  }
}

function weeklyAttendance(records) {
  const weeks = new Map()
  for (const record of records) {
    for (const week of record.weeklyHistory || []) {
      const key = new Date(week.weekOf).toISOString().slice(0, 10)
      const value = weeks.get(key) || { attended: 0, total: 0 }
      value.attended += week.attended
      value.total += week.total
      weeks.set(key, value)
    }
  }

  return [...weeks.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .slice(-8)
    .map(([week, values]) => ({
      week: dateLabel(week),
      attendance: rate(values.attended, values.total)
    }))
}

function toNotice(notice) {
  return {
    id: notice._id.toString(),
    category: notice.category,
    title: notice.title,
    detail: notice.detail,
    date: dateLabel(notice.publishedAt),
    due: dateLabel(notice.dueAt),
    priority: notice.priority
  }
}

function toCalendarEvent(event) {
  return {
    id: event._id.toString(),
    category: event.category,
    title: event.title,
    detail: event.detail,
    date: dateLabel(event.startsAt),
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    room: event.room
  }
}

function makeNotifications({ attendance, assessments, events, assignments, notices }) {
  const notifications = []
  for (const record of attendance) {
    const percent = rate(record.attendedClasses, record.totalClasses)
    if (percent < 75) notifications.push({
      id: `attendance-${record._id}`,
      type: 'attendance',
      title: 'Attendance needs attention',
      detail: `${record.subjectName} is at ${percent}%.`,
      date: record.updatedAt
    })
  }
  const recentCutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  for (const assessment of assessments) {
    if (assessment.publishedAt && new Date(assessment.publishedAt).getTime() >= recentCutoff) {
      notifications.push({
        id: `marks-${assessment._id}`,
        type: 'marks',
        title: 'Internal marks published',
        detail: `${assessment.subjectName} (${assessment.subjectCode}) marks are available.`,
        date: assessment.publishedAt
      })
    }
  }
  const upcoming = [...events, ...assignments.map((item) => ({
    _id: item._id,
    title: item.title,
    startsAt: item.dueAt,
    category: 'Assignment',
    detail: `${item.subjectName} · ${item.status}`
  }))]
    .filter((item) => {
      const time = new Date(item.startsAt).getTime()
      return time >= Date.now() && time <= Date.now() + 14 * 24 * 60 * 60 * 1000
    })
  for (const item of upcoming) notifications.push({
    id: `upcoming-${item._id}`,
    type: 'upcoming',
    title: item.title,
    detail: item.detail || item.category,
    date: item.startsAt
  })
  for (const notice of notices.slice(0, 5)) notifications.push({
    id: `notice-${notice._id}`,
    type: 'notice',
    title: notice.title,
    detail: notice.detail,
    date: notice.publishedAt
  })

  return notifications
    .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
    .map((item) => ({ ...item, date: dateLabel(item.date) }))
}

export async function getMyAcademicData(req, res, next) {
  try {
    const student = req.user.student
    if (!student?._id) {
      return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    }

    const now = new Date()
    const scope = audienceFilter(student)
    const [attendance, assessments, results, subjects, timetable, notices, events, assignments, fees, studentProfile] = await Promise.all([
      Attendance.find({ student: student._id, semester: student.semester }).sort({ subjectCode: 1 }).lean(),
      InternalAssessment.find({ student: student._id, semester: student.semester }).sort({ subjectCode: 1 }).lean(),
      SemesterResult.find({ student: student._id }).sort({ semester: 1 }).lean(),
      Subject.find({ department: student.department, semester: student.semester, isActive: true }).sort({ code: 1 }).lean(),
      TimetableEntry.find({ department: student.department, semester: student.semester, section: student.section }).sort({ day: 1, start: 1 }).lean(),
      Notice.find({ isPublished: true, publishedAt: { $lte: now }, ...scope }).sort({ publishedAt: -1 }).lean(),
      AcademicEvent.find({ isPublished: true, ...scope }).sort({ startsAt: 1 }).lean(),
      Assignment.find({ student: student._id }).sort({ dueAt: 1 }).lean(),
      FeeRecord.find({ student: student._id }).sort({ academicYear: -1 }).lean(),
      Student.findById(student._id).select('fullName usn email phone department semester section collegeName collegeAddress avatarContentType').lean()
    ])

    const mappedSubjects = subjects.map((item) => ({
      code: item.code,
      name: item.name,
      faculty: item.facultyName,
      credits: item.credits,
      room: item.room,
      detail: item.detail,
      material: item.studyMaterialUrl || item.syllabusUrl || null,
      syllabus: item.syllabusUrl || null
    }))
    const mappedAttendance = attendance.map((item) => ({
      code: item.subjectCode,
      subject: item.subjectName,
      faculty: item.facultyName,
      attended: item.attendedClasses,
      total: item.totalClasses
    }))
    const mappedAssessments = assessments.map((item) => ({
      code: item.subjectCode,
      subject: item.subjectName,
      ia1: item.ia1,
      ia2: item.ia2,
      ia3: item.ia3,
      assignment: item.assignment,
      maxIa: item.maxIa,
      maxAssignment: item.maxAssignment,
      publishedAt: item.publishedAt
    }))
    const mappedResults = results.map((item) => ({
      semester: item.semester,
      sgpa: item.sgpa,
      cgpa: item.cgpa,
      status: item.status,
      subjects: item.subjects
    }))

    if (!mappedResults.some((item) => item.semester === student.semester)) {
      mappedResults.push({
        semester: student.semester,
        sgpa: null,
        cgpa: mappedResults.findLast((item) => item.cgpa !== null)?.cgpa ?? null,
        status: 'Pending',
        subjects: mappedSubjects.map(({ code, name, credits }) => ({
          code,
          name,
          credits,
          grade: null,
          examMarks: null
        }))
      })
      mappedResults.sort((left, right) => left.semester - right.semester)
    }

    const upcomingExams = events
      .filter((item) => ['Examination', 'Practical', 'Internal assessment'].includes(item.category) && new Date(item.startsAt) >= now)
      .map((item) => ({
        code: '',
        subject: item.title,
        type: item.category,
        date: dateLabel(item.startsAt),
        time: new Date(item.startsAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        room: item.room
      }))
    const mappedNotices = notices.map(toNotice)
    const mappedEvents = events.map(toCalendarEvent)
    const mappedAssignments = assignments.map((item) => ({
      id: item._id.toString(),
      subjectCode: item.subjectCode,
      subjectName: item.subjectName,
      title: item.title,
      instructions: item.instructions,
      dueAt: item.dueAt,
      due: dateLabel(item.dueAt),
      status: item.status,
      submittedAt: item.submittedAt
    }))
    const mappedFees = fees.map((item) => {
      const total = item.items.reduce((sum, fee) => sum + fee.amount, 0)
      const paid = item.payments.reduce((sum, payment) => sum + payment.amount, 0)
      return {
        id: item._id.toString(),
        academicYear: item.academicYear,
        items: item.items,
        payments: item.payments,
        total,
        paid,
        balance: Math.max(total - paid, 0)
      }
    })
    const notifications = makeNotifications({ attendance, assessments, events, assignments, notices })

    res.json({
      success: true,
      data: {
        profile: {
          ...studentProfile,
          name: studentProfile.fullName,
          avatarUrl: studentProfile.avatarContentType ? '/students/me/avatar' : null,
          college: {
            name: studentProfile.collegeName,
            address: studentProfile.collegeAddress
          }
        },
        attendance: mappedAttendance,
        attendanceHistory: weeklyAttendance(attendance),
        internalAssessments: mappedAssessments,
        subjects: mappedSubjects,
        timetable: timetable.map((item) => ({
          day: item.day,
          start: item.start,
          end: item.end,
          code: item.subjectCode,
          subject: item.subjectName,
          faculty: item.facultyName,
          room: item.room
        })),
        semesterResults: mappedResults,
        notices: mappedNotices,
        upcomingExams,
        academicCalendar: mappedEvents,
        assignments: mappedAssignments,
        fees: mappedFees,
        notifications
      }
    })
  } catch (error) {
    next(error)
  }
}

export async function getMyHelpdeskTickets(req, res, next) {
  try {
    const studentId = req.user.student?._id
    if (!studentId) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    const tickets = await HelpdeskTicket.find({ student: studentId }).sort({ createdAt: -1 }).lean()
    res.json({ success: true, data: tickets })
  } catch (error) {
    next(error)
  }
}

export async function createHelpdeskTicket(req, res, next) {
  try {
    const studentId = req.user.student?._id
    if (!studentId) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    const ticket = await HelpdeskTicket.create({
      student: studentId,
      category: req.body.category,
      title: req.body.title,
      message: req.body.message
    })
    res.status(201).json({ success: true, data: ticket })
  } catch (error) {
    next(error)
  }
}

export async function createAcademicRecord(req, res, next) {
  const models = {
    attendance: Attendance,
    subjects: Subject,
    'internal-assessments': InternalAssessment,
    results: SemesterResult,
    timetable: TimetableEntry,
    notices: Notice,
    calendar: AcademicEvent,
    assignments: Assignment,
    fees: FeeRecord
  }
  try {
    const Model = models[req.params.resource]
    if (!Model) return res.status(404).json({ success: false, message: 'Academic record type not found.' })
    if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object') {
      return res.status(400).json({ success: false, message: 'Provide one academic record as a JSON object.' })
    }

    const record = await Model.create(req.body)
    res.status(201).json({ success: true, data: record })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An academic record with those keys already exists.' })
    next(error)
  }
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`
}

function sendCsv(res, filename, headers, rows) {
  const csv = [headers, ...rows].map((row) => row.map((value) => {
    const text = String(value ?? '')
    const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text
    return csvCell(safeText)
  }).join(',')).join('\r\n')
  res.set({
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'private, no-store'
  })
  res.send(`\uFEFF${csv}`)
}

export async function downloadAttendanceReport(req, res, next) {
  try {
    const studentId = req.user.student?._id
    if (!studentId) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    const records = await Attendance.find({ student: studentId }).sort({ semester: 1, subjectCode: 1 }).lean()
    sendCsv(res, 'campusorbit-attendance.csv',
      ['Semester', 'Subject code', 'Subject', 'Classes attended', 'Total classes', 'Attendance percent'],
      records.map((item) => [item.semester, item.subjectCode, item.subjectName, item.attendedClasses, item.totalClasses, rate(item.attendedClasses, item.totalClasses)]))
  } catch (error) {
    next(error)
  }
}

export async function downloadMarksReport(req, res, next) {
  try {
    const studentId = req.user.student?._id
    if (!studentId) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    const records = await InternalAssessment.find({ student: studentId }).sort({ semester: 1, subjectCode: 1 }).lean()
    sendCsv(res, 'campusorbit-internal-marks.csv',
      ['Semester', 'Subject code', 'Subject', 'IA 1', 'IA 2', 'IA 3', 'Assignment', 'Maximum marks'],
      records.map((item) => [item.semester, item.subjectCode, item.subjectName, item.ia1, item.ia2, item.ia3, item.assignment, item.maxIa * 3 + item.maxAssignment]))
  } catch (error) {
    next(error)
  }
}

export async function downloadMarksheetReport(req, res, next) {
  try {
    const studentId = req.user.student?._id
    if (!studentId) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    const records = await SemesterResult.find({ student: studentId }).sort({ semester: 1 }).lean()
    sendCsv(res, 'campusorbit-marksheet.csv',
      ['Semester', 'Result status', 'SGPA', 'CGPA', 'Subject code', 'Subject', 'Exam marks', 'Grade', 'Credits'],
      records.flatMap((result) => (result.subjects || []).map((subject) => [
        result.semester,
        result.status,
        result.sgpa,
        result.cgpa,
        subject.code,
        subject.name,
        subject.examMarks,
        subject.grade,
        subject.credits
      ])))
  } catch (error) {
    next(error)
  }
}
