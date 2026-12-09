export const demoStudent = {
  id: 'demo-student',
  name: 'Aarav Kulkarni',
  email: 'aarav.kulkarni@example.test',
  phone: '+91 90000 10001',
  role: 'Student',
  usn: '1MS23IS001',
  department: 'Information Science & Engineering',
  semester: 5,
  section: 'A',
  collegeName: 'CampusOrbit Institute of Technology',
  collegeAddress: 'Bengaluru, Karnataka',
  avatarUrl: null,
  mentor: 'Dr. Ananya Rao',
  isDemo: true
}

export const attendanceRecords = [
  { code: 'BCS501', subject: 'Software Engineering', attended: 42, total: 46, faculty: 'Dr. Ananya Rao' },
  { code: 'BCS502', subject: 'Computer Networks', attended: 36, total: 43, faculty: 'Prof. Kiran M' },
  { code: 'BCS503', subject: 'Database Management Systems', attended: 38, total: 44, faculty: 'Prof. Sneha N' },
  { code: 'BCS504', subject: 'Automata Theory', attended: 31, total: 42, faculty: 'Dr. Vivek H' },
  { code: 'BCS515', subject: 'Artificial Intelligence', attended: 40, total: 45, faculty: 'Prof. Meera S' },
  { code: 'BCS586', subject: 'Mini Project', attended: 18, total: 19, faculty: 'Dr. Ananya Rao' }
]

export const attendanceHistory = [
  { week: 'Wk 1', attendance: 84 },
  { week: 'Wk 2', attendance: 88 },
  { week: 'Wk 3', attendance: 82 },
  { week: 'Wk 4', attendance: 91 },
  { week: 'Wk 5', attendance: 87 },
  { week: 'Wk 6', attendance: 90 },
  { week: 'Wk 7', attendance: 86 },
  { week: 'Wk 8', attendance: 92 }
]

export const internalAssessments = [
  { code: 'BCS501', subject: 'Software Engineering', ia1: 17, ia2: 18, ia3: 16, assignment: 9, maxIa: 20, maxAssignment: 10 },
  { code: 'BCS502', subject: 'Computer Networks', ia1: 15, ia2: 17, ia3: 16, assignment: 8, maxIa: 20, maxAssignment: 10 },
  { code: 'BCS503', subject: 'Database Management Systems', ia1: 18, ia2: 19, ia3: 18, assignment: 10, maxIa: 20, maxAssignment: 10 },
  { code: 'BCS504', subject: 'Automata Theory', ia1: 14, ia2: 15, ia3: 13, assignment: 8, maxIa: 20, maxAssignment: 10 },
  { code: 'BCS515', subject: 'Artificial Intelligence', ia1: 19, ia2: 17, ia3: 18, assignment: 9, maxIa: 20, maxAssignment: 10 },
  { code: 'BCS586', subject: 'Mini Project', ia1: 18, ia2: 19, ia3: null, assignment: 10, maxIa: 20, maxAssignment: 10 }
]

export const subjects = [
  { code: 'BCS501', name: 'Software Engineering', faculty: 'Dr. Ananya Rao', credits: 3, room: 'C-302', detail: 'Software lifecycle, requirements, architecture and quality assurance.', material: null },
  { code: 'BCS502', name: 'Computer Networks', faculty: 'Prof. Kiran M', credits: 4, room: 'B-204', detail: 'Network layers, routing, transport protocols and network security.', material: null },
  { code: 'BCS503', name: 'Database Management Systems', faculty: 'Prof. Sneha N', credits: 4, room: 'C-105', detail: 'Relational design, SQL, transactions, indexing and distributed databases.', material: null },
  { code: 'BCS504', name: 'Automata Theory', faculty: 'Dr. Vivek H', credits: 3, room: 'A-108', detail: 'Finite automata, regular languages, grammars and computability.', material: null },
  { code: 'BCS515', name: 'Artificial Intelligence', faculty: 'Prof. Meera S', credits: 3, room: 'C-306', detail: 'Search, knowledge representation, reasoning and introductory machine learning.', material: null },
  { code: 'BCS586', name: 'Mini Project', faculty: 'Dr. Ananya Rao', credits: 3, room: 'Project Lab 2', detail: 'Team-based project work with milestones, reviews and a final demonstration.', material: null }
]

