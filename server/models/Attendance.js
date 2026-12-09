import mongoose from 'mongoose'

const attendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  subjectCode: { type: String, required: true, uppercase: true, trim: true },
  subjectName: { type: String, required: true, trim: true },
  facultyName: { type: String, default: '' },
  semester: { type: Number, min: 1, max: 8, required: true },
  attendedClasses: { type: Number, min: 0, required: true },
  totalClasses: { type: Number, min: 0, required: true },
  weeklyHistory: [{
    weekOf: { type: Date, required: true },
    attended: { type: Number, min: 0, required: true },
    total: { type: Number, min: 0, required: true }
  }]
}, { timestamps: true })

attendanceSchema.pre('validate', function() {
  if (this.attendedClasses > this.totalClasses) {
    this.invalidate('attendedClasses', 'Attended classes cannot exceed the total class count.')
  }
  for (const week of this.weeklyHistory || []) {
    if (week.attended > week.total) this.invalidate('weeklyHistory', 'Weekly attendance cannot exceed total classes.')
  }
})

attendanceSchema.index({ student: 1, semester: 1, subjectCode: 1 }, { unique: true })

export default mongoose.model('Attendance', attendanceSchema)
