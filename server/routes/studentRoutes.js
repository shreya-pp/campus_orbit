import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { getMyAvatar, uploadMyAvatar } from '../controllers/authController.js'
import { createStudent, getMyStudentProfile as getMyProfile, getStudents } from '../controllers/studentController.js'
import { authorizeRoles } from '../middleware/auth.js'

const router = Router()
const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() })
  next()
}

router.get('/me', authorizeRoles('Student'), getMyProfile)
router.get('/me/avatar', authorizeRoles('Student'), getMyAvatar)
router.put('/me/avatar', [
  authorizeRoles('Student'),
  body('contentType').isString(),
  body('data').isString()
], validate, uploadMyAvatar)
router.get('/', authorizeRoles('Admin'), getStudents)
router.post('/', [
  authorizeRoles('Admin'),
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('usn').trim().notEmpty().withMessage('USN is required'),
  body('email').isEmail().withMessage('A valid email is required')
], validate, createStudent)

export default router