export const timetable = [
  { day: 'Monday', start: '09:00', end: '10:00', code: 'BCS501', subject: 'Software Engineering', faculty: 'Dr. Ananya Rao', room: 'C-302' },
  { day: 'Monday', start: '10:15', end: '11:15', code: 'BCS503', subject: 'Database Management Systems', faculty: 'Prof. Sneha N', room: 'C-105' },
  { day: 'Monday', start: '13:15', end: '15:15', code: 'BCS586', subject: 'Mini Project Lab', faculty: 'Dr. Ananya Rao', room: 'Project Lab 2' },
  { day: 'Tuesday', start: '09:00', end: '10:00', code: 'BCS502', subject: 'Computer Networks', faculty: 'Prof. Kiran M', room: 'B-204' },
  { day: 'Tuesday', start: '10:15', end: '11:15', code: 'BCS504', subject: 'Automata Theory', faculty: 'Dr. Vivek H', room: 'A-108' },
  { day: 'Tuesday', start: '11:30', end: '12:30', code: 'BCS515', subject: 'Artificial Intelligence', faculty: 'Prof. Meera S', room: 'C-306' },
  { day: 'Wednesday', start: '09:00', end: '10:00', code: 'BCS503', subject: 'Database Management Systems', faculty: 'Prof. Sneha N', room: 'C-105' },
  { day: 'Wednesday', start: '10:15', end: '11:15', code: 'BCS501', subject: 'Software Engineering', faculty: 'Dr. Ananya Rao', room: 'C-302' },
  { day: 'Wednesday', start: '13:15', end: '14:15', code: 'BCS502', subject: 'Computer Networks', faculty: 'Prof. Kiran M', room: 'B-204' },
  { day: 'Thursday', start: '09:00', end: '10:00', code: 'BCS515', subject: 'Artificial Intelligence', faculty: 'Prof. Meera S', room: 'C-306' },
  { day: 'Thursday', start: '10:15', end: '12:15', code: 'BCS502', subject: 'Computer Networks Lab', faculty: 'Prof. Kiran M', room: 'Network Lab' },
  { day: 'Thursday', start: '13:15', end: '14:15', code: 'BCS504', subject: 'Automata Theory', faculty: 'Dr. Vivek H', room: 'A-108' },
  { day: 'Friday', start: '09:00', end: '10:00', code: 'BCS504', subject: 'Automata Theory', faculty: 'Dr. Vivek H', room: 'A-108' },
  { day: 'Friday', start: '10:15', end: '11:15', code: 'BCS503', subject: 'Database Management Systems', faculty: 'Prof. Sneha N', room: 'C-105' },
  { day: 'Friday', start: '11:30', end: '12:30', code: 'BCS501', subject: 'Software Engineering', faculty: 'Dr. Ananya Rao', room: 'C-302' }
]

export const semesterResults = [
  { semester: 1, sgpa: 7.84, cgpa: 7.84, status: 'Published', subjects: [{ code: 'BAS101', name: 'Engineering Mathematics I', grade: 'A', credits: 4, examMarks: 78 }, { code: 'BPH102', name: 'Applied Physics', grade: 'B+', credits: 4, examMarks: 74 }, { code: 'BES103', name: 'Programming Fundamentals', grade: 'A', credits: 3, examMarks: 81 }] },
  { semester: 2, sgpa: 8.12, cgpa: 7.98, status: 'Published', subjects: [{ code: 'BAS201', name: 'Engineering Mathematics II', grade: 'A', credits: 4, examMarks: 82 }, { code: 'BEC202', name: 'Digital Design', grade: 'B+', credits: 4, examMarks: 76 }, { code: 'BES203', name: 'Data Structures', grade: 'A+', credits: 3, examMarks: 91 }] },
  { semester: 3, sgpa: 8.31, cgpa: 8.09, status: 'Published', subjects: [{ code: 'BCS301', name: 'Discrete Mathematics', grade: 'A', credits: 4, examMarks: 84 }, { code: 'BCS302', name: 'Data Structures', grade: 'A+', credits: 4, examMarks: 92 }, { code: 'BCS303', name: 'OOP with Java', grade: 'A', credits: 3, examMarks: 86 }] },
  { semester: 4, sgpa: 8.08, cgpa: 8.09, status: 'Published', subjects: [{ code: 'BCS401', name: 'Analysis of Algorithms', grade: 'A', credits: 4, examMarks: 80 }, { code: 'BCS402', name: 'Operating Systems', grade: 'B+', credits: 4, examMarks: 77 }, { code: 'BCS403', name: 'Microcontrollers', grade: 'A', credits: 3, examMarks: 85 }] },
  { semester: 5, sgpa: null, cgpa: 8.09, status: 'Pending', subjects: subjects.map(({ code, name, credits }) => ({ code, name, credits, grade: null, examMarks: null })) }
]

