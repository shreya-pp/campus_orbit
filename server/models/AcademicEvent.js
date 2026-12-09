import mongoose from 'mongoose'

const academicEventSchema = new mongoose.Schema({
  category: { type: String, enum: ['Semester', 'Holiday', 'Internal assessment', 'Examination', 'Practical', 'Other'], required: true },
  title: { type: String, required: true, trim: true },
  detail: { type: String, default: '' },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, default: null },
  room: { type: String, default: '' },
  targetDepartments: { type: [String], default: [] },
  targetSemesters: { type: [Number], default: [] },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true })

academicEventSchema.index({ isPublished: 1, startsAt: 1 })

export default mongoose.model('AcademicEvent', academicEventSchema)
