import mongoose from 'mongoose'

const noticeSchema = new mongoose.Schema({
  category: { type: String, enum: ['Examinations', 'College', 'Assignments', 'Academic'], required: true },
  title: { type: String, required: true, trim: true },
  detail: { type: String, required: true, trim: true },
  publishedAt: { type: Date, default: Date.now },
  dueAt: { type: Date, default: null },
  priority: { type: String, default: 'Update' },
  targetDepartments: { type: [String], default: [] },
  targetSemesters: { type: [Number], default: [] },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true })

noticeSchema.index({ isPublished: 1, publishedAt: -1 })

export default mongoose.model('Notice', noticeSchema)
