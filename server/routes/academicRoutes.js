import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import {
  createAcademicRecord,
  createHelpdeskTicket,
  downloadAttendanceReport,
  downloadMarksheetReport,
  downloadMarksReport,
  getMyAcademicData,
  getMyHelpdeskTickets
} from '../controllers/academicController.js'
import { authorizeRoles } from '../middleware/auth.js'

const router = Router()
const student = authorizeRoles('Student')
const staff = authorizeRoles('Faculty', 'Admin')

function validate(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Check the submitted fields and try again.' })
  next()
}

router.get('/me', student, getMyAcademicData)
router.get('/me/reports/attendance.csv', student, downloadAttendanceReport)
router.get('/me/reports/marks.csv', student, downloadMarksReport)
router.get('/me/reports/marksheet.csv', student, downloadMarksheetReport)
router.get('/me/helpdesk', student, getMyHelpdeskTickets)
router.post('/me/helpdesk', [
  student,
  body('title').trim().isLength({ min: 4, max: 120 }),
  body('message').trim().isLength({ min: 10, max: 4000 }),
  body('category').optional().isIn(['Academic', 'Fees', 'Technical', 'Other'])
], validate, createHelpdeskTicket)
router.post('/records/:resource', staff, createAcademicRecord)

export default router
