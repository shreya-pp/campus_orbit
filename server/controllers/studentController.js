import Student from '../models/Student.js'

export async function getMyStudentProfile(req, res, next) {
  try {
    if (!req.user.student) {
      return res.status(404).json({ success: false, message: 'No student profile is linked to this account' })
    }
    res.json({ success: true, data: {
      ...req.user.student,
      avatarUrl: req.user.student.avatarContentType ? '/students/me/avatar' : null
    } })
  } catch (error) { next(error) }
}

export async function getStudents(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1)
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100)
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : ''
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const filter = escapedSearch
      ? { $or: [
          { fullName: { $regex: escapedSearch, $options: 'i' } },
          { usn: { $regex: escapedSearch, $options: 'i' } }
        ] }
      : {}
    const [data, total] = await Promise.all([
      Student.find(filter).sort({ fullName: 1 }).skip((page - 1) * limit).limit(limit),
      Student.countDocuments(filter)
    ])
    res.json({ success: true, data, total, page, limit, totalPages: Math.ceil(total / limit) })
  } catch (error) { next(error) }
}

export async function createStudent(req, res, next) {
  try {
    const student = await Student.create(req.body)
    res.status(201).json({ success: true, data: student })
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'USN or email already exists' })
    next(error)
  }
}
