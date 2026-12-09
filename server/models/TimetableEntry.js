import mongoose from 'mongoose'

const timetableEntrySchema = new mongoose.Schema({
  department: { type: String, required: true, trim: true },
  semester: { type: Number, min: 1, max: 8, required: true },
  section: { type: String, required: true, trim: true },
  day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], required: true },
  start: { type: String, required: true },
  end: { type: String, required: true },
  subjectCode: { type: String, required: true, uppercase: true, trim: true },
  subjectName: { type: String, required: true, trim: true },
  facultyName: { type: String, default: '' },
  room: { type: String, default: '' }
}, { timestamps: true })

timetableEntrySchema.index({ department: 1, semester: 1, section: 1, day: 1, start: 1 })

export default mongoose.model('TimetableEntry', timetableEntrySchema)
