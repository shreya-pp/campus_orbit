import mongoose from 'mongoose'

const resultSubjectSchema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  grade: { type: String, default: null },
  credits: { type: Number, min: 0, required: true },
  examMarks: { type: Number, min: 0, default: null }
}, { _id: false })

const semesterResultSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  semester: { type: Number, min: 1, max: 8, required: true },
  status: { type: String, enum: ['Pending', 'Published'], default: 'Pending' },
  sgpa: { type: Number, min: 0, max: 10, default: null },
  cgpa: { type: Number, min: 0, max: 10, default: null },
  subjects: { type: [resultSubjectSchema], default: [] },
  publishedAt: { type: Date, default: null }
}, { timestamps: true })

semesterResultSchema.pre('validate', function() {
  if (this.status === 'Published' && this.sgpa === null) {
    this.invalidate('sgpa', 'Published results require an SGPA.')
  }
})

semesterResultSchema.index({ student: 1, semester: 1 }, { unique: true })

export default mongoose.model('SemesterResult', semesterResultSchema)
