import mongoose from 'mongoose'

const subjectSchema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  semester: { type: Number, min: 1, max: 8, required: true },
  credits: { type: Number, min: 0, required: true },
  facultyName: { type: String, default: '' },
  room: { type: String, default: '' },
  detail: { type: String, default: '' },
  syllabusUrl: {
    type: String,
    default: '',
    validate: { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Syllabus URLs must use HTTP or HTTPS.' }
  },
  studyMaterialUrl: {
    type: String,
    default: '',
    validate: { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Study material URLs must use HTTP or HTTPS.' }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

subjectSchema.index({ department: 1, semester: 1, isActive: 1 })

export default mongoose.model('Subject', subjectSchema)
