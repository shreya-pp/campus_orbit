import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Student from '../models/Student.js'

function publicUser(user) {
  const record = user.student
  const student = record ? {
    id: record._id?.toString(),
    fullName: record.fullName,
    usn: record.usn,
    email: record.email,
    phone: record.phone,
    department: record.department,
    semester: record.semester,
    section: record.section,
    collegeName: record.collegeName,
    collegeAddress: record.collegeAddress,
    avatarUrl: record.avatarContentType ? '/students/me/avatar' : null
  } : null
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    student
  }
}

export async function login(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET
    if (!secret || secret.length < 32) {
      return res.status(503).json({ success: false, message: 'Authentication service is not configured with a strong secret' })
    }

    const user = await User.findOne({ email: req.body.email.toLowerCase(), isActive: true })
      .select('+passwordHash tokenVersion')
      .populate('student', 'fullName usn email phone department semester section collegeName collegeAddress avatarContentType')

    if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' })
    }

    const token = jwt.sign({ sub: user._id.toString(), ver: user.tokenVersion }, secret, { expiresIn: '8h' })
    res.json({ success: true, data: { token, user: publicUser(user) } })
  } catch (error) {
    next(error)
  }
}

export function getCurrentUser(req, res) {
  res.json({ success: true, data: { user: publicUser(req.user) } })
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body
    if (newPassword.length < 12) {
      return res.status(400).json({ success: false, message: 'New password must be at least 12 characters.' })
    }

    const user = await User.findById(req.user._id).select('+passwordHash tokenVersion')
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12)
    user.tokenVersion += 1
    await user.save()
    const secret = process.env.JWT_SECRET
    if (!secret || secret.length < 32) {
      return res.status(503).json({ success: false, message: 'Authentication service is not configured with a strong secret' })
    }
    const token = jwt.sign({ sub: user._id.toString(), ver: user.tokenVersion }, secret, { expiresIn: '8h' })
    res.json({ success: true, data: { token }, message: 'Password updated successfully.' })
  } catch (error) {
    next(error)
  }
}

export async function uploadMyAvatar(req, res, next) {
  try {
    if (!req.user.student?._id) {
      return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    }
    const { contentType, data } = req.body
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
    if (!allowedTypes.has(contentType) || typeof data !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
      return res.status(400).json({ success: false, message: 'Upload a JPEG, PNG, or WebP image.' })
    }

    const image = Buffer.from(data, 'base64')
    if (image.length === 0 || image.length > 1024 * 1024 || image.toString('base64') !== data) {
      return res.status(400).json({ success: false, message: 'Profile images must be smaller than 1 MB.' })
    }
    const validSignature = contentType === 'image/jpeg'
      ? image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff
      : contentType === 'image/png'
        ? image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        : image.subarray(0, 4).toString() === 'RIFF' && image.subarray(8, 12).toString() === 'WEBP'
    if (!validSignature) return res.status(400).json({ success: false, message: 'The uploaded file does not match its image format.' })

    const student = await Student.findByIdAndUpdate(req.user.student?._id, {
      avatarData: image,
      avatarContentType: contentType
    })
    if (!student) return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    res.json({ success: true, data: { avatarUrl: '/students/me/avatar' } })
  } catch (error) {
    next(error)
  }
}

export async function getMyAvatar(req, res, next) {
  try {
    if (!req.user.student?._id) {
      return res.status(404).json({ success: false, message: 'No student profile is linked to this account.' })
    }
    const student = await Student.findById(req.user.student?._id).select('+avatarData +avatarContentType')
    if (!student?.avatarData || !student.avatarContentType) {
      return res.status(404).json({ success: false, message: 'No profile image has been uploaded.' })
    }

    res.set({
      'Content-Type': student.avatarContentType,
      'Cache-Control': 'private, max-age=300',
      'X-Content-Type-Options': 'nosniff'
    })
    res.send(student.avatarData)
  } catch (error) {
    next(error)
  }
}
