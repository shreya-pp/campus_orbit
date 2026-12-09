import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function authenticate(req, res, next) {
  const authorization = req.get('authorization')
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : null
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' })

  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    return res.status(503).json({ success: false, message: 'Authentication service is not configured with a strong secret' })
  }

  try {
    const payload = jwt.verify(token, secret)
    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      return res.status(401).json({ success: false, message: 'Invalid authentication token' })
    }

    const user = await User.findById(payload.sub)
      .select('_id name email role student isActive tokenVersion')
      .populate('student', 'fullName usn email phone department semester section collegeName collegeAddress avatarContentType')
      .lean()

    if (!user || !user.isActive) return res.status(401).json({ success: false, message: 'Account is unavailable' })
    if ((payload.ver ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({ success: false, message: 'Session expired. Sign in again.' })
    }
    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired authentication token' })
    }
    next(error)
  }
}

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to access this resource' })
    }
    next()
  }
}