export const notices = [
  { id: 'notice-1', category: 'Examinations', title: 'Semester 5 practical examination schedule', detail: 'The tentative practical schedule is available. Verify your batch and lab slot with your department.', date: 'Dec 12, 2026', due: 'Dec 15, 2026', priority: 'Important' },
  { id: 'notice-2', category: 'Assignments', title: 'Computer Networks assignment 3', detail: 'Submit the routing protocols worksheet through the department LMS.', date: 'Dec 09, 2026', due: 'Dec 14, 2026', priority: 'Due soon' },
  { id: 'notice-3', category: 'College', title: 'Library hours extended during assessment week', detail: 'The central library will remain open until 8:00 PM on weekdays this week.', date: 'Dec 08, 2026', due: null, priority: 'Update' },
  { id: 'notice-4', category: 'Academic', title: 'Mini project review slots', detail: 'Project teams should confirm their review slot with their faculty mentor.', date: 'Dec 07, 2026', due: 'Dec 18, 2026', priority: 'Action needed' },
  { id: 'notice-5', category: 'Examinations', title: 'Internal assessment marks review window', detail: 'Contact the course faculty if you notice a discrepancy in your internal marks.', date: 'Dec 06, 2026', due: 'Dec 11, 2026', priority: 'Important' }
]

export const upcomingExams = [
  { code: 'BCS503', subject: 'Database Management Systems', type: 'IA 3', date: 'Dec 15, 2026', time: '10:00 AM', room: 'C-105' },
  { code: 'BCS502', subject: 'Computer Networks', type: 'Practical', date: 'Dec 19, 2026', time: '09:00 AM', room: 'Network Lab' }
]

export const assignments = [
  { id: 'assignment-demo-1', subjectCode: 'BCS502', subjectName: 'Computer Networks', title: 'Routing protocols worksheet', instructions: 'Compare distance-vector and link-state approaches; submit through the department LMS.', due: 'Dec 14, 2026', dueAt: '2026-12-14T23:59:00+05:30', status: 'Assigned' },
  { id: 'assignment-demo-2', subjectCode: 'BCS501', subjectName: 'Software Engineering', title: 'Requirements review', instructions: 'Upload the revised requirements document with reviewer notes.', due: 'Dec 08, 2026', dueAt: '2026-12-08T23:59:00+05:30', status: 'Submitted', submittedAt: '2026-12-08T18:14:00+05:30' },
  { id: 'assignment-demo-3', subjectCode: 'BCS503', subjectName: 'Database Management Systems', title: 'Normalization exercise', instructions: 'Normalize the supplied relation through 3NF.', due: 'Dec 20, 2026', dueAt: '2026-12-20T23:59:00+05:30', status: 'Assigned' }
]

export const academicCalendar = [
  { id: 'calendar-demo-1', title: 'Semester 5 practical examinations', category: 'Examination', detail: 'Check the department notice for batch and lab slots.', startsAt: '2026-12-15T10:00:00+05:30', room: 'Department labs' },
  { id: 'calendar-demo-2', title: 'Internal assessment review window', category: 'Internal assessment', detail: 'Contact the course faculty about mark discrepancies.', startsAt: '2026-12-11T09:00:00+05:30', room: 'Faculty offices' },
  { id: 'calendar-demo-3', title: 'Winter break begins', category: 'Holiday', detail: 'Academic calendar dates are illustrative.', startsAt: '2026-12-24T00:00:00+05:30', room: '' }
]

export const fees = [
  { id: 'fee-demo-1', academicYear: '2026–27', total: 98500, paid: 73500, balance: 25000, items: [{ description: 'Tuition fee', amount: 72000 }, { description: 'Laboratory and library', amount: 12500 }, { description: 'Student services', amount: 14000 }], payments: [{ amount: 73500, paidAt: '2026-07-14T10:00:00+05:30', reference: 'DEMO-RECEIPT-01' }] }
]

export const notifications = [
  { id: 'notification-demo-1', type: 'attendance', title: 'Attendance needs attention', detail: 'Automata Theory is below the 75% reference target.', date: 'Dec 09, 2026' },
  { id: 'notification-demo-2', type: 'upcoming', title: 'Practical examination schedule', detail: 'Semester 5 practical examination details are available.', date: 'Dec 12, 2026' },
  { id: 'notification-demo-3', type: 'marks', title: 'Internal marks published', detail: 'Database Management Systems IA 3 marks are available.', date: 'Dec 06, 2026' }
]
