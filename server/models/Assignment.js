import mongoose from 'mongoose'

const assignmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  subjectCode: { type: String, required: true, uppercase: true, trim: true },
  subjectName: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  instructions: { type: String, default: '' },
  dueAt: { type: Date, required: true },
  status: { type: String, enum: ['Assigned', 'Submitted', 'Late', 'Missing'], default: 'Assigned' },
  submittedAt: { type: Date, default: null }
}, { timestamps: true })

assignmentSchema.index({ student: 1, dueAt: 1 })

export default mongoose.model('Assignment', assignmentSchema)
