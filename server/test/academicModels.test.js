import assert from 'node:assert/strict'
import test from 'node:test'
import mongoose from 'mongoose'
import Attendance from '../models/Attendance.js'
import InternalAssessment from '../models/InternalAssessment.js'
import SemesterResult from '../models/SemesterResult.js'
import Subject from '../models/Subject.js'

const student = new mongoose.Types.ObjectId()

test('attendance validation prevents attended counts exceeding total classes', async () => {
  const record = new Attendance({
    student,
    subjectCode: 'BCS501',
    subjectName: 'Software Engineering',
    semester: 5,
    attendedClasses: 12,
    totalClasses: 10
  })

  await assert.rejects(record.validate(), (error) => Boolean(error.errors.attendedClasses))
})

test('internal assessment validation prevents scores above their maximum', async () => {
  const record = new InternalAssessment({
    student,
    subjectCode: 'BCS501',
    subjectName: 'Software Engineering',
    semester: 5,
    ia1: 21,
    maxIa: 20
  })

  await assert.rejects(record.validate(), (error) => Boolean(error.errors.ia1))
})

test('published semester results require an SGPA', async () => {
  const record = new SemesterResult({ student, semester: 5, status: 'Published' })

  await assert.rejects(record.validate(), (error) => Boolean(error.errors.sgpa))
})

test('subject study material URLs reject non-http schemes', async () => {
  const record = new Subject({
    code: 'BCS501',
    name: 'Software Engineering',
    department: 'Information Science',
    semester: 5,
    credits: 3,
    studyMaterialUrl: 'javascript:alert(1)'
  })

  await assert.rejects(record.validate(), (error) => Boolean(error.errors.studyMaterialUrl))
})
