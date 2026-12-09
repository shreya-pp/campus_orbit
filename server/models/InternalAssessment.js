import mongoose from 'mongoose'

const internalAssessmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  subjectCode: { type: String, required: true, uppercase: true, trim: true },
  subjectName: { type: String, required: true, trim: true },
  semester: { type: Number, min: 1, max: 8, required: true },
  ia1: { type: Number, min: 0, default: null },
  ia2: { type: Number, min: 0, default: null },
  ia3: { type: Number, min: 0, default: null },
  assignment: { type: Number, min: 0, default: null },
  maxIa: { type: Number, min: 1, default: 20 },
  maxAssignment: { type: Number, min: 1, default: 10 },
  publishedAt: { type: Date, default: null }
}, { timestamps: true })

internalAssessmentSchema.pre('validate', function() {
  for (const field of ['ia1', 'ia2', 'ia3']) {
    if (this[field] !== null && this[field] > this.maxIa) this.invalidate(field, 'IA marks cannot exceed the maximum.')
  }
  if (this.assignment !== null && this.assignment > this.maxAssignment) {
    this.invalidate('assignment', 'Assignment marks cannot exceed the maximum.')
  }
})

internalAssessmentSchema.index({ student: 1, semester: 1, subjectCode: 1 }, { unique: true })

export default mongoose.model('InternalAssessment', internalAssessmentSchema)
