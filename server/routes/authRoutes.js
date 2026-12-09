import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { changePassword, getCurrentUser, login } from '../controllers/authController.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()

function validateLogin(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Enter a valid email and password' })
  }
  next()
}

function validatePasswordChange(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: 'Enter your current password and a new password of at least 12 characters.' })
  }
  next()
}

router.post('/login', [
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('password').isString().isLength({ min: 1, max: 256 }).withMessage('A password is required')
], validateLogin, login)
router.get('/me', authenticate, getCurrentUser)
router.post('/change-password', [
  authenticate,
  body('currentPassword').isString().isLength({ min: 1, max: 256 }),
  body('newPassword').isString().isLength({ min: 12, max: 256 })
], validatePasswordChange, changePassword)

export default router
